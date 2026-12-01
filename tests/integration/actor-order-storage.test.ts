import { describe, expect, it } from 'vitest';
import { createGame, executeCommand, projectPublicGame, replayGame } from '../../src/domain';
import type { GameCommand, GameEvent, GameState } from '../../src/domain';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import type { LocalStore, WorkspaceSession } from '../../src/storage';
import { envelope } from '../domain/fixtures';
import { actorOrderInput } from '../domain/actor-order-fixtures';
import { makeStore } from '../storage/helpers';

const callbacks = {
  validateDocument,
  validateEvent: validateStoredEvent,
  validateGameHistory: validateHistory,
};
async function apply(
  store: LocalStore,
  session: WorkspaceSession,
  state: GameState,
  command: GameCommand,
): Promise<GameState> {
  const request = envelope(state, command);
  const result = executeCommand(state, request);
  if (result.status !== 'accepted') throw new Error(`Synthetic actor-order command refused: ${command.type}`);
  await store.commitGame(session, {
    gameId: state.id,
    expectedRevision: result.baseRevision,
    commitId: request.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  return result.nextState;
}
function intent(state: GameState, actorPlayerId: string, target: string): GameCommand {
  return {
    type: 'record-intent',
    intent: {
      id: `intent:1:${actorPlayerId}:inspect`,
      phaseInstanceId: state.phase!.id,
      actorPlayerId,
      abilityId: 'inspect',
      declaredTargets: [target],
      submittedAt: new Date(Date.parse(state.updatedAt) + 1000).toISOString(),
      ruleRefs: [],
    },
  };
}

describe('shared actor order through durable application boundaries', () => {
  it('commits one ordered resolution and preserves seats/resources through encrypted restore and reopen', async () => {
    const first = await makeStore(callbacks);
    const second = await makeStore({ ...callbacks, name: first.name });
    const a = await first.store.createWorkspace({
      label: 'Synthetic shared actors',
      protection: { mode: 'plain' },
    });
    const b = await second.store.unlockWorkspace(a.workspaceId);
    const input = actorOrderInput(
      [
        {
          id: 'inspect',
          effects: [{ kind: 'observe', observation: 'team', target: 'selected' }],
          maxUses: 1,
        },
      ],
      {
        order: 'seat-ascending',
        seats: [
          { number: 2, playerId: 'p1' },
          { number: 1, playerId: 'p2' },
          { number: 3, playerId: 'p3' },
          { number: 4, playerId: 'p4' },
        ],
      },
    );
    const created = createGame(input);
    if (created.status !== 'accepted') throw new Error('Synthetic actor-order creation refused');
    await first.store.commitGame(a, {
      gameId: input.id,
      expectedRevision: null,
      commitId: input.commandId,
      snapshot: created.nextState,
      events: created.events,
    });
    let state = await apply(first.store, a, created.nextState, {
      type: 'set-allocation',
      method: 'manual',
      allocation: created.nextState.players.map((player, index) => ({
        playerId: player.id,
        roleId: index < 2 ? 'role-inspect' : 'idle',
      })),
    });
    state = await apply(first.store, a, state, { type: 'start-game' });
    const publicBefore = projectPublicGame(state);
    state = await apply(first.store, a, state, intent(state, 'p1', 'p3'));
    state = await apply(first.store, a, state, intent(state, 'p2', 'p4'));
    const leftRequest = envelope(state, { type: 'resolve-phase' }, '-left');
    const rightRequest = envelope(state, { type: 'resolve-phase' }, '-right');
    const left = executeCommand(state, leftRequest),
      right = executeCommand(state, rightRequest);
    if (left.status !== 'accepted' || right.status !== 'accepted')
      throw new Error('Synthetic shared actor resolution refused');
    const attempts = await Promise.allSettled([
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
    expect(attempts.filter((attempt) => attempt.status === 'fulfilled')).toHaveLength(1);
    expect(attempts.find((attempt) => attempt.status === 'rejected')).toMatchObject({
      reason: { code: 'REVISION_CONFLICT' },
    });
    const saved = (await first.store.read<GameState>(a, 'games', state.id))!;
    expect(saved.value.observations.map((observation) => observation.playerId)).toEqual(['p2', 'p1']);
    expect(
      saved.value.resources
        .filter((resource) => resource.abilityId === 'inspect')
        .map((resource) => resource.uses),
    ).toEqual([1, 1]);
    expect(projectPublicGame(saved.value)).toEqual(publicBefore);
    const journal = await readAllGameEvents(first.store, a, state.id);
    expect(journal.filter((event) => event.type === 'phase.resolved')).toHaveLength(1);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: saved.value });
    const backup = await first.store.exportBackup(
      { kind: 'game', session: a, gameId: state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY_BACKUP_PASSPHRASE' },
    );
    const staged = await first.store.stageImport(backup, { passphrase: 'TEST_ONLY_BACKUP_PASSPHRASE' });
    const restored = await first.store.restoreImport(staged, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY_WORKSPACE_PASSPHRASE' },
    });
    const restoredId = restored[0]!.id;
    expect(restoredId).not.toBe(a.workspaceId);
    first.store.close();
    const reopened = (await makeStore({ ...callbacks, name: first.name })).store;
    const imported = await reopened.unlockWorkspace(restoredId, 'TEST_ONLY_WORKSPACE_PASSPHRASE');
    const recovered = (await reopened.read<GameState>(imported, 'games', state.id))!;
    const events = await reopened.readGameEvents<GameEvent>(imported, state.id);
    expect(recovered.value).toEqual(saved.value);
    expect(replayGame(null, events)).toEqual({ valid: true, state: saved.value });
  });
});
