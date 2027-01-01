import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { Button, Search } from '../../src/ui/components';
import { manualScenario } from '../../src/data/manual-scenario';
import { projectScenarios } from '../../src/features/catalog/builtins';

const bridge = vi.hoisted(() => ({ scenarios: [] as any[], language: 'en' as 'en' | 'fa' }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({
  useApp: () => ({
    scenarios: bridge.scenarios,
    session: { workspaceId: 'TEST_ONLY_discovery' },
    saving: false,
    report: vi.fn(),
    deleteDocument: vi.fn(),
  }),
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: bridge.language },
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    n: String,
  }),
}));
import { LibraryPage } from '../../src/features/LibraryPage';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value)
    ? [
        value,
        ...elements(value.props.children),
        ...elements(value.props.actions),
        ...elements(value.props.action),
      ]
    : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function mount(kind: 'scenarios' | 'roles' = 'scenarios') {
  const navigate = vi.fn();
  const runner = new HookHarness(() => LibraryPage({ kind, navigate }));
  runner.render();
  const nodes = () => elements(runner.value);
  const cards = () => nodes().filter((node) => node.props.className === 'catalog-card');
  const button = (label: string, within: ReactNode = runner.value) =>
    elements(within).find(
      (node) => (node.type === Button || node.type === 'button') && text(node).trim() === label,
    )!;
  const category = () =>
    nodes().find((node) => node.props.label === 'Category')!.props.children as ReactElement<Props>;
  const search = (query: string) => {
    nodes()
      .find((node) => node.type === Search)!
      .props.onChange(query);
    runner.render();
  };
  return { runner, navigate, nodes, cards, button, category, search };
}

beforeEach(() => {
  bridge.scenarios = [];
  bridge.language = 'en';
});

describe('scenario discovery for a real game', () => {
  it('starts with actual game definitions instead of mixing in research dossiers', () => {
    const view = mount();
    expect(view.category().props.value).toBe('game');
    expect(view.cards()).toHaveLength(projectScenarios.length);
    expect(view.cards().every((card) => !!view.button('Set up a game', card))).toBe(true);
    expect(text(view.runner.value)).not.toContain('Research; no automation');
    expect(text(view.runner.value)).toContain('Presets');
  });

  it('opens the exact chosen version from a bundled card without creating or importing rules', () => {
    const view = mount();
    const card = view.cards().find((node) => text(node).includes('Mafia Play Dadsetan10'))!;
    view.button('Set up a game', card).props.onClick();
    expect(view.navigate).toHaveBeenCalledExactlyOnceWith('/new?scenario=mafia-play-dadestan10%401.0.0');
    expect(bridge.scenarios).toEqual([]);
  });

  it.each(['en', 'fa'] as const)(
    'finds the larger Looney deck and opens its exact setup (%s)',
    (language) => {
      bridge.language = language;
      const view = mount();
      view.search('Looney');
      expect(view.cards()).toHaveLength(2);
      const card = view
        .cards()
        .find((node) => text(node).includes(language === 'en' ? 'three Wolves' : 'سه گرگینه'))!;
      const label = language === 'en' ? 'Set up a game' : 'آماده‌سازی بازی';
      view.button(label, card).props.onClick();
      expect(view.navigate).toHaveBeenCalledExactlyOnceWith(
        '/new?scenario=looney-werewolf-three-wolves%401.0.0',
      );
      expect(bridge.scenarios).toEqual([]);
    },
  );

  it('also offers personal versions with their exact identity', () => {
    bridge.scenarios = [
      {
        id: 'TEST_ONLY_saved',
        revision: 1,
        value: {
          ...manualScenario,
          id: 'TEST_ONLY_personal',
          name: { fa: 'شخصی', en: 'TEST_ONLY own rules' },
        },
      },
    ];
    const view = mount();
    const card = view.cards().find((node) => text(node).includes('TEST_ONLY own rules'))!;
    view.button('Set up a game', card).props.onClick();
    expect(view.navigate).toHaveBeenCalledExactlyOnceWith('/new?scenario=TEST_ONLY_personal%401.0.0');
  });

  it('finds either stored name and description regardless of the interface language', () => {
    bridge.scenarios = [
      {
        id: 'TEST_ONLY_saved',
        revision: 1,
        value: {
          ...manualScenario,
          id: 'TEST_ONLY_personal',
          name: { fa: 'روایت کیان', en: 'TEST_ONLY Evening deck' },
          description: { fa: 'قواعد ویژه علی', en: 'TEST_ONLY Vineyard gathering' },
        },
      },
    ];
    const before = structuredClone(bridge.scenarios);
    const view = mount();
    for (const query of ['روايت كيان', 'قواعد ویژه علي']) {
      view.search(query);
      expect(view.cards(), query).toHaveLength(1);
      expect(text(view.cards()[0])).toContain('TEST_ONLY Evening deck');
    }
    bridge.language = 'fa';
    view.runner.render();
    for (const query of ['evening DECK', 'vineyard gathering']) {
      view.search(query);
      expect(view.cards(), query).toHaveLength(1);
      expect(text(view.cards()[0])).toContain('روایت کیان');
    }
    expect(bridge.scenarios).toEqual(before);
  });

  it('offers matching research when a searched name has no game definition', () => {
    const view = mount();
    view.search('Hannibal');
    expect(view.cards()).toHaveLength(0);
    view.button('View matching research').props.onClick();
    view.runner.render();
    expect(view.category().props.value).toBe('research');
    expect(view.cards()).toHaveLength(1);
    expect(text(view.cards()[0])).toContain('Hannibal');
    expect(view.button('Set up a game', view.cards()[0])).toBeUndefined();
    expect(text(view.cards()[0])).toContain('Research; no automation');
  });

  it('can reset empty filters without losing a personal definition', () => {
    bridge.scenarios = [
      { id: 'TEST_ONLY_saved', revision: 1, value: { ...manualScenario, id: 'TEST_ONLY_personal' } },
    ];
    const view = mount();
    const before = structuredClone(bridge.scenarios);
    view.category().props.onChange({ target: { value: 'research' } });
    view.search('TEST_ONLY impossible search');
    view.button('Show all again').props.onClick();
    view.runner.render();
    expect(view.category().props.value).toBe('game');
    expect(view.cards()).toHaveLength(projectScenarios.length + 1);
    expect(bridge.scenarios).toEqual(before);
  });

  it('keeps the role registry default and retired research boundary', () => {
    const roles = mount('roles');
    expect(roles.category().props.value).toBe('all');
    const scenarios = mount();
    scenarios.category().props.onChange({ target: { value: 'research' } });
    scenarios.search('Coolly');
    expect(scenarios.cards()).toHaveLength(0);
  });
});
