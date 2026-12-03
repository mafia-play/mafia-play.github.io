import type { ManualRoleAssignment } from './manualAllocation';

export interface ManualAssignmentDraft {
  scenarioKey: string;
  counts: Record<string, number>;
  playerIds: string[];
  assignments: ManualRoleAssignment[];
}

const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/u;
const unsafeKeys = new Set(['__proto__', 'constructor', 'prototype']);
const snapshotKeys = ['scenarioKey', 'counts', 'playerIds', 'assignments'];
const validId = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 128 && identifier.test(value);
const validScenarioKey = (value: unknown): value is string => {
  if (typeof value !== 'string' || value.length > 289) return false;
  const separator = value.indexOf('@');
  const version = value.slice(separator + 1);
  return (
    separator > 0 && validId(value.slice(0, separator)) && version.length > 0 && [...version].length <= 80
  );
};

function dataRecord(value: unknown, maximumKeys: number): Map<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return null;
  const keys = Object.getOwnPropertyNames(value);
  if (keys.length > maximumKeys || Object.getOwnPropertySymbols(value).length) return null;
  const fields = new Map<string, unknown>();
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!;
    if (unsafeKeys.has(key) || !descriptor.enumerable || !('value' in descriptor)) return null;
    fields.set(key, descriptor.value);
  }
  return fields;
}

function dataArray(value: unknown, maximumLength: number): unknown[] | null {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
  if (
    value.length > maximumLength ||
    Object.getOwnPropertyNames(value).length !== value.length + 1 ||
    Object.getOwnPropertySymbols(value).length
  )
    return null;
  const items: unknown[] = [];
  for (let index = 0; index < value.length; index++) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor?.enumerable || !('value' in descriptor)) return null;
    items.push(descriptor.value);
  }
  return items;
}

function roleCounts(value: unknown): Map<string, number> | null {
  const fields = dataRecord(value, 500);
  if (!fields) return null;
  const counts = new Map<string, number>();
  let total = 0;
  for (const [id, count] of fields) {
    if (
      !validId(id) ||
      typeof count !== 'number' ||
      !Number.isSafeInteger(count) ||
      count < 0 ||
      count > 1000
    )
      return null;
    total += count;
    if (total > 1000) return null;
    counts.set(id, count);
  }
  return counts;
}

function metadataPlayerIds(value: unknown): string[] | null {
  const ids = dataArray(value, 1000);
  return ids && ids.every(validId) && new Set(ids).size === ids.length ? ids : null;
}

function currentPlayerIds(value: unknown): string[] | null {
  const players = dataArray(value, 1000);
  if (!players) return null;
  const ids: string[] = [];
  for (const player of players) {
    if (!player || typeof player !== 'object' || Array.isArray(player)) return null;
    const prototype = Object.getPrototypeOf(player);
    const descriptor = Object.getOwnPropertyDescriptor(player, 'id');
    if (
      (prototype !== Object.prototype && prototype !== null) ||
      !descriptor?.enumerable ||
      !('value' in descriptor) ||
      !validId(descriptor.value)
    )
      return null;
    ids.push(descriptor.value);
  }
  return new Set(ids).size === ids.length ? ids : null;
}

function assignmentRows(value: unknown): ManualRoleAssignment[] | null {
  const rows = dataArray(value, 1000);
  if (!rows) return null;
  const assignments: ManualRoleAssignment[] = [];
  const playerIds = new Set<string>();
  for (const row of rows) {
    const fields = dataRecord(row, 2);
    if (!fields || fields.size !== 2 || !fields.has('playerId') || !fields.has('roleId')) return null;
    const playerId = fields.get('playerId');
    const roleId = fields.get('roleId');
    if (
      !validId(playerId) ||
      (roleId !== null && roleId !== '' && !validId(roleId)) ||
      playerIds.has(playerId)
    )
      return null;
    playerIds.add(playerId);
    assignments.push({ playerId, roleId: roleId as string | null });
  }
  return assignments;
}

export function validManualAssignmentDraft(value: unknown): value is ManualAssignmentDraft {
  try {
    const fields = dataRecord(value, snapshotKeys.length);
    return (
      !!fields &&
      fields.size === snapshotKeys.length &&
      snapshotKeys.every((key) => fields.has(key)) &&
      validScenarioKey(fields.get('scenarioKey')) &&
      roleCounts(fields.get('counts')) !== null &&
      metadataPlayerIds(fields.get('playerIds')) !== null &&
      assignmentRows(fields.get('assignments')) !== null
    );
  } catch {
    return false;
  }
}

export function createManualAssignmentDraft(
  scenarioKey: string,
  players: readonly { id: string }[],
  counts: Readonly<Record<string, number>>,
  assignments: readonly ManualRoleAssignment[] = [],
): ManualAssignmentDraft {
  try {
    const playerIds = currentPlayerIds(players);
    const copies = roleCounts(counts);
    const rows = assignmentRows(assignments);
    if (validScenarioKey(scenarioKey) && playerIds && copies && rows)
      return { scenarioKey, counts: Object.fromEntries(copies), playerIds, assignments: rows };
  } catch {
    // Invalid caller data never produces a partially captured setup.
  }
  throw new Error('INVALID_MANUAL_ASSIGNMENT_DRAFT');
}

/** Compare setup metadata only. Complete allocation validity is checked separately. */
export function manualAssignmentMatches(
  snapshot: ManualAssignmentDraft,
  scenarioKey: string,
  players: readonly { id: string }[],
  counts: Readonly<Record<string, number>>,
): boolean {
  try {
    if (!validManualAssignmentDraft(snapshot) || snapshot.scenarioKey !== scenarioKey) return false;
    const playerIds = currentPlayerIds(players);
    const copies = roleCounts(counts);
    if (!playerIds || !copies || playerIds.length !== snapshot.playerIds.length) return false;
    const recordedIds = new Set(snapshot.playerIds);
    if (!playerIds.every((id) => recordedIds.has(id))) return false;
    const recorded = [...roleCounts(snapshot.counts)!].filter(([, count]) => count > 0);
    const current = [...copies].filter(([, count]) => count > 0);
    return recorded.length === current.length && recorded.every(([id, count]) => copies.get(id) === count);
  } catch {
    return false;
  }
}
