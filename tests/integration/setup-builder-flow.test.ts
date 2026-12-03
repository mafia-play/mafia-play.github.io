import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { SetupPage } from '../../src/features/SetupPage';
import { BuilderPage } from '../../src/features/BuilderPage';
import { SetupBuilderLoader, type SetupBuilderTarget } from '../../src/features/setup/SetupBuilderLoader';
import { AbilityEditor, LocalizedFields } from '../../src/features/catalog/BuilderControls';
import { RolePicker } from '../../src/features/setup/RolePicker';
import { ManualAssignmentEditor } from '../../src/features/setup/ManualAssignmentEditor';
import { RoleAbilityPreview } from '../../src/features/setup/RoleAbilityPreview';
import { Button } from '../../src/ui/components';
import {
  parseSetupBuilderRoute,
  setupBuilderDraftId,
  setupOriginDraftId,
  setupPath,
  type SetupOrigin,
} from '../../src/features/setup/setupBuilderRoutes';
import { createManualAssignmentDraft } from '../../src/features/setup/manualAssignmentDraft';
import type { SetupDraft } from '../../src/features/setup/setupRecovery';
import { assigned, clone, syntheticScenario } from '../domain/fixtures';
import { createGame, executeCommand, validateScenario } from '../../src/domain';
import type { CreateGameInput, GameCommand, GameState, ScenarioDefinition } from '../../src/domain';

type Props = Record<string, any>;
type Page = HookHarness<ReactNode>;
type ReadGate = (workspaceId: string, collection: string, id: string) => Promise<void>;
type WriteGate = (workspaceId: string, collection: string, id: string, value: unknown) => Promise<void>;
type Write = { workspaceId: string; collection: string; id: string; value: any; revision: number };

const bridge = vi.hoisted(() => ({
  app: {} as Props,
  records: new Map<string, any>(),
  writes: [] as Write[],
  serial: 0,
  beforeRead: null as ReadGate | null,
  beforeWrite: null as WriteGate | null,
  saveRefused: false,
  game: null as GameState | null,
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: 'en', usageMode: 'expert' },
    t: (_fa: string, en: string) => en,
    n: String,
  }),
}));
vi.mock('../../src/app/utilities', async () => ({
  ...(await vi.importActual<typeof import('../../src/app/utilities')>('../../src/app/utilities')),
  newId: (prefix: string) => `TEST_ONLY_${prefix}_${++bridge.serial}`,
}));

const mounted: Page[] = [];
const workspaceId = 'TEST_ONLY_workspace';
const key = (workspace: string, collection: string, id: string) => `${workspace}/${collection}/${id}`;
const sourceKey = 'fixture@1.0.0';
const original: ScenarioDefinition = {
  ...syntheticScenario(),
  provenance: { kind: 'adaptation', sources: [], unresolved: [], declaredRulesStatus: 'custom' },
};
const roster = [
  { id: 'p1', name: 'TEST_ONLY first name' },
  { id: 'p2', name: 'TEST_ONLY second name' },
  { id: 'p3', name: 'TEST_ONLY third name' },
  { id: 'p4', name: 'TEST_ONLY fourth name' },
];
const counts = { observer: 1, ordinary: 2, opponent: 1 };

