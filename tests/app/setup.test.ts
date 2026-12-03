import { describe, it, expect } from 'vitest';
import {
  makeAllocation,
  countRoles,
  swapAllocation,
  setupRouteKey,
  setupDraftId,
  legacySetupDraftId,
} from '../../src/app/setup';

describe('setup origin identities', () => {
  it('preserves existing new, copy, favorite and Distributor keys', () => {
    expect(setupRouteKey()).toBe('new');
    expect(setupDraftId()).toBe('draft.setup-v2.new');
    expect(legacySetupDraftId()).toBe('draft.setup.new');
    expect(setupRouteKey('saved-game')).toBe('copy:saved-game');
    expect(setupDraftId('saved-game')).toBe('draft.setup-v2.copy.saved-game');
    expect(legacySetupDraftId('saved-game')).toBe('draft.setup.saved-game');
    expect(setupRouteKey(undefined, 'saved-favorite')).toBe('favorite:saved-favorite');
    expect(setupDraftId(undefined, 'saved-favorite')).toBe('draft.setup-v2.favorite.saved-favorite');
    expect(legacySetupDraftId(undefined, 'saved-favorite')).toBe('draft.setup.favorite.saved-favorite');
    expect(setupRouteKey(undefined, undefined, 'distributor')).toBe('task:distributor');
    expect(setupDraftId(undefined, undefined, 'distributor')).toBe('draft.task.setup.distributor');
    expect(legacySetupDraftId(undefined, undefined, 'distributor')).toBeNull();
  });

  it('keeps every typed origin distinct for IDs that resemble another origin', () => {
    const ids = [
      'new',
      'favorite.foo',
      'group.foo',
      'distributor',
      'copy:new',
      'task:distributor',
      'a'.repeat(128),
    ];
    const routes = [setupRouteKey(), setupRouteKey(undefined, undefined, 'distributor')];
    const drafts = [setupDraftId(), setupDraftId(undefined, undefined, 'distributor')];
    for (const id of ids) {
      routes.push(
        setupRouteKey(id),
        setupRouteKey(undefined, id),
        setupRouteKey(undefined, undefined, undefined, id),
      );
      drafts.push(
        setupDraftId(id),
        setupDraftId(undefined, id),
        setupDraftId(undefined, undefined, undefined, id),
      );
      expect(legacySetupDraftId(undefined, undefined, undefined, id)).toBeNull();
      expect(setupRouteKey(undefined, undefined, undefined, id)).toBe(`group:${id}`);
      expect(setupDraftId(undefined, undefined, undefined, id)).toBe(`draft.setup-v2.group.${id}`);
    }
    expect(new Set(routes).size).toBe(routes.length);
    expect(new Set(drafts).size).toBe(drafts.length);
    expect(drafts.every((id) => !id.startsWith('draft.setup.') && id.length <= 256)).toBe(true);
  });

  it('uses the same copy, favorite, group, task precedence for all key helpers', () => {
    expect(setupRouteKey('game', 'favorite', 'distributor', 'group')).toBe('copy:game');
    expect(setupDraftId('game', 'favorite', 'distributor', 'group')).toBe('draft.setup-v2.copy.game');
    expect(legacySetupDraftId('game', 'favorite', 'distributor', 'group')).toBe('draft.setup.game');
    expect(setupRouteKey(undefined, 'favorite', 'distributor', 'group')).toBe('favorite:favorite');
    expect(setupDraftId(undefined, 'favorite', 'distributor', 'group')).toBe(
      'draft.setup-v2.favorite.favorite',
    );
    expect(legacySetupDraftId(undefined, 'favorite', 'distributor', 'group')).toBe(
      'draft.setup.favorite.favorite',
    );
    expect(setupRouteKey(undefined, undefined, 'distributor', 'group')).toBe('group:group');
    expect(setupDraftId(undefined, undefined, 'distributor', 'group')).toBe('draft.setup-v2.group.group');
    expect(legacySetupDraftId(undefined, undefined, 'distributor', 'group')).toBeNull();
  });
});

describe('setup contract', () => {
  it.each([4, 7, 10, 13, 15, 20, 30, 50, 100])('preserves the exact deck for %i players', (count) => {
    const players = Array.from({ length: count }, (_, i) => ({ id: `p${i}`, name: `Player ${i}` }));
    const mafia = Math.floor(count / 3),
      counts = { citizen: count - mafia, mafia };
    const allocation = makeAllocation(players, counts, 'random');
    expect(countRoles(allocation)).toEqual(counts);
    expect(new Set(allocation.map((x) => x.playerId)).size).toBe(count);
  });
  it('rejects fractional, negative and mismatched decks', () => {
    expect(() => makeAllocation([{ id: 'p', name: 'P' }], { a: 0.5 }, 'random')).toThrow();
    expect(() => makeAllocation([{ id: 'p', name: 'P' }], { a: -1 }, 'random')).toThrow();
    expect(() => makeAllocation([{ id: 'p', name: 'P' }], { a: 2 }, 'ordered')).toThrow();
  });
  it('ordered allocation uses the specified deck order without changing the inputs', () => {
    const players = [
      { id: 'one', name: 'A' },
      { id: 'two', name: 'B' },
      { id: 'three', name: 'C' },
    ];
    expect(makeAllocation(players, { x: 2, y: 1 }, 'ordered').map((p) => p.roleId)).toEqual(['x', 'x', 'y']);
    expect(players[0].id).toBe('one');
  });
  it('swaps two explicit seats while preserving a standard deck with repeated roles', () => {
    const players = [
      { id: 'a', roleId: 'citizen' },
      { id: 'b', roleId: 'citizen' },
      { id: 'c', roleId: 'mafia' },
    ];
    const swapped = swapAllocation(players, 'a', 'c');
    expect(swapped).toEqual([
      { playerId: 'a', roleId: 'mafia' },
      { playerId: 'b', roleId: 'citizen' },
      { playerId: 'c', roleId: 'citizen' },
    ]);
    expect(countRoles(swapped)).toEqual(countRoles(players));
    expect(players[0].roleId).toBe('citizen');
  });
  it('does not invent cards for an incomplete or invalid swap', () => {
    const players = [
      { id: 'a', roleId: 'citizen' },
      { id: 'b', roleId: null },
    ];
    expect(() => swapAllocation(players, 'a', 'b')).toThrow('INVALID_ROLE_SWAP');
    expect(() => swapAllocation(players, 'a', 'missing')).toThrow('INVALID_ROLE_SWAP');
    expect(() => swapAllocation(players, 'a', 'a')).toThrow('INVALID_ROLE_SWAP');
  });
});
