import { describe, expect, it } from 'vitest';
import { createGame, evaluateWin, executeCommand, projectPublicGame, replayGame } from '../../src/domain';
import type { GameCommand, GameEvent, GameState } from '../../src/domain';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { aggregateStatistics, deriveTimeline } from '../../src/app/statistics';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import type { LocalStore, WorkspaceSession } from '../../src/storage';
import { envelope } from '../domain/fixtures';
import { individualInput, individualRule } from '../domain/individual-winner-fixtures';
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
  if (result.status !== 'accepted')
    throw new Error(`TEST_ONLY individual winner command refused: ${command.type}`);
  await store.commitGame(session, {
    gameId: state.id,
    expectedRevision: result.baseRevision,
    commitId: request.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  return result.nextState;
}

describe('individual winners through app validation and durable history', () => {
  it('commits one CAS winner, keeps pinned rules and restores encrypted compressed data with correct statistics', async () => {
    const first = await makeStore(callbacks);
    const second = await makeStore({ ...callbacks, name: first.name });
    const a = await first.store.createWorkspace({
      label: 'TEST_ONLY individual winner storage',
      protection: { mode: 'plain' },
    });
    const b = await second.store.unlockWorkspace(a.workspaceId);
    const input = individualInput([
      individualRule({ winnerPlayers: { roleIds: ['observer'], teamIds: ['town'], statuses: ['alive'] } }),
    ]);
    const created = createGame(input);
    if (created.status !== 'accepted') throw new Error('TEST_ONLY individual creation refused');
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
        roleId: index === 0 ? 'observer' : index === 3 ? 'opponent' : 'ordinary',
      })),
    });
    state = await apply(first.store, a, state, { type: 'start-game' });
    const newer = {
      ...input.scenario,
      version: '2.0.0',
      winRules: [
        individualRule({ winnerPlayers: { roleIds: ['opponent'], teamIds: null, statuses: ['alive'] } }),
      ],
    };
    await first.store.put(a, 'scenarios', `${newer.id}@${newer.version}`, newer, { expectedRevision: null });
    expect(state.scenario.version).toBe('1.0.0');
    const selected = evaluateWin(state);
    if (selected.status !== 'resolved') throw new Error('TEST_ONLY individual outcome missing');
    expect(selected.outcome.winnerPlayerIds).toEqual(['p1']);
    const publicBefore = projectPublicGame(state);
    expect(publicBefore.outcome).toBeNull();
    const leftRequest = envelope(state, { type: 'finish-game', outcome: selected.outcome }, '-left');
    const rightRequest = envelope(state, { type: 'finish-game', outcome: selected.outcome }, '-right');
    const left = executeCommand(state, leftRequest),
      right = executeCommand(state, rightRequest);
    if (left.status !== 'accepted' || right.status !== 'accepted')
      throw new Error('TEST_ONLY individual finish refused');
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
    const events = await readAllGameEvents(first.store, a, state.id);
    expect(events.filter((event) => event.type === 'game.finished')).toHaveLength(1);
    expect(replayGame(null, events)).toEqual({ valid: true, state: saved.value });
    const publicAfter = projectPublicGame(saved.value);
    expect(publicAfter.outcome!.winnerPlayerIds).toEqual(['p1']);
    expect(JSON.stringify(publicAfter)).not.toMatch(
      /winnerPlayers|roleIds|teamIds|TEST_ONLY_PRIVATE|TEST_ONLY_PERSONAL_WIN|SECRET_/,
    );
    const timeline = deriveTimeline(saved.value, events, saved.value.updatedAt);
    expect(timeline.status).toBe('known');
    if (timeline.status !== 'known') throw new Error('TEST_ONLY timeline unavailable');
    const stats = aggregateStatistics([timeline.value]);
    expect(stats.players.find((player) => player.id === 'p1')).toMatchObject({
      explicitIndividualWins: 1,
      winningTeamMembership: 0,
    });
    expect(stats.scenarios[0]).toMatchObject({ completed: 1, manual: 0 });
    const backup = await first.store.exportBackup(
      { kind: 'game', session: a, gameId: state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY portable individual phrase' },
    );
    const staged = await first.store.stageImport(backup, {
      passphrase: 'TEST_ONLY portable individual phrase',
    });
    const restored = await first.store.restoreImport(staged, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored individual phrase' },
    });
    const restoredId = restored[0]!.id;
    expect(restoredId).not.toBe(a.workspaceId);
    first.store.close();
    const reopened = (await makeStore({ ...callbacks, name: first.name })).store;
    const imported = await reopened.unlockWorkspace(restoredId, 'TEST_ONLY restored individual phrase');
    const recovered = (await reopened.read<GameState>(imported, 'games', state.id))!;
    const journal = await reopened.readGameEvents<GameEvent>(imported, state.id);
    expect(recovered.value).toEqual(saved.value);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: saved.value });
  });
});
