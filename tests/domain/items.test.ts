import { describe, expect, it } from 'vitest';
import {
  createGame,
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  validateEvent,
  validateGameState,
  validateScenario,
} from '../../src/domain';
import type { GameCommand, GameState, ItemDefinition, ItemLot, ScenarioDefinition } from '../../src/domain';
import { clone, envelope, run } from './fixtures';
import { itemDefinition, itemGame, itemInput, mintItem } from './item-fixtures';

const lot = (state: GameState) => state.inventory!.lots[0]!;
const reason = 'TEST_ONLY_PRIVATE_ITEM_REASON';
const consume = (amount: number, ownerPlayerId = 'p1', itemInstanceId = 'item:4:0'): GameCommand => ({
  type: 'consume-item',
  itemInstanceId,
  ownerPlayerId,
  quantity: amount,
  reason,
});

describe('explicit private item ownership', () => {
  it('creates one bounded lot without changing players, powers, phase or public state', () => {
    const before = itemGame();
    expect(before.inventory).toBeUndefined();
    const created = mintItem(before);
    expect(created.state.inventory).toEqual({
      version: 1,
      lots: [
        {
          id: 'item:4:0',
          itemId: 'TEST_ONLY_ITEM',
          ownerPlayerId: 'p1',
          createdQuantity: 7,
          quantity: 7,
          state: 'held',
          createdSequence: 4,
          createdAt: created.event.at,
          updatedSequence: 4,
          updatedAt: created.event.at,
        },
      ],
    });
    expect(created.event).toMatchObject({
      type: 'item.created',
      disclosure: { audience: 'moderator' },
      payload: { command: { reason: 'TEST_ONLY_PRIVATE_CREATION_REASON' } },
    });
    expect(created.state.players).toEqual(before.players);
    expect(created.state.resources).toEqual(before.resources);
    expect(created.state.phase).toEqual(before.phase);
    expect(created.state.publicState).toEqual(before.publicState);
    expect(before.inventory).toBeUndefined();
  });

  it('conserves a whole remaining lot through partial use, transfer and final use', () => {
    const created = mintItem();
    const partial = run(created.state, consume(2));
    expect(lot(partial.state)).toMatchObject({
      quantity: 5,
      createdQuantity: 7,
      state: 'held',
      ownerPlayerId: 'p1',
    });
    const transferred = run(partial.state, {
      type: 'transfer-item',
      itemInstanceId: 'item:4:0',
      fromPlayerId: 'p1',
      toPlayerId: 'p2',
      reason,
    });
    expect(lot(transferred.state)).toEqual({
      ...lot(partial.state),
      ownerPlayerId: 'p2',
      updatedSequence: 6,
      updatedAt: transferred.event.at,
    });
    const exhausted = run(transferred.state, consume(5, 'p2'));
    expect(lot(exhausted.state)).toMatchObject({
      id: 'item:4:0',
      createdSequence: 4,
      createdAt: created.event.at,
      createdQuantity: 7,
      quantity: 0,
      state: 'consumed',
      ownerPlayerId: 'p2',
      updatedSequence: 7,
    });
    expect(exhausted.state.inventory!.lots).toHaveLength(1);
    expect(replayGame(created.state, [partial.event, transferred.event, exhausted.event])).toEqual({
      valid: true,
      state: exhausted.state,
    });
  });

  it('retains revoked remainder, original creation facts and last owner without granting it again', () => {
    const created = mintItem();
    const partial = run(created.state, consume(2));
    const revoked = run(partial.state, {
      type: 'revoke-item',
      itemInstanceId: 'item:4:0',
      ownerPlayerId: 'p1',
      reason,
    });
    expect(lot(revoked.state)).toMatchObject({
      state: 'revoked',
      quantity: 5,
      createdQuantity: 7,
      createdAt: created.event.at,
      createdSequence: 4,
      ownerPlayerId: 'p1',
    });
    expect(revoked.state.inventory!.lots).toHaveLength(1);
    expect(revoked.event.type).toBe('item.revoked');
  });

  it('keeps separately created lots separate even for one owner and definition', () => {
    const first = mintItem();
    const second = mintItem(first.state, 3);
    expect(second.state.inventory!.lots.map((entry) => [entry.id, entry.quantity])).toEqual([
      ['item:4:0', 7],
      ['item:5:0', 3],
    ]);
  });

  it('uses a new creation identity on an undo branch and keeps an ordinary redo identity', () => {
    const first = mintItem();
    const undone = run(first.state, { type: 'undo-command' });
    expect(undone.state.inventory).toBeUndefined();
    const redone = run(undone.state, { type: 'redo-command' });
    expect(redone.state.inventory).toEqual(first.state.inventory);
    const branch = mintItem(undone.state, 2, 'p2');
    expect(lot(branch.state)).toMatchObject({ id: 'item:6:0', ownerPlayerId: 'p2', quantity: 2 });
    expect(lot(branch.state).id).not.toBe(lot(first.state).id);
    expect(replayGame(itemGame(), [first.event, undone.event, branch.event])).toEqual({
      valid: true,
      state: branch.state,
    });
  });

  it('undoes and redoes transfer, partial consumption and revocation as whole private positions', () => {
    const base = mintItem().state;
    const changes: GameCommand[] = [
      { type: 'transfer-item', itemInstanceId: lot(base).id, fromPlayerId: 'p1', toPlayerId: 'p2', reason },
      consume(2, 'p2'),
      { type: 'revoke-item', itemInstanceId: lot(base).id, ownerPlayerId: 'p2', reason },
    ];
    let state = base;
    for (const command of changes) {
      const before = state.inventory;
      const changed = run(state, command);
      const undone = run(changed.state, { type: 'undo-command' });
      expect(undone.state.inventory).toEqual(before);
      const redone = run(undone.state, { type: 'redo-command' });
      expect(redone.state.inventory).toEqual(changed.state.inventory);
      expect(replayGame(state, [changed.event, undone.event, redone.event])).toEqual({
        valid: true,
        state: redone.state,
      });
      state = redone.state;
    }
  });

  it('keeps inventory independent of death, role/team/rights changes and phase progression', () => {
    let state = mintItem().state;
    const original = state.inventory;
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_ITEM_OWNER_CHANGE',
      issueCodes: [],
      reason,
      effects: [
        { kind: 'set-status', playerId: 'p1', status: 'eliminated' },
        { kind: 'set-role', playerId: 'p1', roleId: 'ordinary' },
        { kind: 'set-team', playerId: 'p1', teamId: 'independent' },
        {
          kind: 'set-rights',
          playerId: 'p1',
          rights: { maySpeak: false, mayVote: false, mayAct: false, mayBeTargeted: false },
        },
      ],
      resolvesPhase: true,
    }).state;
    expect(state.inventory).toEqual(original);
    state = run(state, { type: 'announce-phase-result', text: 'TEST_ONLY_PUBLIC_PHASE' }).state;
    expect(executeCommand(state, envelope(state, { type: 'undo-command' })).status).toBe('rejected');
    state = run(state, { type: 'advance-phase', nextPhaseId: 'day' }).state;
    expect(state.inventory).toEqual(original);
    state = run(state, {
      type: 'transfer-item',
      itemInstanceId: 'item:4:0',
      fromPlayerId: 'p1',
      toPlayerId: 'p4',
      reason,
    }).state;
    expect(lot(state)).toMatchObject({ ownerPlayerId: 'p4', quantity: 7 });
  });

  it('allows explicit dead/inactive recipients and paused bookkeeping without an item power rule', () => {
    let state = itemGame();
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_RECIPIENT_STATUS',
      issueCodes: [],
      reason,
      effects: [
        { kind: 'set-status', playerId: 'p2', status: 'inactive' },
        { kind: 'set-status', playerId: 'p3', status: 'eliminated' },
      ],
      resolvesPhase: false,
    }).state;
    state = run(state, { type: 'pause-game' }).state;
    state = mintItem(state, 1, 'p2').state;
    state = run(state, {
      type: 'transfer-item',
      itemInstanceId: lot(state).id,
      fromPlayerId: 'p2',
      toPlayerId: 'p3',
      reason,
    }).state;
    expect(lot(state)).toMatchObject({ ownerPlayerId: 'p3', quantity: 1 });
  });

  it('does not project definitions, owners, reasons or inventory on public or private role cards', () => {
    const before = itemGame();
    let state = mintItem(before).state;
    state = run(state, {
      type: 'transfer-item',
      itemInstanceId: 'item:4:0',
      fromPlayerId: 'p1',
      toPlayerId: 'p2',
      reason,
    }).state;
    const publicView = projectPublicGame(state);
    expect(publicView).toEqual(projectPublicGame(before));
    expect(JSON.stringify(publicView)).not.toMatch(/TEST_ONLY|inventory|item:|ownerPlayerId|createdQuantity/);
    expect(projectPrivateRole(state, 'p2')).toEqual(projectPrivateRole(before, 'p2'));
    expect(JSON.stringify(projectPrivateRole(state, 'p2'))).not.toMatch(/TEST_ONLY_ITEM|inventory|item:/);
  });

  it('preserves no-item semantics with capability alone and an explicitly empty registry', () => {
    const state = itemGame();
    const { items: _registry, ...legacyScenario } = state.scenario;
    const capabilityOnly = { ...state, scenario: legacyScenario, undoStack: [], redoStack: [] };
    expect(validateGameState(capabilityOnly).valid).toBe(true);
    expect(
      executeCommand(
        capabilityOnly,
        envelope(capabilityOnly, {
          type: 'create-item',
          itemId: 'TEST_ONLY_ITEM',
          ownerPlayerId: 'p1',
          quantity: 1,
          reason,
        }),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'ITEM_REGISTRY_REQUIRED' }] });
    const empty = {
      ...state,
      scenario: { ...state.scenario, items: { version: 1 as const, definitions: [] } },
      undoStack: [],
      redoStack: [],
    };
    expect(validateScenario(empty.scenario)).toMatchObject({ valid: true, executable: true });
    expect(empty.inventory).toBeUndefined();
    expect(
      executeCommand(
        empty,
        envelope(empty, {
          type: 'create-item',
          itemId: 'TEST_ONLY_ITEM',
          ownerPlayerId: 'p1',
          quantity: 1,
          reason,
        }),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'ITEM_UNKNOWN' }] });
  });

  it('keeps registry without capability readable but refuses all item operations', () => {
    const state = itemGame(false);
    expect(validateScenario(state.scenario)).toMatchObject({
      valid: true,
      executable: false,
      issues: expect.arrayContaining([expect.objectContaining({ code: 'MECHANIC_CAPABILITY_REQUIRED' })]),
    });
    const before = clone(state);
    expect(
      executeCommand(
        state,
        envelope(state, {
          type: 'create-item',
          itemId: 'TEST_ONLY_ITEM',
          ownerPlayerId: 'p1',
          quantity: 1,
          reason,
        }),
      ),
    ).toMatchObject({ status: 'needs-ruling', issues: [{ code: 'ITEM_CAPABILITY_REQUIRED' }] });
    expect(state).toEqual(before);
  });

  it.each([
    { type: 'create-item', itemId: 'missing', ownerPlayerId: 'p1', quantity: 1, reason },
    { type: 'create-item', itemId: 'TEST_ONLY_ITEM', ownerPlayerId: 'missing', quantity: 1, reason },
    { type: 'transfer-item', itemInstanceId: 'missing', fromPlayerId: 'p1', toPlayerId: 'p2', reason },
    { type: 'transfer-item', itemInstanceId: 'item:4:0', fromPlayerId: 'p2', toPlayerId: 'p3', reason },
    { type: 'transfer-item', itemInstanceId: 'item:4:0', fromPlayerId: 'p1', toPlayerId: 'missing', reason },
    { type: 'transfer-item', itemInstanceId: 'item:4:0', fromPlayerId: 'p1', toPlayerId: 'p1', reason },
    { type: 'consume-item', itemInstanceId: 'item:4:0', ownerPlayerId: 'p2', quantity: 1, reason },
    { type: 'consume-item', itemInstanceId: 'item:4:0', ownerPlayerId: 'p1', quantity: 8, reason },
    { type: 'revoke-item', itemInstanceId: 'item:4:0', ownerPlayerId: 'p2', reason },
  ] as GameCommand[])('refuses invalid bookkeeping atomically', (command) => {
    const state = mintItem().state;
    const before = clone(state);
    expect(executeCommand(state, envelope(state, command)).status).toBe('rejected');
    expect(state).toEqual(before);
  });

  it.each(['create-item', 'transfer-item', 'consume-item', 'revoke-item'] as const)(
    'requires a private reason for %s',
    (type) => {
      const state = mintItem().state;
      const commands: Record<typeof type, GameCommand> = {
        'create-item': {
          type: 'create-item',
          itemId: 'TEST_ONLY_ITEM',
          ownerPlayerId: 'p1',
          quantity: 1,
          reason: ' ',
        },
        'transfer-item': {
          type: 'transfer-item',
          itemInstanceId: 'item:4:0',
          fromPlayerId: 'p1',
          toPlayerId: 'p2',
          reason: ' ',
        },
        'consume-item': {
          type: 'consume-item',
          itemInstanceId: 'item:4:0',
          ownerPlayerId: 'p1',
          quantity: 1,
          reason: ' ',
        },
        'revoke-item': { type: 'revoke-item', itemInstanceId: 'item:4:0', ownerPlayerId: 'p1', reason: ' ' },
      };
      expect(executeCommand(state, envelope(state, commands[type]))).toMatchObject({
        status: 'rejected',
        issues: [{ code: 'REASON_REQUIRED' }],
      });
    },
  );

  it.each(['consumed', 'revoked'] as const)(
    'keeps a %s lot inactive for every later operation',
    (stateName) => {
      let state = mintItem().state;
      state = run(
        state,
        stateName === 'consumed'
          ? consume(7)
          : { type: 'revoke-item', itemInstanceId: 'item:4:0', ownerPlayerId: 'p1', reason },
      ).state;
      for (const command of [
        consume(1),
        { type: 'transfer-item', itemInstanceId: 'item:4:0', fromPlayerId: 'p1', toPlayerId: 'p2', reason },
        { type: 'revoke-item', itemInstanceId: 'item:4:0', ownerPlayerId: 'p1', reason },
      ] as GameCommand[]) {
        const before = clone(state);
        expect(executeCommand(state, envelope(state, command))).toMatchObject({
          status: 'rejected',
          issues: [{ code: 'ITEM_NOT_HELD' }],
        });
        expect(state).toEqual(before);
      }
    },
  );

  it.each([0, -1, 10001, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid creation/consumption quantity %s',
    (quantity) => {
      const state = mintItem().state;
      expect(
        executeCommand(
          state,
          envelope(state, {
            type: 'create-item',
            itemId: 'TEST_ONLY_ITEM',
            ownerPlayerId: 'p1',
            quantity,
            reason,
          }),
        ).status,
      ).toBe('rejected');
      expect(executeCommand(state, envelope(state, consume(quantity))).status).toBe('rejected');
    },
  );

  it('accepts the exact quantity ceiling and refuses a caller-selected item identity', () => {
    const created = mintItem(itemGame(), 10000);
    expect(lot(created.state).quantity).toBe(10000);
    const forged = {
      type: 'create-item' as const,
      itemId: 'TEST_ONLY_ITEM',
      ownerPlayerId: 'p1',
      quantity: 1,
      reason,
      itemInstanceId: 'item:1:0',
    };
    expect(executeCommand(created.state, envelope(created.state, forged)).status).toBe('rejected');
  });

  it('refuses setup, finished and archived mutation and keeps retained inventory inert', () => {
    const setup = createGame(itemInput());
    if (setup.status !== 'accepted') throw new Error('TEST_ONLY setup refused');
    const create: GameCommand = {
      type: 'create-item',
      itemId: 'TEST_ONLY_ITEM',
      ownerPlayerId: 'p1',
      quantity: 1,
      reason,
    };
    expect(executeCommand(setup.nextState, envelope(setup.nextState, create))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'GAME_NOT_RUNNING' }],
    });
    const base = mintItem().state;
    const archived = run(base, { type: 'archive-game' }).state;
    const finished = run(base, {
      type: 'finish-game',
      outcome: {
        kind: 'cancelled',
        winnerPlayerIds: [],
        winnerTeamIds: [],
        basis: 'manual',
        reason,
        ruleRefs: [],
      },
    }).state;
    for (const stopped of [archived, finished]) {
      expect(stopped.inventory).toEqual(base.inventory);
      for (const command of [
        create,
        consume(1),
        { type: 'revoke-item', itemInstanceId: 'item:4:0', ownerPlayerId: 'p1', reason },
      ] as GameCommand[])
        expect(executeCommand(stopped, envelope(stopped, command)).status).toBe('rejected');
    }
  });

  it('rejects stale writers and an outdated declared owner after a valid transfer', () => {
    const base = mintItem().state;
    const request = envelope(base, consume(1));
    const changed = run(base, {
      type: 'transfer-item',
      itemInstanceId: 'item:4:0',
      fromPlayerId: 'p1',
      toPlayerId: 'p2',
      reason,
    }).state;
    expect(executeCommand(changed, request)).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'STALE_REVISION' }],
    });
    expect(executeCommand(changed, envelope(changed, consume(1)))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'ITEM_OWNER_MISMATCH' }],
    });
    expect(lot(changed).quantity).toBe(7);
  });

  it.each([
    (scenario: ScenarioDefinition) => {
      (scenario.items as unknown as { version: number }).version = 2;
    },
    (scenario: ScenarioDefinition) => {
      (scenario.items!.definitions as ItemDefinition[]).push(itemDefinition());
    },
    (scenario: ScenarioDefinition) => {
      (scenario.items!.definitions[0] as unknown as { id: string }).id = '';
    },
    (scenario: ScenarioDefinition) => {
      (scenario.items!.definitions[0] as unknown as { script: unknown }).script = () => true;
    },
  ])('rejects malformed, duplicate or active item definitions', (mutate) => {
    const scenario = clone(itemInput().scenario);
    mutate(scenario);
    expect(validateScenario(scenario).valid).toBe(false);
  });

  it.each([
    (entry: ItemLot) => {
      (entry as { id: string }).id = 'item:99:0';
    },
    (entry: ItemLot) => {
      (entry as { itemId: string }).itemId = 'missing';
    },
    (entry: ItemLot) => {
      (entry as { ownerPlayerId: string }).ownerPlayerId = 'missing';
    },
    (entry: ItemLot) => {
      (entry as { quantity: number }).quantity = 8;
    },
    (entry: ItemLot) => {
      (entry as { quantity: number }).quantity = 0;
    },
    (entry: ItemLot) => {
      (entry as { state: string }).state = 'consumed';
    },
    (entry: ItemLot) => {
      (entry as { state: string }).state = 'revoked';
    },
    (entry: ItemLot) => {
      (entry as { quantity: number }).quantity = 6;
    },
    (entry: ItemLot) => {
      (entry as { updatedSequence: number }).updatedSequence = 3;
    },
    (entry: ItemLot) => {
      (entry as { createdAt: string }).createdAt = '2020-01-01T00:00:00.000Z';
    },
    (entry: ItemLot) => {
      (entry as { updatedAt: string }).updatedAt = '2099-01-01T00:00:00.000Z';
    },
  ])('rejects malformed or forged lot snapshots', (mutate) => {
    const state = clone(mintItem().state);
    mutate(lot(state));
    expect(validateGameState({ ...state, undoStack: [], redoStack: [] }).valid).toBe(false);
  });

  it('rejects duplicate/reordered lots, invalid ownership opt-in and setup inventory', () => {
    const base = mintItem().state;
    const second = mintItem(base).state;
    const duplicate = {
      ...base,
      inventory: { version: 1 as const, lots: [lot(base), lot(base)] },
      undoStack: [],
      redoStack: [],
    };
    expect(validateGameState(duplicate).valid).toBe(false);
    expect(
      validateGameState({
        ...second,
        inventory: { version: 1, lots: [...second.inventory!.lots].reverse() },
        undoStack: [],
        redoStack: [],
      }).valid,
    ).toBe(false);
    expect(
      validateGameState({
        ...base,
        scenario: {
          ...base.scenario,
          requiredCapabilities: base.scenario.requiredCapabilities.filter((id) => id !== 'item-ownership.v1'),
        },
        undoStack: [],
        redoStack: [],
      }).valid,
    ).toBe(false);
    const input = createGame(itemInput());
    if (input.status !== 'accepted') throw new Error('TEST_ONLY setup refused');
    expect(
      validateGameState({
        ...input.nextState,
        inventory: base.inventory,
        updatedAt: base.updatedAt,
        lastSequence: base.lastSequence,
      }).valid,
    ).toBe(false);
  });

  it('counts inactive lots toward the exact retained-ledger ceiling', () => {
    const base = itemGame();
    const lots: ItemLot[] = Array.from({ length: 1000 }, (_, index) => {
      const sequence = index * 2 + 4;
      const at = new Date(Date.parse(base.createdAt) + sequence * 1_000).toISOString();
      return {
        id: `item:${sequence}:0`,
        itemId: 'TEST_ONLY_ITEM',
        ownerPlayerId: 'p1',
        createdQuantity: 1,
        quantity: 1,
        state: 'revoked',
        createdSequence: sequence,
        createdAt: at,
        updatedSequence: sequence + 1,
        updatedAt: new Date(Date.parse(at) + 1_000).toISOString(),
      };
    });
    const full = {
      ...base,
      lastSequence: 2003,
      updatedAt: lots[999]!.updatedAt,
      inventory: { version: 1 as const, lots },
      undoStack: [],
      redoStack: [],
    };
    expect(validateGameState(full).valid).toBe(true);
    const before = clone(full);
    expect(
      executeCommand(
        full,
        envelope(full, {
          type: 'create-item',
          itemId: 'TEST_ONLY_ITEM',
          ownerPlayerId: 'p1',
          quantity: 1,
          reason,
        }),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'ITEM_LOT_LIMIT' }] });
    expect(full).toEqual(before);
    expect(validateGameState({ ...full, inventory: { version: 1, lots: [...lots, lots[0]] } }).valid).toBe(
      false,
    );
  });

  it('requires complete replay for quantity conservation and binds item event type to command', () => {
    const base = mintItem().state;
    const used = run(base, consume(2));
    const forged = clone(used.event);
    const position = forged.payload.position as unknown as GameState;
    (position.inventory!.lots[0] as { quantity: number }).quantity = 6;
    expect(
      validateGameState({ ...used.state, inventory: position.inventory, undoStack: [], redoStack: [] }).valid,
    ).toBe(true);
    expect(replayGame(base, [forged]).valid).toBe(false);
    expect(replayGame(base, [used.event])).toEqual({ valid: true, state: used.state });
    const wrongType = { ...used.event, type: 'item.transferred' as const };
    expect(validateEvent(wrongType)).toMatchObject({
      valid: false,
      issues: [{ code: 'EVENT_ITEM_COMMAND' }],
    });
  });
});
