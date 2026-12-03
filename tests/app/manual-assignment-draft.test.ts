import { describe, expect, it, vi } from 'vitest';
import {
  createManualAssignmentDraft,
  manualAssignmentMatches,
  validManualAssignmentDraft,
  type ManualAssignmentDraft,
} from '../../src/features/setup/manualAssignmentDraft';

const players = () => [
  { id: 'TEST_ONLY_one', name: 'TEST_ONLY same name' },
  { id: 'TEST_ONLY_two', name: 'TEST_ONLY same name' },
];
const counts = () => ({ wolf: 1, town: 1, unused: 0 });
const snapshot = (): ManualAssignmentDraft =>
  createManualAssignmentDraft('TEST_ONLY_rules@1.0.0', players(), counts(), [
    { playerId: 'TEST_ONLY_one', roleId: 'wolf' },
    { playerId: 'TEST_ONLY_two', roleId: null },
  ]);

describe('manual assignment draft capture', () => {
  it('copies metadata and optional rows without generating IDs or random assignments', () => {
    const roster = players();
    const copies = counts();
    const rows = [{ playerId: roster[0].id, roleId: 'wolf' }];
    const random = vi.spyOn(Math, 'random');
    try {
      const captured = createManualAssignmentDraft('TEST_ONLY_rules@1.0.0', roster, copies, rows);
      expect(captured).toEqual({
        scenarioKey: 'TEST_ONLY_rules@1.0.0',
        counts: copies,
        playerIds: ['TEST_ONLY_one', 'TEST_ONLY_two'],
        assignments: rows,
      });
      expect(captured.counts).not.toBe(copies);
      expect(captured.assignments).not.toBe(rows);
      expect(captured.assignments[0]).not.toBe(rows[0]);
      roster[0].id = 'TEST_ONLY_changed';
      copies.wolf = 0;
      rows[0].roleId = 'town';
      expect(captured.playerIds[0]).toBe('TEST_ONLY_one');
      expect(captured.counts.wolf).toBe(1);
      expect(captured.assignments[0].roleId).toBe('wolf');
      expect(createManualAssignmentDraft('TEST_ONLY_rules@1.0.0', players(), counts()).assignments).toEqual(
        [],
      );
      expect(random).not.toHaveBeenCalled();
    } finally {
      random.mockRestore();
    }
  });

  it('accepts incomplete choices and stale structurally safe rows without repairing them', () => {
    const captured = createManualAssignmentDraft('TEST_ONLY_rules@1.0.0', players(), counts(), [
      { playerId: 'TEST_ONLY_one', roleId: '' },
      { playerId: 'TEST_ONLY_old_member', roleId: 'old_role' },
    ]);
    expect(validManualAssignmentDraft(captured)).toBe(true);
    expect(captured.assignments).toEqual([
      { playerId: 'TEST_ONLY_one', roleId: '' },
      { playerId: 'TEST_ONLY_old_member', roleId: 'old_role' },
    ]);
    expect(manualAssignmentMatches(captured, captured.scenarioKey, players(), counts())).toBe(true);
  });

  it('allows a bounded incomplete deck and Unicode version without requiring installed rules', () => {
    expect(validManualAssignmentDraft(createManualAssignmentDraft('missing@نسخه آزمایشی', [], {}))).toBe(
      true,
    );
    expect(validManualAssignmentDraft(createManualAssignmentDraft('missing@v', players(), { role: 0 }))).toBe(
      true,
    );
    const maximum = createManualAssignmentDraft(
      `${'a'.repeat(128)}@${'\u{10400}'.repeat(80)}`,
      Array.from({ length: 1000 }, (_, i) => ({ id: `p${i}` })),
      Object.fromEntries(Array.from({ length: 500 }, (_, i) => [`r${i}`, 2])),
      Array.from({ length: 1000 }, (_, i) => ({ playerId: `p${i}`, roleId: null })),
    );
    expect(validManualAssignmentDraft(maximum)).toBe(true);
  });
});

