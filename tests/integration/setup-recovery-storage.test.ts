import { describe, expect, it, vi } from 'vitest';
import { DraftQueue } from '../../src/app/draftQueue';
import { legacySetupDraftId, setupDraftId } from '../../src/app/setup';
import {
  copyReviewedSetup,
  prepareSetupRecovery,
  validRecoveryCandidate,
  validSetupDraft,
  type SetupDraft,
  type SetupRecoveryContext,
  type SetupRecoveryDraft,
} from '../../src/features/setup/setupRecovery';
import { makeStore } from '../storage/helpers';
import { validateDocument } from '../../src/app/validation';
import type { LocalStore } from '../../src/storage';
import {
  createManualAssignmentDraft,
  manualAssignmentMatches,
} from '../../src/features/setup/manualAssignmentDraft';
import { buildManualAllocation } from '../../src/features/setup/manualAllocation';

const value = (name: string): SetupDraft => ({
  name,
  scenarioKey: 'TEST_ONLY_rules@1.0.0',
  mode: 'custom',
  presetId: null,
  players: [{ id: 'TEST_ONLY_player', name: 'TEST_ONLY roster' }],
  counts: { TEST_ONLY_role: 1 },
  method: 'ordered',
  favoriteId: 'TEST_ONLY_favorite',
  favoriteRevision: 3,
});
async function fixture(stored = true, protection: 'plain' | 'encrypted' = 'plain') {
  const db = await makeStore({ validateDocument });
  const session = await db.store.createWorkspace({
    label: 'TEST_ONLY recovery collection',
    protection:
      protection === 'plain'
        ? { mode: 'plain' }
        : { mode: 'encrypted', passphrase: 'TEST_ONLY collection phrase' },
  });
  const legacyId = 'draft.setup.new',
    draftId = 'draft.setup-v2.new';
  const old = value('TEST_ONLY older source'),
    current = value('TEST_ONLY current input');
  await db.store.put(session, 'settings', legacyId, old, { expectedRevision: null });
  if (stored) await db.store.put(session, 'settings', draftId, current, { expectedRevision: null });
  const onError = vi.fn();
  const persistence = {
    read: () => db.store.read<SetupDraft>(session, 'settings', draftId),
    write: (next: SetupDraft, expectedRevision: number | null) =>
      db.store.put(session, 'settings', draftId, next, { expectedRevision }),
  };
  const queue = new DraftQueue({
    initial: current,
    valid: validSetupDraft,
    persistence,
    onError,
    onChange: vi.fn(),
  });
  await queue.load();
  let active = true;
  const handle = (): SetupRecoveryDraft | null =>
    active
      ? {
          ...queue.snapshot,
          flush: () => queue.flush(),
          reload: async () => null,
          replaceReviewed: (next, review) => queue.replaceReviewed(next, review),
        }
      : null;
  const context: SetupRecoveryContext = { store: db.store, session, originKey: 'new', draftId, legacyId };
  return {
    ...db,
    session,
    legacyId,
    draftId,
    old,
    current,
    context,
    queue,
    handle,
    onError,
    persistence,
    stop() {
      active = false;
      queue.dispose();
    },
  };
}

