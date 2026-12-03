import { describe, expect, it } from 'vitest';
import {
  parseSetupBuilderRoute,
  setupBuilderDraftId,
  setupBuilderPath,
  setupOriginDraftId,
  setupOriginOf,
  setupOriginRouteKey,
  setupPath,
  type SetupOrigin,
} from '../../src/features/setup/setupBuilderRoutes';

const origins = [
  { origin: { kind: 'new' }, path: '/new', key: 'new', draft: 'draft.setup-v2.new' },
  {
    origin: { kind: 'distributor' },
    path: '/new?task=distributor',
    key: 'task:distributor',
    draft: 'draft.task.setup.distributor',
  },
  {
    origin: { kind: 'copy', id: 'new' },
    path: '/new?copy=new',
    key: 'copy:new',
    draft: 'draft.setup-v2.copy.new',
  },
  {
    origin: { kind: 'favorite', id: 'group.foo' },
    path: '/new?favorite=group.foo',
    key: 'favorite:group.foo',
    draft: 'draft.setup-v2.favorite.group.foo',
  },
  {
    origin: { kind: 'group', id: 'copy:new' },
    path: '/new?group=copy%3Anew',
    key: 'group:copy:new',
    draft: 'draft.setup-v2.group.copy:new',
  },
] satisfies readonly { origin: SetupOrigin; path: string; key: string; draft: string }[];

describe('typed setup Builder routes', () => {
  it.each(origins)(
    'round-trips only the exact $origin.kind setup context',
    ({ origin, path, key, draft }) => {
      expect(setupPath(origin)).toBe(path);
      expect(setupOriginRouteKey(origin)).toBe(key);
      expect(setupOriginDraftId(origin)).toBe(draft);
      const route = setupBuilderPath(origin, 'TEST_ONLY_edit');
      expect(route.startsWith('/builder?')).toBe(true);
      expect(parseSetupBuilderRoute(new URLSearchParams(route.split('?')[1]))).toEqual({
        origin,
        requestId: 'TEST_ONLY_edit',
      });
    },
  );

  it('preserves the existing copy, favorite, group, task origin precedence', () => {
    expect(setupOriginOf('game', 'favorite', 'distributor', 'group')).toEqual({ kind: 'copy', id: 'game' });
    expect(setupOriginOf(undefined, 'favorite', 'distributor', 'group')).toEqual({
      kind: 'favorite',
      id: 'favorite',
    });
    expect(setupOriginOf(undefined, undefined, 'distributor', 'group')).toEqual({
      kind: 'group',
      id: 'group',
    });
    expect(setupOriginOf(undefined, undefined, 'distributor')).toEqual({ kind: 'distributor' });
    expect(setupOriginOf()).toEqual({ kind: 'new' });
  });

  it('keeps draft identities distinct across origin kinds and delimiter-like IDs', () => {
    const ids = ['new', 'favorite.foo', 'task:distributor', 'x.r', 'x', 'a'.repeat(128)];
    const keys: string[] = [];
    for (const id of ids)
      for (const kind of ['copy', 'favorite', 'group'] as const) {
        const origin = { kind, id };
        const route = setupBuilderPath(origin, 'r'.repeat(64));
        expect(parseSetupBuilderRoute(new URLSearchParams(route.split('?')[1]))).toEqual({
          origin,
          requestId: 'r'.repeat(64),
        });
        keys.push(setupBuilderDraftId(origin, 'r'.repeat(64)));
      }
    keys.push(setupBuilderDraftId({ kind: 'new' }, 'TEST_ONLY_edit'));
    keys.push(setupBuilderDraftId({ kind: 'distributor' }, 'TEST_ONLY_edit'));
    keys.push(setupBuilderDraftId({ kind: 'copy', id: 'x.r' }, 'y'));
    keys.push(setupBuilderDraftId({ kind: 'copy', id: 'x' }, 'r.y'));
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.every((key) => key.length <= 256)).toBe(true);
  });

  it('accepts object-member-like IDs as values without treating them as route properties', () => {
    const origin = { kind: 'group', id: 'constructor' } as const;
    const route = setupBuilderPath(origin, 'toString');
    expect(parseSetupBuilderRoute(new URLSearchParams(route.split('?')[1]))).toEqual({
      origin,
      requestId: 'toString',
    });
  });

  it('leaves the ordinary Builder route without setup parameters unchanged', () => {
    expect(parseSetupBuilderRoute(new URLSearchParams())).toBeUndefined();
  });

  it.each([
    'setupEdit=edit',
    'setupKind=new',
    'setupKind=unknown&setupEdit=edit',
    'setupKind=copy&setupEdit=edit',
    'setupKind=group&setupId=&setupEdit=edit',
    'setupKind=new&setupId=&setupEdit=edit',
    'setupKind=distributor&setupId=group&setupEdit=edit',
    'setupKind=new&setupKind=group&setupEdit=edit',
    'setupKind=group&setupId=a&setupId=b&setupEdit=edit',
    'setupKind=new&setupEdit=a&setupEdit=b',
    'setupKind=new&setupEdit=edit&copy=game',
    'returnURL=https%3A%2F%2Fexample.test',
    'setupKind=new&setupEdit=edit&returnURL=%2Fnew',
    'setupKind=copy&setupId=%2F%2Fevil.test&setupEdit=edit',
    'setupKind=new&setupEdit=%253A',
    'setupKind=group&setupId=bad%3Fgroup&setupEdit=edit',
    `setupKind=group&setupId=${'a'.repeat(129)}&setupEdit=edit`,
    `setupKind=new&setupEdit=${'a'.repeat(65)}`,
  ])('rejects malformed, duplicate or mixed route data: %s', (query) => {
    expect(parseSetupBuilderRoute(new URLSearchParams(query))).toBeNull();
  });

  it.each([
    { kind: 'group', id: '' },
    { kind: 'copy', id: '/external' },
    { kind: 'new', id: 'mixed' },
  ])('refuses an invalid origin before generating paths or keys: %j', (origin) => {
    expect(() => setupPath(origin as SetupOrigin)).toThrow('INVALID_REQUEST');
    expect(() => setupBuilderDraftId(origin as SetupOrigin, 'edit')).toThrow('INVALID_REQUEST');
  });

  it('rejects inherited origin bindings and accessors without evaluating them', () => {
    const inherited = Object.assign(Object.create({ id: 'TEST_ONLY_inherited' }), {
      kind: 'group',
      extra: true,
    });
    expect(() => setupPath(inherited)).toThrow('INVALID_REQUEST');
    let calls = 0;
    const active = Object.defineProperty({}, 'kind', {
      enumerable: true,
      get: () => {
        calls++;
        return 'new';
      },
    });
    expect(() => setupPath(active as SetupOrigin)).toThrow('INVALID_REQUEST');
    expect(calls).toBe(0);
  });
});