function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value)
    ? [value, ...elements(value.props.children), ...elements(value.props.actions)]
    : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ').replace(/\s+/gu, ' ').trim();
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function button(tree: ReactNode, label: string): ReactElement<Props> {
  const result = elements(tree).find(
    (node) => (node.type === Button || node.type === 'button') && text(node) === label,
  );
  if (!result) throw new Error(`TEST_ONLY missing button ${label}`);
  return result;
}
function field(tree: ReactNode, label: string): ReactElement<Props> {
  const parent = elements(tree).find((node) => node.props.label === label);
  const result =
    parent &&
    elements(parent.props.children).find((node) =>
      ['input', 'select', 'textarea'].includes(String(node.type)),
    );
  if (!result) throw new Error(`TEST_ONLY missing field ${label}`);
  return result;
}
function child(tree: ReactNode, component: unknown): ReactElement<Props> {
  const result = elements(tree).find((node) => node.type === component);
  if (!result) throw new Error('TEST_ONLY missing expected component');
  return result;
}
function mount(render: () => ReactNode): Page {
  const page = new HookHarness(render);
  mounted.push(page);
  page.render();
  return page;
}
async function settle(...pages: Page[]) {
  for (const page of pages) await page.settle(80);
}
function change(page: Page, label: string, value: string) {
  field(page.value, label).props.onChange({ target: { value } });
  page.render();
}
function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function record(origin: SetupOrigin) {
  return bridge.records.get(key(workspaceId, 'settings', setupOriginDraftId(origin)));
}
function seed(origin: SetupOrigin, overrides: Partial<SetupDraft> = {}) {
  const draft: SetupDraft = {
    name: 'TEST_ONLY named setup',
    scenarioKey: sourceKey,
    mode: 'standard',
    presetId: 'four',
    players: clone(roster),
    counts: clone(counts),
    method: 'ordered',
    favoriteId: null,
    favoriteRevision: null,
    ...overrides,
  };
  if (origin.kind === 'group') {
    Object.assign(draft, { groupId: origin.id, groupName: 'TEST_ONLY group', groupScenarioChosen: true });
    bridge.app.groups = [{ id: origin.id, revision: 1, value: { name: 'TEST_ONLY group', players: roster } }];
  }
  if (origin.kind === 'favorite') {
    bridge.app.presets = [
      {
        id: origin.id,
        revision: 1,
        value: {
          id: origin.id,
          name: 'TEST_ONLY favorite',
          scenarioId: original.id,
          scenarioVersion: original.version,
          roleCounts: clone(counts),
          playerCount: roster.length,
        },
      },
    ];
    Object.assign(draft, { favoriteId: origin.id, favoriteRevision: 1 });
  }
  if (origin.kind === 'copy') bridge.app.games = [{ ...assigned(), id: origin.id }];
  if (origin.kind === 'distributor') Object.assign(draft, { mode: 'distributor', presetId: null });
  bridge.records.set(key(workspaceId, 'settings', setupOriginDraftId(origin)), {
    id: setupOriginDraftId(origin),
    revision: 3,
    value: clone(draft),
  });
  return clone(draft);
}
function setupProps(origin: SetupOrigin) {
  return {
    ...(origin.kind === 'copy' ? { copyId: origin.id } : {}),
    ...(origin.kind === 'favorite' ? { favoriteId: origin.id } : {}),
    ...(origin.kind === 'group' ? { groupId: origin.id } : {}),
    ...(origin.kind === 'distributor' ? { task: 'distributor' as const } : {}),
  };
}
async function setup(origin: SetupOrigin) {
  const navigate = vi.fn();
  const page = mount(() => SetupPage({ ...setupProps(origin), navigate }));
  await settle(page);
  return { page, navigate };
}
async function open(origin: SetupOrigin) {
  const flow = await setup(origin);
  button(flow.page.value, 'Edit roles and abilities').props.onClick();
  await settle(flow.page);
  expect(flow.navigate).toHaveBeenCalledTimes(1);
  const route = flow.navigate.mock.calls[0]![0] as string;
  const parsed = parseSetupBuilderRoute(new URLSearchParams(route.split('?')[1]));
  if (!parsed) throw new Error('TEST_ONLY setup emitted an invalid editor route');
  expect(parsed.origin).toEqual(origin);
  return { ...flow, route, target: parsed };
}
async function editor(target: SetupBuilderTarget) {
  const navigate = vi.fn();
  const wrapper = BuilderPage({ setupTarget: target, navigate });
  expect(wrapper.type).toBe(SetupBuilderLoader);
  const loader = mount(() => (wrapper.type as (props: Props) => ReactNode)(wrapper.props));
  await settle(loader);
  const content = loader.value as ReactElement<Props>;
  if (!isValidElement(content) || typeof content.type !== 'function')
    throw new Error('TEST_ONLY editor was not loaded');
  const page = mount(() => (content.type as (props: Props) => ReactNode)(content.props));
  await settle(page);
  return { loader, page, navigate };
}
function editRoleAndAbility(page: Page, name = 'TEST_ONLY edited observer') {
  const localized = elements(page.value).find(
    (node) =>
      node.type === LocalizedFields &&
      node.props.label[1] === 'Role name' &&
      node.props.value.en === original.roles[0]!.name.en,
  );
  if (!localized) throw new Error('TEST_ONLY missing observer name editor');
  const controls = LocalizedFields(localized.props as Parameters<typeof LocalizedFields>[0]);
  field(controls, 'Role name · English').props.onChange({ target: { value: name } });
  page.render();
  const ability = child(page.value, AbilityEditor);
  const abilityControls = AbilityEditor(ability.props as Parameters<typeof AbilityEditor>[0]);
  field(abilityControls, 'Use limit; empty means unlimited').props.onChange({ target: { value: '2' } });
  page.render();
}
function manualEditor(page: Page) {
  const element = child(page.value, ManualAssignmentEditor);
  return ManualAssignmentEditor(element.props as Parameters<typeof ManualAssignmentEditor>[0]);
}

