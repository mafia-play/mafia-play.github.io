import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Dashboard } from '../../src/features/Dashboard';
import { TaskLauncher } from '../../src/features/TaskLauncher';
import { Button, Empty, Search } from '../../src/ui/components';
import type { GameState } from '../../src/domain/types';
import { clone, started } from '../domain/fixtures';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({
  language: 'en' as 'en' | 'fa',
  mode: 'expert',
  app: {} as Record<string, any>,
  setPrefs: vi.fn(),
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: bridge.language, usageMode: bridge.mode },
    setPrefs: bridge.setPrefs,
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    n: String,
    date: String,
  }),
}));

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
function button(value: ReactNode, label: string) {
  const result = elements(value).find(
    (node) => (node.type === Button || node.type === 'button') && text(node) === label,
  );
  if (!result) throw new Error(`TEST_ONLY missing button ${label}`);
  return result;
}
function cards(value: ReactNode) {
  return elements(value).filter(
    (node) => node.type === 'article' && String(node.props.className).startsWith('game-card '),
  );
}
const mounted: HookHarness<ReactNode>[] = [];
function mount() {
  const navigate = vi.fn();
  const runner = new HookHarness(() => Dashboard({ navigate }));
  runner.render();
  mounted.push(runner);
  return {
    runner,
    navigate,
    search(query: string) {
      elements(runner.value)
        .find((node) => node.type === Search)!
        .props.onChange(query);
      runner.render();
    },
    click(label: string) {
      button(runner.value, label).props.onClick();
      runner.render();
    },
  };
}
function game(id: string, name: string, lifecycle: GameState['lifecycle'], updatedAt: string): GameState {
  return { ...clone(started()), id, name, lifecycle, updatedAt };
}
beforeEach(() => {
  const firstBase = game('TEST_ONLY_current', 'علی و کیان', 'active', '2026-12-11T12:00:00Z');
  const first = {
    ...firstBase,
    category: 'گردهمایی',
    scenario: { ...firstBase.scenario, name: { fa: 'شب‌نشینی', en: 'Mafia Classic' } },
  };
  const secondBase = game('TEST_ONLY_paused', 'گروه کافه', 'paused', '2026-12-10T12:00:00Z');
  const second = {
    ...secondBase,
    scenario: { ...secondBase.scenario, name: { fa: 'روایت دیگر', en: 'Another deck' } },
  };
  const archived = game('TEST_ONLY_archived', 'آرشیو', 'archived', '2026-12-12T12:00:00Z');
  bridge.app = {
    games: [first, second, archived],
    groups: [],
    scenarios: [],
    saving: false,
    session: { workspaceId: 'TEST_ONLY_workspace' },
    command: vi.fn(),
    create: vi.fn(),
  };
  bridge.language = 'en';
  bridge.mode = 'expert';
  bridge.setPrefs.mockReset();
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('dashboard game discovery and workflow priority', () => {
  it('finds Persian names entered with Arabic letter variants without touching saved games', () => {
    const before = JSON.stringify(bridge.app.games);
    const view = mount();
    view.search('علي و كيان');
    expect(cards(view.runner.value)).toHaveLength(1);
    expect(text(cards(view.runner.value)[0])).toContain('علی و کیان');
    expect(JSON.stringify(bridge.app.games)).toBe(before);
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('searches category and either scenario language with normalized spacing and case', () => {
    const view = mount();
    for (const query of ['گردهمایی', '  MAFIA   CLASSIC ', 'شب نشینی']) {
      view.search(query);
      expect(cards(view.runner.value), query).toHaveLength(1);
      expect(text(cards(view.runner.value)[0])).toContain('علی و کیان');
    }
  });

  it('clears both a failed query and lifecycle filter through the empty-state action', () => {
    const view = mount();
    view.click('Paused');
    view.search('علی');
    expect(cards(view.runner.value)).toHaveLength(0);
    const empty = elements(view.runner.value).find((node) => node.type === Empty)!;
    expect(empty.props.title).toBe('No matching games');
    expect(text(empty.props.action)).toBe('Show all games');
    view.click('Show all games');
    expect(cards(view.runner.value)).toHaveLength(2);
    expect(elements(view.runner.value).find((node) => node.type === Search)!.props.value).toBe('');
    expect(button(view.runner.value, 'All').props['aria-pressed']).toBe(true);
    expect(text(view.runner.value)).not.toContain('آرشیو');
    expect(view.navigate).not.toHaveBeenCalled();
  });

  it('offers a direct reset while matching filtered results remain', () => {
    const view = mount();
    view.click('Paused');
    expect(cards(view.runner.value)).toHaveLength(1);
    view.click('Clear search and filters');
    expect(cards(view.runner.value)).toHaveLength(2);
    expect(button(view.runner.value, 'All').props['aria-pressed']).toBe(true);
  });

  it('does not index private role descriptions when searching game metadata', () => {
    const view = mount();
    view.search('SECRET_OBSERVER_DESCRIPTION');
    expect(cards(view.runner.value)).toHaveLength(0);
  });

  it.each(['quick', 'beginner', 'expert'])(
    'keeps primary actions first in %s mode and all secondary paths available',
    (mode) => {
      bridge.mode = mode;
      const view = mount();
      const topLevel = (view.runner.value as ReactElement<Props>).props.children as ReactElement<Props>[];
      expect(topLevel[0].props.className).toBe('lobby-hero');
      const secondary = elements(view.runner.value).find(
        (node) => node.type === 'details' && node.props.className.includes('dashboard-workflows'),
      )!;
      expect(secondary.props.open).toBeUndefined();
      expect(elements(secondary).find((node) => node.type === 'summary')).toBeDefined();
      const launcher = elements(secondary).find((node) => node.type === TaskLauncher)!;
      expect(launcher.props.navigate).toBe(view.navigate);
      const launcherRunner = new HookHarness(() =>
        TaskLauncher(launcher.props as { navigate: (path: string) => void }),
      );
      launcherRunner.render();
      mounted.push(launcherRunner);
      const launcherMarkup = renderToStaticMarkup(launcherRunner.value);
      for (const label of [
        'Quick setup',
        'Guided moderation',
        'Expert tools',
        'Distribute roles',
        'Build rules',
        'Show player display',
        'Learn moderation',
      ])
        expect(launcherMarkup).toContain(label);
      const heroButtons = elements(topLevel[0]).filter((node) => node.type === Button);
      expect(text(heroButtons[0])).toBe('Continue last game');
      expect(heroButtons[0].props.variant).toBeUndefined();
      view.click('Continue last game');
      expect(view.navigate).toHaveBeenLastCalledWith('/game/TEST_ONLY_current');
      view.click('New game');
      expect(view.navigate).toHaveBeenLastCalledWith('/new');
      view.click('Explore scenarios');
      expect(view.navigate).toHaveBeenLastCalledWith('/scenarios');
      expect(bridge.app.command).not.toHaveBeenCalled();
      expect(bridge.app.create).not.toHaveBeenCalled();
    },
  );

  it('makes creation the primary action when no open game exists', () => {
    bridge.app.games = [];
    const view = mount();
    const hero = (view.runner.value as ReactElement<Props>).props.children[0];
    const actions = elements(hero).filter((node) => node.type === Button);
    expect(text(actions[0])).toBe('New game');
    expect(actions[0].props.variant).toBe('primary');
    view.click('Getting started');
    expect(view.navigate).toHaveBeenLastCalledWith('/learn');
  });

  it('translates secondary navigation and the search reset in Persian', () => {
    bridge.language = 'fa';
    const view = mount();
    view.search('نام پیدا نشد');
    expect(text(view.runner.value)).toContain('روش‌های دیگر شروع');
    view.click('نمایش همه بازی‌ها');
    expect(cards(view.runner.value)).toHaveLength(2);
    view.click('ادامه بازی اخیر');
    expect(view.navigate).toHaveBeenLastCalledWith('/game/TEST_ONLY_current');
  });
});
