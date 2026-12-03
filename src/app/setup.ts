import type { AllocationEntry, PlayerInput, ScenarioDefinition } from '../domain/types';
import { shuffle } from './utilities';

export function setupRouteKey(
  copyId?: string,
  favoriteId?: string,
  task?: 'distributor',
  groupId?: string,
): string {
  if (copyId) return `copy:${copyId}`;
  if (favoriteId) return `favorite:${favoriteId}`;
  if (groupId) return `group:${groupId}`;
  return task ? `task:${task}` : 'new';
}

export function setupDraftId(
  copyId?: string,
  favoriteId?: string,
  task?: 'distributor',
  groupId?: string,
): string {
  if (copyId) return `draft.setup-v2.copy.${copyId}`;
  if (favoriteId) return `draft.setup-v2.favorite.${favoriteId}`;
  if (groupId) return `draft.setup-v2.group.${groupId}`;
  return task ? `draft.task.setup.${task}` : 'draft.setup-v2.new';
}

export function legacySetupDraftId(
  copyId?: string,
  favoriteId?: string,
  task?: 'distributor',
  groupId?: string,
): string | null {
  if (copyId) return `draft.setup.${copyId}`;
  if (favoriteId) return `draft.setup.favorite.${favoriteId}`;
  if (groupId) return null;
  return task ? null : 'draft.setup.new';
}

export function makeAllocation(
  players: readonly PlayerInput[],
  counts: Readonly<Record<string, number>>,
  method: 'random' | 'ordered',
): AllocationEntry[] {
  const entries = Object.entries(counts);
  let total = 0;
  for (const [, count] of entries) {
    if (!Number.isSafeInteger(count) || count < 0 || count > 1000) throw new Error('INVALID_ROLE_COUNT');
    total += count;
  }
  if (total !== players.length) throw new Error('DECK_SIZE_MISMATCH');
  const deck = entries.flatMap(([roleId, count]) => Array<string>(count).fill(roleId));
  const assigned = method === 'random' ? shuffle(deck) : deck;
  return players.map((player, index) => ({ playerId: player.id, roleId: assigned[index] }));
}

export function defaultCounts(scenario: ScenarioDefinition, count: number): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const role of scenario.roles) counts[role.id] = 0;
  // This is a blank user composition. It makes no claim of game balance.
  if (scenario.roles[0]) counts[scenario.roles[0].id] = count;
  return counts;
}

export function countRoles(allocation: readonly { roleId: string | null }[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const player of allocation)
    if (player.roleId) counts[player.roleId] = (counts[player.roleId] || 0) + 1;
  return counts;
}

/** Swap named players, preserving every card in a pinned standard deck. */
export function swapAllocation(
  players: readonly { id: string; roleId: string | null }[],
  firstId: string,
  secondId: string,
): AllocationEntry[] {
  const first = players.find((player) => player.id === firstId),
    second = players.find((player) => player.id === secondId);
  if (!first || !second || firstId === secondId || players.some((player) => !player.roleId))
    throw new Error('INVALID_ROLE_SWAP');
  return players.map((player) => ({
    playerId: player.id,
    roleId: (player.id === firstId ? second.roleId : player.id === secondId ? first.roleId : player.roleId)!,
  }));
}
