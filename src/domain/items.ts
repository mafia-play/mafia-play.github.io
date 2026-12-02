import { issue, LIMITS, validTimestamp } from './safety';
import type { EngineIssue, GameCommand, GameEventType, GamePosition, GameState, ItemLot } from './types';

export type ItemCommand = Extract<
  GameCommand,
  { type: 'create-item' | 'transfer-item' | 'consume-item' | 'revoke-item' }
>;
type ItemPlan =
  | { readonly status: 'accepted'; readonly position: GamePosition; readonly eventType: GameEventType }
  | { readonly status: 'rejected' | 'needs-ruling'; readonly issues: readonly EngineIssue[] };

const refusal = (code: string): ItemPlan => ({ status: 'rejected', issues: [issue(code)] });

/** Reasoned host bookkeeping only. Definitions do not grant executable powers. */
export function planItemCommand(
  state: GameState,
  position: GamePosition,
  command: ItemCommand,
  at: string,
): ItemPlan {
  if (!['active', 'paused'].includes(state.lifecycle)) return refusal('GAME_NOT_RUNNING');
  if (!command.reason.trim()) return refusal('REASON_REQUIRED');
  const registry = state.scenario.items;
  if (!registry) return refusal('ITEM_REGISTRY_REQUIRED');
  if (!state.scenario.requiredCapabilities.includes('item-ownership.v1'))
    return { status: 'needs-ruling', issues: [issue('ITEM_CAPABILITY_REQUIRED', undefined, 'needs-ruling')] };
  const lots = state.inventory?.lots ?? [];
  if (registry.definitions.length + lots.length + state.players.length > LIMITS.evaluationSteps)
    return refusal('RESOLUTION_BUDGET');
  const sequence = state.lastSequence + 1;
  if (command.type === 'create-item') {
    if (lots.length >= LIMITS.itemLots) return refusal('ITEM_LOT_LIMIT');
    if (!registry.definitions.some((definition) => definition.id === command.itemId))
      return refusal('ITEM_UNKNOWN');
    if (!state.players.some((player) => player.id === command.ownerPlayerId))
      return refusal('UNKNOWN_PLAYER');
    const id = `item:${sequence}:0`;
    if (lots.some((lot) => lot.id === id)) return refusal('ITEM_PROOF');
    const lot: ItemLot = {
      id,
      itemId: command.itemId,
      ownerPlayerId: command.ownerPlayerId,
      createdQuantity: command.quantity,
      quantity: command.quantity,
      state: 'held',
      createdSequence: sequence,
      createdAt: at,
      updatedSequence: sequence,
      updatedAt: at,
    };
    return {
      status: 'accepted',
      position: { ...position, inventory: { version: 1, lots: [...lots, lot] } },
      eventType: 'item.created',
    };
  }
  const lot = lots.find((entry) => entry.id === command.itemInstanceId);
  if (!lot) return refusal('ITEM_LOT_NOT_FOUND');
  const claimedOwner = command.type === 'transfer-item' ? command.fromPlayerId : command.ownerPlayerId;
  if (lot.ownerPlayerId !== claimedOwner) return refusal('ITEM_OWNER_MISMATCH');
  if (lot.state !== 'held') return refusal('ITEM_NOT_HELD');
  let changed: ItemLot = { ...lot, updatedSequence: sequence, updatedAt: at };
  let eventType: GameEventType;
  if (command.type === 'transfer-item') {
    if (command.toPlayerId === lot.ownerPlayerId) return refusal('ITEM_OWNER_UNCHANGED');
    if (!state.players.some((player) => player.id === command.toPlayerId)) return refusal('UNKNOWN_PLAYER');
    changed = { ...changed, ownerPlayerId: command.toPlayerId };
    eventType = 'item.transferred';
  } else if (command.type === 'consume-item') {
    if (command.quantity > lot.quantity) return refusal('ITEM_QUANTITY');
    const quantity = lot.quantity - command.quantity;
    changed = { ...changed, quantity, state: quantity === 0 ? 'consumed' : 'held' };
    eventType = 'item.consumed';
  } else {
    changed = { ...changed, state: 'revoked' };
    eventType = 'item.revoked';
  }
  return {
    status: 'accepted',
    position: {
      ...position,
      inventory: { version: 1, lots: lots.map((entry) => (entry.id === lot.id ? changed : entry)) },
    },
    eventType,
  };
}

export function itemPositionIssues(
  position: GamePosition,
  context: Pick<GameState, 'scenario' | 'lastSequence' | 'createdAt' | 'updatedAt'>,
): EngineIssue[] {
  if (position.inventory === undefined) return [];
  const issues: EngineIssue[] = [];
  const fail = (code = 'ITEM_PROOF', index?: number): void => {
    issues.push(issue(code, index === undefined ? ['inventory'] : ['inventory', 'lots', index]));
  };
  if (!context.scenario.items) fail('ITEM_REGISTRY_REQUIRED');
  if (!context.scenario.requiredCapabilities.includes('item-ownership.v1')) fail('ITEM_CAPABILITY_REQUIRED');
  if (!position.phase || position.lifecycle === 'setup' || position.archivedFrom === 'setup') fail();
  const definitions = new Set(context.scenario.items?.definitions.map((definition) => definition.id) ?? []);
  const players = new Set(position.players.map((player) => player.id));
  const ids = new Set<string>();
  const operations = new Map<number, { lotId: string; at: string }>();
  let previousCreated = 0;
  for (const [index, lot] of position.inventory.lots.entries()) {
    if (!definitions.has(lot.itemId)) fail('ITEM_UNKNOWN', index);
    if (!players.has(lot.ownerPlayerId)) fail('UNKNOWN_PLAYER', index);
    if (
      ids.has(lot.id) ||
      lot.id !== `item:${lot.createdSequence}:0` ||
      lot.createdSequence <= previousCreated ||
      lot.updatedSequence < lot.createdSequence ||
      lot.updatedSequence > context.lastSequence ||
      lot.quantity > lot.createdQuantity ||
      (lot.state === 'consumed' ? lot.quantity !== 0 : lot.quantity === 0) ||
      !validTimestamp(lot.createdAt) ||
      !validTimestamp(lot.updatedAt) ||
      lot.createdAt < context.createdAt ||
      lot.updatedAt > context.updatedAt ||
      lot.createdAt > lot.updatedAt ||
      (lot.createdSequence === lot.updatedSequence &&
        (lot.createdAt !== lot.updatedAt || lot.state !== 'held' || lot.quantity !== lot.createdQuantity))
    )
      fail('ITEM_PROOF', index);
    ids.add(lot.id);
    previousCreated = lot.createdSequence;
    for (const [sequence, at] of [
      [lot.createdSequence, lot.createdAt],
      [lot.updatedSequence, lot.updatedAt],
    ] as const) {
      const prior = operations.get(sequence);
      if (prior && (prior.lotId !== lot.id || prior.at !== at)) fail('ITEM_PROOF', index);
      operations.set(sequence, { lotId: lot.id, at });
    }
  }
  let previousAt = context.createdAt;
  for (const [, operation] of [...operations.entries()].sort(([left], [right]) => left - right)) {
    if (operation.at < previousAt) fail();
    previousAt = operation.at;
  }
  return issues;
}
