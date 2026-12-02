import { describe, expect, it } from 'vitest';
import { makeAllocation } from '../../src/app/setup';

function checkedAllocation(counts: Record<string, number>) {
  const NativeArray = globalThis.Array;
  const allocations: number[] = [];
  let error: unknown;
  const intercept = (args: unknown[]) => {
    if (args.length === 1 && typeof args[0] === 'number') {
      allocations.push(args[0]);
      throw new Error('TEST_ONLY deck expanded before a valid size check');
    }
  };
  globalThis.Array = new Proxy(NativeArray, {
    apply(target, receiver, args) {
      intercept(args);
      return Reflect.apply(target, receiver, args);
    },
    construct(target, args, receiver) {
      intercept(args);
      return Reflect.construct(target, args, receiver);
    },
  });
  try {
    makeAllocation([{ id: 'TEST_ONLY_player', name: 'TEST_ONLY player' }], counts, 'ordered');
  } catch (caught) {
    error = caught;
  } finally {
    globalThis.Array = NativeArray;
  }
  return { error, allocations };
}

describe('bounded setup allocation preflight', () => {
  it('rejects a hostile mismatched sum before allocating any role-copy array', () => {
    const counts = Object.fromEntries(Array.from({ length: 10000 }, (_, index) => [`role-${index}`, 1000]));
    const result = checkedAllocation(counts);
    expect(result.error).toMatchObject({ message: 'DECK_SIZE_MISMATCH' });
    expect(result.allocations).toEqual([]);
  });

  it('validates every count before allocating even earlier otherwise valid roles', () => {
    const result = checkedAllocation({ allowed: 1, invalid: 0.5 });
    expect(result.error).toMatchObject({ message: 'INVALID_ROLE_COUNT' });
    expect(result.allocations).toEqual([]);
  });

  it('keeps ordinary ordered allocation and zero-copy roles unchanged', () => {
    const players = ['p1', 'p2', 'p3'].map((id) => ({ id, name: `TEST_ONLY ${id}` }));
    expect(makeAllocation(players, { first: 2, empty: 0, last: 1 }, 'ordered')).toEqual([
      { playerId: 'p1', roleId: 'first' },
      { playerId: 'p2', roleId: 'first' },
      { playerId: 'p3', roleId: 'last' },
    ]);
  });
});