describe('typed setup keys and reviewed source storage', () => {
  it('separates every new route key from old aliases without changing the Distributor key', () => {
    expect(legacySetupDraftId('new')).toBe(legacySetupDraftId());
    expect(legacySetupDraftId('favorite.foo')).toBe(legacySetupDraftId(undefined, 'foo'));
    const keys = [
      setupDraftId(),
      setupDraftId('new'),
      setupDraftId('favorite.foo'),
      setupDraftId(undefined, 'foo'),
      setupDraftId('a'.repeat(128)),
    ];
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.every((key) => !key.startsWith('draft.setup.') && key.length <= 256)).toBe(true);
    expect(setupDraftId(undefined, undefined, 'distributor')).toBe('draft.task.setup.distributor');
    expect(legacySetupDraftId(undefined, undefined, 'distributor')).toBeNull();
  });

  it.each(['changed', 'deleted'] as const)(
    'reopens the captured group setup when its saved group has been %s',
    async (change) => {
      const f = await fixture();
      const group = {
        id: 'new',
        name: 'TEST_ONLY saved group',
        players: [
          { id: 'TEST_ONLY_group_player_one', name: 'TEST_ONLY same name' },
          { id: 'TEST_ONLY_group_player_two', name: 'TEST_ONLY same name' },
        ],
      };
      await f.store.put(f.session, 'groups', group.id, group, { expectedRevision: null });
      const normalBefore = await f.store.read(f.session, 'settings', f.draftId);
      const legacyBefore = await f.store.read(f.session, 'settings', f.legacyId);
      const groupDraftId = setupDraftId(undefined, undefined, undefined, group.id);
      const initial: SetupDraft = {
        ...value('TEST_ONLY captured group setup'),
        players: structuredClone(group.players),
        counts: { TEST_ONLY_role: group.players.length },
      };
      const persistence = {
        read: () => f.store.read<SetupDraft>(f.session, 'settings', groupDraftId),
        write: (next: SetupDraft, expectedRevision: number | null) =>
          f.store.put(f.session, 'settings', groupDraftId, next, { expectedRevision }),
      };
      const queue = new DraftQueue({
        initial,
        valid: validSetupDraft,
        persistence,
        onError: f.onError,
        onChange: vi.fn(),
      });
      await queue.load();
      const captured: SetupDraft = {
        ...initial,
        name: 'TEST_ONLY edited group setup',
        players: [initial.players[1]!, initial.players[0]!].map((player) => ({ ...player })),
      };
      expect(queue.update(captured)).toBe(true);
      expect(await queue.flush()).toBe(true);
      queue.dispose();
      expect((await f.store.read(f.session, 'groups', group.id))!.value).toEqual(group);
      if (change === 'deleted') {
        await f.store.delete(f.session, 'groups', group.id, { expectedRevision: 1 });
      } else {
        await f.store.put(
          f.session,
          'groups',
          group.id,
          {
            ...group,
            players: [{ id: 'TEST_ONLY_replacement', name: 'TEST_ONLY changed member' }],
          },
          { expectedRevision: 1 },
        );
      }
      const sourceAfterChange = await f.store.read(f.session, 'groups', group.id);
      const reopened = new DraftQueue({
        initial: {
          ...value('TEST_ONLY replacement initial value'),
          scenarioKey: 'TEST_ONLY_other_rules@9.0.0',
          players: [{ id: 'TEST_ONLY_fresh_player', name: 'TEST_ONLY fresh name' }],
          counts: { TEST_ONLY_other_role: 1 },
        },
        valid: validSetupDraft,
        persistence,
        onError: f.onError,
        onChange: vi.fn(),
      });
      await reopened.load();
      expect(reopened.snapshot).toMatchObject({ value: captured, ready: true, conflict: false });
      expect((await f.store.read(f.session, 'settings', groupDraftId))!.revision).toBe(1);
      expect(await f.store.read(f.session, 'settings', f.draftId)).toEqual(normalBefore);
      expect(await f.store.read(f.session, 'settings', f.legacyId)).toEqual(legacyBefore);
      expect(await f.store.read(f.session, 'groups', group.id)).toEqual(sourceAfterChange);
      expect(f.onError).not.toHaveBeenCalled();
      reopened.dispose();
      f.stop();
    },
  );

  it('previews an absent destination without writing a baseline and copies exact reviewed IDs and metadata', async () => {
    const f = await fixture(false);
    const before = await f.store.read(f.session, 'settings', f.legacyId);
    const review = await prepareSetupRecovery(f.context, f.handle);
    expect(review.destination).toEqual({ value: f.current, revision: null });
    expect(await f.store.read(f.session, 'settings', f.draftId)).toBeNull();
    expect(f.queue.snapshot.value).toEqual(f.current);
    expect(await copyReviewedSetup(f.context, review, f.handle)).toEqual({
      status: 'saved',
      adopted: true,
      revision: 1,
    });
    expect(f.queue.snapshot.value).toEqual(f.old);
    expect((await f.store.read(f.session, 'settings', f.draftId))!.value).toEqual(f.old);
    expect(await f.store.read(f.session, 'settings', f.legacyId)).toEqual(before);
  });

  it('refuses a source revision or content change after preview without replacing the current form', async () => {
    const f = await fixture();
    const review = await prepareSetupRecovery(f.context, f.handle);
    const newer = value('TEST_ONLY changed source');
    await f.store.put(f.session, 'settings', f.legacyId, newer, { expectedRevision: 1 });
    await expect(copyReviewedSetup(f.context, review, f.handle)).rejects.toMatchObject({
      code: 'source-changed',
    });
    expect(f.queue.snapshot.value).toEqual(f.current);
    expect((await f.store.read(f.session, 'settings', f.draftId))!.value).toEqual(f.current);
    expect((await f.store.read(f.session, 'settings', f.legacyId))!.value).toEqual(newer);
  });

  it('copies the reviewed revision if the source changes after the final check, without overwriting that newer source', async () => {
    const f = await fixture();
    const review = await prepareSetupRecovery(f.context, f.handle);
    const newer = value('TEST_ONLY source changed after final check');
    const current = () => ({
      ...f.handle()!,
      replaceReviewed: async (next: SetupDraft, target: { value: SetupDraft; revision: number | null }) => {
        await f.store.put(f.session, 'settings', f.legacyId, newer, { expectedRevision: 1 });
        return f.queue.replaceReviewed(next, target);
      },
    });
    expect(await copyReviewedSetup(f.context, review, current)).toEqual({
      status: 'saved',
      adopted: true,
      revision: 2,
    });
    expect((await f.store.read(f.session, 'settings', f.draftId))!.value).toEqual(f.old);
    expect((await f.store.read(f.session, 'settings', f.legacyId))!.value).toEqual(newer);
  });

  it('refuses local input changes and invalid legacy shapes without silently choosing another scenario', async () => {
    const f = await fixture();
    const review = await prepareSetupRecovery(f.context, f.handle);
    f.queue.update(value('TEST_ONLY newer local input'));
    await expect(copyReviewedSetup(f.context, review, f.handle)).rejects.toMatchObject({ code: 'stale' });
    await f.queue.flush();
    expect(f.queue.snapshot.value.name).toBe('TEST_ONLY newer local input');
    await f.store.put(
      f.session,
      'settings',
      f.legacyId,
      { players: [null], scenarioKey: 'missing@9' },
      { expectedRevision: 1 },
    );
    await expect(prepareSetupRecovery(f.context, f.handle)).rejects.toMatchObject({ code: 'invalid-source' });
    expect(validRecoveryCandidate({ players: [null] })).toBe(false);
    expect(f.queue.snapshot.value.scenarioKey).toBe('TEST_ONLY_rules@1.0.0');
  });

  it('uses real target CAS if another connection writes after the final source and destination reads', async () => {
    const f = await fixture();
    const rival = await makeStore({ validateDocument, name: f.name });
    const rivalSession = await rival.store.unlockWorkspace(f.session.workspaceId);
    const review = await prepareSetupRecovery(f.context, f.handle);
    const remote = value('TEST_ONLY other tab input');
    const current = () => ({
      ...f.handle()!,
      replaceReviewed: async (next: SetupDraft, target: { value: SetupDraft; revision: number | null }) => {
        await rival.store.put(rivalSession, 'settings', f.draftId, remote, { expectedRevision: 1 });
        return f.queue.replaceReviewed(next, target);
      },
    });
    expect(await copyReviewedSetup(f.context, review, current)).toEqual({ status: 'failed' });
    expect(f.queue.snapshot).toMatchObject({ value: f.current, conflict: true });
    expect(f.onError).toHaveBeenCalledWith(expect.objectContaining({ code: 'REVISION_CONFLICT' }));
    expect((await f.store.read(f.session, 'settings', f.draftId))!.value).toEqual(remote);
    expect((await f.store.read(f.session, 'settings', f.legacyId))!.value).toEqual(f.old);
  });

  it('keeps both stored versions and visible input after a replacement write fails', async () => {
    const f = await fixture();
    const review = await prepareSetupRecovery(f.context, f.handle);
    const write = vi
      .spyOn(f.persistence, 'write')
      .mockRejectedValueOnce(Object.assign(new Error('TEST_ONLY quota'), { code: 'QUOTA_EXCEEDED' }));
    expect(await copyReviewedSetup(f.context, review, f.handle)).toEqual({ status: 'failed' });
    expect(f.queue.snapshot.value).toEqual(f.current);
    expect((await f.store.read(f.session, 'settings', f.draftId))!.value).toEqual(f.current);
    expect((await f.store.read(f.session, 'settings', f.legacyId))!.value).toEqual(f.old);
    expect(write).toHaveBeenCalledTimes(1);
  });

  it('discards late preview reads after the caller context ends', async () => {
    const f = await fixture();
    let release!: () => void;
    const wait = new Promise<void>((resolve) => {
      release = resolve;
    });
    const context = {
      ...f.context,
      store: {
        read: async (...args: Parameters<LocalStore['read']>) => {
          await wait;
          return f.store.read(...args);
        },
      } as LocalStore,
    };
    const operation = prepareSetupRecovery(context, f.handle);
    f.stop();
    release();
    await expect(operation).rejects.toMatchObject({ code: 'stale' });
    expect((await f.store.read(f.session, 'settings', f.draftId))!.value).toEqual(f.current);
  });

  it.each(['plain', 'encrypted'] as const)(
    'preserves legacy and typed keys through %s workspace Backup/Restore',
    async (protection) => {
      const f = await fixture(false, protection);
      const review = await prepareSetupRecovery(f.context, f.handle);
      await copyReviewedSetup(f.context, review, f.handle);
      const backup = await f.store.exportBackup(
        { kind: 'collections', session: f.session, collections: ['settings'] },
        { compression: 'gzip', passphrase: 'TEST_ONLY portable setup phrase' },
      );
      const staged = await f.store.stageImport(backup, { passphrase: 'TEST_ONLY portable setup phrase' });
      const restored = await f.store.restoreImport(staged, {
        protection:
          protection === 'plain'
            ? { mode: 'plain' }
            : { mode: 'encrypted', passphrase: 'TEST_ONLY restored setup phrase' },
      });
      expect(restored[0]!.id).not.toBe(f.session.workspaceId);
      const fresh = await f.store.unlockWorkspace(
        restored[0]!.id,
        protection === 'plain' ? undefined : 'TEST_ONLY restored setup phrase',
      );
      expect((await f.store.read(fresh, 'settings', f.legacyId))!.value).toEqual(f.old);
      expect((await f.store.read(fresh, 'settings', f.draftId))!.value).toEqual(f.old);
      expect((await f.store.read(f.session, 'settings', f.legacyId))!.revision).toBe(1);
    },
  );

  it.each([undefined, 'gzip'] as const)(
    'retains manual choices and legacy drafts through encrypted %s backup and reopening',
    async (compression) => {
      const f = await fixture(true, 'encrypted');
      const manual: SetupDraft = {
        ...f.current,
        method: 'manual',
        manualAssignment: createManualAssignmentDraft(
          f.current.scenarioKey,
          f.current.players,
          f.current.counts,
          [{ playerId: 'TEST_ONLY_player', roleId: 'TEST_ONLY_role' }],
        ),
      };
      expect(f.queue.update(manual)).toBe(true);
      expect(await f.queue.flush()).toBe(true);
      const backup = await f.store.exportBackup(
        { kind: 'workspaces', sessions: [f.session] },
        { compression, passphrase: 'TEST_ONLY manual backup phrase' },
      );
      expect(await backup.text()).not.toContain('TEST_ONLY_role');
      const staged = await f.store.stageImport(backup, { passphrase: 'TEST_ONLY manual backup phrase' });
      expect(staged.summary).toMatchObject({ version: compression ? 2 : 1, encrypted: true });
      const restored = await f.store.restoreImport(staged, {
        protection: { mode: 'encrypted', passphrase: 'TEST_ONLY manual restored phrase' },
      });
      f.stop();
      f.store.close();
      const reopened = (await makeStore({ name: f.name, validateDocument })).store;
      const session = await reopened.unlockWorkspace(restored[0].id, 'TEST_ONLY manual restored phrase');
      const recovered = (await reopened.read<SetupDraft>(session, 'settings', f.draftId))!.value;
      expect(recovered).toEqual(manual);
      expect(validSetupDraft(recovered)).toBe(true);
      expect(
        manualAssignmentMatches(
          recovered.manualAssignment!,
          recovered.scenarioKey,
          recovered.players,
          recovered.counts,
        ),
      ).toBe(true);
      expect(
        buildManualAllocation(recovered.players, recovered.counts, recovered.manualAssignment!.assignments),
      ).toEqual({ ok: true, allocation: [{ playerId: 'TEST_ONLY_player', roleId: 'TEST_ONLY_role' }] });
      expect((await reopened.read<SetupDraft>(session, 'settings', f.legacyId))!.value).toEqual(f.old);
      const original = await reopened.unlockWorkspace(f.session.workspaceId, 'TEST_ONLY collection phrase');
      expect((await reopened.read<SetupDraft>(original, 'settings', f.draftId))!.value).toEqual(manual);
    },
  );
});
