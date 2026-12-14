import { forceCloseDatabase } from 'fake-indexeddb';
import { openDB } from 'idb';
import { describe, expect, it, vi } from 'vitest';
import type { LocalStore, WorkspaceProtection } from '../../src/storage';
import { gameCommit, makeStore, rawDatabase } from './helpers';

const passphrase = 'TEST_ONLY_CONNECTION_LIFECYCLE_2026_12_14';
const protection = (mode: 'plain' | 'encrypted'): WorkspaceProtection =>
  mode === 'plain' ? { mode } : { mode, passphrase };

function closeAfterTransaction(
  store: LocalStore,
  name: string,
  mode: IDBTransactionMode,
  occurrence: number,
) {
  const original = IDBDatabase.prototype.transaction;
  let matches = 0;
  return vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementation(function (
    this: IDBDatabase,
    ...args: Parameters<IDBDatabase['transaction']>
  ) {
    const transaction = Reflect.apply(original, this, args) as IDBTransaction;
    if (this.name === name && (args[1] ?? 'readonly') === mode && ++matches === occurrence)
      transaction.addEventListener('complete', () => store.close(), { once: true });
    return transaction;
  });
}

async function captureConnection(store: LocalStore, name: string) {
  const original = IDBDatabase.prototype.transaction;
  let connection: IDBDatabase | undefined;
  const capture = vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementation(function (
    this: IDBDatabase,
    ...args: Parameters<IDBDatabase['transaction']>
  ) {
    if (this.name === name) connection = this;
    return Reflect.apply(original, this, args) as IDBTransaction;
  });
  try {
    await store.listWorkspaces();
  } finally {
    capture.mockRestore();
  }
  if (!connection) throw new Error('Synthetic connection was not observed');
  return connection;
}

