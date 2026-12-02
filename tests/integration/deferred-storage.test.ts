import { describe, expect, it } from 'vitest';
import { createGame, executeCommand, projectPublicGame, replayGame } from '../../src/domain';
import type { GameCommand, GameEvent, GameState } from '../../src/domain';
import { validateHistory, readAllGameEvents } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import type { LocalStore, WorkspaceSession } from '../../src/storage';
import { createInput, envelope } from '../domain/fixtures';
import { deferredDefinition, deferredGame } from '../domain/deferred-fixtures';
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
  if (result.status !== 'accepted') throw new Error(`TEST_ONLY deferred command refused: ${command.type}`);
  await store.commitGame(session, {
    gameId: state.id,
    expectedRevision: state.revision,
    commitId: request.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  return result.nextState;
}

describe('deferred jobs through storage and complete replay', () => {
  it('commits one boundary with CAS and restores a pending encrypted compressed backup into a fresh namespace', async () => {
    const first = await makeStore(callbacks);
    const second = await makeStore({ ...callbacks, name: first.name });
    const a = await first.store.createWorkspace({
      label: 'TEST_ONLY deferred storage',
      protection: { mode: 'plain' },
    });
    const b = await second.store.unlockWorkspace(a.workspaceId);
    const scenario = deferredGame(
      [
        {
          id: 'later',
          effects: [
            deferredDefinition({ effect: { kind: 'change-team', teamId: 'opposition' } }),
            deferredDefinition({ effect: { kind: 'observe', observation: 'team' } }),
            deferredDefinition(),
          ],
        },
      ],
      { count: 4 },
    ).scenario;
    const input = { ...createInput(4), scenario, historyPolicy: 'budgeted-v1' as const };
    const created = createGame(input);
    if (created.status !== 'accepted') throw new Error('TEST_ONLY deferred creation refused');
    await first.store.commitGame(a, {
      gameId: input.id,
      expectedRevision: null,
      commitId: input.commandId,
      snapshot: created.nextState,
      events: created.events,
    });
    let state = await persist(first.store, a, created.nextState, {
      type: 'set-allocation',
      method: 'manual',
      allocation: input.players.map((player, index) => ({
        playerId: player.id,
        roleId: index === 0 ? 'role-later' : 'idle',
      })),
    });
    state = await persist(first.store, a, state, { type: 'start-game' });
    const at = new Date(Date.parse(state.updatedAt) + 1_000).toISOString();
    state = await persist(first.store, a, state, {
      type: 'record-intent',
      intent: {
        id: 'TEST_ONLY_DEFERRED_INTENT',
        phaseInstanceId: state.phase!.id,
        actorPlayerId: 'p1',
        abilityId: 'later',
        declaredTargets: ['p4'],
        submittedAt: at,
        ruleRefs: [],
      },
    });
    state = await persist(first.store, a, state, { type: 'resolve-phase' });
    expect(state.deferredEffects).toHaveLength(3);
    expect(state.resources[0]!.uses).toBe(1);
    const pending = state;
    const pendingBackup = await first.store.exportBackup(
      { kind: 'game', session: a, gameId: state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY portable deferred phrase' },
    );
    const newer = {
      ...scenario,
      version: '2.0.0',
      roles: scenario.roles.map((role) => ({
        ...role,
        abilities: role.abilities.map((ability) => ({
          ...ability,
          effects: ability.effects.map((effect) =>
            effect.kind === 'defer' ? { ...effect, afterTransitions: 99 } : effect,
          ),
        })),
      })),
    };
    await first.store.put(a, 'scenarios', `${newer.id}@${newer.version}`, newer, { expectedRevision: null });
    expect(state.scenario.version).toBe('1.0.0');
    expect(state.deferredEffects!.map((job) => job.duePhaseNumber)).toEqual([2, 2, 2]);
    const leftRequest = envelope(state, { type: 'advance-phase', nextPhaseId: 'day' }, '-left');
    const rightRequest = envelope(state, { type: 'advance-phase', nextPhaseId: 'day' }, '-right');
    const left = executeCommand(state, leftRequest),
      right = executeCommand(state, rightRequest);
    if (left.status !== 'accepted' || right.status !== 'accepted')
      throw new Error('TEST_ONLY boundary planning refused');
    const results = await Promise.allSettled([
      first.store.commitGame(a, {
        gameId: state.id,
        expectedRevision: state.revision,
        commitId: leftRequest.commandId,
        snapshot: left.nextState,
        events: left.events,
      }),
      second.store.commitGame(b, {
        gameId: state.id,
        expectedRevision: state.revision,
        commitId: rightRequest.commandId,
        snapshot: right.nextState,
        events: right.events,
      }),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.find((result) => result.status === 'rejected')).toMatchObject({
      reason: { code: 'REVISION_CONFLICT' },
    });
    const saved = (await first.store.read<GameState>(a, 'games', state.id))!.value;
    const journal = await readAllGameEvents(first.store, a, state.id);
    expect(journal.filter((event) => event.type === 'phase.advanced')).toHaveLength(1);
    expect(saved.players[3]).toMatchObject({ status: 'eliminated', teamId: 'opposition' });
    expect(saved.deferredResolution!.boundary!.effects.map((effect) => effect.status)).toEqual([
      'applied',
      'applied',
      'applied',
    ]);
    expect(saved.observations).toHaveLength(1);
    expect(saved.observations[0]!.fact).toMatchObject({ kind: 'team', teamId: 'opposition' });
    expect(saved.resources[0]!.uses).toBe(1);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: saved });
    const publicText = JSON.stringify(projectPublicGame(saved));
    expect(publicText).not.toMatch(
      /deferred|sourcePolicy|targetPolicy|observation|TEST_ONLY_DEFERRED|SECRET_/,
    );
    expect(projectPublicGame(saved).players[3]!.status).toBe('alive');
    const staged = await first.store.stageImport(pendingBackup, {
      passphrase: 'TEST_ONLY portable deferred phrase',
    });
    const restored = await first.store.restoreImport(staged, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored deferred phrase' },
    });
    const restoredId = restored[0]!.id;
    expect(restoredId).not.toBe(a.workspaceId);
    first.store.close();
    const reopened = (await makeStore({ ...callbacks, name: first.name })).store;
    const imported = await reopened.unlockWorkspace(restoredId, 'TEST_ONLY restored deferred phrase');
    const recovered = (await reopened.read<GameState>(imported, 'games', state.id))!.value;
    expect(recovered).toEqual(pending);
    expect(replayGame(null, await reopened.readGameEvents<GameEvent>(imported, state.id))).toEqual({
      valid: true,
      state: pending,
    });
    const resumed = await persist(reopened, imported, recovered, {
      type: 'advance-phase',
      nextPhaseId: 'day',
    });
    expect(resumed.deferredResolution).toEqual(saved.deferredResolution);
    expect(resumed.players).toEqual(saved.players);
    expect(resumed.resources).toEqual(saved.resources);
    expect(resumed.observations).toEqual(saved.observations);
    expect(replayGame(null, await reopened.readGameEvents<GameEvent>(imported, state.id))).toEqual({
      valid: true,
      state: resumed,
    });
    const completedBackup = await reopened.exportBackup(
      { kind: 'game', session: imported, gameId: state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY completed deferred phrase' },
    );
    const completeStage = await reopened.stageImport(completedBackup, {
      passphrase: 'TEST_ONLY completed deferred phrase',
    });
    expect(completeStage.summary).toMatchObject({
      version: 2,
      encrypted: true,
      compression: 'gzip',
      workspaceCount: 1,
      gameCount: 1,
    });
    reopened.releaseImport(completeStage);
  });
});