beforeEach(() => {
  bridge.records.clear();
  bridge.writes.length = 0;
  bridge.serial = 0;
  bridge.beforeRead = null;
  bridge.beforeWrite = null;
  bridge.saveRefused = false;
  bridge.game = null;
  const source = { id: sourceKey, revision: 4, value: clone(original) };
  bridge.records.set(key(workspaceId, 'scenarios', sourceKey), source);
  const store = {
    read: vi.fn(async (session, collection, id) => {
      await bridge.beforeRead?.(session.workspaceId, collection, id);
      return clone(bridge.records.get(key(session.workspaceId, collection, id)) ?? null);
    }),
    put: vi.fn(async (session, collection, id, value, options) => {
      await bridge.beforeWrite?.(session.workspaceId, collection, id, value);
      const storageKey = key(session.workspaceId, collection, id);
      const prior = bridge.records.get(storageKey);
      if ((prior?.revision ?? null) !== options.expectedRevision)
        throw Object.assign(new Error('TEST_ONLY stale writer'), { code: 'REVISION_CONFLICT' });
      const next = { id, revision: (prior?.revision ?? 0) + 1, value: clone(value) };
      bridge.records.set(storageKey, next);
      bridge.writes.push({ workspaceId: session.workspaceId, collection, ...clone(next) });
      return clone(next);
    }),
  };
  bridge.app = {
    store,
    session: { workspaceId },
    saving: false,
    games: [],
    scenarios: [clone(source)],
    groups: [],
    presets: [],
    notify: vi.fn(),
    report: vi.fn(),
    saveDocument: vi.fn(async (collection, id, value, expectedRevision) => {
      if (bridge.saveRefused) {
        bridge.app.report(new Error('TEST_ONLY scenario save refused'));
        return false;
      }
      const captured = bridge.app.session;
      const saved = await store.put(captured, collection, id, value, { expectedRevision });
      if (bridge.app.session === captured && collection === 'scenarios')
        bridge.app.scenarios = [...bridge.app.scenarios.filter((entry: Props) => entry.id !== id), saved];
      return true;
    }),
    create: vi.fn(async (input: CreateGameInput) => {
      const result = createGame({
        ...input,
        id: 'TEST_ONLY_created_game',
        commandId: 'TEST_ONLY_create',
        at: '2026-12-02T10:00:00.000Z',
      });
      if (result.status !== 'accepted') throw new Error(`TEST_ONLY create refused ${JSON.stringify(result)}`);
      bridge.game = result.nextState;
      return result.nextState;
    }),
    command: vi.fn(async (state: GameState, command: GameCommand) => {
      const result = executeCommand(state, {
        gameId: state.id,
        commandId: 'TEST_ONLY_allocate',
        expectedRevision: state.revision,
        at: '2026-12-02T10:00:01.000Z',
        actor: { kind: 'moderator' },
        command,
      });
      if (result.status !== 'accepted')
        throw new Error(`TEST_ONLY command refused ${JSON.stringify(result)}`);
      bridge.game = result.nextState;
      return result.nextState;
    }),
  };
  vi.stubGlobal(
    'window',
    Object.assign(new EventTarget(), { location: { hash: '', href: 'https://example.test/' } }),
  );
  vi.stubGlobal('document', new EventTarget());
});
afterEach(() => {
  mounted.splice(0).forEach((page) => page.unmount());
  vi.unstubAllGlobals();
});

