import { describe, expect, it, vi } from 'vitest';
import { APP_RECORD_LIMITS } from '../../src/app/validation';
import { plotkinWerewolfBase } from '../../src/data/plotkin-werewolf';
import { validateSetup } from '../../src/domain';
import type { PlayerInput } from '../../src/domain/types';
import {
  buildManualAllocation,
  fillManualAllocation,
  type ManualRoleAssignment,
} from '../../src/features/setup/manualAllocation';

const players: readonly PlayerInput[] = [
  { id: 'p1', name: 'نام یکسان' },
  { id: 'p2', name: 'نام یکسان' },
  { id: 'p3', name: 'TEST_ONLY player' },
];
const counts = { town: 2, mafia: 1, unused: 0 };
const complete: readonly ManualRoleAssignment[] = [
  { playerId: 'p3', roleId: 'town' },
  { playerId: 'p1', roleId: 'mafia' },
  { playerId: 'p2', roleId: 'town' },
];

describe('explicit manual setup allocation', () => {
  it('keeps equal display names separate and emits the current roster order', () => {
    expect(buildManualAllocation(players, counts, complete)).toEqual({
      ok: true,
      allocation: [
        { playerId: 'p1', roleId: 'mafia' },
        { playerId: 'p2', roleId: 'town' },
        { playerId: 'p3', roleId: 'town' },
      ],
    });
  });

  it.each([
    { rows: [] },
    { rows: [{ playerId: 'p1', roleId: null }] },
    { rows: [{ playerId: 'p1', roleId: '' }] },
  ] satisfies readonly { rows: readonly ManualRoleAssignment[] }[])(
    'requires an explicit choice for every player: $rows',
    ({ rows }) => {
      expect(buildManualAllocation(players, counts, rows)).toEqual({
        ok: false,
        issue: { code: 'INCOMPLETE_ASSIGNMENT', playerId: 'p1' },
      });
    },
  );

  it('names the first missing player in roster order rather than assignment order', () => {
    expect(buildManualAllocation(players, counts, [complete[0], complete[1]])).toEqual({
      ok: false,
      issue: { code: 'INCOMPLETE_ASSIGNMENT', playerId: 'p2' },
    });
  });

  it('does not discard a removed player or an outdated role even when the roster is fully assigned', () => {
    expect(
      buildManualAllocation(players, counts, [...complete, { playerId: 'removed', roleId: null }]),
    ).toEqual({ ok: false, issue: { code: 'STALE_PLAYER_ASSIGNMENT', playerId: 'removed' } });
    expect(buildManualAllocation(players, counts, [{ playerId: 'p1', roleId: 'old-role' }])).toEqual({
      ok: false,
      issue: { code: 'UNKNOWN_ROLE', playerId: 'p1', roleId: 'old-role' },
    });
  });

  it.each([buildManualAllocation, fillManualAllocation])(
    '%s refuses duplicate rows without choosing one',
    (build) => {
      expect(build(players, counts, [{ playerId: 'p1', roleId: null }, ...complete])).toEqual({
        ok: false,
        issue: { code: 'DUPLICATE_ASSIGNMENT', playerId: 'p1' },
      });
    },
  );

  it('refuses a duplicated roster ID even when the names differ', () => {
    expect(
      buildManualAllocation(
        [...players.slice(0, 2), { id: 'p1', name: 'TEST_ONLY different name' }],
        counts,
        complete,
      ),
    ).toEqual({ ok: false, issue: { code: 'DUPLICATE_PLAYER_ID', playerId: 'p1' } });
  });

  it.each(['', ' ', 'bad/id', 'a'.repeat(129), undefined])(
    'refuses invalid or missing player ID %j',
    (id) => {
      expect(
        buildManualAllocation([{ id, name: 'TEST_ONLY player' }] as readonly PlayerInput[], { town: 1 }, []),
      ).toEqual({ ok: false, issue: { code: 'INVALID_PLAYER_ID', index: 0 } });
    },
  );

  it.each([null, {}, { playerId: '' }, { playerId: 'p1' }, { playerId: 'p1', roleId: 1 }])(
    'refuses malformed assignment %j without a partial allocation',
    (row) => {
      const result = buildManualAllocation(players, counts, [
        row,
      ] as unknown as readonly ManualRoleAssignment[]);
      expect(result).toEqual({ ok: false, issue: { code: 'INVALID_ASSIGNMENT', index: 0 } });
      expect(result).not.toHaveProperty('allocation');
    },
  );

  it.each([-1, 0.5, NaN, Infinity, 1001, Number.MAX_SAFE_INTEGER + 1])(
    'refuses invalid role count %j',
    (copies) => {
      expect(buildManualAllocation(players, { town: 2, mafia: copies }, complete)).toEqual({
        ok: false,
        issue: { code: 'INVALID_ROLE_COUNT', roleId: 'mafia' },
      });
    },
  );

  it.each([
    [{ town: 0 }, 0],
    [{ town: 2 }, 2],
    [{ town: 4 }, 4],
    [{ town: 1000, mafia: 1 }, 1001],
  ] as const)('rejects a deck whose total does not equal the roster: %j', (deck, actual) => {
    expect(buildManualAllocation(players, deck, complete)).toEqual({
      ok: false,
      issue: { code: 'DECK_SIZE_MISMATCH', expected: 3, actual },
    });
  });

  it('keeps a zero-copy role known but refuses assigning it', () => {
    expect(buildManualAllocation(players, counts, [{ playerId: 'p1', roleId: 'unused' }])).toEqual({
      ok: false,
      issue: { code: 'ROLE_COUNT_MISMATCH', roleId: 'unused', expected: 0, actual: 1 },
    });
  });

  it.each([buildManualAllocation, fillManualAllocation])(
    '%s refuses too many selected copies before completion',
    (build) => {
      expect(
        build(players, counts, [
          { playerId: 'p1', roleId: 'mafia' },
          { playerId: 'p2', roleId: 'mafia' },
        ]),
      ).toEqual({
        ok: false,
        issue: { code: 'ROLE_COUNT_MISMATCH', roleId: 'mafia', expected: 1, actual: 2 },
      });
    },
  );

  it('preserves explicit special roles when filling only unselected players', () => {
    const rows = [
      { playerId: 'p3', roleId: 'mafia' },
      { playerId: 'p1', roleId: null },
    ];
    expect(fillManualAllocation(players, counts, rows)).toEqual({
      ok: true,
      allocation: [
        { playerId: 'p1', roleId: 'town' },
        { playerId: 'p2', roleId: 'town' },
        { playerId: 'p3', roleId: 'mafia' },
      ],
    });
    expect(rows).toEqual([
      { playerId: 'p3', roleId: 'mafia' },
      { playerId: 'p1', roleId: null },
    ]);
  });

  it('fills remaining cards in roster order and declared deck order without randomness', () => {
    const random = vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('TEST_ONLY unexpected random allocation');
    });
    try {
      const expected = {
        ok: true,
        allocation: [
          { playerId: 'p3', roleId: 'seer' },
          { playerId: 'p1', roleId: 'town' },
          { playerId: 'p2', roleId: 'town' },
        ],
      };
      const reordered = [players[2], players[0], players[1]];
      expect(fillManualAllocation(reordered, { empty: 0, seer: 1, town: 2 }, [])).toEqual(expected);
      expect(fillManualAllocation(reordered, { empty: 0, seer: 1, town: 2 }, [])).toEqual(expected);
      expect(random).not.toHaveBeenCalled();
    } finally {
      random.mockRestore();
    }
  });

  it.each([
    [
      { playerId: 'removed', roleId: null },
      { code: 'STALE_PLAYER_ASSIGNMENT', playerId: 'removed' },
    ],
    [
      { playerId: 'p1', roleId: 'removed-role' },
      { code: 'UNKNOWN_ROLE', playerId: 'p1', roleId: 'removed-role' },
    ],
  ] as const)('does not repair a stale choice during explicit fill: %j', (row, issue) => {
    expect(fillManualAllocation(players, counts, [row])).toEqual({ ok: false, issue });
  });

  it('treats safe IDs resembling object members as independent player and role identities', () => {
    const roster = ['constructor', 'toString', 'hasOwnProperty'].map((id) => ({
      id,
      name: 'TEST_ONLY same name',
    }));
    const deck = Object.assign(Object.create(null), { constructor: 1, toString: 1, hasOwnProperty: 1 });
    const rows = [
      { playerId: 'constructor', roleId: 'hasOwnProperty' },
      { playerId: 'toString', roleId: 'constructor' },
      { playerId: 'hasOwnProperty', roleId: 'toString' },
    ];
    expect(buildManualAllocation(roster, deck, rows)).toEqual({ ok: true, allocation: rows });
    expect(fillManualAllocation(roster, deck, rows.slice(0, 1))).toEqual({
      ok: true,
      allocation: [
        rows[0],
        { playerId: 'toString', roleId: 'constructor' },
        { playerId: 'hasOwnProperty', roleId: 'toString' },
      ],
    });
  });

  it('never accepts inherited role counts or prototype member assignments', () => {
    const inherited = Object.assign(Object.create({ toString: 1 }), { town: 3 });
    expect(fillManualAllocation(players, inherited, [{ playerId: 'p1', roleId: 'toString' }])).toEqual({
      ok: false,
      issue: { code: 'UNKNOWN_ROLE', playerId: 'p1', roleId: 'toString' },
    });
    expect(fillManualAllocation(players, inherited, [])).toEqual({
      ok: true,
      allocation: players.map(({ id }) => ({ playerId: id, roleId: 'town' })),
    });
  });

  it('accepts the exact 500-role and 1000-player resource bounds without expanding a role-copy deck', () => {
    expect(APP_RECORD_LIMITS.roleKinds).toBe(500);
    expect(APP_RECORD_LIMITS.players).toBe(1000);
    const roster = Array.from({ length: 1000 }, (_, index) => ({ id: `p${index}`, name: 'TEST_ONLY name' }));
    const deck = Object.fromEntries(Array.from({ length: 500 }, (_, index) => [`r${index}`, 2]));
    const result = fillManualAllocation(roster, deck, []);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.allocation).toHaveLength(1000);
    expect(result.allocation[0]).toEqual({ playerId: 'p0', roleId: 'r0' });
    expect(result.allocation[999]).toEqual({ playerId: 'p999', roleId: 'r499' });
    expect(buildManualAllocation(roster, deck, result.allocation)).toEqual(result);
    expect(fillManualAllocation(roster, { town: 1000 }, []).ok).toBe(true);
  });

  it('counts zero-copy definitions toward the role ceiling', () => {
    const deck = Object.fromEntries(Array.from({ length: 501 }, (_, index) => [`r${index}`, index ? 0 : 3]));
    expect(fillManualAllocation(players, deck, [])).toEqual({
      ok: false,
      issue: { code: 'ROLE_LIMIT', count: 501, limit: 500 },
    });
  });

  it.each([0, 1001])('refuses roster size %i before any assignment work', (count) => {
    const roster = Array.from({ length: count }, (_, index) => ({ id: `p${index}`, name: 'TEST_ONLY name' }));
    expect(fillManualAllocation(roster, { town: 1 }, [])).toEqual({
      ok: false,
      issue: { code: 'PLAYER_LIMIT', count, limit: 1000 },
    });
  });

  it('rejects an oversized assignment array before processing or copying its rows', () => {
    const rows = new Proxy(Array<ManualRoleAssignment>(1001), {
      get(target, property, receiver) {
        if (property === '0') throw new Error('TEST_ONLY accessed oversized assignments');
        return Reflect.get(target, property, receiver);
      },
    });
    expect(buildManualAllocation(players, counts, rows)).toEqual({
      ok: false,
      issue: { code: 'ASSIGNMENT_LIMIT', count: 1001, limit: 1000 },
    });
  });

  it('does not mutate frozen inputs or alias assignment rows on success or refusal', () => {
    const roster = Object.freeze(players.map((player) => Object.freeze({ ...player })));
    const deck = Object.freeze({ ...counts });
    const rows = Object.freeze(complete.map((row) => Object.freeze({ ...row })));
    const before = JSON.stringify({ roster, deck, rows });
    const built = buildManualAllocation(roster, deck, rows);
    expect(built.ok).toBe(true);
    if (!built.ok) return;
    for (const row of built.allocation) expect(rows).not.toContain(row);
    expect(fillManualAllocation(roster, deck, rows)).toEqual(built);
    expect(buildManualAllocation(roster, deck, rows.slice(0, 1)).ok).toBe(false);
    expect(JSON.stringify({ roster, deck, rows })).toBe(before);
  });

  it('preserves the chosen Standard multiset for domain setup validation', () => {
    const roster = Array.from({ length: 6 }, (_, index) => ({
      id: `p${index}`,
      name: `TEST_ONLY player ${index}`,
    }));
    const result = fillManualAllocation(roster, { werewolf: 2, seer: 1, villager: 3 }, [
      { playerId: 'p4', roleId: 'seer' },
      { playerId: 'p1', roleId: 'werewolf' },
    ]);
    expect(result).toEqual({
      ok: true,
      allocation: [
        { playerId: 'p0', roleId: 'werewolf' },
        { playerId: 'p1', roleId: 'werewolf' },
        { playerId: 'p2', roleId: 'villager' },
        { playerId: 'p3', roleId: 'villager' },
        { playerId: 'p4', roleId: 'seer' },
        { playerId: 'p5', roleId: 'villager' },
      ],
    });
    if (!result.ok) return;
    expect(
      validateSetup(plotkinWerewolfBase, {
        mode: 'standard',
        presetId: 'base-6',
        players: roster,
        seats: roster.map(({ id }, index) => ({ playerId: id, number: index + 1 })),
        allocation: result.allocation,
      }),
    ).toEqual({ valid: true, issues: [] });
    expect(
      buildManualAllocation(roster, { werewolf: 2, seer: 1, villager: 3 }, [
        ...result.allocation.slice(0, 2),
        { playerId: 'p2', roleId: 'werewolf' },
        ...result.allocation.slice(3),
      ]),
    ).toEqual({
      ok: false,
      issue: { code: 'ROLE_COUNT_MISMATCH', roleId: 'werewolf', expected: 2, actual: 3 },
    });
  });
});
