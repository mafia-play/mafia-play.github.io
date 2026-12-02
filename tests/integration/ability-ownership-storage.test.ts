import { describe, expect, it } from 'vitest';
import {
  createGame,
  executeCommand,
  projectPublicGame,
  replayGame,
  validateGameState,
} from '../../src/domain';
import type { GameCommand, GameEvent, GameState } from '../../src/domain';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import type { LocalStore, WorkspaceSession } from '../../src/storage';
import { canonicalJson } from '../../src/storage/json';
import { sha256 } from '../../src/storage/crypto';
import { createInput, envelope } from '../domain/fixtures';
import { ownedGame, ownedIntent } from '../domain/ability-ownership-fixtures';
import { deferredDefinition } from '../domain/deferred-fixtures';
import { makeStore } from '../storage/helpers';

const callbacks = {
  validateDocument,
  validateEvent: validateStoredEvent,
  validateGameHistory: validateHistory,
};
const reason = 'TEST_ONLY_PRIVATE_STORED_GRANT_REASON';
async function persist(
  store: LocalStore,
  session: WorkspaceSession,
  state: GameState,
  command: GameCommand,
  at?: string,
): Promise<GameState> {
  const request = envelope(state, command, '', at);
  const result = executeCommand(state, request);
  if (result.status !== 'accepted')
    throw new Error(`TEST_ONLY stored grant command refused: ${command.type}`);
  await store.commitGame(session, {
    gameId: state.id,
    expectedRevision: state.revision,
    commitId: request.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  return result.nextState;
}

async function initialize(
  store: LocalStore,
  session: WorkspaceSession,
  copies: 1 | 2 = 2,
): Promise<GameState> {
  const scenario = ownedGame(
    [
      {
        id: 'power',
        maxUses: 3,
        targets: { repeat: 'never' },
        effects: [
          deferredDefinition({ afterTransitions: 2, effect: { kind: 'observe', observation: 'status' } }),
        ],
      },
    ],
    {
      count: 4,
      configure: (rules) => ({
        ...rules,
        phases: rules.phases.map((phase) =>
          phase.id === 'night' ? { ...phase, actorOrder: 'seat-ascending' } : phase,
        ),
      }),
    },
  ).scenario;
  const input = { ...createInput(4), scenario, historyPolicy: 'budgeted-v1' as const };
  const result = createGame(input);
  if (result.status !== 'accepted') throw new Error('TEST_ONLY stored ownership creation refused');
  await store.commitGame(session, {
    gameId: input.id,
    expectedRevision: null,
    commitId: input.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  const state = await persist(store, session, result.nextState, {
    type: 'set-allocation',
    method: 'manual',
    allocation: input.players.map((player, index) => ({
      playerId: player.id,
      roleId: index < copies ? 'role-power' : 'idle',
    })),
  });
  return persist(store, session, state, { type: 'start-game' });
}

describe('ability grants through durable ownership history', () => {
  it('keeps revoked and received resources distinct through CAS, encrypted restore and original-source deferred execution', async () => {
    const first = await makeStore(callbacks),
      second = await makeStore({ ...callbacks, name: first.name });
    const a = await first.store.createWorkspace({
      label: 'TEST_ONLY grants storage',
      protection: { mode: 'plain' },
    });
    const b = await second.store.unlockWorkspace(a.workspaceId);
    let state = await initialize(first.store, a);
    const publicBefore = projectPublicGame(state);
    state = await persist(first.store, a, state, {
      type: 'revoke-ability',
      abilityGrantId: 'ability:2:0',
      ownerPlayerId: 'p1',
      reason,
    });
    state = await persist(first.store, a, state, {
      type: 'transfer-ability',
      abilityGrantId: 'ability:2:1',
      fromPlayerId: 'p2',
      toPlayerId: 'p1',
      reason,
    });
    state = await persist(first.store, a, state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_REVOKED_USE_CORRECTION',
      issueCodes: [],
      reason,
      effects: [
        { kind: 'set-uses', playerId: 'p1', abilityId: 'power', abilityGrantId: 'ability:2:0', uses: 2 },
      ],
      resolvesPhase: false,
    });
    const intent = ownedIntent(state, 'p1', 'power', ['p4']);
    state = await persist(first.store, a, state, { type: 'record-intent', intent }, intent.submittedAt);
    state = await persist(first.store, a, state, { type: 'resolve-phase' });
    state = await persist(first.store, a, state, { type: 'advance-phase', nextPhaseId: 'day' });
    expect(
      state.resources.map((resource) => [
        resource.abilityGrantId,
        resource.playerId,
        resource.uses,
        resource.targetHistory.length,
      ]),
    ).toEqual([
      ['ability:2:0', 'p1', 2, 0],
      ['ability:2:1', 'p1', 1, 1],
    ]);
    expect(state.deferredEffects![0]).toMatchObject({
      abilityGrantId: 'ability:2:1',
      sourcePlayerId: 'p1',
      duePhaseNumber: 3,
    });
    const leftRequest = envelope(
      state,
      {
        type: 'transfer-ability',
        abilityGrantId: 'ability:2:1',
        fromPlayerId: 'p1',
        toPlayerId: 'p3',
        reason,
      },
      '-left',
    );
    const rightRequest = envelope(
      state,
      { type: 'revoke-ability', abilityGrantId: 'ability:2:1', ownerPlayerId: 'p1', reason },
      '-right',
    );
    const left = executeCommand(state, leftRequest),
      right = executeCommand(state, rightRequest);
    if (left.status !== 'accepted' || right.status !== 'accepted')
      throw new Error('TEST_ONLY competing ownership plans refused');
    const leftCommit = {
      gameId: state.id,
      expectedRevision: state.revision,
      commitId: leftRequest.commandId,
      snapshot: left.nextState,
      events: left.events,
    };
    const rightCommit = {
      gameId: state.id,
      expectedRevision: state.revision,
      commitId: rightRequest.commandId,
      snapshot: right.nextState,
      events: right.events,
    };
    const results = await Promise.allSettled([
      first.store.commitGame(a, leftCommit),
      second.store.commitGame(b, rightCommit),
    ]);
    expect(results.filter((entry) => entry.status === 'fulfilled')).toHaveLength(1);
    expect(results.find((entry) => entry.status === 'rejected')).toMatchObject({
      reason: { code: 'REVISION_CONFLICT' },
    });
    const receipt =
      results[0]!.status === 'fulfilled'
        ? await first.store.commitGame(a, leftCommit)
        : await second.store.commitGame(b, rightCommit);
    expect(receipt.replayed).toBe(true);
    const saved = (await first.store.read<GameState>(a, 'games', state.id))!.value;
    expect(saved.resources[0]).toEqual(state.resources[0]);
    expect(saved.resources[1]).toMatchObject({
      abilityGrantId: 'ability:2:1',
      uses: 1,
      targetHistory: [{ phaseInstanceId: 'phase:1', playerIds: ['p4'] }],
    });
    expect(saved.deferredEffects).toEqual(state.deferredEffects);
    const journal = await readAllGameEvents(first.store, a, state.id);
    expect(journal).toHaveLength(10);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: saved });
    const newer = {
      ...state.scenario,
      version: '2.0.0',
      roles: state.scenario.roles.map((role) => ({
        ...role,
        abilities: role.abilities.map((ability) => ({ ...ability, maxUses: 1 })),
      })),
    };
    await first.store.put(a, 'scenarios', `${newer.id}@${newer.version}`, newer, { expectedRevision: null });
    expect(saved.scenario.roles[0]!.abilities[0]!.maxUses).toBe(3);
    const backup = await first.store.exportBackup(
      { kind: 'game', session: a, gameId: saved.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY portable ownership phrase' },
    );
    const stage = await first.store.stageImport(backup, {
      passphrase: 'TEST_ONLY portable ownership phrase',
    });
    const restored = await first.store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored ownership phrase' },
    });
    const restoredId = restored[0]!.id;
    expect(restoredId).not.toBe(a.workspaceId);
    first.store.close();
    const reopened = (await makeStore({ ...callbacks, name: first.name })).store;
    const imported = await reopened.unlockWorkspace(restoredId, 'TEST_ONLY restored ownership phrase');
    const recovered = (await reopened.read<GameState>(imported, 'games', saved.id))!.value;
    expect(recovered).toEqual(saved);
    expect(replayGame(null, await reopened.readGameEvents<GameEvent>(imported, saved.id))).toEqual({
      valid: true,
      state: saved,
    });
    let resumed = await persist(reopened, imported, recovered, { type: 'resolve-phase' });
    resumed = await persist(reopened, imported, resumed, { type: 'advance-phase', nextPhaseId: 'night' });
    expect(resumed.observations).toHaveLength(1);
    expect(resumed.observations[0]).toMatchObject({
      playerId: 'p1',
      subjectPlayerId: 'p4',
      fact: { kind: 'status', status: 'alive' },
    });
    expect(resumed.resources).toEqual(saved.resources);
    expect(resumed.abilityOwnership).toEqual(saved.abilityOwnership);
    expect(projectPublicGame(resumed).players).toEqual(publicBefore.players);
    expect(JSON.stringify(projectPublicGame(resumed))).not.toMatch(
      /abilityOwnership|abilityGrantId|ability:|TEST_ONLY_PRIVATE_STORED/,
    );
    expect(replayGame(null, await reopened.readGameEvents<GameEvent>(imported, saved.id))).toEqual({
      valid: true,
      state: resumed,
    });
    const completed = await reopened.exportBackup(
      { kind: 'game', session: imported, gameId: saved.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY completed ownership phrase' },
    );
    const completedStage = await reopened.stageImport(completed, {
      passphrase: 'TEST_ONLY completed ownership phrase',
    });
    expect(completedStage.summary).toMatchObject({
      version: 2,
      encrypted: true,
      compression: 'gzip',
      gameCount: 1,
    });
    reopened.releaseImport(completedStage);
  });

  it('rejects a checksummed alternate owner even when snapshot, resource and recorded result agree', async () => {
    const context = await makeStore(callbacks);
    const session = await context.store.createWorkspace({
      label: 'TEST_ONLY forged grant',
      protection: { mode: 'plain' },
    });
    let state = await initialize(context.store, session, 1);
    state = await persist(context.store, session, state, {
      type: 'transfer-ability',
      abilityGrantId: 'ability:2:0',
      fromPlayerId: 'p1',
      toPlayerId: 'p2',
      reason,
    });
    const backup = await context.store.exportBackup({ kind: 'game', session, gameId: state.id });
    const forged = JSON.parse(await backup.text());
    const snapshot = forged.payload.workspaces[0].documents[0].value as GameState;
    Object.assign(snapshot.abilityOwnership!.grants[0]!, { ownerPlayerId: 'p3' });
    Object.assign(snapshot.resources[0]!, { playerId: 'p3' });
    Object.assign(snapshot.undoStack.at(-1)!.after, {
      abilityOwnership: snapshot.abilityOwnership,
      resources: snapshot.resources,
    });
    const last = (forged.payload.workspaces[0].events as GameEvent[]).at(-1)!;
    Object.assign(last.payload.position!, {
      abilityOwnership: snapshot.abilityOwnership,
      resources: snapshot.resources,
    });
    expect(validateGameState(snapshot).valid).toBe(true);
    const { checksum: _checksum, ...header } = forged;
    const malicious = JSON.stringify({
      ...header,
      checksum: { name: 'SHA-256', value: await sha256(canonicalJson(header)) },
    });
    await expect(context.store.stageImport(malicious)).rejects.toMatchObject({ code: 'INVALID_DATA' });
    expect((await context.store.read<GameState>(session, 'games', state.id))!.value).toEqual(state);
    expect(await context.store.listWorkspaces()).toHaveLength(1);
    expect(await context.store.readGameEvents<GameEvent>(session, state.id)).toHaveLength(4);
  });
});