describe('connection closure and committed workspace recovery', () => {
  it.each(['plain', 'encrypted'] as const)(
    'does not issue a session for %s storage when close follows the creation commit',
    async (mode) => {
      const { store, name } = await makeStore();
      const previous = await store.createWorkspace({
        label: 'TEST_ONLY prior workspace',
        protection: { mode: 'plain' },
      });
      const command = gameCommit({ secret: 'TEST_ONLY committed prior game' });
      await store.commitGame(previous, command);
      const close = closeAfterTransaction(store, name, 'readwrite', 1);
      await expect(
        store.createWorkspace({ label: 'TEST_ONLY closing creation', protection: protection(mode) }),
      ).rejects.toMatchObject({ code: 'DATABASE_CLOSED' });
      close.mockRestore();

      const reopened = (await makeStore({ name })).store;
      const workspaces = await reopened.listWorkspaces();
      expect(workspaces).toHaveLength(2);
      expect(workspaces.find((row) => row.id === previous.workspaceId)?.label).toBe(
        'TEST_ONLY prior workspace',
      );
      const created = workspaces.find((row) => row.label === 'TEST_ONLY closing creation')!;
      expect(created.protection).toBe(mode);
      const opened = await reopened.unlockWorkspace(
        created.id,
        mode === 'encrypted' ? passphrase : undefined,
      );
      expect(await reopened.list(opened, 'games')).toEqual([]);
      const oldSession = await reopened.unlockWorkspace(previous.workspaceId);
      expect((await reopened.read(oldSession, 'games', command.gameId))?.value).toEqual(command.snapshot);
      expect(await reopened.readGameEvents(oldSession, command.gameId)).toEqual(command.events);
    },
  );

  it.each(['plain', 'encrypted'] as const)(
    'does not issue a session for %s storage when close follows the final unlock check',
    async (mode) => {
      const { store, name } = await makeStore();
      const previous = await store.createWorkspace({
        label: 'TEST_ONLY existing workspace',
        protection: protection(mode),
      });
      const command = gameCommit({ secret: 'TEST_ONLY unlock recovery' });
      await store.commitGame(previous, command);
      const raw = await rawDatabase(name);
      const before = await raw.getAll('workspaces');
      const close = closeAfterTransaction(store, name, 'readonly', 2);
      await expect(
        store.unlockWorkspace(previous.workspaceId, mode === 'encrypted' ? passphrase : undefined),
      ).rejects.toMatchObject({ code: 'DATABASE_CLOSED' });
      close.mockRestore();

      expect(await raw.getAll('workspaces')).toEqual(before);
      const reopened = (await makeStore({ name })).store;
      const session = await reopened.unlockWorkspace(
        previous.workspaceId,
        mode === 'encrypted' ? passphrase : undefined,
      );
      expect((await reopened.read(session, 'games', command.gameId))?.value).toEqual(command.snapshot);
      expect(await reopened.commitGame(session, command)).toEqual({
        revision: 1,
        lastSequence: 1,
        replayed: true,
      });
    },
  );

  it.each(['plain', 'encrypted'] as const)(
    'preserves %s committed data after an abnormal connection close',
    async (mode) => {
      const first = await makeStore();
      const oldSession = await first.store.createWorkspace({
        label: 'TEST_ONLY terminated connection',
        protection: protection(mode),
      });
      const command = gameCommit({ secret: 'TEST_ONLY preserved after termination' });
      await first.store.commitGame(oldSession, command);
      const connection = await captureConnection(first.store, first.name);
      const closed = new Promise<void>((resolve) => {
        first.store.subscribe((change) => {
          if (change.type === 'closed') resolve();
        });
      });
      // The helper accepts a connection; its bundled declaration names the constructor.
      forceCloseDatabase(connection as unknown as Parameters<typeof forceCloseDatabase>[0]);
      await closed;
      await expect(first.store.listWorkspaces()).rejects.toMatchObject({ code: 'DATABASE_CLOSED' });
      await expect(first.store.read(oldSession, 'games', command.gameId)).rejects.toMatchObject({
        code: 'DATABASE_CLOSED',
      });

      const reopened = (await makeStore({ name: first.name })).store;
      await expect(reopened.read(oldSession, 'games', command.gameId)).rejects.toMatchObject({
        code: 'WORKSPACE_LOCKED',
      });
      expect(await reopened.listWorkspaces()).toMatchObject([
        { id: oldSession.workspaceId, label: 'TEST_ONLY terminated connection', protection: mode },
      ]);
      const session = await reopened.unlockWorkspace(
        oldSession.workspaceId,
        mode === 'encrypted' ? passphrase : undefined,
      );
      expect((await reopened.read(session, 'games', command.gameId))?.value).toEqual(command.snapshot);
      expect(await reopened.readGameEvents(session, command.gameId)).toEqual(command.events);
    },
  );

  it.each(['plain', 'encrypted'] as const)(
    'reopens the same %s workspace after a version change aborts',
    async (mode) => {
      const first = await makeStore();
      const previous = await first.store.createWorkspace({
        label: 'TEST_ONLY aborted upgrade',
        protection: protection(mode),
      });
      const command = gameCommit({ secret: 'TEST_ONLY preserved through upgrade abort' });
      await first.store.commitGame(previous, command);
      const raw = await rawDatabase(first.name);
      const stores = ['workspaces', 'documents', 'events', 'commits'] as const;
      const before = await Promise.all(stores.map((store) => raw.getAll(store)));
      raw.onversionchange = () => raw.close();

      await expect(
        openDB(first.name, 3, {
          upgrade(_database, _previousVersion, _nextVersion, transaction) {
            void transaction.done.catch(() => undefined);
            transaction.abort();
          },
        }),
      ).rejects.toMatchObject({ name: 'AbortError' });
      await expect(first.store.listWorkspaces()).rejects.toMatchObject({ code: 'DATABASE_CLOSED' });

      const reopened = (await makeStore({ name: first.name })).store;
      const after = await rawDatabase(first.name);
      expect(after.version).toBe(2);
      expect(await Promise.all(stores.map((store) => after.getAll(store)))).toEqual(before);
      const session = await reopened.unlockWorkspace(
        previous.workspaceId,
        mode === 'encrypted' ? passphrase : undefined,
      );
      expect((await reopened.read(session, 'games', command.gameId))?.value).toEqual(command.snapshot);
      expect(await reopened.commitGame(session, command)).toEqual({
        revision: 1,
        lastSequence: 1,
        replayed: true,
      });
    },
  );
});
