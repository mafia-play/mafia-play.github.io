import { describe, expect, it } from 'vitest';
import type { BackupCompression, Collection, StorageChange, WorkspaceProtection } from '../../src/storage';
import { gameCommit, makeStore } from './helpers';

const passphrase = 'TEST_ONLY request snapshot phrase';

describe('revision expectations across pending storage requests', () => {
  it.each([
    ['plain', 'put'],
    ['plain', 'delete'],
    ['encrypted', 'put'],
    ['encrypted', 'delete'],
  ] as const)(
    'keeps a stale %s %s request stale when the caller changes its options',
    async (mode, operation) => {
      const { store, name } = await makeStore();
      const session = await store.createWorkspace({
        label: 'TEST_ONLY revision snapshot',
        protection: mode === 'plain' ? { mode } : { mode, passphrase },
      });
      await store.put(
        session,
        'groups',
        'TEST_ONLY_group',
        { names: ['TEST_ONLY original'] },
        {
          expectedRevision: null,
        },
      );
      const newerValue = { names: ['TEST_ONLY newer committed value'] };
      await store.put(session, 'groups', 'TEST_ONLY_group', newerValue, { expectedRevision: 1 });
      const changes: StorageChange[] = [];
      store.subscribe((change) => changes.push(change));

      const options = { expectedRevision: 1 };
      const pending =
        operation === 'put'
          ? store.put(session, 'groups', 'TEST_ONLY_group', { names: ['TEST_ONLY stale overwrite'] }, options)
          : store.delete(session, 'groups', 'TEST_ONLY_group', options);
      options.expectedRevision = 2;

      await expect(pending).rejects.toMatchObject({
        code: 'REVISION_CONFLICT',
        details: { expectedRevision: 1, actualRevision: 2 },
      });
      expect(changes).toEqual([]);
      expect(await store.read(session, 'groups', 'TEST_ONLY_group')).toEqual({
        id: 'TEST_ONLY_group',
        revision: 2,
        value: newerValue,
      });

      store.close();
      const reopened = (await makeStore({ name })).store;
      const unlocked = await reopened.unlockWorkspace(
        session.workspaceId,
        mode === 'encrypted' ? passphrase : undefined,
      );
      expect(await reopened.read(unlocked, 'groups', 'TEST_ONLY_group')).toEqual({
        id: 'TEST_ONLY_group',
        revision: 2,
        value: newerValue,
      });
    },
  );
});

