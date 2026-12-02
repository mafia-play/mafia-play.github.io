import { describe, expect, it } from 'vitest';
import { manualScenario } from '../../src/data/manual-scenario';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import { validateHistory, readAllGameEvents } from '../../src/app/history';
import { createGame, executeCommand, projectPublicGame, replayGame } from '../../src/domain';
import type { GameEvent, GameState, ScenarioDefinition } from '../../src/domain';
import { canonicalJson } from '../../src/storage/json';
import { sha256 } from '../../src/storage/crypto';
import { makeStore } from '../storage/helpers';
import {
  addComposerSource,
  chooseCompositionContract,
  compileComposition,
  emptyCompositionDraft,
  pinComposerSource,
  validCompositionDraft,
  type CompositionDraftV1,
} from '../../src/features/catalog/composer';

const callbacks = {
  validateDocument,
  validateEvent: validateStoredEvent,
  validateGameHistory: validateHistory,
};
async function composition() {
  let draft = emptyCompositionDraft('TEST_ONLY_composed');
  for (const id of ['TEST_ONLY_source_a', 'TEST_ONLY_source_b'])
    draft = addComposerSource(
      draft,
      await pinComposerSource({ ...structuredClone(manualScenario), id, familyId: id }),
    );
  draft = chooseCompositionContract(draft, draft.sources[0].sha256);
  draft = {
    ...draft,
    roles: draft.roles.map((entry) => ({ ...entry, count: 1 })),
    phaseBindings: draft.phaseBindings.map((entry) => ({ ...entry, contractPhaseId: entry.phaseId })),
    manualAcknowledged: true,
  };
  return { draft, scenario: (await compileComposition(draft)).scenario };
}

