import { describe, expect, it } from 'vitest';
import {
  createGame,
  evaluateWin,
  executeCommand,
  projectPublicGame,
  replayGame,
  validateGameState,
} from '../../src/domain';
import type { GameCommand, GameEvent, GameState, WinCheckpointWindow } from '../../src/domain';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import type { LocalStore, WorkspaceSession } from '../../src/storage';
import { canonicalJson } from '../../src/storage/json';
import { sha256 } from '../../src/storage/crypto';
import { envelope } from '../domain/fixtures';
import { checkpointInput } from '../domain/win-checkpoint-fixtures';
import { makeStore } from '../storage/helpers';

const callbacks = {
  validateDocument,
  validateEvent: validateStoredEvent,
  validateGameHistory: validateHistory,
};
async function persist(
  store: LocalStore,
  session: WorkspaceSession,
  state: GameState,
  command: GameCommand,
): Promise<GameState> {
  const request = envelope(state, command);
  const result = executeCommand(state, request);
  if (result.status !== 'accepted') throw new Error('TEST_ONLY checkpoint command refused');
  await store.commitGame(session, {
    gameId: state.id,
    expectedRevision: state.revision,
    commitId: request.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  return result.nextState;
}
async function initialize(store: LocalStore, session: WorkspaceSession): Promise<GameState> {
  const input = checkpointInput();
  const created = createGame(input);
  if (created.status !== 'accepted') throw new Error('TEST_ONLY checkpoint creation refused');
  await store.commitGame(session, {
    gameId: input.id,
    expectedRevision: null,
    commitId: input.commandId,
    snapshot: created.nextState,
    events: created.events,
  });
  let state = await persist(store, session, created.nextState, {
    type: 'set-allocation',
    method: 'manual',
    allocation: input.players.map((player, index) => ({
      playerId: player.id,
      roleId: index === 0 ? 'observer' : index === 3 ? 'opponent' : 'ordinary',
    })),
  });
  state = await persist(store, session, state, { type: 'start-game' });
  return persist(store, session, state, {
    type: 'record-manual-ruling',
    rulingId: 'TEST_ONLY_PRIVATE_ELIMINATION',
    issueCodes: [],
    reason: 'TEST_ONLY stored custom-table resolution',
    resolvesPhase: true,
    effects: [{ kind: 'set-status', playerId: 'p4', status: 'eliminated' }],
  });
}

describe('reviewed win checkpoint persistence', () => {
  it('retains the private window through encrypted compressed restore, then commits exactly one concurrent reviewed finish', async () => {
    const context = await makeStore(callbacks);
    const session = await context.store.createWorkspace({
      label: 'TEST_ONLY checkpoint source',
      protection: { mode: 'plain' },
    });
    const state = await initialize(context.store, session);
    expect(state.winCheckpoint!.checkpoints).toEqual(['after-elimination', 'after-phase']);
    expect(projectPublicGame(state).outcome).toBeNull();
    expect(projectPublicGame(state).players.find((player) => player.id === 'p4')!.status).toBe('alive');
    const backup = await context.store.exportBackup(
      { kind: 'game', session, gameId: state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY portable checkpoint phrase' },
    );
    const stage = await context.store.stageImport(backup, {
      passphrase: 'TEST_ONLY portable checkpoint phrase',
    });
    expect(stage.summary).toMatchObject({ version: 2, encrypted: true, compression: 'gzip', gameCount: 1 });
    const restored = await context.store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored checkpoint phrase' },
    });
    expect(restored[0]!.id).not.toBe(session.workspaceId);
    context.store.close();
    const first = await makeStore({ ...callbacks, name: context.name });
    const second = await makeStore({ ...callbacks, name: context.name });
    const a = await first.store.unlockWorkspace(restored[0]!.id, 'TEST_ONLY restored checkpoint phrase');
    const b = await second.store.unlockWorkspace(restored[0]!.id, 'TEST_ONLY restored checkpoint phrase');
    const recovered = (await first.store.read<GameState>(a, 'games', state.id))!.value;
    expect(recovered).toEqual(state);
    expect(replayGame(null, await readAllGameEvents(first.store, a, state.id))).toEqual({
      valid: true,
      state,
    });
    const requests = (['after-elimination', 'after-phase'] as const).map((checkpoint, index) => {
      const evaluated = evaluateWin(recovered, checkpoint);
      if (evaluated.status !== 'resolved') throw new Error('TEST_ONLY checkpoint outcome absent');
      return envelope(
        recovered,
        {
          type: 'finish-game',
          outcome: evaluated.outcome,
          checkpoint,
          checkpointId: recovered.winCheckpoint!.id,
        },
        `-review-${index}`,
      );
    });
    const commits = requests.map((request) => {
      const result = executeCommand(recovered, request);
      if (result.status !== 'accepted') throw new Error('TEST_ONLY reviewed finish refused');
      return {
        gameId: recovered.id,
        expectedRevision: recovered.revision,
        commitId: request.commandId,
        snapshot: result.nextState,
        events: result.events,
      };
    });
    const results = await Promise.allSettled([
      first.store.commitGame(a, commits[0]!),
      second.store.commitGame(b, commits[1]!),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.find((result) => result.status === 'rejected')).toMatchObject({
      reason: { code: 'REVISION_CONFLICT' },
    });
    const index = results[0]!.status === 'fulfilled' ? 0 : 1;
    const winnerStore = index === 0 ? first.store : second.store;
    const winnerSession = index === 0 ? a : b;
    expect((await winnerStore.commitGame(winnerSession, commits[index]!)).replayed).toBe(true);
    const saved = (await first.store.read<GameState>(a, 'games', recovered.id))!.value;
    expect(saved.lifecycle).toBe('finished');
    expect(saved).not.toHaveProperty('winCheckpoint');
    expect(validateGameState(saved).valid).toBe(true);
    const events = await readAllGameEvents(first.store, a, saved.id);
    expect(events).toHaveLength(5);
    expect(events.filter((event) => event.type === 'game.finished')).toHaveLength(1);
    expect(replayGame(null, events)).toEqual({ valid: true, state: saved });
    const view = projectPublicGame(saved);
    expect(view.outcome!.winnerTeamIds).toEqual(['town']);
    expect(JSON.stringify(view)).not.toMatch(
      /winCheckpoint|win-checkpoint:|TEST_ONLY_PRIVATE|ruleRefs|rules:/,
    );
    const original = await first.store.unlockWorkspace(session.workspaceId);
    expect((await first.store.read<GameState>(original, 'games', state.id))!.value).toEqual(state);
  });

  it('rejects a checksummed plausible checkpoint graft that the accepted journal never created', async () => {
    const context = await makeStore(callbacks);
    const session = await context.store.createWorkspace({
      label: 'TEST_ONLY forged checkpoint',
      protection: { mode: 'plain' },
    });
    const resolved = await initialize(context.store, session);
    const state = await persist(context.store, session, resolved, {
      type: 'set-note',
      note: { id: 'note', text: 'TEST_ONLY harmless note' },
    });
    const backup = await context.store.exportBackup({ kind: 'game', session, gameId: state.id });
    const forged = JSON.parse(await backup.text());
    const snapshot = forged.payload.workspaces[0].documents[0].value as GameState;
    const falseWindow: WinCheckpointWindow = {
      ...snapshot.winCheckpoint!,
      id: `win-checkpoint:${state.lastSequence}`,
      sequence: state.lastSequence,
      at: state.updatedAt,
    };
    Object.assign(snapshot, { winCheckpoint: falseWindow });
    Object.assign(snapshot.undoStack.at(-1)!.after, { winCheckpoint: falseWindow });
    const last = (forged.payload.workspaces[0].events as GameEvent[]).at(-1)!;
    Object.assign(last.payload.position!, { winCheckpoint: falseWindow });
    expect(validateGameState(snapshot).valid).toBe(true);
    const { checksum: _checksum, ...header } = forged;
    const malicious = JSON.stringify({
      ...header,
      checksum: { name: 'SHA-256', value: await sha256(canonicalJson(header)) },
    });
    await expect(context.store.stageImport(malicious)).rejects.toMatchObject({ code: 'INVALID_DATA' });
    expect((await context.store.read<GameState>(session, 'games', state.id))!.value).toEqual(state);
    expect(await context.store.listWorkspaces()).toHaveLength(1);
    expect(await context.store.readGameEvents<GameEvent>(session, state.id)).toHaveLength(5);
  });
});
