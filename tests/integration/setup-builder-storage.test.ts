import { describe, expect, it, vi } from 'vitest';
import { validateDocument } from '../../src/app/validation';
import {
  manualAssignmentMatches,
  createManualAssignmentDraft,
} from '../../src/features/setup/manualAssignmentDraft';
import { validRecoveryCandidate, type SetupDraft } from '../../src/features/setup/setupRecovery';
import { createSetupBuilderRequest } from '../../src/features/setup/setupBuilderRequest';
import { setupOriginDraftId, type SetupOrigin } from '../../src/features/setup/setupBuilderRoutes';
import {
  applySetupBuilderVersion,
  commitSetupBuilderVersion,
  readSetupBuilderReview,
  withSetupBuilderRequest,
} from '../../src/features/setup/setupBuilderTransfer';
import { validateScenario } from '../../src/domain';
import type { Predicate, ScenarioDefinition } from '../../src/domain';
import { StorageError } from '../../src/storage/errors';
import type { LocalStore } from '../../src/storage';
import { makeStore, rawDatabase } from '../storage/helpers';
import { syntheticScenario } from '../domain/fixtures';

const origin: SetupOrigin = { kind: 'group', id: 'TEST_ONLY_group' };
const draftId = setupOriginDraftId(origin);
const legacyId = 'draft.setup.new';
const editId = 'TEST_ONLY_edit';

function originalScenario(): ScenarioDefinition {
  return {
    ...syntheticScenario(),
    guide: {
      version: 1,
      title: { fa: 'راهنمای آزمون', en: 'TEST_ONLY original guide' },
      sections: [
        {
          id: 'TEST_ONLY_instruction',
          title: { fa: '', en: 'TEST_ONLY instruction' },
          body: { fa: '', en: 'TEST_ONLY exact source instruction' },
          ruleRefs: [],
        },
      ],
    },
  };
}

function originalSetup(): SetupDraft {
  const players = [
    { id: 'p1', name: 'TEST_ONLY same name' },
    { id: 'p2', name: 'TEST_ONLY same name' },
    { id: 'p3', name: 'TEST_ONLY chosen player' },
    { id: 'p4', name: 'TEST_ONLY other player' },
  ];
  const counts = { observer: 1, ordinary: 2, opponent: 1 };
  return {
    name: 'TEST_ONLY source setup',
    scenarioKey: 'fixture@1.0.0',
    mode: 'standard',
    presetId: 'four',
    players,
    counts,
    method: 'manual',
    manualAssignment: createManualAssignmentDraft('fixture@1.0.0', players, counts, [
      { playerId: 'p1', roleId: 'ordinary' },
      { playerId: 'p2', roleId: 'ordinary' },
      { playerId: 'p3', roleId: 'observer' },
      { playerId: 'p4', roleId: 'opponent' },
    ]),
    favoriteId: 'TEST_ONLY_favorite',
    favoriteRevision: 7,
    groupId: 'TEST_ONLY_group',
    groupName: 'TEST_ONLY captured group',
    groupScenarioChosen: true,
  };
}

async function fixture(protection: 'plain' | 'encrypted' = 'plain') {
  const db = await makeStore({ validateDocument });
  const session = await db.store.createWorkspace({
    label: 'TEST_ONLY Builder collection',
    protection:
      protection === 'plain'
        ? { mode: 'plain' }
        : { mode: 'encrypted', passphrase: 'TEST_ONLY Builder collection phrase' },
  });
  const source = originalScenario();
  const request = createSetupBuilderRequest(source, editId, 'TEST_ONLY_personal');
  const old = originalSetup();
  const staged = withSetupBuilderRequest(old, request);
  const edited: ScenarioDefinition = {
    ...structuredClone(source),
    id: request.copyScenarioId,
    guide: {
      ...source.guide!,
      sections: source.guide!.sections.map((section) => ({
        ...section,
        body: { fa: '', en: 'TEST_ONLY personal instruction' },
      })),
    },
    roles: source.roles.map((role) => ({
      ...role,
      abilities: role.abilities.map((ability) => ({
        ...ability,
        description: { fa: '', en: 'TEST_ONLY personal ability instructions' },
      })),
    })),
  };
  await db.store.put(session, 'settings', legacyId, old, { expectedRevision: null });
  await db.store.put(session, 'settings', draftId, staged, { expectedRevision: null });
  const saved = await db.store.put(session, 'scenarios', `${edited.id}@${edited.version}`, edited, {
    expectedRevision: null,
  });
  return { ...db, session, source, request, old, staged, edited, saved };
}