describe('setup and personal rules editor round trip', () => {
  it('saves edited role powers before selecting them for the same group without changing its exact deck', async () => {
    const origin = { kind: 'group', id: 'TEST_ONLY_group' } as const;
    const initial = seed(origin, {
      method: 'manual',
      manualAssignment: createManualAssignmentDraft(sourceKey, roster, counts, [
        { playerId: 'p1', roleId: 'ordinary' },
        { playerId: 'p2', roleId: 'observer' },
        { playerId: 'p3', roleId: 'ordinary' },
        { playerId: 'p4', roleId: 'opponent' },
      ]),
    });
    const flow = await open(origin);
    const staged = clone(record(origin));
    expect(staged.value).toMatchObject(initial);
    expect(staged.value.builderRequest.sourceScenario).toEqual(original);
    expect(bridge.app.create).not.toHaveBeenCalled();
    flow.page.unmount();
    const edit = await editor(flow.target);
    editRoleAndAbility(edit.page);
    button(edit.page.value, 'Save and use in setup').props.onClick();
    await settle(edit.page);
    const target = record(origin);
    const saved = bridge.records.get(key(workspaceId, 'scenarios', target.value.scenarioKey));
    expect(saved.value.id).toBe(staged.value.builderRequest.copyScenarioId);
    expect(saved.value.id).not.toBe(original.id);
    expect(saved.value.roles[0].name.en).toBe('TEST_ONLY edited observer');
    expect(saved.value.roles[0].abilities[0].maxUses).toBe(2);
    expect(saved.value.provenance).toMatchObject({ kind: 'user', declaredRulesStatus: 'custom' });
    expect(validateScenario(saved.value).valid).toBe(true);
    expect(target.value).toEqual({
      ...initial,
      scenarioKey: `${saved.value.id}@${saved.value.version}`,
      mode: 'custom',
      presetId: null,
      favoriteId: null,
      favoriteRevision: null,
      groupScenarioChosen: true,
    });
    const saveIndex = bridge.writes.findIndex((write) => write.collection === 'scenarios');
    const bindIndex = bridge.writes.findIndex(
      (write) =>
        write.id === setupOriginDraftId(origin) && write.value.scenarioKey === target.value.scenarioKey,
    );
    expect(saveIndex).toBeGreaterThanOrEqual(0);
    expect(bindIndex).toBeGreaterThan(saveIndex);
    expect(edit.navigate).toHaveBeenCalledExactlyOnceWith('/new?group=TEST_ONLY_group&step=roles');
    expect(bridge.records.get(key(workspaceId, 'scenarios', sourceKey)).value).toEqual(original);
    edit.page.unmount();
    edit.loader.unmount();
    const returned = await setup(origin);
    expect(child(returned.page.value, RolePicker).props.scenario).toEqual(saved.value);
    expect(button(returned.page.value, 'Create and open game').props.disabled).toBe(true);
    change(returned.page, 'Dealing method', 'ordered');
    button(returned.page.value, 'Create and open game').props.onClick();
    await settle(returned.page);
    expect(bridge.game?.players.map(({ id, name }) => ({ id, name }))).toEqual(roster);
    expect(bridge.game?.seats).toEqual(
      roster.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    );
    expect(bridge.game?.scenario).toEqual(saved.value);
    expect(bridge.game?.players.map((player) => player.roleId)).toEqual([
      'observer',
      'ordinary',
      'ordinary',
      'opponent',
    ]);
  });

  it('flushes Back edits and resumes the same request for normal, copy, favorite and distributor origins', async () => {
    const origins: SetupOrigin[] = [
      { kind: 'new' },
      { kind: 'copy', id: 'TEST_ONLY_copy' },
      { kind: 'favorite', id: 'TEST_ONLY_favorite' },
      { kind: 'distributor' },
    ];
    for (const origin of origins) {
      const initial = seed(origin);
      const flow = await open(origin);
      flow.page.unmount();
      const before = clone(record(origin));
      const edit = await editor(flow.target);
      editRoleAndAbility(edit.page, `TEST_ONLY retained ${origin.kind}`);
      button(edit.page.value, 'Back to setup').props.onClick();
      await settle(edit.page);
      expect(edit.navigate).toHaveBeenCalledExactlyOnceWith(
        `${setupPath(origin)}${origin.kind === 'new' ? '?' : '&'}step=roles`,
      );
      expect(record(origin)).toEqual(before);
      const draftId = setupBuilderDraftId(origin, flow.target.requestId);
      const stored = bridge.records.get(key(workspaceId, 'settings', draftId));
      expect(stored.value.roles[0].name.en).toBe(`TEST_ONLY retained ${origin.kind}`);
      expect(stored.value.roles[0].abilities[0].maxUses).toBe(2);
      edit.page.unmount();
      edit.loader.unmount();
      const resumedSetup = await setup(origin);
      button(resumedSetup.page.value, 'Resume ability edits').props.onClick();
      await settle(resumedSetup.page);
      expect(resumedSetup.navigate).toHaveBeenCalledExactlyOnceWith(flow.route);
      expect(record(origin).value.players).toEqual(initial.players);
      expect(record(origin).value.counts).toEqual(initial.counts);
      expect(record(origin).value.mode).toBe(initial.mode);
      resumedSetup.page.unmount();
      const resumedEditor = await editor(flow.target);
      expect(child(resumedEditor.page.value, AbilityEditor).props.value.maxUses).toBe(2);
      expect(
        elements(resumedEditor.page.value).some(
          (node) =>
            node.type === LocalizedFields && node.props.value.en === `TEST_ONLY retained ${origin.kind}`,
        ),
      ).toBe(true);
      resumedEditor.page.unmount();
      resumedEditor.loader.unmount();
    }
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(bridge.app.create).not.toHaveBeenCalled();
  });

  it('keeps the editor unmounted until the exact request loads and ignores a stale route completion', async () => {
    const origin = { kind: 'new' } as const;
    seed(origin);
    const flow = await open(origin);
    flow.page.unmount();
    const gate = deferred(),
      entered = deferred();
    bridge.beforeRead = async (_workspace, collection, id) => {
      if (collection === 'settings' && id === setupOriginDraftId(origin)) {
        bridge.beforeRead = null;
        entered.resolve();
        await gate.promise;
      }
    };
    let target: SetupBuilderTarget = flow.target;
    const children = vi.fn(() => 'TEST_ONLY editor mounted');
    const loader = mount(() => SetupBuilderLoader({ target, navigate: vi.fn(), children }));
    await entered.promise;
    expect(children).not.toHaveBeenCalled();
    expect(text(loader.value)).toContain('Opening this setup');
    target = { origin, requestId: 'TEST_ONLY_other_request' };
    loader.render();
    await settle(loader);
    expect(children).not.toHaveBeenCalled();
    expect(text(loader.value)).toContain('could not be opened');
    gate.resolve();
    await settle(loader);
    expect(children).not.toHaveBeenCalled();
    expect(text(loader.value)).toContain('could not be opened');
  });

  it('keeps a failed staging write visible without navigating or changing the stored setup', async () => {
    const origin = { kind: 'new' } as const;
    seed(origin);
    const initial = clone(record(origin));
    const flow = await setup(origin);
    bridge.beforeWrite = async () => {
      bridge.beforeWrite = null;
      throw new Error('TEST_ONLY quota failure');
    };
    button(flow.page.value, 'Edit roles and abilities').props.onClick();
    await settle(flow.page);
    expect(flow.navigate).not.toHaveBeenCalled();
    expect(record(origin)).toEqual(initial);
    expect(button(flow.page.value, 'Resume ability edits').props.disabled).toBe(true);
    expect(bridge.app.report).toHaveBeenCalledOnce();
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(bridge.app.create).not.toHaveBeenCalled();
  });

  it('retains actual edits when saving the personal scenario fails, then retries without a target overwrite', async () => {
    const origin = { kind: 'new' } as const;
    seed(origin);
    const flow = await open(origin);
    flow.page.unmount();
    const staged = clone(record(origin));
    const edit = await editor(flow.target);
    editRoleAndAbility(edit.page);
    bridge.saveRefused = true;
    button(edit.page.value, 'Save and use in setup').props.onClick();
    await settle(edit.page);
    expect(edit.navigate).not.toHaveBeenCalled();
    expect(record(origin)).toEqual(staged);
    const draft = bridge.records.get(
      key(workspaceId, 'settings', setupBuilderDraftId(origin, flow.target.requestId)),
    );
    expect(draft.value.roles[0].abilities[0].maxUses).toBe(2);
    expect(bridge.writes.filter((write) => write.collection === 'scenarios')).toHaveLength(0);
    bridge.saveRefused = false;
    button(edit.page.value, 'Save and use in setup').props.onClick();
    await settle(edit.page);
    expect(edit.navigate).toHaveBeenCalledExactlyOnceWith('/new?step=roles');
    expect(record(origin).value.counts).toEqual(counts);
    expect(bridge.writes.filter((write) => write.collection === 'scenarios')).toHaveLength(1);
  });

  it('preserves a competing setup write, then requires explicit latest review before using the saved version', async () => {
    const origin = { kind: 'group', id: 'TEST_ONLY_group' } as const;
    seed(origin);
    const flow = await open(origin);
    flow.page.unmount();
    const edit = await editor(flow.target);
    editRoleAndAbility(edit.page);
    const targetId = setupOriginDraftId(origin);
    bridge.beforeWrite = async (_workspace, collection, id, value) => {
      if (collection === 'settings' && id === targetId && !(value as SetupDraft).builderRequest) {
        bridge.beforeWrite = null;
        const prior = record(origin);
        bridge.records.set(key(workspaceId, 'settings', targetId), {
          ...clone(prior),
          revision: prior.revision + 1,
          value: {
            ...clone(prior.value),
            name: 'TEST_ONLY newer setup',
            players: [...clone(roster)].reverse(),
          },
        });
      }
    };
    button(edit.page.value, 'Save and use in setup').props.onClick();
    await settle(edit.page);
    expect(edit.navigate).not.toHaveBeenCalled();
    expect(record(origin).value.name).toBe('TEST_ONLY newer setup');
    expect(record(origin).value.scenarioKey).toBe(sourceKey);
    expect(record(origin).value.builderRequest.id).toBe(flow.target.requestId);
    expect(text(edit.page.value)).toContain('setup was not replaced');
    expect(text(edit.page.value)).toContain('This version is already saved with these edits.');
    expect(text(edit.page.value)).not.toContain('Choose a new version number.');
    expect(bridge.writes.filter((write) => write.collection === 'scenarios')).toHaveLength(1);
    button(edit.page.value, 'Review latest setup').props.onClick();
    await settle(edit.page);
    expect(edit.navigate).not.toHaveBeenCalled();
    expect(record(origin).value.scenarioKey).toBe(sourceKey);
    button(edit.page.value, 'Use saved version in setup').props.onClick();
    await settle(edit.page);
    expect(edit.navigate).toHaveBeenCalledExactlyOnceWith('/new?group=TEST_ONLY_group&step=roles');
    expect(record(origin).value.name).toBe('TEST_ONLY newer setup');
    expect(record(origin).value.players).toEqual([...roster].reverse());
    expect(record(origin).value.counts).toEqual(counts);
    expect(record(origin).value.groupId).toBe(origin.id);
    expect(record(origin).value.builderRequest).toBeUndefined();
    expect(bridge.writes.filter((write) => write.collection === 'scenarios')).toHaveLength(1);
  });

  it('refuses use after explicit latest review finds a different selected source', async () => {
    const origin = { kind: 'new' } as const;
    seed(origin);
    const flow = await open(origin);
    flow.page.unmount();
    const edit = await editor(flow.target);
    editRoleAndAbility(edit.page);
    const prior = record(origin);
    const latest = {
      ...clone(prior),
      revision: prior.revision + 1,
      value: { ...clone(prior.value), scenarioKey: 'TEST_ONLY_other_source@1.0.0' },
    };
    bridge.records.set(key(workspaceId, 'settings', setupOriginDraftId(origin)), latest);
    button(edit.page.value, 'Review latest setup').props.onClick();
    await settle(edit.page);
    expect(text(edit.page.value)).toContain('now uses different rules');
    expect(button(edit.page.value, 'Save and use in setup').props.disabled).toBe(true);
    button(edit.page.value, 'Save and use in setup').props.onClick();
    await settle(edit.page);
    expect(record(origin)).toEqual(latest);
    expect(edit.navigate).not.toHaveBeenCalled();
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
  });

  it('coalesces repeated open clicks and does not navigate after a held staging write changes workspace', async () => {
    const origin = { kind: 'new' } as const;
    seed(origin);
    const flow = await setup(origin);
    const gate = deferred(),
      entered = deferred();
    bridge.beforeWrite = async () => {
      bridge.beforeWrite = null;
      entered.resolve();
      await gate.promise;
    };
    const action = button(flow.page.value, 'Edit roles and abilities').props.onClick;
    action();
    action();
    await entered.promise;
    bridge.app.session = { workspaceId: 'TEST_ONLY_other_workspace' };
    flow.page.render();
    await settle(flow.page);
    gate.resolve();
    await settle(flow.page);
    expect(flow.navigate).not.toHaveBeenCalled();
    expect(bridge.writes.filter((write) => write.id === setupOriginDraftId(origin))).toHaveLength(1);
    expect(bridge.writes.every((write) => write.workspaceId === workspaceId)).toBe(true);
    expect(bridge.records.has(key('TEST_ONLY_other_workspace', 'settings', setupOriginDraftId(origin)))).toBe(
      false,
    );
  });

  it('does not bind or navigate after an editor unmounts during a held scenario lookup', async () => {
    const origin = { kind: 'new' } as const;
    seed(origin);
    const flow = await open(origin);
    flow.page.unmount();
    const staged = clone(record(origin));
    const edit = await editor(flow.target);
    editRoleAndAbility(edit.page);
    const gate = deferred(),
      entered = deferred();
    bridge.beforeRead = async (_workspace, collection, id) => {
      if (collection === 'scenarios' && id !== sourceKey) {
        bridge.beforeRead = null;
        entered.resolve();
        await gate.promise;
      }
    };
    const action = button(edit.page.value, 'Save and use in setup').props.onClick;
    action();
    action();
    await entered.promise;
    edit.page.unmount();
    edit.loader.unmount();
    gate.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(edit.navigate).not.toHaveBeenCalled();
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(record(origin)).toEqual(staged);
    const savedDraft = bridge.records.get(
      key(workspaceId, 'settings', setupBuilderDraftId(origin, flow.target.requestId)),
    );
    expect(savedDraft.value.roles[0].abilities[0].maxUses).toBe(2);
  });

  it('resumes the pinned source when its catalog entry disappears while blocking a fresh copy', async () => {
    const origin = { kind: 'new' } as const;
    seed(origin);
    const flow = await open(origin);
    flow.page.unmount();
    const staged = clone(record(origin));
    bridge.app.scenarios = [];
    const returned = await setup(origin);
    const resume = button(returned.page.value, 'Resume ability edits');
    expect(resume.props.disabled).toBe(false);
    const fresh = button(returned.page.value, 'Start a fresh personal version');
    expect(fresh.props.disabled).toBe(true);
    fresh.props.onClick();
    await settle(returned.page);
    expect(record(origin)).toEqual(staged);
    expect(returned.navigate).not.toHaveBeenCalled();
    resume.props.onClick();
    await settle(returned.page);
    expect(returned.navigate).toHaveBeenCalledExactlyOnceWith(flow.route);
    expect(record(origin).value.builderRequest).toEqual(staged.value.builderRequest);
    returned.page.unmount();
    const edit = await editor(flow.target);
    const ability = child(edit.page.value, AbilityEditor);
    expect(ability.props.scenario.roles).toEqual(original.roles);
    expect(ability.props.scenario.phases).toEqual(original.phases);
    expect(ability.props.value).toEqual(original.roles[0]!.abilities[0]);
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
  });

  it('requires explicit current-rule review before reusing partial roles and never offers it for a changed deck or membership', async () => {
    const origin = { kind: 'group', id: 'TEST_ONLY_partial_group' } as const;
    const retained = createManualAssignmentDraft(sourceKey, roster, counts, [
      { playerId: 'p2', roleId: 'observer' },
    ]);
    seed(origin, { method: 'manual', manualAssignment: retained });
    const flow = await open(origin);
    flow.page.unmount();
    const edit = await editor(flow.target);
    editRoleAndAbility(edit.page);
    button(edit.page.value, 'Save and use in setup').props.onClick();
    await settle(edit.page);
    const selectedKey = record(origin).value.scenarioKey;
    expect(record(origin).value.manualAssignment).toEqual(retained);
    edit.page.unmount();
    edit.loader.unmount();
    const returned = await setup(origin);
    expect(button(returned.page.value, 'Create and open game').props.disabled).toBe(true);
    const beforeReview = manualEditor(returned.page);
    expect(text(beforeReview)).toContain('Review earlier choices with the current rules');
    const preview = child(beforeReview, RoleAbilityPreview);
    expect(preview.props.role.name.en).toBe('TEST_ONLY edited observer');
    expect(preview.props.role.abilities[0].maxUses).toBe(2);
    expect(record(origin).value.manualAssignment.scenarioKey).toBe(sourceKey);
    button(beforeReview, 'Keep these choices with the current rules').props.onClick();
    returned.page.render();
    await settle(returned.page);
    expect(record(origin).value.manualAssignment).toEqual({ ...retained, scenarioKey: selectedKey });
    expect(button(returned.page.value, 'Create and open game').props.disabled).toBe(true);
    const afterReview = manualEditor(returned.page);
    const roleInputs = elements(afterReview).filter((node) => node.type === 'select');
    expect(roleInputs.map((node) => node.props.value)).toEqual(['', 'observer', '', '']);
    button(afterReview, 'Fill empty seats from remaining cards').props.onClick();
    returned.page.render();
    await settle(returned.page);
    expect(button(returned.page.value, 'Create and open game').props.disabled).toBe(false);
    button(returned.page.value, 'Create and open game').props.onClick();
    await settle(returned.page);
    expect(bridge.game?.players.map((player) => [player.id, player.roleId])).toEqual([
      ['p1', 'ordinary'],
      ['p2', 'observer'],
      ['p3', 'ordinary'],
      ['p4', 'opponent'],
    ]);
    expect(bridge.game?.scenario.roles[0]?.abilities[0]?.maxUses).toBe(2);
    expect(record(origin).value.counts).toEqual(counts);
    returned.page.unmount();
    for (const changed of [
      { players: [{ id: 'TEST_ONLY_replacement', name: roster[0]!.name }, ...roster.slice(1)] },
      { counts: { observer: 2, ordinary: 1, opponent: 1 } },
    ]) {
      const other = { kind: 'new' } as const;
      seed(other, {
        scenarioKey: selectedKey,
        mode: 'custom',
        presetId: null,
        method: 'manual',
        manualAssignment: retained,
        ...changed,
      });
      const incompatible = await setup(other);
      expect(child(incompatible.page.value, ManualAssignmentEditor).props.onReview).toBeUndefined();
      expect(text(manualEditor(incompatible.page))).not.toContain(
        'Review earlier choices with the current rules',
      );
      expect(button(incompatible.page.value, 'Create and open game').props.disabled).toBe(true);
      expect(record(other).value.manualAssignment).toEqual(retained);
      incompatible.page.unmount();
    }
    expect(bridge.app.create).toHaveBeenCalledOnce();
  });

  it('advances a personal source version without renaming it and still recovers a previously stored fork exactly', async () => {
    const personal: ScenarioDefinition = {
      ...clone(original),
      id: 'TEST_ONLY_personal',
      familyId: 'TEST_ONLY_personal',
      version: '2.4.8',
      name: { fa: 'نسخه شخصی آزمایشی', en: 'TEST_ONLY personal (My copy)' },
      provenance: { ...clone(original.provenance), kind: 'user' },
    };
    const personalKey = `${personal.id}@${personal.version}`;
    const source = { id: personalKey, revision: 7, value: clone(personal) };
    bridge.app.scenarios.push(clone(source));
    bridge.records.set(key(workspaceId, 'scenarios', personalKey), clone(source));
    const origin = { kind: 'new' } as const;
    seed(origin, { scenarioKey: personalKey, mode: 'custom', presetId: null });
    const flow = await open(origin);
    flow.page.unmount();
    const edit = await editor(flow.target);
    const initialized = child(edit.page.value, AbilityEditor).props.scenario;
    expect(initialized.id).toBe(personal.id);
    expect(initialized.version).toBe('2.4.9');
    expect(initialized.name).toEqual(personal.name);
    editRoleAndAbility(edit.page);
    button(edit.page.value, 'Save and use in setup').props.onClick();
    await settle(edit.page);
    expect(record(origin).value.scenarioKey).toBe('TEST_ONLY_personal@2.4.9');
    const saved = bridge.records.get(key(workspaceId, 'scenarios', record(origin).value.scenarioKey));
    expect(saved.value.name).toEqual(personal.name);
    expect(saved.value.roles[0].abilities[0].maxUses).toBe(2);
    expect(bridge.records.get(key(workspaceId, 'scenarios', personalKey))).toEqual(source);
    edit.page.unmount();
    edit.loader.unmount();

    seed(origin, { scenarioKey: personalKey, mode: 'custom', presetId: null });
    const older = await open(origin);
    older.page.unmount();
    const request = record(origin).value.builderRequest;
    const previousFork = {
      ...clone(personal),
      id: request.copyScenarioId,
      version: '1.0.0',
      name: { fa: 'کپی ذخیره‌شده آزمایشی', en: 'TEST_ONLY previously stored fork' },
      roles: personal.roles.map((role, index) =>
        index === 0
          ? { ...clone(role), abilities: [{ ...clone(role.abilities[0]!), maxUses: 3 }] }
          : clone(role),
      ),
    };
    const builderKey = setupBuilderDraftId(origin, older.target.requestId);
    const retained = { id: builderKey, revision: 9, value: previousFork };
    bridge.records.set(key(workspaceId, 'settings', builderKey), clone(retained));
    const recovered = await editor(older.target);
    expect(child(recovered.page.value, AbilityEditor).props.scenario).toEqual(previousFork);
    expect(bridge.records.get(key(workspaceId, 'settings', builderKey))).toEqual(retained);
    expect(bridge.records.get(key(workspaceId, 'scenarios', personalKey))).toEqual(source);
  });
});
