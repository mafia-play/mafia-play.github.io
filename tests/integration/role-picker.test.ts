import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ language: 'en' as 'en' | 'fa' }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: bridge.language },
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    n: String,
  }),
}));
import { RolePicker } from '../../src/features/setup/RolePicker';
import { RoleAbilityPreview } from '../../src/features/setup/RoleAbilityPreview';
import { manualScenario } from '../../src/data/manual-scenario';
import { workshopScenario } from '../../src/data/workshop-scenario';
import type { ScenarioDefinition } from '../../src/domain/types';
import { collidingOriginScenario, originScenario } from '../domain/composition-origin-fixtures';
import { validateScenario } from '../../src/domain';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  return [value, ...elements(value.props.children)];
}
function labelled(tree: ReactNode, label: string) {
  const element = elements(tree).find((item) => item.props['aria-label'] === label);
  if (!element) throw new Error(`Missing control: ${label}`);
  return element;
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join('');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}

const mounted: HookHarness<ReactNode>[] = [];
function mount(scenario = manualScenario, initial = { citizen: 7, mafia: 3 } as Record<string, number>) {
  const state = { counts: initial, locked: false };
  const onChange = vi.fn((roleId: string, count: number) => {
    state.counts = { ...state.counts, [roleId]: count };
  });
  const runner = new HookHarness<ReactNode>(() =>
    RolePicker({ scenario, counts: state.counts, playerCount: 10, locked: state.locked, onChange }),
  );
  mounted.push(runner);
  runner.render();
  return { runner, state, onChange };
}
beforeEach(() => {
  bridge.language = 'en';
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('role selection controls', () => {
  it.each(['en', 'fa'] as const)(
    'falls back to the available role, team and description text when %s is empty',
    (language) => {
      bridge.language = language;
      const fallbackName = language === 'en' ? 'نام جایگزین نقش' : 'Fallback role';
      const fallbackDescription = language === 'en' ? 'شرح جایگزین نقش' : 'Fallback description';
      const fallbackTeam = language === 'en' ? 'نام جایگزین تیم' : 'Fallback team';
      const translated = (value: string) =>
        language === 'en' ? { fa: value, en: '' } : { fa: '', en: value };
      const role = manualScenario.roles[0];
      const scenario: ScenarioDefinition = {
        ...manualScenario,
        roles: manualScenario.roles.map((entry) =>
          entry.id === role.id
            ? { ...entry, name: translated(fallbackName), description: translated(fallbackDescription) }
            : entry,
        ),
        teams: manualScenario.teams.map((team) =>
          team.id === role.teamId ? { ...team, name: translated(fallbackTeam) } : team,
        ),
      };
      const before = structuredClone(scenario);
      const { runner, state, onChange } = mount(scenario);
      expect(text(runner.value)).toContain(fallbackName);
      expect(text(runner.value)).toContain(fallbackDescription);
      expect(text(runner.value)).toContain(fallbackTeam);
      const input = elements(runner.value).find(
        (node) => node.props.type === 'number' && node.props['aria-label'].includes(fallbackName),
      );
      expect(input?.props.value).toBe('7');
      expect(state.counts).toEqual({ citizen: 7, mafia: 3 });
      expect(onChange).not.toHaveBeenCalled();
      expect(scenario).toEqual(before);
    },
  );

  it('keeps role controls and team labels identifiable when both translations are empty', () => {
    const role = manualScenario.roles[0];
    const scenario: ScenarioDefinition = {
      ...manualScenario,
      roles: manualScenario.roles.map((entry) =>
        entry.id === role.id
          ? { ...entry, name: { fa: '', en: '' }, description: { fa: '', en: '' } }
          : entry,
      ),
      teams: manualScenario.teams.map((team) =>
        team.id === role.teamId ? { ...team, name: { fa: '', en: '' } } : team,
      ),
    };
    const { runner, onChange } = mount(scenario);
    expect(labelled(runner.value, `Role count: ${role.id}`).props.value).toBe('7');
    expect(text(runner.value)).toContain(role.teamId);
    expect(elements(runner.value).some((node) => node.type === RoleAbilityPreview)).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('finds a role by ability name and description in either language without changing the deck', () => {
    const scenario: ScenarioDefinition = {
      ...workshopScenario,
      roles: [
        ...workshopScenario.roles.map((role) =>
          role.id === 'investigator'
            ? {
                ...role,
                description: { fa: '', en: '' },
                abilities: role.abilities.map((ability) => ({
                  ...ability,
                  name: { fa: 'بازیابی پنهان', en: 'Hidden beacon' },
                  description: { fa: 'خواندن نشان آزمایشی', en: 'Returns a violet frequency' },
                })),
              }
            : role,
        ),
        { ...workshopScenario.roles.find((role) => role.id === 'citizen')!, id: 'TEST_ONLY_extra_role' },
      ],
    };
    const initial = { attacker: 1, investigator: 1, citizen: 6, mafia: 2 };
    const { runner, state, onChange } = mount(scenario, initial);
    for (const query of ['Hidden beacon', 'violet frequency', 'بازیابی پنهان', 'خواندن نشان آزمایشی']) {
      elements(runner.value)
        .find((node) => node.props.type === 'search')!
        .props.onChange({ target: { value: query } });
      runner.render();
      expect(elements(runner.value).filter((node) => node.props.type === 'number')).toHaveLength(1);
      expect(labelled(runner.value, 'Role count: Investigator')).toBeDefined();
      expect(elements(runner.value).find((node) => node.type === RoleAbilityPreview)?.props.role.id).toBe(
        'investigator',
      );
      expect(state.counts).toEqual(initial);
    }
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps each selected-version role preview available in a locked composition', () => {
    const { runner, state, onChange } = mount(workshopScenario);
    state.locked = true;
    runner.render();
    const previews = elements(runner.value).filter((node) => node.type === RoleAbilityPreview);
    expect(previews.map((node) => node.props.role.id)).toEqual(workshopScenario.roles.map((role) => role.id));
    expect(previews.every((node) => node.props.scenario === workshopScenario)).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('distinguishes equal composed role and source names with exact origin labels and control identities', () => {
    const { runner, state } = mount(originScenario(), { 'a-citizen': 1, 'b-citizen': 2 });
    const a = 'Citizen · Same source name · TEST_ONLY_source_a · 1.0.0 · citizen · Definition ID: a-citizen';
    const b = 'Citizen · Same source name · TEST_ONLY_source_b · 1.0.0 · citizen · Definition ID: b-citizen';
    expect(text(runner.value)).toContain(
      'Derived from: Same source name · TEST_ONLY_source_a · 1.0.0 · citizen',
    );
    expect(text(runner.value)).toContain(
      'Derived from: Same source name · TEST_ONLY_source_b · 1.0.0 · citizen',
    );
    expect(labelled(runner.value, `Role count: ${a}`).props.value).toBe('1');
    expect(labelled(runner.value, `Role count: ${b}`).props.value).toBe('2');
    labelled(runner.value, `Add one card: ${b}`).props.onClick();
    runner.render();
    expect(state.counts).toEqual({ 'a-citizen': 1, 'b-citizen': 3 });
    labelled(runner.value, `Remove one card: ${a}`).props.onClick();
    runner.render();
    expect(state.counts).toEqual({ 'a-citizen': 0, 'b-citizen': 3 });
  });

  it('keeps control identities unique when an admitted local fallback exactly copies a derived origin', () => {
    const scenario = collidingOriginScenario();
    expect(validateScenario(scenario)).toMatchObject({ valid: true, issues: [] });
    const { runner, state } = mount(scenario, { 'a-citizen': 1, citizen: 2 });
    const names = elements(runner.value)
      .filter((node) => node.props.type === 'number')
      .map((node) => node.props['aria-label']);
    expect(new Set(names).size).toBe(scenario.roles.length);
    const shared = 'Citizen · Same source name · TEST_ONLY_source_a · 1.0.0 · citizen';
    expect(labelled(runner.value, `Role count: ${shared} · Definition ID: a-citizen`).props.value).toBe('1');
    expect(labelled(runner.value, `Role count: ${shared} · Definition ID: citizen`).props.value).toBe('2');
    labelled(runner.value, `Add one card: ${shared} · Definition ID: citizen`).props.onClick();
    runner.render();
    expect(state.counts).toEqual({ 'a-citizen': 1, citizen: 3 });
  });

  it('searches pinned source identity and version while preserving hidden card counts', () => {
    const scenario = structuredClone(originScenario()) as any;
    scenario.composition.sources[1].version = '2.0.0';
    const { runner, state, onChange } = mount(scenario, { 'a-citizen': 1, 'b-citizen': 2 });
    const search = () => elements(runner.value).find((node) => node.props.type === 'search')!;
    search().props.onChange({ target: { value: 'TEST_ONLY_source_b' } });
    runner.render();
    expect(elements(runner.value).filter((node) => node.props.type === 'number')).toHaveLength(3);
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_a');
    search().props.onChange({ target: { value: '1.0.0' } });
    runner.render();
    expect(elements(runner.value).filter((node) => node.props.type === 'number')).toHaveLength(3);
    expect(text(runner.value)).toContain('TEST_ONLY_source_a');
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_b');
    expect(state.counts).toEqual({ 'a-citizen': 1, 'b-citizen': 2 });
    expect(onChange).not.toHaveBeenCalled();
  });
  it('changes one card with a stepper and reports missing and extra slots without altering other roles', () => {
    const { runner, state } = mount();
    labelled(runner.value, 'Add one card: Mafia member').props.onClick();
    runner.render();
    expect(state.counts).toEqual({ citizen: 7, mafia: 4 });
    expect(text(runner.value)).toContain('Remove 1 extra card.');
    labelled(runner.value, 'Remove one card: Citizen').props.onClick();
    runner.render();
    expect(state.counts).toEqual({ citizen: 6, mafia: 4 });
    expect(text(runner.value)).toContain('One card is ready for every player.');
    labelled(runner.value, 'Remove one card: Citizen').props.onClick();
    runner.render();
    expect(text(runner.value)).toContain('Add 1 more card.');
  });

  it('enforces scenario copy limits and integer input, while keeping unbounded roles editable', () => {
    const { runner, state, onChange } = mount(workshopScenario, {
      attacker: 1,
      investigator: 1,
      citizen: 6,
      mafia: 2,
    });
    const restricted = labelled(runner.value, 'Role count: Attacker');
    expect(restricted.props.min).toBe(1);
    expect(restricted.props.max).toBe(1);
    expect(labelled(runner.value, 'Add one card: Attacker').props.disabled).toBe(true);
    expect(labelled(runner.value, 'Remove one card: Attacker').props.disabled).toBe(true);
    for (const value of ['0', '2', '-1', '0.5', 'NaN', '1001']) {
      restricted.props.onChange({ target: { value } });
    }
    expect(onChange).not.toHaveBeenCalled();
    labelled(runner.value, 'Role count: Citizen').props.onChange({ target: { value: '20' } });
    runner.render();
    expect(state.counts.citizen).toBe(20);
    const citizen = labelled(runner.value, 'Role count: Citizen');
    citizen.props.onChange({ target: { value: '-1' } });
    citizen.props.onChange({ target: { value: '1001' } });
    citizen.props.onChange({ target: { value: '1.5' } });
    expect(state.counts.citizen).toBe(20);
  });

  it('does not mutate a locked standard composition through any count control', () => {
    const { runner, state, onChange } = mount();
    state.locked = true;
    runner.render();
    const input = labelled(runner.value, 'Role count: Citizen');
    expect(input.props.disabled).toBe(true);
    input.props.onChange({ target: { value: '5' } });
    labelled(runner.value, 'Add one card: Citizen').props.onClick();
    labelled(runner.value, 'Remove one card: Citizen').props.onClick();
    expect(onChange).not.toHaveBeenCalled();
    expect(state.counts).toEqual({ citizen: 7, mafia: 3 });
  });

  it('allows keyboard replacement across intermediate values below a role minimum', () => {
    const scenario: ScenarioDefinition = {
      ...manualScenario,
      roles: manualScenario.roles.map((role) =>
        role.id === 'citizen' ? { ...role, minCopies: 2, maxCopies: 20 } : role,
      ),
    };
    const { runner, state, onChange } = mount(scenario);
    labelled(runner.value, 'Role count: Citizen').props.onChange({ target: { value: '1' } });
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('1');
    expect(state.counts.citizen).toBe(7);
    expect(onChange).not.toHaveBeenCalled();

    labelled(runner.value, 'Role count: Citizen').props.onChange({ target: { value: '10' } });
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('10');
    expect(state.counts.citizen).toBe(10);
    expect(onChange).toHaveBeenCalledExactlyOnceWith('citizen', 10);

    labelled(runner.value, 'Role count: Citizen').props.onChange({ target: { value: '' } });
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('');
    expect(state.counts.citizen).toBe(10);
    labelled(runner.value, 'Role count: Citizen').props.onBlur();
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('10');

    labelled(runner.value, 'Role count: Citizen').props.onChange({ target: { value: '25' } });
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props['aria-invalid']).toBe(true);
    expect(state.counts.citizen).toBe(10);
    labelled(runner.value, 'Role count: Citizen').props.onBlur();
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('10');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('discards incomplete input after an external count change or a preset lock', () => {
    const { runner, state } = mount();
    labelled(runner.value, 'Role count: Citizen').props.onChange({ target: { value: '' } });
    runner.render();
    state.counts = { ...state.counts, citizen: 5 };
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('5');
    state.counts = { ...state.counts, citizen: 7 };
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('7');

    labelled(runner.value, 'Role count: Citizen').props.onChange({ target: { value: '' } });
    runner.render();
    state.locked = true;
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('7');
    state.locked = false;
    runner.render();
    expect(labelled(runner.value, 'Role count: Citizen').props.value).toBe('7');
  });

  it('filters only the selected scenario, retains hidden counts, and resets an empty search', () => {
    const scenario: ScenarioDefinition = {
      ...manualScenario,
      roles: [
        ...manualScenario.roles,
        {
          ...manualScenario.roles[0],
          id: 'custom-one',
          name: { fa: 'کارآگاه تمرینی', en: 'Practice detective' },
        },
        { ...manualScenario.roles[0], id: 'custom-two', name: { fa: 'نقش دوم', en: 'Second role' } },
      ],
    };
    const { runner, state, onChange } = mount(scenario);
    const search = elements(runner.value).find((item) => item.props.type === 'search')!;
    search.props.onChange({ target: { value: 'كارآگاه' } });
    runner.render();
    expect(elements(runner.value).filter((item) => item.props.type === 'number')).toHaveLength(1);
    expect(labelled(runner.value, 'Role count: Practice detective')).toBeDefined();
    expect(state.counts).toEqual({ citizen: 7, mafia: 3 });
    expect(text(runner.value)).toContain('One card is ready for every player.');
    elements(runner.value)
      .find((item) => item.props.type === 'search')!
      .props.onChange({ target: { value: 'not-in-this-scenario' } });
    runner.render();
    expect(elements(runner.value).filter((item) => item.props.type === 'number')).toHaveLength(0);
    elements(runner.value)
      .find((item) => item.props.children === 'Show all roles')!
      .props.onClick();
    runner.render();
    expect(elements(runner.value).filter((item) => item.props.type === 'number')).toHaveLength(5);
    elements(runner.value)
      .find((item) => item.type === 'button' && text(item) === 'Mafia')!
      .props.onClick();
    runner.render();
    expect(elements(runner.value).filter((item) => item.props.type === 'number')).toHaveLength(1);
    expect(labelled(runner.value, 'Role count: Mafia member')).toBeDefined();
    expect(onChange).not.toHaveBeenCalled();
  });
});