describe('manual assignment metadata comparison', () => {
  it('preserves assignments through seat reorder, name edits and zero-count key changes', () => {
    const captured = snapshot();
    const before = structuredClone(captured);
    expect(
      manualAssignmentMatches(
        captured,
        captured.scenarioKey,
        players()
          .reverse()
          .map((p) => ({ ...p, name: 'TEST_ONLY edited name' })),
        { town: 1, wolf: 1, other_zero: 0 },
      ),
    ).toBe(true);
    expect(captured).toEqual(before);
  });

  it.each([
    ['TEST_ONLY_rules@2.0.0', players(), counts()],
    ['TEST_ONLY_other_rules@1.0.0', players(), counts()],
    ['TEST_ONLY_rules@1.0.0', players().slice(0, 1), counts()],
    ['TEST_ONLY_rules@1.0.0', [{ id: 'TEST_ONLY_one' }, { id: 'TEST_ONLY_new' }], counts()],
    ['TEST_ONLY_rules@1.0.0', [{ id: 'TEST_ONLY_one' }, { id: 'TEST_ONLY_one' }], counts()],
    ['TEST_ONLY_rules@1.0.0', players(), { wolf: 2, town: 0 }],
    ['TEST_ONLY_rules@1.0.0', players(), { wolf: 1, town: 1, added: 1 }],
  ] as const)('requires review when scenario, deck or membership differs (%s)', (key, roster, copies) => {
    const captured = snapshot();
    const before = structuredClone(captured);
    expect(manualAssignmentMatches(captured, key, roster, copies)).toBe(false);
    expect(captured).toEqual(before);
  });
});

describe('manual assignment snapshot bounds and inert data', () => {
  it.each([
    { scenarioKey: 'missing_separator' },
    { scenarioKey: `rules@${'x'.repeat(81)}` },
    { scenarioKey: `${'x'.repeat(129)}@1` },
    { scenarioKey: 'rules@' },
    { playerIds: [''] },
    { playerIds: ['invalid/id'] },
    { playerIds: ['x'.repeat(129)] },
    { playerIds: ['same', 'same'] },
    { playerIds: Array.from({ length: 1001 }, (_, i) => `p${i}`) },
    { assignments: [{ playerId: 'one', roleId: 'x'.repeat(129) }] },
    {
      assignments: [
        { playerId: 'one', roleId: null },
        { playerId: 'one', roleId: '' },
      ],
    },
    { assignments: [{ playerId: 'one' }] },
    { assignments: [{ playerId: 'one', roleId: null, extra: true }] },
    { assignments: Array.from({ length: 1001 }, (_, i) => ({ playerId: `p${i}`, roleId: null })) },
    { counts: { role: -1 } },
    { counts: { role: 0.5 } },
    { counts: { role: 1001 } },
    { counts: { one: 501, two: 500 } },
    { counts: { role: NaN } },
    { counts: Object.fromEntries(Array.from({ length: 501 }, (_, i) => [`r${i}`, 0])) },
    { counts: JSON.parse('{"__proto__":0}') },
    { counts: Object.create({ inherited: 1 }) },
    { playerIds: Array(1) },
    { extra: true },
  ])('rejects malformed or over-budget metadata without altering it', (change) => {
    const candidate = { ...snapshot(), ...change };
    expect(validManualAssignmentDraft(candidate)).toBe(false);
    expect(
      manualAssignmentMatches(
        candidate as ManualAssignmentDraft,
        'TEST_ONLY_rules@1.0.0',
        players(),
        counts(),
      ),
    ).toBe(false);
  });

  it('uses own role keys and handles prototype-like IDs as inert values', () => {
    const copies = Object.create(null) as Record<string, number>;
    Object.defineProperty(copies, 'toString', { value: 1, enumerable: true });
    const captured = createManualAssignmentDraft('rules@1', [{ id: 'constructor' }], copies, [
      { playerId: 'constructor', roleId: 'toString' },
    ]);
    expect(captured.counts).toEqual({ toString: 1 });
    expect(
      manualAssignmentMatches(
        captured,
        'rules@1',
        [{ id: 'constructor' }],
        Object.fromEntries([['toString', 1]]),
      ),
    ).toBe(true);
    expect(manualAssignmentMatches(captured, 'rules@1', [{ id: 'constructor' }], {})).toBe(false);
  });

  it('never invokes getters and refuses invalid capture rather than generating partial metadata', () => {
    const read = vi.fn(() => 1);
    const copies = Object.defineProperty({}, 'role', { get: read, enumerable: true });
    expect(validManualAssignmentDraft({ ...snapshot(), counts: copies })).toBe(false);
    expect(() => createManualAssignmentDraft('rules@1', players(), copies)).toThrow(
      'INVALID_MANUAL_ASSIGNMENT_DRAFT',
    );
    const player = Object.defineProperty({}, 'id', { get: read, enumerable: true });
    expect(() => createManualAssignmentDraft('rules@1', [player as { id: string }], {})).toThrow(
      'INVALID_MANUAL_ASSIGNMENT_DRAFT',
    );
    const row = Object.defineProperty({ playerId: 'one' }, 'roleId', { get: read, enumerable: true });
    expect(validManualAssignmentDraft({ ...snapshot(), assignments: [row] })).toBe(false);
    expect(read).not.toHaveBeenCalled();
  });
});
