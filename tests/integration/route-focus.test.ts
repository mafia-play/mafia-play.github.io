import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { App } from '../../src/app/App';
import { Button, Modal } from '../../src/ui/components';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({
  app: {} as Record<string, any>,
  language: 'en' as 'en' | 'fa',
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({
  useApp: () => bridge.app,
  AppProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: bridge.language, usageMode: 'expert' },
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    setPrefs: vi.fn(),
  }),
  PreferencesProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('../../src/offline/client', () => ({ getOfflineStatus: async () => ({ state: 'ready' }) }));

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function mountRoot() {
  const outer = App() as ReactElement<Props>;
  const rootElement = outer.props.children as ReactElement<Props>;
  const runner = new HookHarness<ReactNode>(() =>
    (rootElement.type as (props: Props) => ReactNode)(rootElement.props),
  );
  runner.render();
  mounted.push(runner);
  return runner;
}
function mountShell(initialRoute: string) {
  window.location.hash = `#${initialRoute}`;
  const root = mountRoot();
  const privateElement = (root.value as ReactElement<Props>).props.children as ReactElement<Props>;
  const shellElement = (privateElement.type as (props: Props) => ReactElement<Props>)(privateElement.props);
  const navigate = vi.fn();
  let route = initialRoute;
  const runner = new HookHarness<ReactNode>(() =>
    (shellElement.type as (props: Props) => ReactNode)({ ...shellElement.props, route, navigate }),
  );
  runner.render();
  mounted.push(runner);
  const mainElement = elements(runner.value).find((node) => node.type === 'main')!;
  const main = { focus: vi.fn() };
  mainElement.props.ref.current = main;
  vi.mocked(window.scrollTo).mockClear();
  return {
    runner,
    navigate,
    main,
    changeRoute(next: string) {
      route = next;
      runner.render();
    },
  };
}
function mountLockedGate(initialRoute: string) {
  window.location.hash = `#${initialRoute}`;
  bridge.app.session = null;
  bridge.app.store = {};
  bridge.app.workspaces = [
    { id: 'TEST_ONLY_original', label: 'TEST_ONLY original collection', protection: 'encrypted' },
  ];
  bridge.app.unlock = vi.fn(async (workspaceId: string) => {
    bridge.app.session = { workspaceId };
    return true;
  });
  const root = mountRoot();
  const privateRoot = new HookHarness<ReactNode>(() => {
    const element = (root.value as ReactElement<Props>).props.children as ReactElement<Props>;
    return (element.type as (props: Props) => ReactNode)(element.props);
  });
  privateRoot.render();
  mounted.push(privateRoot);
  const gate = new HookHarness<ReactNode>(() => {
    const element = privateRoot.value as ReactElement<Props>;
    return (element.type as (props: Props) => ReactNode)(element.props);
  });
  gate.render();
  mounted.push(gate);
  return { root, privateRoot, gate };
}
function openRestore(gate: HookHarness<ReactNode>) {
  elements(gate.value)
    .find((element) => element.type === Button && element.props.children === 'Restore from a backup file')!
    .props.onClick();
  gate.render();
  return elements(gate.value).find((element) => element.props.mode === 'restore')!;
}

beforeEach(() => {
  bridge.language = 'en';
  bridge.app = {
    loading: false,
    session: { workspaceId: 'TEST_ONLY_workspace' },
    workspaces: [],
    games: [],
    groups: [],
    scenarios: [],
    presets: [],
    saving: false,
    notice: null,
    lock: vi.fn(),
    clearNotice: vi.fn(),
  };
  vi.stubGlobal(
    'window',
    Object.assign(new EventTarget(), {
      location: { hash: '#/', reload: vi.fn() },
      scrollTo: vi.fn(),
    }),
  );
  vi.stubGlobal('document', Object.assign(new EventTarget(), { activeElement: null }));
  vi.stubGlobal('navigator', {});
  vi.stubGlobal('localStorage', { getItem: () => null });
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.unstubAllGlobals();
});

describe('focus after route content changes', () => {
  it('focuses the replacement setup after resolving a scenario query', () => {
    const view = mountShell('/new?scenario=mafia-play-classic10%401.0.0');
    const setup = elements(view.runner.value).find((node) => node.props.initialScenarioKey)!;
    setup.props.navigate('/new');
    expect(view.navigate).toHaveBeenCalledExactlyOnceWith('/new');
    view.changeRoute('/new');
    expect(view.main.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'instant' });
  });

  it('also restores focus between distinct setup queries on the same path', () => {
    const view = mountShell('/new?scenario=mafia-play-classic10%401.0.0');
    view.changeRoute('/new?scenario=mafia-play-jester6-night%401.0.0');
    expect(view.main.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });

  it('preserves ordinary page-navigation focus', () => {
    const view = mountShell('/new');
    view.changeRoute('/roles');
    expect(view.main.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });

  it('does not move focus for save, data, notice or language renders on the same route', () => {
    const view = mountShell('/new?scenario=mafia-play-classic10%401.0.0');
    bridge.app.saving = true;
    view.runner.render();
    bridge.app.saving = false;
    bridge.app.scenarios = [...bridge.app.scenarios];
    view.runner.render();
    bridge.app.notice = { tone: 'good', text: 'TEST_ONLY saved' };
    view.runner.render();
    bridge.language = 'fa';
    view.runner.render();
    expect(view.main.focus).not.toHaveBeenCalled();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('leaves the public display outside the private shell focus behavior', () => {
    window.location.hash = '#/public/TEST_ONLY_workspace/TEST_ONLY_game';
    const root = mountRoot();
    expect(elements(root.value).some((node) => node.props.id === 'main-content')).toBe(false);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});

describe('private routes after welcome recovery', () => {
  it.each([
    '/game/TEST_ONLY_old_game',
    '/new?scenario=mafia-play-classic10%401.0.0&group=TEST_ONLY_old_group&copy=TEST_ONLY_old_game',
  ])('clears the old %s route only after selecting a restored collection', async (oldRoute) => {
    const view = mountLockedGate(oldRoute);
    const restore = openRestore(view.gate);
    expect(window.location.hash).toBe(`#${oldRoute}`);
    restore.props.onRestored([
      { id: 'TEST_ONLY_restored', label: 'TEST_ONLY restored collection', protection: 'encrypted' },
    ]);
    view.gate.render();
    expect(window.location.hash).toBe('/');
    expect(bridge.app.session).toBeNull();
    expect(bridge.app.unlock).not.toHaveBeenCalled();
    window.dispatchEvent(new Event('hashchange'));
    view.root.render();
    elements(view.gate.value)
      .find((element) => element.props.type === 'password')!
      .props.onChange({
        target: { value: 'TEST_ONLY restored collection phrase' },
      });
    view.gate.render();
    const form = elements(view.gate.value).find((element) => element.type === 'form')!;
    await form.props.onSubmit({ preventDefault: vi.fn() });
    view.privateRoot.render();
    expect(bridge.app.unlock).toHaveBeenCalledExactlyOnceWith(
      'TEST_ONLY_restored',
      'TEST_ONLY restored collection phrase',
    );
    expect((view.privateRoot.value as ReactElement<Props>).props.route).toBe('/');
  });

  it('preserves a same-collection game deep link when restore is cancelled or empty', async () => {
    const oldRoute = '/game/TEST_ONLY_original_game';
    const view = mountLockedGate(oldRoute);
    openRestore(view.gate).props.onRestored([]);
    view.gate.render();
    expect(window.location.hash).toBe(`#${oldRoute}`);
    elements(view.gate.value)
      .find((element) => element.type === Modal)!
      .props.onClose();
    view.gate.render();
    elements(view.gate.value)
      .find((element) => element.props.type === 'password')!
      .props.onChange({
        target: { value: 'TEST_ONLY original collection phrase' },
      });
    view.gate.render();
    const form = elements(view.gate.value).find((element) => element.type === 'form')!;
    await form.props.onSubmit({ preventDefault: vi.fn() });
    view.privateRoot.render();
    expect(window.location.hash).toBe(`#${oldRoute}`);
    expect(bridge.app.unlock).toHaveBeenCalledExactlyOnceWith(
      'TEST_ONLY_original',
      'TEST_ONLY original collection phrase',
    );
    expect((view.privateRoot.value as ReactElement<Props>).props.route).toBe(oldRoute);
  });
});
