import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HookHarness } from './hookHarness';
import { createGame, evaluateWin, executeCommand, replayGame } from '../../src/domain';
import type { CommandEnvelope, GameCommand, GameEvent, GameState } from '../../src/domain';
import { assigned, clone, run, started } from '../domain/fixtures';
import { votingGame } from '../domain/voting-fixtures';
import { manualScenario } from '../../src/data/manual-scenario';
import { UsageModePicker } from '../../src/ui/UsageModePicker';
import { Button, Modal, PageTitle } from '../../src/ui/components';
import { GameWorkflowGuide, type GameWorkflowTarget } from '../../src/features/GameWorkflowGuide';
import { PinnedScenarioGuide } from '../../src/features/PinnedScenarioGuide';
import { TaskLauncher } from '../../src/features/TaskLauncher';
import { SetupPage } from '../../src/features/SetupPage';
import { SetupDraftRecovery } from '../../src/features/setup/SetupDraftRecovery';
import { GamePage } from '../../src/features/GamePage';
import {
  FinishGameDialog,
  ManualRulingDialog,
  PhaseActions,
  VotingPanel,
} from '../../src/features/ModeratorControls';
import { PrivateCards } from '../../src/features/PrivateCards';
import { AllocationCorrectionDialog } from '../../src/features/AllocationCorrectionDialog';
import { App } from '../../src/app/App';

