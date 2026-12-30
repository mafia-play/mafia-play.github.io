import { describe, expect, it, vi } from 'vitest';
import { StorageError, type StorageChange } from '../../src/storage';
import { makeStore } from './helpers';

describe('transaction creation when strict durability is unavailable', () => {
  it.each([
    ['QuotaExceededError', 'QUOTA_EXCEEDED'],
    ['InvalidStateError', 'DATABASE_CLOSED'],
  ] as const)('reports a stable %s failure from the standard fallback', async (name, code) => {
    const { store, name: databaseName } = await makeStore();
    const session = await store.createWorkspace({
      label: 'TEST_ONLY fallback failure',
      protection: { mode: 'plain' },
    });
    const originalValue = { marker: 'TEST_ONLY retained before failed transaction' };
    await store.put(session, 'groups', 'TEST_ONLY_group', originalValue, { expectedRevision: null });
    const changes: StorageChange[] = [];
    store.subscribe((change) => changes.push(change));
    const original = IDBDatabase.prototype.transaction;
    const transaction = vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementation(function (
      this: IDBDatabase,
      ...args: Parameters<IDBDatabase['transaction']>
    ) {
      if (this.name === databaseName && args[1] === 'readwrite') {
        if (args[2]?.durability === 'strict') throw new TypeError('TEST_ONLY unsupported durability');
        throw new DOMException('TEST_ONLY raw transaction diagnostic', name);
      }
      return Reflect.apply(original, this, args) as IDBTransaction;
    });
    const failure = await store
      .put(
        session,
        'groups',
        'TEST_ONLY_group',
        { marker: 'TEST_ONLY rejected write' },
        { expectedRevision: 1 },
      )
      .catch((error: unknown) => error);
    transaction.mockRestore();

    expect(failure).toBeInstanceOf(StorageError);
    expect(failure).toMatchObject({ code, message: code, details: {} });
    expect(changes).toEqual([]);
    store.close();
    const reopened = (await makeStore({ name: databaseName })).store;
    const unlocked = await reopened.unlockWorkspace(session.workspaceId);
    expect(await reopened.read(unlocked, 'groups', 'TEST_ONLY_group')).toEqual({
      id: 'TEST_ONLY_group',
      revision: 1,
      value: originalValue,
    });
  });

  it('commits and reopens a write using the standard durability fallback', async () => {
    const { store, name } = await makeStore();
    const session = await store.createWorkspace({
      label: 'TEST_ONLY standard durability',
      protection: { mode: 'plain' },
    });
    const original = IDBDatabase.prototype.transaction;
    const transaction = vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementation(function (
      this: IDBDatabase,
      ...args: Parameters<IDBDatabase['transaction']>
    ) {
      if (this.name === name && args[1] === 'readwrite' && args[2]?.durability === 'strict')
        throw new TypeError('TEST_ONLY unsupported durability');
      return Reflect.apply(original, this, args) as IDBTransaction;
    });
    const value = { marker: 'TEST_ONLY committed standard write' };
    await expect(
      store.put(session, 'groups', 'TEST_ONLY_group', value, { expectedRevision: null }),
    ).resolves.toMatchObject({ revision: 1, value });
    transaction.mockRestore();

    store.close();
    const reopened = (await makeStore({ name })).store;
    const unlocked = await reopened.unlockWorkspace(session.workspaceId);
    expect(await reopened.read(unlocked, 'groups', 'TEST_ONLY_group')).toEqual({
      id: 'TEST_ONLY_group',
      revision: 1,
      value,
    });
  });
});
