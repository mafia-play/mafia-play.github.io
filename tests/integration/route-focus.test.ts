import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { App } from '../../src/app/App';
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
