import { describe, expect, it } from 'vitest';
import { aggregateStatistics, deriveTimeline } from '../../src/app/statistics';
import { validateDocument, validateStoredEvent, validateStoredHistory } from '../../src/app/validation';
import { createGame, executeCommand, replayGame, type GameCommand, type GameEvent } from '../../src/domain';
import type { OpenLocalStoreOptions } from '../../src/storage';
import { createInput, envelope } from '../domain/fixtures';
import { makeStore, rawDatabase } from '../storage/helpers';

const reason = 'TEST_ONLY moderator corrected two disclosed cards';
const callbacks: OpenLocalStoreOptions = {
  validateDocument,
  validateEvent: validateStoredEvent,
  validateGameHistory: validateStoredHistory,
};

function correctedJournal() {
  const created = createGame(createInput());
  if (created.status !== 'accepted') throw new Error('Synthetic creation was refused');
  let game = created.nextState;
  const events = [...created.events];
  const batches = [created];
  const command = (input: GameCommand) => {
    const result = executeCommand(game, envelope(game, input));
    if (result.status !== 'accepted') throw new Error(JSON.stringify(result));
    game = result.nextState;
    events.push(...result.events);
    batches.push(result);
  };
  command({
    type: 'set-allocation',
    method: 'ordered',
    allocation: [
      { playerId: 'p1', roleId: 'observer' },
      { playerId: 'p2', roleId: 'ordinary' },
      { playerId: 'p3', roleId: 'ordinary' },
      { playerId: 'p4', roleId: 'opponent' },
    ],
  });
  const originalGame = game;
  const originalEvents = [...events];
  command({ type: 'record-role-disclosure', playerId: 'p1' });
  command({
    type: 'correct-allocation',
    reason,
    allocation: [
      { playerId: 'p1', roleId: 'opponent' },
      { playerId: 'p2', roleId: 'ordinary' },
      { playerId: 'p3', roleId: 'ordinary' },
      { playerId: 'p4', roleId: 'observer' },
    ],
  });
  command({ type: 'record-role-disclosure', playerId: 'p1' });
  command({ type: 'start-game' });
  command({
    type: 'finish-game',
    outcome: {
      kind: 'winners',
      winnerTeamIds: ['town'],
      winnerPlayerIds: [],
      basis: 'manual',
      reason: 'TEST_ONLY recorded result',
      ruleRefs: [],
    },
  });
  return { game, events, batches, originalGame, originalEvents };
}

describe('corrected starting deals across statistics and encrypted restore', () => {
  it('counts one result and the final starting affiliations without losing the old card position', () => {
    const fixture = correctedJournal();
    const before = deriveTimeline(
      fixture.originalGame,
      fixture.originalEvents,
      fixture.originalGame.updatedAt,
    );
    const after = deriveTimeline(fixture.game, fixture.events, fixture.game.updatedAt);
    expect(before.status).toBe('known');
    expect(after.status).toBe('known');
    if (before.status !== 'known' || after.status !== 'known') throw new Error('Timeline was unknown');
    expect(after.value.compositionKey).toBe(before.value.compositionKey);
    expect(after.value.composition?.map(({ roleId, count }) => ({ roleId, count }))).toEqual([
      { roleId: 'observer', count: 1 },
      { roleId: 'opponent', count: 1 },
      { roleId: 'ordinary', count: 2 },
    ]);
    expect(after.value.players.find((player) => player.id === 'p1')).toMatchObject({
      initialRoleId: 'opponent',
      initialTeamId: 'opposition',
      teamId: 'opposition',
    });
    expect(after.value).toMatchObject({
      lifecycle: 'finished',
      activeMs: 1000,
      phases: { total: 1, days: 0, nights: 1, other: 0 },
    });
    const totals = aggregateStatistics([after.value]);
    expect(totals).toMatchObject({ completed: 1, cancelled: 0, unfinished: 0, unknownCompositions: 0 });
    expect(totals.compositions).toHaveLength(1);
    expect(totals.compositions[0]).toMatchObject({ completed: 1, activeMs: 1000, observedPhases: 1 });
    expect(fixture.originalGame.players[0]?.roleId).toBe('observer');
    expect(fixture.events[3]?.payload.previousAllocation).toEqual([
      { playerId: 'p1', roleId: 'observer' },
      { playerId: 'p2', roleId: 'ordinary' },
      { playerId: 'p3', roleId: 'ordinary' },
      { playerId: 'p4', roleId: 'opponent' },
    ]);
    expect(fixture.game.disclosures.filter((entry) => entry.kind === 'role')).toHaveLength(2);
    expect(replayGame(null, fixture.events)).toEqual({ valid: true, state: fixture.game });
  });

  it('reopens an encrypted gzip backup with both disclosures and the exact correction proof', async () => {
    const fixture = correctedJournal();
    const { store, name } = await makeStore(callbacks);
    const original = await store.createWorkspace({
      label: 'TEST_ONLY original workspace',
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY original workspace phrase' },
    });
    for (const batch of fixture.batches) {
      await store.commitGame(original, {
        gameId: fixture.game.id,
        expectedRevision: batch.nextState.revision === 1 ? null : batch.nextState.revision - 1,
        commitId: batch.events[0]!.commandId,
        snapshot: batch.nextState,
        events: batch.events,
      });
    }
    const file = await store.exportBackup(
      { kind: 'game', session: original, gameId: fixture.game.id },
      { passphrase: 'TEST_ONLY portable backup phrase', compression: 'gzip' },
    );
    expect(JSON.parse(await file.text())).toMatchObject({
      version: 2,
      mode: 'encrypted',
      compression: { name: 'gzip' },
    });
    const stage = await store.stageImport(file, { passphrase: 'TEST_ONLY portable backup phrase' });
    expect(stage.summary).toMatchObject({
      version: 2,
      encrypted: true,
      compression: 'gzip',
      gameCount: 1,
      eventCount: 7,
    });
    const restored = await store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored workspace phrase' },
    });
    expect(restored).toHaveLength(1);
    expect(restored[0]!.id).not.toBe(original.workspaceId);
    expect((await store.read(original, 'games', fixture.game.id))?.value).toEqual(fixture.game);
    const raw = await rawDatabase(name);
    const rows = (await raw.getAll('documents')).filter((row) => row.workspaceId === restored[0]!.id);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.payload?.mode === 'encrypted')).toBe(true);
    expect(JSON.stringify(rows)).not.toContain(reason);

    store.close();
    const reopened = (await makeStore({ ...callbacks, name })).store;
    const session = await reopened.unlockWorkspace(restored[0]!.id, 'TEST_ONLY restored workspace phrase');
    const snapshot = await reopened.read(session, 'games', fixture.game.id);
    const journal = await reopened.readGameEvents<GameEvent>(session, fixture.game.id);
    expect(snapshot?.value).toEqual(fixture.game);
    expect(journal).toEqual(fixture.events);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: fixture.game });
    expect(await reopened.listWorkspaces()).toHaveLength(2);
  });
});