const bridge = vi.hoisted(() => ({
  app: {} as Record<string, any>,
  mode: 'expert',
  language: 'en',
  serial: 0,
  game: null as GameState | null,
  events: [] as GameEvent[],
  records: new Map<string, any>(),
  setPrefs: vi.fn(),
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('react-dom', async () => ({
  ...(await vi.importActual<typeof import('react-dom')>('react-dom')),
  flushSync: (run: () => void) => run(),
}));
vi.mock('../../src/app/AppProvider', () => ({
  useApp: () => bridge.app,
  AppProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('../../src/ui/preferences', async () => ({
  ...(await vi.importActual<typeof import('../../src/ui/preferences')>('../../src/ui/preferences')),
  usePrefs: () => ({
    prefs: { language: bridge.language, usageMode: bridge.mode },
    setPrefs: bridge.setPrefs,
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    n: String,
    date: String,
  }),
}));
vi.mock('../../src/app/utilities', async () => ({
  ...(await vi.importActual<typeof import('../../src/app/utilities')>('../../src/app/utilities')),
  newId: (prefix: string) => `${prefix}-${++bridge.serial}`,
}));
vi.mock('../../src/offline/client', () => ({ getOfflineStatus: async () => ({ state: 'ready' }) }));
vi.mock('../../src/features/PublicDisplay', () => ({
  PublicDisplay: () => null,
  usePublicProjection: () => undefined,
}));

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
function mount<T extends ReactNode>(render: () => T) {
  const runner = new HookHarness(render);
  mounted.push(runner);
  runner.render();
  return runner;
}
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value)
    ? [value, ...elements(value.props.children), ...elements(value.props.actions)]
    : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ').replace(/\s+/g, ' ').trim();
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function button(tree: ReactNode, label: string) {
  const result = elements(tree).find(
    (node) => (node.type === Button || node.type === 'button') && text(node) === label,
  );
  if (!result) throw new Error(`TEST_ONLY missing button ${label}`);
  return result;
}
function field(tree: ReactNode, label: string) {
  const parent = elements(tree).find((node) => node.props.label === label);
  const result =
    parent &&
    elements(parent.props.children).find((node) =>
      ['input', 'select', 'textarea'].includes(String(node.type)),
    );
  if (!result) throw new Error(`TEST_ONLY missing field ${label}`);
  return result;
}
function child(tree: ReactNode, component: unknown) {
  const result = elements(tree).find((node) => node.type === component);
  if (!result) throw new Error('TEST_ONLY missing expected component');
  return result;
}
function change(runner: HookHarness<ReactNode>, label: string, value: string) {
  field(runner.value, label).props.onChange({ target: { value } });
  runner.render();
}
function open(page: HookHarness<ReactNode>, target: GameWorkflowTarget) {
  child(page.value, GameWorkflowGuide).props.onOpen(target);
  page.render();
}
function setupRoute(route: string) {
  window.location.hash = `#${route}`;
  const outer = App();
  const root = (outer.props as Props).children as ReactElement<Props>;
  const rootRunner = mount(() => (root.type as (props: Props) => ReactNode)(root.props));
  const privateRoot = (rootRunner.value as ReactElement<Props>).props.children as ReactElement<Props>;
  const privateRunner = mount(() => (privateRoot.type as (props: Props) => ReactNode)(privateRoot.props));
  const shell = privateRunner.value as ReactElement<Props>;
  const shellRunner = mount(() => (shell.type as (props: Props) => ReactNode)(shell.props));
  return elements(shellRunner.value).find(
    (node) => Object.hasOwn(node.props, 'copyId') && Object.hasOwn(node.props, 'favoriteId'),
  )!;
}
const recordKey = (session: { workspaceId: string }, collection: string, id: string) =>
  `${session.workspaceId}/${collection}/${id}`;
function initializeApp(workspaceId = 'TEST_ONLY_workspace') {
  bridge.game = null;
  bridge.events = [];
  bridge.app = {
    loading: false,
    session: { workspaceId },
    saving: false,
    games: [],
    scenarios: [],
    groups: [],
    presets: [],
    workspaces: [],
    workspace: { label: 'TEST_ONLY local collection', protection: 'plain' },
    report: vi.fn(),
    notify: vi.fn(),
    clearNotice: vi.fn(),
    lock: vi.fn(),
    store: {
      read: vi.fn(async (session, collection, id) =>
        clone(bridge.records.get(recordKey(session, collection, id)) ?? null),
      ),
      put: vi.fn(async (session, collection, id, value, options) => {
        const key = recordKey(session, collection, id),
          prior = bridge.records.get(key);
        if ((prior?.revision ?? null) !== options.expectedRevision)
          throw Object.assign(new Error('TEST_ONLY stale draft'), { code: 'REVISION_CONFLICT' });
        const result = { id, revision: (prior?.revision ?? 0) + 1, value: clone(value) };
        bridge.records.set(key, result);
        return clone(result);
      }),
    },
    create: vi.fn(async (input) => {
      const result = createGame({
        ...input,
        id: 'TEST_ONLY_game',
        commandId: 'TEST_ONLY_create',
        at: '2026-12-01T10:00:00.000Z',
      });
      if (result.status !== 'accepted')
        throw new Error(`TEST_ONLY creation refused: ${JSON.stringify(result)}`);
      bridge.game = result.nextState;
      bridge.events.push(...result.events);
      bridge.app.games = [bridge.game];
      return bridge.game;
    }),
    command: vi.fn(async (state: GameState, command: GameCommand) => {
      if (!bridge.game || state.id !== bridge.game.id || state.revision !== bridge.game.revision) return null;
      const request: CommandEnvelope = {
        gameId: state.id,
        commandId: `TEST_ONLY_command-${state.revision + 1}`,
        expectedRevision: state.revision,
        at: new Date(Date.parse(state.updatedAt) + 1000).toISOString(),
        actor: { kind: 'moderator' },
        command,
      };
      const result = executeCommand(state, request);
      if (result.status !== 'accepted')
        throw new Error(`TEST_ONLY command refused: ${JSON.stringify(result)}`);
      bridge.game = result.nextState;
      bridge.events.push(...result.events);
      bridge.app.games = [bridge.game];
      return bridge.game;
    }),
    compute: vi.fn(async (_kind: string, input: { state: GameState; checkpoint: 'manual' }) =>
      evaluateWin(input.state, input.checkpoint),
    ),
  };
}
beforeEach(() => {
  bridge.records.clear();
  bridge.serial = 0;
  bridge.mode = 'expert';
  bridge.language = 'en';
  bridge.setPrefs.mockReset().mockImplementation((change) => {
    if (change.usageMode) bridge.mode = change.usageMode;
  });
  initializeApp();
  vi.stubGlobal(
    'window',
    Object.assign(new EventTarget(), {
      location: { hash: '', href: 'https://example.test/#/' },
      matchMedia: () => ({ matches: false }),
      scrollTo: vi.fn(),
    }),
  );
  vi.stubGlobal(
    'document',
    Object.assign(new EventTarget(), {
      visibilityState: 'visible',
      hasFocus: () => true,
      activeElement: null,
    }),
  );
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal('navigator', {});
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.unstubAllGlobals();
});

describe('seven shared workflow entry points', () => {
  it('opens the three guidance modes and existing task routes without creating or commanding a game', () => {
    const navigate = vi.fn();
    const runner = mount(() => TaskLauncher({ navigate }));
    const entries = elements(runner.value).filter((node) => node.type === Button);
    expect(entries.map(text)).toEqual([
      'Quick setup',
      'Guided moderation',
      'Expert tools',
      'Distribute roles',
      'Build rules',
      'Show player display',
      'Learn moderation',
    ]);
    for (const [label, mode] of [
      ['Quick setup', 'quick'],
      ['Guided moderation', 'beginner'],
      ['Expert tools', 'expert'],
    ]) {
      button(runner.value, label!).props.onClick();
      expect(bridge.mode).toBe(mode);
      expect(navigate).toHaveBeenLastCalledWith('/new');
    }
    button(runner.value, 'Distribute roles').props.onClick();
    expect(navigate).toHaveBeenLastCalledWith('/new?task=distributor');
    button(runner.value, 'Build rules').props.onClick();
    expect(navigate).toHaveBeenLastCalledWith('/builder');
    button(runner.value, 'Learn moderation').props.onClick();
    expect(navigate).toHaveBeenLastCalledWith('/learn');
    button(runner.value, 'Show player display').props.onClick();
    runner.render();
    expect(child(runner.value, Modal).props.title).toBe('Choose a game for public display');
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('opens public display through a separate allowlisted route and offers no archived game', () => {
    const state = started();
    bridge.app.games = [state, { ...state, id: 'TEST_ONLY_archived', lifecycle: 'archived' }];
    const runner = mount(() => TaskLauncher({ navigate: vi.fn() }));
    button(runner.value, 'Show player display').props.onClick();
    runner.render();
    const links = elements(runner.value).filter((node) => node.type === 'a');
    expect(links).toHaveLength(1);
    expect(links[0]!.props).toMatchObject({
      href: '#/public/TEST_ONLY_workspace/game-fixture',
      target: '_blank',
      rel: 'noopener noreferrer',
    });
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('keeps the public App route outside AppProvider regardless of the selected use mode', () => {
    for (const mode of ['quick', 'beginner', 'expert']) {
      bridge.mode = mode;
      window.location.hash = '#/public/TEST_ONLY_workspace/TEST_ONLY_game';
      const outer = App();
      const root = (outer.props as Props).children as ReactElement<Props>;
      const runner = mount(() => (root.type as (props: Props) => ReactNode)(root.props));
      expect(
        elements(runner.value).some(
          (node) => typeof node.type === 'function' && node.type.name === 'AppProvider',
        ),
      ).toBe(false);
      expect(bridge.app.store.read).not.toHaveBeenCalled();
    }
  });

  it('keeps copy, favorite and distributor route identities distinct even when their opaque IDs match', () => {
    const routes = ['/new?task=distributor', '/new?copy=distributor', '/new?favorite=distributor'];
    const pages = routes.map(setupRoute);
    expect(pages.every(Boolean)).toBe(true);
    expect(new Set(pages.map((page) => page.key)).size).toBe(3);
    expect(pages[0]!.props.task).toBe('distributor');
    expect(pages[1]!.props.copyId).toBe('distributor');
    expect(pages[2]!.props.favoriteId).toBe('distributor');
  });
});

describe('quick review, setup draft recovery and workspace isolation', () => {
  it('blocks every create handler before Quick review and shows the selected method at review', async () => {
    bridge.mode = 'quick';
    const runner = mount(() => SetupPage({ navigate: vi.fn() }));
    await runner.settle();
    const labels = ['1. Scenario', '2. Roles and abilities', '3. Players', '4. Assign and create'];
    const navigation = elements(runner.value).find(
      (node) => node.props['aria-label'] === 'Go to setup step',
    )!;
    expect(
      elements(navigation)
        .filter((node) => node.type === Button)
        .map((node) => text(node).replace(/\s+\./gu, '.')),
    ).toEqual(labels);
    const stepButtons = () => {
      const currentNav = elements(runner.value).find(
        (node) => node.props['aria-label'] === 'Go to setup step',
      )!;
      return elements(currentNav).filter((node) => node.type === Button);
    };
    for (let step = 0; step < 3; step++) {
      expect(stepButtons()[step].props['aria-current']).toBe('step');
      expect(button(runner.value, 'Create game').props.disabled).toBe(true);
      expect(button(runner.value, 'Create and open game').props.disabled).toBe(true);
      button(runner.value, 'Create game').props.onClick();
      button(runner.value, 'Create and open game').props.onClick();
      await runner.settle();
      expect(bridge.app.create).not.toHaveBeenCalled();
      button(runner.value, 'Next step').props.onClick();
      runner.render();
    }
    expect(stepButtons()[3].props['aria-current']).toBe('step');
    change(runner, 'Dealing method', 'ordered');
    expect(button(runner.value, 'Create game').props.disabled).toBe(false);
    const review = elements(runner.value).find(
      (node) => node.type === 'section' && node.props['aria-label'] === '4. Assign and create',
    )!;
    expect(review.props.hidden).toBe(false);
    expect(text(review)).toContain('In seat order');
    expect(bridge.app.create).not.toHaveBeenCalled();
  });

  it('uses a separate fresh distributor draft and preserves recovered normal and distributor choices', async () => {
    const normal = mount(() => SetupPage({ navigate: vi.fn() }));
    await normal.settle();
    change(normal, 'Game name', 'TEST_ONLY retained normal setup');
    await normal.settle();
    const storedNormal = bridge.records.get('TEST_ONLY_workspace/settings/draft.setup-v2.new');
    expect(storedNormal.value).toMatchObject({ name: 'TEST_ONLY retained normal setup', mode: 'custom' });
    normal.unmount();
    const distributor = mount(() => SetupPage({ navigate: vi.fn(), task: 'distributor' }));
    await distributor.settle();
    expect(field(distributor.value, 'Game mode').props.value).toBe('distributor');
    change(distributor, 'Game name', 'TEST_ONLY distributor setup');
    change(distributor, 'Game mode', 'custom');
    await distributor.settle();
    distributor.unmount();
    const resumed = mount(() => SetupPage({ navigate: vi.fn(), task: 'distributor' }));
    await resumed.settle();
    expect(field(resumed.value, 'Game name').props.value).toBe('TEST_ONLY distributor setup');
    expect(field(resumed.value, 'Game mode').props.value).toBe('custom');
    const old = mount(() => SetupPage({ navigate: vi.fn() }));
    await old.settle();
    expect(field(old.value, 'Game name').props.value).toBe('TEST_ONLY retained normal setup');
  });

  it('keeps the new task outside legacy copy draft keys and never adopts an ambiguous older copy draft', async () => {
    const normal = mount(() => SetupPage({ navigate: vi.fn() }));
    await normal.settle();
    change(normal, 'Game name', 'TEST_ONLY saved legacy copy');
    await normal.settle();
    const legacy = clone(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup-v2.new'));
    bridge.records.set('TEST_ONLY_workspace/settings/draft.setup.distributor', legacy);
    normal.unmount();
    const task = mount(() => SetupPage({ navigate: vi.fn(), task: 'distributor' }));
    await task.settle();
    expect(field(task.value, 'Game name').props.value).toBe('New game');
    expect(field(task.value, 'Game mode').props.value).toBe('distributor');
    change(task, 'Game name', 'TEST_ONLY new task draft');
    await task.settle();
    expect(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup.distributor')).toEqual(legacy);
    expect(bridge.records.get('TEST_ONLY_workspace/settings/draft.task.setup.distributor').value.name).toBe(
      'TEST_ONLY new task draft',
    );
    bridge.app.games = [{ ...started(), id: 'distributor' }];
    const copied = mount(() => SetupPage({ navigate: vi.fn(), copyId: 'distributor' }));
    await copied.settle();
    expect(field(copied.value, 'Game name').props.value).toBe('Copy Synthetic session');
    expect(child(copied.value, SetupDraftRecovery).props.legacyId).toBe('draft.setup.distributor');
    expect(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup.distributor')).toEqual(legacy);
  });

  it('gives copy and favorite initialization precedence over a distributor task', async () => {
    const copy = started();
    bridge.app.games = [copy];
    const fromCopy = mount(() => SetupPage({ navigate: vi.fn(), copyId: copy.id, task: 'distributor' }));
    await fromCopy.settle();
    expect(field(fromCopy.value, 'Game mode').props.value).toBe(copy.mode);
    bridge.app.presets = [
      {
        id: 'TEST_ONLY_favorite',
        revision: 2,
        value: {
          id: 'TEST_ONLY_favorite',
          name: 'TEST_ONLY favorite',
          scenarioId: manualScenario.id,
          scenarioVersion: manualScenario.version,
          playerCount: 7,
          roleCounts: { citizen: 5, mafia: 2 },
        },
      },
    ];
    const favorite = mount(() =>
      SetupPage({ navigate: vi.fn(), favoriteId: 'TEST_ONLY_favorite', task: 'distributor' }),
    );
    await favorite.settle();
    expect(field(favorite.value, 'Game mode').props.value).toBe('custom');
    expect(field(favorite.value, 'Game name').props.value).toBe('TEST_ONLY favorite');
  });

  it('retains Distributor while choosing a source preset or favorite and allows an explicit mode change', async () => {
    const scenario = {
      ...manualScenario,
      id: 'TEST_ONLY_source',
      presets: [
        {
          id: 'ten',
          name: { fa: '', en: 'TEST_ONLY ten' },
          playerCount: 10,
          roles: [
            { roleId: 'citizen', count: 7 },
            { roleId: 'mafia', count: 3 },
          ],
        },
      ],
    };
    bridge.app.scenarios = [{ value: scenario }];
    bridge.app.presets = [
      {
        id: 'TEST_ONLY_favorite',
        revision: 1,
        value: {
          id: 'TEST_ONLY_favorite',
          name: 'TEST_ONLY saved seven',
          scenarioId: manualScenario.id,
          scenarioVersion: manualScenario.version,
          playerCount: 7,
          roleCounts: { citizen: 5, mafia: 2 },
        },
      },
    ];
    const runner = mount(() => SetupPage({ navigate: vi.fn(), task: 'distributor' }));
    await runner.settle();
    change(runner, 'Scenario', 'TEST_ONLY_source@1.0.0');
    expect(field(runner.value, 'Game mode').props.value).toBe('distributor');
    elements(runner.value)
      .find((node) => node.type === 'button' && node.props['aria-label'] === 'TEST_ONLY ten')!
      .props.onClick();
    runner.render();
    expect(field(runner.value, 'Game mode').props.value).toBe('distributor');
    change(runner, 'Game mode', 'standard');
    expect(field(runner.value, 'Game mode').props.value).toBe('standard');
    change(runner, 'Game mode', 'distributor');
    change(runner, 'Start from a saved composition', 'TEST_ONLY_favorite');
    expect(field(runner.value, 'Game mode').props.value).toBe('distributor');
    expect(field(runner.value, 'Scenario').props.value).toBe('custom-manual@1.0.0');
    change(runner, 'Game mode', 'custom');
    expect(field(runner.value, 'Game mode').props.value).toBe('custom');
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('switches presentation modes without changing the recovered draft, game commands or workspace data', async () => {
    const runner = mount(() => SetupPage({ navigate: vi.fn() }));
    await runner.settle();
    change(runner, 'Game name', 'TEST_ONLY unfinished setup');
    await runner.settle();
    const before = clone(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup-v2.new'));
    for (const mode of ['quick', 'beginner', 'expert']) {
      const picker = UsageModePicker({ compact: true });
      elements(picker)
        .find((node) => node.type === 'select')!
        .props.onChange({ target: { value: mode } });
      runner.render();
      await runner.settle();
      expect(field(runner.value, 'Game name').props.value).toBe('TEST_ONLY unfinished setup');
      expect(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup-v2.new')).toEqual(before);
    }
    bridge.app.session = { workspaceId: 'TEST_ONLY_other_workspace' };
    runner.render();
    await runner.settle();
    expect(field(runner.value, 'Game name').props.value).toBe('New game');
    change(runner, 'Game name', 'TEST_ONLY other setup');
    await runner.settle();
    expect(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup-v2.new')).toEqual(before);
    bridge.app.session = { workspaceId: 'TEST_ONLY_workspace' };
    runner.render();
    await runner.settle();
    expect(field(runner.value, 'Game name').props.value).toBe('TEST_ONLY unfinished setup');
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('blocks legacy recovery while a game creation still holds the current setup payload', async () => {
    const setup = mount(() => SetupPage({ navigate: vi.fn() }));
    await setup.settle();
    const initial = clone(child(setup.value, SetupDraftRecovery).props.draft.value);
    bridge.records.set('TEST_ONLY_workspace/settings/draft.setup.new', {
      revision: 3,
      value: { ...initial, name: 'TEST_ONLY different older draft' },
    });
    const recovery = mount(() =>
      SetupDraftRecovery(
        child(setup.value, SetupDraftRecovery).props as Parameters<typeof SetupDraftRecovery>[0],
      ),
    );
    await recovery.settle();
    const staleReviewAction = button(recovery.value, 'Review older setup');
    let release!: () => void;
    const pause = new Promise<void>((resolve) => {
      release = resolve;
    });
    const create = bridge.app.create.getMockImplementation();
    bridge.app.create.mockImplementationOnce(async (input: unknown) => {
      await pause;
      return create(input);
    });
    button(setup.value, 'Create game').props.onClick();
    await setup.settle();
    expect(bridge.app.create).toHaveBeenCalledTimes(1);
    staleReviewAction.props.onClick();
    await recovery.settle();
    recovery.render();
    expect(button(recovery.value, 'Review older setup').props.disabled).toBe(true);
    expect(elements(recovery.value).some((node) => node.props.title === 'Review setup draft copy')).toBe(
      false,
    );
    expect(child(setup.value, SetupDraftRecovery).props.draft.value).toEqual(initial);
    expect(bridge.app.store.put).not.toHaveBeenCalled();
    release();
    await setup.settle();
    expect(bridge.game!.name).toBe(initial.name);
    expect(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup.new').value.name).toBe(
      'TEST_ONLY different older draft',
    );
  });

  it('repairs hostile unknown counts only by explicit action, preserving known counts, roster, selected rules and legacy data', async () => {
    const source = {
      name: 'TEST_ONLY recovered large counts',
      scenarioKey: 'custom-manual@1.0.0',
      mode: 'custom',
      presetId: null,
      players: [{ id: 'TEST_ONLY_stable_player', name: 'TEST_ONLY retained player' }],
      method: 'ordered',
      counts: {
        citizen: 1,
        mafia: 0,
        ...Object.fromEntries(Array.from({ length: 10000 }, (_, index) => [`unknown-${index}`, 1000])),
      },
    };
    const legacy = { revision: 9, value: clone(source) };
    bridge.records.set('TEST_ONLY_workspace/settings/draft.setup.new', legacy);
    bridge.records.set('TEST_ONLY_workspace/settings/draft.setup-v2.new', {
      revision: 1,
      value: clone(source),
    });
    const runner = mount(() => SetupPage({ navigate: vi.fn() }));
    await runner.settle();
    const preview = elements(runner.value).find(
      (node) => node.props['aria-label'] === 'Unrecognized role counts',
    )!;
    expect(elements(preview).filter((node) => node.type === 'li')).toHaveLength(5);
    expect(text(preview)).toContain('10000');
    expect(text(preview)).toContain('10000000');
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    expect(bridge.app.store.put).not.toHaveBeenCalled();
    button(runner.value, 'Remove unrecognized role counts').props.onClick();
    await runner.settle();
    const retained = bridge.records.get('TEST_ONLY_workspace/settings/draft.setup-v2.new').value;
    expect(retained).toEqual({ ...source, counts: { citizen: 1, mafia: 0 } });
    expect(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup.new')).toEqual(legacy);
    expect(button(runner.value, 'Create game').props.disabled).toBe(false);
    expect(bridge.app.create).not.toHaveBeenCalled();
  });

  it('does not run count repair while the parent or recovery owns the setup operation', async () => {
    const source = {
      name: 'TEST_ONLY unknown count',
      scenarioKey: 'custom-manual@1.0.0',
      mode: 'custom',
      presetId: null,
      players: [{ id: 'TEST_ONLY_stable_player', name: 'TEST_ONLY retained player' }],
      method: 'ordered',
      counts: { citizen: 1, unknown: 2 },
    };
    bridge.records.set('TEST_ONLY_workspace/settings/draft.setup-v2.new', {
      revision: 1,
      value: clone(source),
    });
    const runner = mount(() => SetupPage({ navigate: vi.fn() }));
    await runner.settle();
    bridge.app.saving = true;
    runner.render();
    expect(button(runner.value, 'Remove unrecognized role counts').props.disabled).toBe(true);
    button(runner.value, 'Remove unrecognized role counts').props.onClick();
    await runner.settle();
    bridge.app.saving = false;
    runner.render();
    child(runner.value, SetupDraftRecovery).props.onBusyChange(true);
    runner.render();
    expect(button(runner.value, 'Remove unrecognized role counts').props.disabled).toBe(true);
    button(runner.value, 'Remove unrecognized role counts').props.onClick();
    await runner.settle();
    expect(bridge.app.store.put).not.toHaveBeenCalled();
    expect(bridge.records.get('TEST_ONLY_workspace/settings/draft.setup-v2.new').value).toEqual(source);
  });
});

describe('private guide integration and one command model', () => {
  it.each(['quick', 'beginner', 'expert'])(
    'opens the reasoned correction only for a revealed setup in %s mode',
    async (mode) => {
      bridge.mode = mode;
      bridge.game = assigned();
      const page = mount(() => GamePage({ game: bridge.game!, navigate: vi.fn() }));
      await page.settle();
      expect(text(page.value)).not.toContain('Correct dealt roles');
      bridge.game = run(bridge.game!, { type: 'record-role-disclosure', playerId: 'p1' }).state;
      page.render();
      button(page.value, 'Correct dealt roles').props.onClick();
      page.render();
      expect(child(page.value, AllocationCorrectionDialog).props.game).toBe(bridge.game);
      expect(elements(page.value).filter((node) => node.type === PrivateCards)).toHaveLength(0);
      expect(bridge.app.command).not.toHaveBeenCalled();
    },
  );
  it('opens the existing action/vote controls and keeps cards covered until an explicit reveal', async () => {
    bridge.mode = 'beginner';
    bridge.game = started();
    const before = clone(bridge.game);
    const runner = mount(() => GamePage({ game: bridge.game!, navigate: vi.fn() }));
    await runner.settle();
    open(runner, { kind: 'actions' });
    expect(child(runner.value, PhaseActions).props.game).toBe(bridge.game);
    open(runner, { kind: 'voting' });
    expect(child(runner.value, VotingPanel).props.game).toBe(bridge.game);
    open(runner, { kind: 'cards' });
    const cards = child(runner.value, PrivateCards);
    const card = mount(() => PrivateCards(cards.props as Parameters<typeof PrivateCards>[0]));
    expect(text(card.value)).toContain('This card is for you');
    expect(text(card.value)).not.toMatch(/SECRET_|Synthetic action/);
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(bridge.game).toEqual(before);
  });

  it('uses frozen rules and safe source links even when the catalog has a replacement definition', () => {
    const game = started();
    const scenario = {
      ...game.scenario,
      name: { fa: '', en: 'TEST_ONLY saved version' },
      description: { fa: '', en: '<img src=x onerror=alert(1)>' },
      provenance: {
        ...game.scenario.provenance,
        sources: [
          {
            id: 'safe',
            title: 'TEST_ONLY source',
            url: 'https://example.com/rules#edition-1',
            locator: 'page 2',
            accessedAt: null,
          },
          {
            id: 'unsafe',
            title: 'TEST_ONLY unsafe link',
            url: 'javascript:alert(1)',
            locator: null,
            accessedAt: null,
          },
        ],
      },
    };
    const pinned = { ...game, scenario };
    bridge.app.scenarios = [
      { value: { ...scenario, description: { fa: '', en: 'TEST_ONLY replacement catalog' } } },
    ];
    const tree = PinnedScenarioGuide({ game: pinned, onClose: vi.fn() });
    expect(text(tree)).toContain('TEST_ONLY saved version');
    expect(text(tree)).not.toContain('TEST_ONLY replacement catalog');
    expect(
      elements(tree)
        .filter((node) => node.type === 'a')
        .map((node) => node.props.href),
    ).toEqual(['https://example.com/rules#edition-1']);
    expect(elements(tree).some((node) => node.props.dangerouslySetInnerHTML)).toBe(false);
    const html = renderToStaticMarkup(createElement('div', null, tree.props.children));
    expect(html).toContain('&lt;img');
    expect(html).not.toContain('<img src=x');
  });

  it('describes configured vote closure instead of the invalid manual-resolution route', () => {
    const game = votingGame();
    const tree = PinnedScenarioGuide({ game, onClose: vi.fn() });
    const phase = elements(tree).find(
      (node) =>
        node.type === 'article' &&
        elements(node).some((entry) => entry.type === 'h4' && text(entry) === 'Day'),
    )!;
    expect(text(phase)).toMatch(/vot/i);
    expect(text(phase)).not.toContain('Record the phase decision through a manual ruling');
  });

  it('executes identical creation, moderation and final-result commands with identical replay in all three modes', async () => {
    const results: { state: GameState; events: GameEvent[]; commands: GameCommand[] }[] = [];
    for (const mode of ['quick', 'beginner', 'expert']) {
      bridge.mode = mode;
      bridge.serial = 0;
      initializeApp(`TEST_ONLY_${mode}`);
      const setup = mount(() => SetupPage({ navigate: vi.fn() }));
      await setup.settle();
      if (mode === 'quick') {
        for (let step = 0; step < 3; step++) {
          button(setup.value, 'Next step').props.onClick();
          setup.render();
        }
      }
      change(setup, 'Dealing method', 'ordered');
      expect(bridge.app.create).not.toHaveBeenCalled();
      button(setup.value, 'Create game').props.onClick();
      await setup.settle();
      expect(bridge.game?.lifecycle).toBe('setup');
      expect(bridge.game!.disclosures).toEqual([]);
      const page = mount(() => GamePage({ game: bridge.game!, navigate: vi.fn() }));
      await page.settle();
      button(page.value, 'Start game').props.onClick();
      await page.settle();
      page.render();
      button(page.value, 'Record a manual result').props.onClick();
      page.render();
      const rulingNode = child(page.value, ManualRulingDialog);
      const ruling = mount(() =>
        ManualRulingDialog(rulingNode.props as Parameters<typeof ManualRulingDialog>[0]),
      );
      change(ruling, 'Reason (private)', 'TEST_ONLY same table ruling');
      button(ruling.value, 'Save ruling').props.onClick();
      await ruling.settle();
      await page.settle();
      page.render();
      button(page.value, 'Announce result publicly').props.onClick();
      page.render();
      change(page, 'Public text', 'TEST_ONLY same public announcement');
      button(page.value, 'Confirm & announce').props.onClick();
      await page.settle();
      page.render();
      button(page.value, 'Advance to Night').props.onClick();
      await page.settle();
      page.render();
      button(page.value, 'Finish game').props.onClick();
      page.render();
      const finishNode = child(page.value, FinishGameDialog);
      const finish = mount(() =>
        FinishGameDialog(finishNode.props as Parameters<typeof FinishGameDialog>[0]),
      );
      await finish.settle();
      change(finish, 'Result type', 'draw');
      change(finish, 'Result reason (private)', 'TEST_ONLY same final result');
      button(finish.value, 'Record & finish game').props.onClick();
      await finish.settle();
      await page.settle();
      const state = clone(bridge.game!);
      expect(state.lifecycle).toBe('finished');
      expect(replayGame(null, bridge.events)).toEqual({ valid: true, state });
      results.push({
        state,
        events: clone(bridge.events),
        commands: clone(
          bridge.app.command.mock.calls.map(([_state, command]: [GameState, GameCommand]) => command),
        ),
      });
      setup.unmount();
      page.unmount();
      ruling.unmount();
      finish.unmount();
    }
    expect(results[1]).toEqual(results[0]);
    expect(results[2]).toEqual(results[0]);
    expect(results[0]!.commands.map((command) => command.type)).toEqual([
      'set-allocation',
      'start-game',
      'record-manual-ruling',
      'announce-phase-result',
      'advance-phase',
      'finish-game',
    ]);
    expect(results[0]!.state.outcome).toMatchObject({
      kind: 'draw',
      basis: 'manual',
      winnerTeamIds: [],
      winnerPlayerIds: [],
    });
  });
});
