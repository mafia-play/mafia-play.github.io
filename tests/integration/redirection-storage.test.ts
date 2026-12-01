import { describe, expect, it } from 'vitest';
import { createGame, executeCommand, projectPublicGame, replayGame } from '../../src/domain';
import type { GameCommand, GameEvent, GameState } from '../../src/domain';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import type { LocalStore, WorkspaceSession } from '../../src/storage';
import { createInput, envelope } from '../domain/fixtures';
import { redirectInstaller, redirectionGame } from '../domain/redirection-fixtures';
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
  if (result.status !== 'accepted') throw new Error(`Synthetic redirect command refused: ${command.type}`);
  await store.commitGame(session, {
    gameId: state.id,
    expectedRevision: result.baseRevision,
    commitId: request.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  return result.nextState;
}
function intent(
  state: GameState,
  actorPlayerId: string,
  abilityId: string,
  declaredTargets: readonly string[],
): GameCommand {
  return {
    type: 'record-intent',
    intent: {
      id: `intent:1:${actorPlayerId}:${abilityId}`,
      phaseInstanceId: state.phase!.id,
      actorPlayerId,
      abilityId,
      declaredTargets,
      submittedAt: new Date(Date.parse(state.updatedAt) + 1000).toISOString(),
      ruleRefs: [],
    },
  };
}

describe('redirect persistence, CAS and portable recovery', () => {
  it('commits one concurrent resolution and restores the complete private routing proof', async () => {
    const first = await makeStore(callbacks);
    const second = await makeStore({ ...callbacks, name: first.name });
    const a = await first.store.createWorkspace({
      label: 'Synthetic redirect storage',
      protection: { mode: 'plain' },
    });
    const b = await second.store.unlockWorkspace(a.workspaceId);
    const scenario = redirectionGame([
      redirectInstaller(),
      { id: 'inspect', effects: [{ kind: 'observe', target: 'selected', observation: 'team' }] },
    ]).scenario;
    const input = { ...createInput(8), scenario };
    const created = createGame(input);
    if (created.status !== 'accepted') throw new Error('Synthetic redirect creation refused');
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
        roleId: index === 0 ? 'role-route' : index === 1 ? 'role-inspect' : 'idle',
      })),
    });
    state = await apply(first.store, a, state, { type: 'start-game' });
    const publicBefore = projectPublicGame(state);
    state = await apply(first.store, a, state, intent(state, 'p1', 'route', ['p6', 'p7']));
    state = await apply(first.store, a, state, intent(state, 'p2', 'inspect', ['p6']));
    const leftRequest = envelope(state, { type: 'resolve-phase' }, '-left');
    const rightRequest = envelope(state, { type: 'resolve-phase' }, '-right');
    const left = executeCommand(state, leftRequest),
      right = executeCommand(state, rightRequest);
    if (left.status !== 'accepted' || right.status !== 'accepted')
      throw new Error('Synthetic redirect planning refused');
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
    expect(saved.value.observations[0]!.subjectPlayerId).toBe('p7');
    expect(
      saved.value.phaseResolution!.effects.find((effect) => effect.effectKind === 'routing')!
        .effectiveTargets,
    ).toEqual(['p7']);
    expect(projectPublicGame(saved.value)).toEqual(publicBefore);
    const journal = await readAllGameEvents(first.store, a, state.id);
    expect(journal.filter((event) => event.type === 'phase.resolved')).toHaveLength(1);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: saved.value });
    const backup = await first.store.exportBackup(
      { kind: 'game', session: a, gameId: state.id },
      { compression: 'gzip', passphrase: 'synthetic portable routing phrase' },
    );
    const staged = await first.store.stageImport(backup, { passphrase: 'synthetic portable routing phrase' });
    const restored = await first.store.restoreImport(staged, { protection: { mode: 'plain' } });
    const imported = await first.store.unlockWorkspace(restored[0]!.id);
    expect(imported.workspaceId).not.toBe(a.workspaceId);
    const recovered = (await first.store.read<GameState>(imported, 'games', state.id))!;
    const events = await first.store.readGameEvents<GameEvent>(imported, state.id);
    expect(recovered.value).toEqual(saved.value);
    expect(replayGame(null, events)).toEqual({ valid: true, state: saved.value });
  });
});
