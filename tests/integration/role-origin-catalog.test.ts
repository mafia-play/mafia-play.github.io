import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { collidingOriginScenario, originScenario } from '../domain/composition-origin-fixtures';
import { validateScenario } from '../../src/domain';

const bridge = vi.hoisted(() => ({ scenario: null as any, update: vi.fn() }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({
  useApp: () => ({
    scenarios: [
      { id: `${bridge.scenario.id}@${bridge.scenario.version}`, revision: 1, value: bridge.scenario },
    ],
    session: { workspaceId: 'TEST_ONLY_origin_catalog' },
    store: null,
    saving: false,
    saveDocument: vi.fn(),
    notify: vi.fn(),
    report: vi.fn(),
    deleteDocument: vi.fn(),
  }),
}));
vi.mock('../../src/app/useDraft', () => ({
  useDraft: () => ({
    value: bridge.scenario,
    ready: true,
    conflict: false,
    pending: false,
    update: bridge.update,
    flush: vi.fn(async () => true),
  }),
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { LibraryPage } from '../../src/features/LibraryPage';
import { BuilderPage } from '../../src/features/BuilderPage';
import { Choices } from '../../src/features/catalog/BuilderControls';
import { Search } from '../../src/ui/components';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
const mounted: HookHarness<ReactNode>[] = [];
function mount(kind: 'scenarios' | 'roles' | 'builder') {
  const runner = new HookHarness<ReactNode>(() => {
    if (kind !== 'builder') return LibraryPage({ kind, navigate: vi.fn() });
    const page = BuilderPage({ navigate: vi.fn() });
    return (page.type as (props: Props) => ReactNode)(page.props);
  });
  mounted.push(runner);
  runner.render();
  return runner;
}
function showPersonalRoles(runner: HookHarness<ReactNode>) {
  const category = elements(runner.value).find((node) => node.props.label === 'Category')!;
  elements(category.props.children)
    .find((node) => node.type === 'select')!
    .props.onChange({ target: { value: 'personal' } });
  runner.render();
}
beforeEach(() => {
  bridge.scenario = originScenario();
  bridge.update.mockReset();
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
});

describe('composed role identity in catalog and Builder', () => {
  it('distinguishes identical role names in saved scenario details', () => {
    const runner = mount('scenarios');
    elements(runner.value)
      .find((node) => node.props.onClick && text(node) === 'Version details')!
      .props.onClick();
    runner.render();
    const citizens = elements(runner.value).filter(
      (node) => node.type === 'summary' && text(node).startsWith('Citizen'),
    );
    expect(citizens).toHaveLength(2);
    expect(text(citizens[0])).toContain('TEST_ONLY_source_a');
    expect(text(citizens[1])).toContain('TEST_ONLY_source_b');
    expect(text(citizens[0])).toContain('1.0.0 · citizen');
    expect(text(citizens[0])).not.toContain('official');
  });

  it('labels role-card actions and searches the recorded source without changing definitions', () => {
    const runner = mount('roles');
    showPersonalRoles(runner);
    const before = JSON.stringify(bridge.scenario);
    const controls = elements(runner.value).filter((node) =>
      String(node.props['aria-label'] ?? '').startsWith('Description and limits: Citizen'),
    );
    expect(controls).toHaveLength(2);
    expect(controls[0].props['aria-label']).toContain('TEST_ONLY_source_a');
    expect(controls[1].props['aria-label']).toContain('TEST_ONLY_source_b');
    elements(runner.value)
      .find((node) => node.type === Search)!
      .props.onChange('TEST_ONLY_source_b');
    runner.render();
    const cards = elements(runner.value).filter((node) => node.props.className === 'catalog-card');
    expect(cards).toHaveLength(3);
    expect(text(cards)).toContain('TEST_ONLY_source_b');
    expect(text(cards)).not.toContain('TEST_ONLY_source_a');
    expect(JSON.stringify(bridge.scenario)).toBe(before);
  });

  it('disambiguates Builder role headings, dependency choices and preset count labels', () => {
    const runner = mount('builder');
    const citizens = elements(runner.value).filter(
      (node) => node.type === 'summary' && text(node).startsWith('Citizen'),
    );
    expect(citizens).toHaveLength(2);
    expect(text(citizens[0])).toContain('TEST_ONLY_source_a');
    expect(text(citizens[1])).toContain('TEST_ONLY_source_b');
    const labels = elements(runner.value).filter((node) =>
      String(node.props.label ?? '').startsWith('Citizen · Same source name'),
    );
    expect(labels.map((node) => node.props.label)).toEqual([
      'Citizen · Same source name · TEST_ONLY_source_a · 1.0.0 · citizen · Definition ID: a-citizen',
      'Citizen · Same source name · TEST_ONLY_source_b · 1.0.0 · citizen · Definition ID: b-citizen',
    ]);
    const companionChoice = elements(runner.value).find(
      (node) => node.type === Choices && node.props.label === 'Required companion roles',
    )!;
    expect(companionChoice.props.options).toContainEqual({
      id: 'b-citizen',
      label: 'Citizen · Same source name · TEST_ONLY_source_b · 1.0.0 · citizen · Definition ID: b-citizen',
    });
    expect(bridge.update).not.toHaveBeenCalled();
  });

  it('keeps Builder references/count fields and Library actions distinct for colliding imported origin text', () => {
    bridge.scenario = collidingOriginScenario();
    expect(validateScenario(bridge.scenario)).toMatchObject({ valid: true, issues: [] });
    const builder = mount('builder');
    const fields = elements(builder.value).filter((node) =>
      String(node.props.label ?? '').startsWith('Citizen · Same source name'),
    );
    expect(fields).toHaveLength(2);
    expect(new Set(fields.map((node) => node.props.label)).size).toBe(2);
    const expected = [
      'Citizen · Same source name · TEST_ONLY_source_a · 1.0.0 · citizen · Definition ID: a-citizen',
      'Citizen · Same source name · TEST_ONLY_source_a · 1.0.0 · citizen · Definition ID: citizen',
    ];
    expect(fields.map((node) => node.props.label)).toEqual(expected);
    const options = elements(builder.value)
      .filter((node) => node.type === Choices)
      .flatMap((node) => node.props.options)
      .filter((option) => option.id === 'a-citizen' || option.id === 'citizen');
    expect(new Set(options.map((option) => option.label))).toEqual(new Set(expected));
    const library = mount('roles');
    showPersonalRoles(library);
    const actions = elements(library.value).filter((node) =>
      String(node.props['aria-label'] ?? '').startsWith('Description and limits: Citizen'),
    );
    expect(actions.map((node) => node.props['aria-label'])).toEqual(
      expected.map((label) => `Description and limits: ${label}`),
    );
    expect(bridge.update).not.toHaveBeenCalled();
  });
});