describe('backup choices across pending storage requests', () => {
  it('keeps the requested collection scope when the caller extends its array', async () => {
    const { store } = await makeStore();
    const session = await store.createWorkspace({
      label: 'TEST_ONLY collection scope',
      protection: { mode: 'plain' },
    });
    await store.put(
      session,
      'groups',
      'TEST_ONLY_group',
      { marker: 'TEST_ONLY requested group' },
      {
        expectedRevision: null,
      },
    );
    await store.put(
      session,
      'settings',
      'TEST_ONLY_setting',
      { marker: 'TEST_ONLY excluded setting' },
      {
        expectedRevision: null,
      },
    );
    const collections: Collection[] = ['groups'];
    const pending = store.exportBackup({ kind: 'collections', session, collections });
    collections.push('settings');
    const file = await pending;

    expect(await file.text()).toContain('TEST_ONLY requested group');
    expect(await file.text()).not.toContain('TEST_ONLY excluded setting');
    expect((await store.stageImport(file)).summary.documentCount).toBe(1);
  });

  it('keeps the requested workspace set when the caller extends its array', async () => {
    const { store } = await makeStore();
    const requested = await store.createWorkspace({
      label: 'TEST_ONLY requested workspace',
      protection: { mode: 'plain' },
    });
    const excluded = await store.createWorkspace({
      label: 'TEST_ONLY excluded workspace',
      protection: { mode: 'plain' },
    });
    const sessions = [requested];
    const pending = store.exportBackup({ kind: 'workspaces', sessions });
    sessions.push(excluded);
    const file = await pending;

    expect((await store.stageImport(file)).summary).toMatchObject({
      workspaceCount: 1,
      labels: ['TEST_ONLY requested workspace'],
    });
    expect(await file.text()).not.toContain('TEST_ONLY excluded workspace');
  });

  it('keeps the requested game when the caller changes its selection', async () => {
    const { store } = await makeStore();
    const session = await store.createWorkspace({
      label: 'TEST_ONLY game scope',
      protection: { mode: 'plain' },
    });
    await store.commitGame(session, gameCommit({ secret: 'TEST_ONLY requested game' }));
    await store.commitGame(
      session,
      gameCommit({ gameId: 'TEST_ONLY_excluded', secret: 'TEST_ONLY excluded game' }),
    );
    const selection = { kind: 'game' as const, session, gameId: 'fixture-game' };
    const pending = store.exportBackup(selection);
    selection.gameId = 'TEST_ONLY_excluded';
    const file = await pending;

    expect(await file.text()).toContain('TEST_ONLY requested game');
    expect(await file.text()).not.toContain('TEST_ONLY excluded game');
    expect((await store.stageImport(file)).summary).toMatchObject({ gameCount: 1, eventCount: 1 });
  });

  it('keeps requested backup encryption and gzip when the caller clears its options', async () => {
    const { store } = await makeStore();
    const session = await store.createWorkspace({
      label: 'TEST_ONLY encrypted export',
      protection: { mode: 'plain' },
    });
    await store.put(
      session,
      'groups',
      'TEST_ONLY_group',
      { marker: 'TEST_ONLY protected payload' },
      {
        expectedRevision: null,
      },
    );
    const options: { passphrase?: string; compression?: BackupCompression } = {
      passphrase,
      compression: 'gzip',
    };
    const pending = store.exportBackup({ kind: 'workspaces', sessions: [session] }, options);
    delete options.passphrase;
    delete options.compression;
    const file = await pending;

    expect(await file.text()).not.toContain('TEST_ONLY protected payload');
    expect((await store.stageImport(file, { passphrase })).summary).toMatchObject({
      version: 2,
      encrypted: true,
      compression: 'gzip',
      documentCount: 1,
    });
  });

  it('uses the submitted import phrase when the caller changes its options', async () => {
    const { store } = await makeStore();
    const session = await store.createWorkspace({
      label: 'TEST_ONLY encrypted import',
      protection: { mode: 'plain' },
    });
    const file = await store.exportBackup({ kind: 'workspaces', sessions: [session] }, { passphrase });
    const options = { passphrase };
    const pending = store.stageImport(file, options);
    options.passphrase = 'TEST_ONLY changed import phrase';

    expect((await pending).summary).toMatchObject({ encrypted: true, workspaceCount: 1 });
    expect(await store.listWorkspaces()).toHaveLength(1);
  });

  it.each(['replace protection', 'change nested phrase'] as const)(
    'keeps every restored workspace encrypted with the submitted phrase when callers %s',
    async (mutation) => {
      const { store, name } = await makeStore();
      const sessions = await Promise.all(
        ['one', 'two'].map((suffix) =>
          store.createWorkspace({ label: `TEST_ONLY ${suffix}`, protection: { mode: 'plain' } }),
        ),
      );
      for (const session of sessions)
        await store.put(
          session,
          'groups',
          'TEST_ONLY_group',
          { marker: session.workspaceId },
          { expectedRevision: null },
        );
      const stage = await store.stageImport(await store.exportBackup({ kind: 'workspaces', sessions }));
      const protection = { mode: 'encrypted' as const, passphrase };
      const options: { protection: WorkspaceProtection; labelSuffix: string } = {
        protection,
        labelSuffix: ' TEST_ONLY restored',
      };
      const pending = store.restoreImport(stage, options);
      if (mutation === 'replace protection') {
        options.protection = { mode: 'plain' };
        options.labelSuffix = ' TEST_ONLY changed label';
      } else protection.passphrase = 'TEST_ONLY changed restore phrase';
      const restored = await pending;

      expect(restored.map(({ label, protection: mode }) => ({ label, mode }))).toEqual([
        { label: 'TEST_ONLY one TEST_ONLY restored', mode: 'encrypted' },
        { label: 'TEST_ONLY two TEST_ONLY restored', mode: 'encrypted' },
      ]);
      store.close();
      const reopened = (await makeStore({ name })).store;
      for (let index = 0; index < restored.length; index++) {
        const session = await reopened.unlockWorkspace(restored[index].id, passphrase);
        expect((await reopened.read(session, 'groups', 'TEST_ONLY_group'))?.value).toEqual({
          marker: sessions[index].workspaceId,
        });
      }
    },
  );
});