describe('composed definitions through existing durable boundaries', () => {
  it('keeps pins/deck/provenance through CAS, encrypted gzip restore, reopen and full replay without source catalog records', async () => {
    const first = await makeStore(callbacks);
    const second = await makeStore({ ...callbacks, name: first.name });
    const a = await first.store.createWorkspace({
      label: 'TEST_ONLY composition',
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY workspace phrase' },
    });
    const b = await second.store.unlockWorkspace(a.workspaceId, 'TEST_ONLY workspace phrase');
    const { draft, scenario } = await composition();
    await first.store.put(a, 'settings', 'draft.composition.fixture', draft, { expectedRevision: null });
    const definition = await first.store.put(a, 'scenarios', `${scenario.id}@${scenario.version}`, scenario, {
      expectedRevision: null,
    });
    await expect(
      second.store.put(
        b,
        'scenarios',
        `${scenario.id}@${scenario.version}`,
        { ...scenario, name: { fa: '', en: 'TEST_ONLY overwrite' } },
        { expectedRevision: null },
      ),
    ).rejects.toMatchObject({ code: 'REVISION_CONFLICT' });
    expect((await first.store.read(a, 'scenarios', definition.id))?.value).toEqual(scenario);
    const players = Array.from({ length: 6 }, (_, index) => ({
      id: `p${index + 1}`,
      name: `TEST_ONLY player ${index + 1}`,
    }));
    const created = createGame({
      id: 'TEST_ONLY_composed_game',
      commandId: 'TEST_ONLY_create',
      at: '2026-12-01T00:00:00.000Z',
      name: 'TEST_ONLY composed game',
      scenario,
      mode: 'custom',
      presetId: 'composition-deck',
      players,
      seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    });
    if (created.status !== 'accepted') throw new Error('TEST_ONLY composition creation failed');
    await first.store.commitGame(a, {
      gameId: created.nextState.id,
      expectedRevision: null,
      commitId: 'TEST_ONLY_create',
      snapshot: created.nextState,
      events: created.events,
    });
    const allocated = executeCommand(created.nextState, {
      gameId: created.nextState.id,
      commandId: 'TEST_ONLY_allocate',
      expectedRevision: 1,
      at: '2026-12-01T00:00:01.000Z',
      actor: { kind: 'moderator' },
      command: {
        type: 'set-allocation',
        method: 'ordered',
        allocation: players.map((player, index) => ({
          playerId: player.id,
          roleId: scenario.roles[index].id,
        })),
      },
    });
    if (allocated.status !== 'accepted') throw new Error('TEST_ONLY composition allocation failed');
    await first.store.commitGame(a, {
      gameId: allocated.nextState.id,
      expectedRevision: 1,
      commitId: 'TEST_ONLY_allocate',
      snapshot: allocated.nextState,
      events: allocated.events,
    });
    const competing = ['left', 'right'].map((suffix) =>
      executeCommand(allocated.nextState, {
        gameId: allocated.nextState.id,
        commandId: `TEST_ONLY_${suffix}`,
        expectedRevision: 2,
        at: '2026-12-01T00:00:02.000Z',
        actor: { kind: 'moderator' },
        command: { type: 'rename-game', name: `TEST_ONLY ${suffix}` },
      }),
    );
    const commits = competing.map((result, index) => {
      if (result.status !== 'accepted') throw new Error('TEST_ONLY competing command failed');
      return {
        gameId: result.nextState.id,
        expectedRevision: 2,
        commitId: `TEST_ONLY_${index ? 'right' : 'left'}`,
        snapshot: result.nextState,
        events: result.events,
      };
    });
    const attempts = await Promise.allSettled([
      first.store.commitGame(a, commits[0]),
      second.store.commitGame(b, commits[1]),
    ]);
    expect(attempts.filter((entry) => entry.status === 'fulfilled')).toHaveLength(1);
    expect(attempts.find((entry) => entry.status === 'rejected')).toMatchObject({
      reason: { code: 'REVISION_CONFLICT' },
    });
    const receipt =
      attempts[0].status === 'fulfilled'
        ? await first.store.commitGame(a, commits[0])
        : await second.store.commitGame(b, commits[1]);
    expect(receipt.replayed).toBe(true);
    const saved = (await first.store.read<GameState>(a, 'games', allocated.nextState.id))!.value;
    const exported = await first.store.exportBackup(
      { kind: 'workspaces', sessions: [a] },
      { compression: 'gzip', passphrase: 'TEST_ONLY portable composition phrase' },
    );
    expect(await exported.text()).not.toContain(draft.sources[0].sha256);
    const stage = await first.store.stageImport(exported, {
      passphrase: 'TEST_ONLY portable composition phrase',
    });
    expect(stage.summary).toMatchObject({
      version: 2,
      encrypted: true,
      compression: 'gzip',
      gameCount: 1,
      eventCount: 3,
    });
    const restored = await first.store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored composition phrase' },
    });
    expect(restored[0].id).not.toBe(a.workspaceId);
    first.store.close();
    const reopened = (await makeStore({ ...callbacks, name: first.name })).store;
    const session = await reopened.unlockWorkspace(restored[0].id, 'TEST_ONLY restored composition phrase');
    const recovered = (await reopened.read<GameState>(session, 'games', saved.id))!.value;
    expect(recovered).toEqual(saved);
    expect(replayGame(null, await readAllGameEvents(reopened, session, saved.id))).toEqual({
      valid: true,
      state: saved,
    });
    const recoveredDraft = (await reopened.read<CompositionDraftV1>(
      session,
      'settings',
      'draft.composition.fixture',
    ))!.value;
    expect(validCompositionDraft(recoveredDraft)).toBe(true);
    expect((await compileComposition(recoveredDraft)).scenario).toEqual(scenario);
    expect((await reopened.list<ScenarioDefinition>(session, 'scenarios')).map((entry) => entry.id)).toEqual([
      `${scenario.id}@${scenario.version}`,
    ]);
    expect(JSON.stringify(projectPublicGame(recovered))).not.toMatch(
      /sourceHash|sha256|composition|TEST_ONLY_source/,
    );
    expect(canonicalJson(recovered.scenario.composition)).toBe(canonicalJson(scenario.composition));
  });

  it('rejects a rechecksummed Backup whose composed creation and final snapshot disagree', async () => {
    const context = await makeStore(callbacks);
    const session = await context.store.createWorkspace({
      label: 'TEST_ONLY forged composition',
      protection: { mode: 'plain' },
    });
    const { scenario } = await composition();
    const created = createGame({
      id: 'TEST_ONLY_forged',
      commandId: 'TEST_ONLY_created',
      at: '2026-12-01T00:00:00.000Z',
      name: 'TEST_ONLY forged source',
      scenario,
      mode: 'custom',
      presetId: null,
      players: [{ id: 'p1', name: 'TEST_ONLY player' }],
      seats: [{ playerId: 'p1', number: 1 }],
    });
    if (created.status !== 'accepted') throw new Error('TEST_ONLY creation failed');
    await context.store.commitGame(session, {
      gameId: created.nextState.id,
      expectedRevision: null,
      commitId: 'TEST_ONLY_created',
      snapshot: created.nextState,
      events: created.events,
    });
    const exported = await context.store.exportBackup({
      kind: 'game',
      session,
      gameId: created.nextState.id,
    });
    const forged = JSON.parse(await exported.text());
    forged.payload.workspaces[0].documents[0].value.scenario.composition.sources[0].name.en =
      'TEST_ONLY forged attribution';
    const { checksum: _checksum, ...header } = forged;
    forged.checksum.value = await sha256(canonicalJson(header));
    await expect(context.store.stageImport(JSON.stringify(forged))).rejects.toMatchObject({
      code: 'INVALID_DATA',
    });
    expect((await context.store.listWorkspaces()).map((entry) => entry.id)).toEqual([session.workspaceId]);
    expect((await context.store.read(session, 'games', created.nextState.id))?.value).toEqual(
      created.nextState,
    );
    expect(await context.store.readGameEvents<GameEvent>(session, created.nextState.id)).toEqual(
      created.events,
    );
  });
});
