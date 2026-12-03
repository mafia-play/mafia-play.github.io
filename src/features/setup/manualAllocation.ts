import { APP_RECORD_LIMITS } from '../../app/validation';
import type { AllocationEntry, PlayerInput } from '../../domain/types';

export interface ManualRoleAssignment {
  readonly playerId: string;
  readonly roleId: string | null;
}

export type ManualAllocationIssue =
  | { readonly code: 'PLAYER_LIMIT'; readonly count: number; readonly limit: number }
  | { readonly code: 'INVALID_PLAYER_ID'; readonly index: number }
  | { readonly code: 'DUPLICATE_PLAYER_ID'; readonly playerId: string }
  | { readonly code: 'ROLE_LIMIT'; readonly count: number; readonly limit: number }
  | { readonly code: 'INVALID_ROLE_COUNT'; readonly roleId: string }
  | { readonly code: 'DECK_SIZE_MISMATCH'; readonly expected: number; readonly actual: number }
  | { readonly code: 'ASSIGNMENT_LIMIT'; readonly count: number; readonly limit: number }
  | { readonly code: 'INVALID_ASSIGNMENT'; readonly index: number }
  | { readonly code: 'STALE_PLAYER_ASSIGNMENT'; readonly playerId: string }
  | { readonly code: 'DUPLICATE_ASSIGNMENT'; readonly playerId: string }
  | { readonly code: 'INCOMPLETE_ASSIGNMENT'; readonly playerId: string }
  | { readonly code: 'UNKNOWN_ROLE'; readonly playerId: string; readonly roleId: string }
  | {
      readonly code: 'ROLE_COUNT_MISMATCH';
      readonly roleId: string;
      readonly expected: number;
      readonly actual: number;
    };

export type ManualAllocationResult =
  | { readonly ok: true; readonly allocation: readonly AllocationEntry[] }
  | { readonly ok: false; readonly issue: ManualAllocationIssue };

const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/u;

function validId(value: unknown): value is string {
  return typeof value === 'string' && value.length <= APP_RECORD_LIMITS.id && identifier.test(value);
}

function refused(issue: ManualAllocationIssue): ManualAllocationResult {
  return { ok: false, issue };
}

function allocate(
  players: readonly PlayerInput[],
  counts: Readonly<Record<string, number>>,
  assignments: readonly ManualRoleAssignment[],
  fillMissing: boolean,
): ManualAllocationResult {
  if (!players.length || players.length > APP_RECORD_LIMITS.players)
    return refused({ code: 'PLAYER_LIMIT', count: players.length, limit: APP_RECORD_LIMITS.players });
  const playerIds = new Set<string>();
  for (let index = 0; index < players.length; index++) {
    const id = players[index]?.id;
    if (!validId(id)) return refused({ code: 'INVALID_PLAYER_ID', index });
    if (playerIds.has(id)) return refused({ code: 'DUPLICATE_PLAYER_ID', playerId: id });
    playerIds.add(id);
  }

  const roles = new Map<string, number>();
  let total = 0;
  for (const roleId in counts) {
    if (!Object.hasOwn(counts, roleId)) continue;
    if (roles.size === APP_RECORD_LIMITS.roleKinds)
      return refused({ code: 'ROLE_LIMIT', count: roles.size + 1, limit: APP_RECORD_LIMITS.roleKinds });
    const copies = counts[roleId];
    if (
      !validId(roleId) ||
      !Number.isSafeInteger(copies) ||
      copies < 0 ||
      copies > APP_RECORD_LIMITS.roleCopies
    )
      return refused({ code: 'INVALID_ROLE_COUNT', roleId });
    roles.set(roleId, copies);
    total += copies;
    if (total > APP_RECORD_LIMITS.players)
      return refused({ code: 'DECK_SIZE_MISMATCH', expected: players.length, actual: total });
  }
  if (total !== players.length)
    return refused({ code: 'DECK_SIZE_MISMATCH', expected: players.length, actual: total });

  if (assignments.length > APP_RECORD_LIMITS.players)
    return refused({
      code: 'ASSIGNMENT_LIMIT',
      count: assignments.length,
      limit: APP_RECORD_LIMITS.players,
    });
  const selected = new Map<string, string | null>();
  const selectedCounts = new Map<string, number>();
  for (let index = 0; index < assignments.length; index++) {
    const assignment = assignments[index];
    if (!assignment || !validId(assignment.playerId)) return refused({ code: 'INVALID_ASSIGNMENT', index });
    const { playerId, roleId } = assignment;
    if (!playerIds.has(playerId)) return refused({ code: 'STALE_PLAYER_ASSIGNMENT', playerId });
    if (selected.has(playerId)) return refused({ code: 'DUPLICATE_ASSIGNMENT', playerId });
    if (roleId === null || roleId === '') {
      selected.set(playerId, null);
      continue;
    }
    if (typeof roleId !== 'string') return refused({ code: 'INVALID_ASSIGNMENT', index });
    const expected = roles.get(roleId);
    if (expected === undefined) return refused({ code: 'UNKNOWN_ROLE', playerId, roleId });
    const actual = (selectedCounts.get(roleId) ?? 0) + 1;
    if (actual > expected) return refused({ code: 'ROLE_COUNT_MISMATCH', roleId, expected, actual });
    selected.set(playerId, roleId);
    selectedCounts.set(roleId, actual);
  }

  // Only the explicit fill action may use unselected cards. Both loops are
  // bounded by the checked roster and role counts; no expanded deck is needed.
  const remaining = [...roles].map(([roleId, count]) => ({
    roleId,
    count: count - (selectedCounts.get(roleId) ?? 0),
  }));
  let cursor = 0;
  const allocation: AllocationEntry[] = [];
  for (const player of players) {
    let roleId = selected.get(player.id);
    if (!roleId) {
      if (!fillMissing) return refused({ code: 'INCOMPLETE_ASSIGNMENT', playerId: player.id });
      while (remaining[cursor].count === 0) cursor++;
      roleId = remaining[cursor].roleId;
      remaining[cursor].count--;
    }
    allocation.push({ playerId: player.id, roleId });
  }
  return { ok: true, allocation };
}

/** Validate every chosen card against the supplied deck without filling gaps. */
export function buildManualAllocation(
  players: readonly PlayerInput[],
  counts: Readonly<Record<string, number>>,
  assignments: readonly ManualRoleAssignment[],
): ManualAllocationResult {
  return allocate(players, counts, assignments, false);
}

/** Preserve choices, then fill in player order using the deck's own key order. */
export function fillManualAllocation(
  players: readonly PlayerInput[],
  counts: Readonly<Record<string, number>>,
  assignments: readonly ManualRoleAssignment[],
): ManualAllocationResult {
  return allocate(players, counts, assignments, true);
}
