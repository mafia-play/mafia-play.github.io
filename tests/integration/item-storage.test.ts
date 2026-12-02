import { describe, expect, it } from 'vitest';
import {
  createGame,
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  validateGameState,
} from '../../src/domain';
import type { GameCommand, GameEvent, GameState, ItemLot } from '../../src/domain';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import type { LocalStore, WorkspaceSession } from '../../src/storage';
import { envelope } from '../domain/fixtures';
import { itemInput } from '../domain/item-fixtures';
import { makeStore } from '../storage/helpers';
import { canonicalJson } from '../../src/storage/json';
import { sha256 } from '../../src/storage/crypto';

const callbacks = {
  validateDocument,
  validateEvent: validateStoredEvent,
  validateGameHistory: validateHistory,
};
const reason = 'TEST_ONLY_PRIVATE_STORED_ITEM_REASON';
async function persist(
  store: LocalStore,
  session: WorkspaceSession,
  state: GameState,
  command: GameCommand,
): Promise<GameState> {
  const request = envelope(state, command);
  const result = executeCommand(state, request);
  if (result.status !== 'accepted') throw new Error(`TEST_ONLY stored item command refused: ${command.type}`);
  await store.commitGame(session, {
    gameId: state.id,
    expectedRevision: state.revision,
    commitId: request.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  return result.nextState;
}

describe('item inventory through CAS and encrypted storage', () => {
  it('conserves the last unit across competing commits and restores pinned inventory before resumed consumption', async () => {
    const first = await makeStore(callbacks);
    const second = await makeStore({ ...callbacks, name: first.name });
    const a = await first.store.createWorkspace({
      label: 'TEST_ONLY item inventory',
      protection: { mode: 'plain' },
    });
    const b = await second.store.unlockWorkspace(a.workspaceId);
    const input = itemInput();
    const created = createGame(input);
    if (created.status !== 'accepted') throw new Error('TEST_ONLY stored item game refused');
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
        roleId: index === 0 ? 'observer' : index === 3 ? 'opponent' : 'ordinary',
      })),
    });
    state = await persist(first.store, a, state, { type: 'start-game' });
    const initialPublic = projectPublicGame(state);
    const initialCard = projectPrivateRole(state, 'p2');
    state = await persist(first.store, a, state, {
      type: 'create-item',
      itemId: 'TEST_ONLY_ITEM',
      ownerPlayerId: 'p1',
      quantity: 2,
      reason,
    });
    state = await persist(first.store, a, state, {
      type: 'consume-item',
      itemInstanceId: 'item:4:0',
      ownerPlayerId: 'p1',
      quantity: 1,
      reason,
    });
    state = await persist(first.store, a, state, {
      type: 'transfer-item',
      itemInstanceId: 'item:4:0',
      fromPlayerId: 'p1',
      toPlayerId: 'p2',
      reason,
    });
    state = await persist(first.store, a, state, {
      type: 'create-item',
      itemId: 'TEST_ONLY_ITEM',
      ownerPlayerId: 'p3',
      quantity: 4,
      reason,
    });
    state = await persist(first.store, a, state, {
      type: 'revoke-item',
      itemInstanceId: 'item:7:0',
      ownerPlayerId: 'p3',
      reason,
    });
    const pending = state;
    expect(
      pending.inventory!.lots.map((lot) => [lot.id, lot.quantity, lot.state, lot.ownerPlayerId]),
    ).toEqual([
      ['item:4:0', 1, 'held', 'p2'],
      ['item:7:0', 4, 'revoked', 'p3'],
    ]);
    const newer = {
      ...input.scenario,
      version: '2.0.0',
      items: {
        version: 1 as const,
        definitions: input.scenario.items!.definitions.map((definition) => ({
          ...definition,
          name: { fa: 'TEST_ONLY کاتالوگ تازه', en: 'TEST_ONLY_NEWER_ITEM_NAME' },
        })),
      },
    };
    await first.store.put(a, 'scenarios', `${newer.id}@${newer.version}`, newer, { expectedRevision: null });
    expect(pending.scenario.items!.definitions[0]!.name.en).toBe('TEST_ONLY_PRIVATE_ITEM_NAME');
    const backup = await first.store.exportBackup(
      { kind: 'game', session: a, gameId: state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY portable inventory phrase' },
    );
    const command: GameCommand = {
      type: 'consume-item',
      itemInstanceId: 'item:4:0',
      ownerPlayerId: 'p2',
      quantity: 1,
      reason,
    };
    const leftRequest = envelope(state, command, '-left'),
      rightRequest = envelope(state, command, '-right');
    const left = executeCommand(state, leftRequest),
      right = executeCommand(state, rightRequest);
    if (left.status !== 'accepted' || right.status !== 'accepted')
      throw new Error('TEST_ONLY competing item plan refused');
    const outcomes = await Promise.allSettled([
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
    expect(outcomes.filter((outcome) => outcome.status === 'fulfilled')).toHaveLength(1);
    expect(outcomes.find((outcome) => outcome.status === 'rejected')).toMatchObject({
      reason: { code: 'REVISION_CONFLICT' },
    });
    const saved = (await first.store.read<GameState>(a, 'games', state.id))!.value;
    expect(saved.inventory!.lots.map((lot) => [lot.quantity, lot.state])).toEqual([
      [0, 'consumed'],
      [4, 'revoked'],
    ]);
    const journal = await readAllGameEvents(first.store, a, state.id);
    expect(journal.filter((event) => event.type === 'item.consumed')).toHaveLength(2);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: saved });
    expect(projectPublicGame(saved)).toEqual(initialPublic);
    expect(projectPrivateRole(saved, 'p2')).toEqual(initialCard);
    expect(JSON.stringify(projectPublicGame(saved))).not.toMatch(
      /inventory|item:|TEST_ONLY_ITEM|ownerPlayerId|TEST_ONLY_PRIVATE_STORED/,
    );
    const stage = await first.store.stageImport(backup, {
      passphrase: 'TEST_ONLY portable inventory phrase',
    });
    const restored = await first.store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored inventory phrase' },
    });
    const restoredId = restored[0]!.id;
    expect(restoredId).not.toBe(a.workspaceId);
    first.store.close();
    const reopened = (await makeStore({ ...callbacks, name: first.name })).store;
    const imported = await reopened.unlockWorkspace(restoredId, 'TEST_ONLY restored inventory phrase');
    const recovered = (await reopened.read<GameState>(imported, 'games', state.id))!.value;
    expect(recovered).toEqual(pending);
    expect(replayGame(null, await reopened.readGameEvents<GameEvent>(imported, state.id))).toEqual({
      valid: true,
      state: pending,
    });
    const resumed = await persist(reopened, imported, recovered, command);
    expect(resumed.inventory).toEqual(saved.inventory);
    expect(replayGame(null, await reopened.readGameEvents<GameEvent>(imported, state.id))).toEqual({
      valid: true,
      state: resumed,
    });
    const completed = await reopened.exportBackup(
      { kind: 'game', session: imported, gameId: state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY completed inventory phrase' },
    );
    const completedStage = await reopened.stageImport(completed, {
      passphrase: 'TEST_ONLY completed inventory phrase',
    });
    expect(completedStage.summary).toMatchObject({
      version: 2,
      encrypted: true,
      compression: 'gzip',
      gameCount: 1,
    });
    reopened.releaseImport(completedStage);
  });

  it('rejects a checksummed forged remainder at import without writing history or snapshot', async () => {
    const context = await makeStore(callbacks);
    const session = await context.store.createWorkspace({
      label: 'TEST_ONLY forged inventory',
      protection: { mode: 'plain' },
    });
    const input = itemInput();
    const created = createGame(input);
    if (created.status !== 'accepted') throw new Error('TEST_ONLY item creation refused');
    await context.store.commitGame(session, {
      gameId: input.id,
      expectedRevision: null,
      commitId: input.commandId,
      snapshot: created.nextState,
      events: created.events,
    });
    let state = await persist(context.store, session, created.nextState, {
      type: 'set-allocation',
      method: 'manual',
      allocation: input.players.map((player) => ({ playerId: player.id, roleId: 'ordinary' })),
    });
    state = await persist(context.store, session, state, { type: 'start-game' });
    state = await persist(context.store, session, state, {
      type: 'create-item',
      itemId: 'TEST_ONLY_ITEM',
      ownerPlayerId: 'p1',
      quantity: 7,
      reason,
    });
    state = await persist(context.store, session, state, {
      type: 'consume-item',
      itemInstanceId: 'item:4:0',
      ownerPlayerId: 'p1',
      quantity: 2,
      reason,
    });
    const backup = await context.store.exportBackup({ kind: 'game', session, gameId: state.id });
    const forged = JSON.parse(await backup.text());
    const snapshot = forged.payload.workspaces[0].documents[0].value as GameState;
    (snapshot.inventory!.lots[0] as { quantity: number }).quantity = 6;
    const inventory = snapshot.inventory!;
    const checkpoint = snapshot.undoStack.at(-1)!;
    (checkpoint.after as { inventory: { version: 1; lots: readonly ItemLot[] } }).inventory = inventory;
    const last = (forged.payload.workspaces[0].events as GameEvent[]).at(-1)!;
    (last.payload.position as unknown as { inventory: typeof inventory }).inventory = inventory;
    expect(validateGameState(snapshot).valid).toBe(true);
    const { checksum: _checksum, ...header } = forged;
    const malicious = JSON.stringify({
      ...header,
      checksum: { name: 'SHA-256', value: await sha256(canonicalJson(header)) },
    });
    await expect(context.store.stageImport(malicious)).rejects.toMatchObject({ code: 'INVALID_DATA' });
    expect((await context.store.read<GameState>(session, 'games', state.id))!.value).toEqual(state);
    expect(await context.store.readGameEvents<GameEvent>(session, state.id)).toHaveLength(5);
    expect(await context.store.listWorkspaces()).toHaveLength(1);
  });
});