describe('reviewed setup Builder storage protocol', () => {
  it('recovers the exact embedded source even when no catalog version exists', async () => {
    const f = await fixture();
    expect(await f.store.read(f.session, 'scenarios', 'fixture@1.0.0')).toBeNull();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    expect(review).toEqual({ revision: 1, value: f.staged });
    expect(review.value.builderRequest?.sourceScenario).toEqual(f.source);
    expect(review.value.builderRequest?.sourceScenario.guide?.sections[0].body.en).toBe(
      'TEST_ONLY exact source instruction',
    );
    review.value.players[0] = { ...review.value.players[0], name: 'TEST_ONLY local review change' };
    expect((await f.store.read(f.session, 'settings', draftId))!.value).toEqual(f.staged);
  });

  it('changes only the requested setup with exact CAS and leaves manual choices visibly stale', async () => {
    const f = await fixture();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    const before = structuredClone(review);
    const result = await commitSetupBuilderVersion(
      f.store,
      f.session,
      origin,
      editId,
      review,
      f.edited,
      () => true,
    );
    expect(result).toEqual({
      id: draftId,
      revision: 2,
      value: {
        ...f.old,
        scenarioKey: 'TEST_ONLY_personal@1.0.0',
        mode: 'custom',
        presetId: null,
        favoriteId: null,
        favoriteRevision: null,
        groupScenarioChosen: true,
      },
    });
    expect(result.value).not.toHaveProperty('builderRequest');
    expect(result.value.players).toEqual(f.old.players);
    expect(result.value.counts).toEqual(f.old.counts);
    expect(result.value.manualAssignment).toEqual(f.old.manualAssignment);
    expect(
      manualAssignmentMatches(
        result.value.manualAssignment!,
        result.value.scenarioKey,
        result.value.players,
        result.value.counts,
      ),
    ).toBe(false);
    expect(review).toEqual(before);
    expect((await f.store.read(f.session, 'settings', legacyId))!.value).toEqual(f.old);
    expect((await f.store.read(f.session, 'scenarios', f.saved.id))!.value).toEqual(f.edited);
    expect(await f.store.list(f.session, 'games')).toEqual([]);
  });

  it('keeps Distributor mode and unknown role counts for explicit later review', async () => {
    const f = await fixture();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    const reduced: ScenarioDefinition = {
      ...f.edited,
      roles: f.edited.roles.filter((role) => role.id !== 'ordinary'),
      presets: [],
    };
    expect(validateScenario(reduced).valid).toBe(true);
    const output = applySetupBuilderVersion(
      { ...review, value: { ...review.value, mode: 'distributor' } },
      reduced,
    );
    expect(output.mode).toBe('distributor');
    expect(output.counts).toEqual({ observer: 1, ordinary: 2, opponent: 1 });
    expect(output.manualAssignment).toEqual(f.old.manualAssignment);
  });

  it('keeps a diverged source recoverable but blocks applying against it', async () => {
    const f = await fixture();
    const changed = { ...f.staged, scenarioKey: 'TEST_ONLY_other@2.0.0' };
    await f.store.put(f.session, 'settings', draftId, changed, { expectedRevision: 1 });
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    expect(review.value).toEqual(changed);
    expect(() => applySetupBuilderVersion(review, f.edited)).toThrow('SOURCE_CHANGED');
    await expect(
      commitSetupBuilderVersion(f.store, f.session, origin, editId, review, f.edited, () => true),
    ).rejects.toMatchObject({ code: 'SOURCE_CHANGED' });
    expect((await f.store.read(f.session, 'settings', draftId))!.value).toEqual(changed);
  });

  it('refuses a missing, wrong or malformed request without creating a draft', async () => {
    const f = await fixture();
    await expect(readSetupBuilderReview(f.store, f.session, { kind: 'new' }, editId)).rejects.toMatchObject({
      code: 'INVALID_REQUEST',
    });
    await expect(
      readSetupBuilderReview(f.store, f.session, origin, 'TEST_ONLY_wrong_request'),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    await f.store.put(
      f.session,
      'settings',
      draftId,
      { ...f.old, builderRequest: { version: 2 } },
      { expectedRevision: 1 },
    );
    await expect(readSetupBuilderReview(f.store, f.session, origin, editId)).rejects.toMatchObject({
      code: 'INVALID_REQUEST',
    });
    expect(await f.store.read(f.session, 'settings', 'draft.setup-v2.new')).toBeNull();
  });

  it('refuses same-key edits even when that original version was never catalogued', async () => {
    const f = await fixture();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    const impostor = { ...f.edited, id: f.source.id, version: f.source.version };
    expect(() => applySetupBuilderVersion(review, impostor)).toThrow('VERSION_NOT_INDEPENDENT');
    expect((await f.store.read(f.session, 'settings', draftId))!.value).toEqual(f.staged);
  });

  it.each(['deleted', 'different-content'] as const)(
    'refuses a %s saved scenario without touching the setup',
    async (change) => {
      const f = await fixture();
      const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
      if (change === 'deleted')
        await f.store.delete(f.session, 'scenarios', f.saved.id, { expectedRevision: 1 });
      const candidate =
        change === 'different-content'
          ? { ...f.edited, description: { fa: '', en: 'TEST_ONLY uncommitted different content' } }
          : f.edited;
      await expect(
        commitSetupBuilderVersion(f.store, f.session, origin, editId, review, candidate, () => true),
      ).rejects.toMatchObject({ code: 'SCENARIO_NOT_SAVED' });
      expect((await f.store.read(f.session, 'settings', draftId))!.value).toEqual(f.staged);
    },
  );

  it('requires a new review after edits and then preserves the latest names, seats and deck', async () => {
    const f = await fixture();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    const latest = {
      ...f.staged,
      name: 'TEST_ONLY newer setup',
      players: [...f.old.players]
        .reverse()
        .map((player) => ({ ...player, name: `TEST_ONLY renamed ${player.id}` })),
      counts: { observer: 2, ordinary: 1, opponent: 1 },
    };
    await f.store.put(f.session, 'settings', draftId, latest, { expectedRevision: 1 });
    await expect(
      commitSetupBuilderVersion(f.store, f.session, origin, editId, review, f.edited, () => true),
    ).rejects.toMatchObject({ code: 'SETUP_CHANGED' });
    expect((await f.store.read(f.session, 'settings', draftId))!.value).toEqual(latest);
    const reviewedLatest = await readSetupBuilderReview(f.store, f.session, origin, editId);
    const result = await commitSetupBuilderVersion(
      f.store,
      f.session,
      origin,
      editId,
      reviewedLatest,
      f.edited,
      () => true,
    );
    expect(result.value.players).toEqual(latest.players);
    expect(result.value.counts).toEqual(latest.counts);
    expect(result.value.name).toBe('TEST_ONLY newer setup');
    expect(result.revision).toBe(3);
  });

  it('uses actual CAS when a second connection writes after verification but before replacement', async () => {
    const f = await fixture();
    const rival = await makeStore({ name: f.name, validateDocument });
    const rivalSession = await rival.store.unlockWorkspace(f.session.workspaceId);
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    const remote = { ...f.staged, name: 'TEST_ONLY competing tab' };
    const put = f.store.put.bind(f.store);
    vi.spyOn(f.store, 'put').mockImplementation(async (...args) => {
      await rival.store.put(rivalSession, 'settings', draftId, remote, { expectedRevision: 1 });
      return put(...args);
    });
    await expect(
      commitSetupBuilderVersion(f.store, f.session, origin, editId, review, f.edited, () => true),
    ).rejects.toMatchObject({ code: 'SETUP_CHANGED' });
    expect((await rival.store.read(rivalSession, 'settings', draftId))!.value).toEqual(remote);
    expect((await rival.store.read(rivalSession, 'scenarios', f.saved.id))!.value).toEqual(f.edited);
  });

  it.each([0, 1, 2])('writes nothing when caller context ends at read boundary %i', async (boundary) => {
    const f = await fixture();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    let active = boundary !== 0;
    let reads = 0;
    const adapter = {
      read: async (...args: Parameters<LocalStore['read']>) => {
        const result = await f.store.read(...args);
        if (++reads === boundary) active = false;
        return result;
      },
      put: vi.fn(),
    } as unknown as LocalStore;
    await expect(
      commitSetupBuilderVersion(adapter, f.session, origin, editId, review, f.edited, () => active),
    ).rejects.toMatchObject({ code: 'STALE_CONTEXT' });
    expect(adapter.put).not.toHaveBeenCalled();
    expect((await f.store.read(f.session, 'settings', draftId))!.value).toEqual(f.staged);
  });

  it('reports an actual saved replacement if context ends during its write', async () => {
    const f = await fixture();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    let active = true;
    const put = f.store.put.bind(f.store);
    vi.spyOn(f.store, 'put').mockImplementation(async (...args) => {
      const result = await put(...args);
      active = false;
      return result;
    });
    const result = await commitSetupBuilderVersion(
      f.store,
      f.session,
      origin,
      editId,
      review,
      f.edited,
      () => active,
    );
    expect(active).toBe(false);
    expect(result.revision).toBe(2);
    expect((await f.store.read(f.session, 'settings', draftId))!.value).toEqual(result.value);
    expect(result.value).not.toHaveProperty('builderRequest');
  });

  it('keeps the captured destination and value when caller objects change during a source read', async () => {
    const f = await fixture();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    const selected = structuredClone(f.edited);
    const target = { kind: 'group' as const, id: 'TEST_ONLY_group' };
    let release!: () => void;
    let entered!: () => void;
    const blocked = new Promise<void>((resolve) => {
      release = resolve;
    });
    const reading = new Promise<void>((resolve) => {
      entered = resolve;
    });
    const read = f.store.read.bind(f.store);
    vi.spyOn(f.store, 'read').mockImplementation(async (...args) => {
      if (args[1] === 'scenarios') {
        entered();
        await blocked;
      }
      return read(...args);
    });
    const pending = commitSetupBuilderVersion(
      f.store,
      f.session,
      target,
      editId,
      review,
      selected,
      () => true,
    );
    await reading;
    target.id = 'TEST_ONLY_another_group';
    review.value.name = 'TEST_ONLY later local input';
    Object.assign(selected.description, { en: 'TEST_ONLY later local scenario edit' });
    release();
    const result = await pending;
    expect(result.id).toBe(draftId);
    expect(result.value.name).toBe(f.old.name);
    expect(await f.store.read(f.session, 'settings', setupOriginDraftId(target))).toBeNull();
    expect((await f.store.read(f.session, 'scenarios', f.saved.id))!.value).toEqual(f.edited);
  });

  it('preserves both source draft and saved personal version after a replacement storage failure', async () => {
    const f = await fixture();
    const review = await readSetupBuilderReview(f.store, f.session, origin, editId);
    vi.spyOn(f.store, 'put').mockRejectedValueOnce(new StorageError('QUOTA_EXCEEDED'));
    await expect(
      commitSetupBuilderVersion(f.store, f.session, origin, editId, review, f.edited, () => true),
    ).rejects.toMatchObject({ code: 'QUOTA_EXCEEDED' });
    expect((await f.store.read(f.session, 'settings', draftId))!.value).toEqual(f.staged);
    expect((await f.store.read(f.session, 'scenarios', f.saved.id))!.value).toEqual(f.edited);
  });

  it('validates whole-candidate depth without raising limits or dropping a valid source', () => {
    let when: Predicate = { op: 'literal', value: true };
    for (let index = 0; index < 12; index++) when = { op: 'all', args: [when] };
    when = { op: 'not', arg: when };
    const source = originalScenario();
    const nested: ScenarioDefinition = {
      ...source,
      phases: source.phases.map((phase, index) =>
        index ? phase : { ...phase, transitions: [{ ...phase.transitions[0], when }] },
      ),
    };
    expect(validateScenario(nested).valid).toBe(true);
    const request = createSetupBuilderRequest(nested, editId, 'TEST_ONLY_personal');
    const old = originalSetup();
    const before = structuredClone({ request, old });
    expect(() => withSetupBuilderRequest(old, request)).toThrow('INVALID_REQUEST');
    expect({ request, old }).toEqual(before);
  });

  it('checks storage string bounds before returning a candidate and rejects mismatched sources', () => {
    const request = createSetupBuilderRequest(originalScenario(), editId, 'TEST_ONLY_personal');
    const huge = { ...originalSetup(), name: 'x'.repeat(1024 * 1024 + 1) };
    expect(() => withSetupBuilderRequest(huge, request)).toThrow('INVALID_REQUEST');
    expect(huge).not.toHaveProperty('builderRequest');
    expect(() => withSetupBuilderRequest({ ...originalSetup(), scenarioKey: 'other@1' }, request)).toThrow(
      'SOURCE_CHANGED',
    );
  });

  it('retains old drafts without optional request defaults', async () => {
    const f = await fixture();
    const legacy = (await f.store.read<SetupDraft>(f.session, 'settings', legacyId))!.value;
    expect(validRecoveryCandidate(legacy)).toBe(true);
    expect(legacy).toEqual(f.old);
    expect(legacy).not.toHaveProperty('builderRequest');
  });

  it.each([undefined, 'gzip'] as const)(
    'reopens an encrypted %s Backup with exact source, manual choices and request identity',
    async (compression) => {
      const f = await fixture('encrypted');
      const raw = await rawDatabase(f.name);
      const documents = await raw.getAll('documents');
      expect(JSON.stringify(documents)).not.toContain('TEST_ONLY exact source instruction');
      expect(JSON.stringify(documents)).not.toContain('TEST_ONLY chosen player');
      const backup = await f.store.exportBackup(
        { kind: 'workspaces', sessions: [f.session] },
        { compression, passphrase: 'TEST_ONLY portable Builder phrase' },
      );
      expect(await backup.text()).not.toContain('TEST_ONLY exact source instruction');
      const staged = await f.store.stageImport(backup, { passphrase: 'TEST_ONLY portable Builder phrase' });
      expect(staged.summary).toMatchObject({ version: compression ? 2 : 1, encrypted: true });
      const restored = await f.store.restoreImport(staged, {
        protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored Builder phrase' },
      });
      f.store.close();
      const reopened = (await makeStore({ name: f.name, validateDocument })).store;
      const session = await reopened.unlockWorkspace(restored[0].id, 'TEST_ONLY restored Builder phrase');
      expect(session.workspaceId).not.toBe(f.session.workspaceId);
      const review = await readSetupBuilderReview(reopened, session, origin, editId);
      expect(review).toEqual({ revision: 1, value: f.staged });
      expect(review.value.builderRequest?.sourceScenario).toEqual(f.source);
      const result = await commitSetupBuilderVersion(
        reopened,
        session,
        origin,
        editId,
        review,
        f.edited,
        () => true,
      );
      expect(result.value.players).toEqual(f.old.players);
      expect(result.value.manualAssignment).toEqual(f.old.manualAssignment);
      expect((await reopened.read(session, 'settings', legacyId))!.value).toEqual(f.old);
      const original = await reopened.unlockWorkspace(
        f.session.workspaceId,
        'TEST_ONLY Builder collection phrase',
      );
      expect((await reopened.read(original, 'settings', draftId))!.value).toEqual(f.staged);
    },
  );
});
