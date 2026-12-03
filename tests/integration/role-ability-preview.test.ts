import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RoleAbilityPreview } from '../../src/features/setup/RoleAbilityPreview';
import { looneyWerewolfBase } from '../../src/data/looney-werewolf';
import { workshopScenario } from '../../src/data/workshop-scenario';
import type { AbilityDefinition, RoleDefinition } from '../../src/domain/types';

const bridge = vi.hoisted(() => ({ language: 'en' as 'en' | 'fa' }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: bridge.language },
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    n: String,
  }),
}));

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ').replace(/\s+/g, ' ').trim();
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
const investigator = workshopScenario.roles.find((role) => role.id === 'investigator')!;
function roleWith(ability: Partial<AbilityDefinition> = {}): RoleDefinition {
  return {
    ...investigator,
    abilities: [{ ...investigator.abilities[0], ...ability }],
  };
}
function preview(role = investigator, describe = false) {
  return RoleAbilityPreview({ role, scenario: workshopScenario, describe });
}
function fields(tree: ReactNode): Map<string, string> {
  const result = new Map<string, string>();
  for (const node of elements(tree).filter((node) => node.type === 'div')) {
    const children = elements(node.props.children);
    const label = children.find((child) => child.type === 'dt');
    const value = children.find((child) => child.type === 'dd');
    if (label && value) result.set(text(label), text(value));
  }
  return result;
}
beforeEach(() => {
  bridge.language = 'en';
});

describe('selected-version role ability preview', () => {
  it.each(['en', 'fa'] as const)(
    'preserves available descriptions, instructions and identity labels when %s is empty',
    (language) => {
      bridge.language = language;
      const fallback =
        language === 'en'
          ? {
              role: 'شرح جایگزین نقش',
              ability: 'نام جایگزین توانایی',
              description: 'شرح جایگزین توانایی',
              phase: 'مرحله جایگزین',
              team: 'تیم جایگزین',
              instruction: 'دستور جایگزین گرداننده',
            }
          : {
              role: 'Fallback role description',
              ability: 'Fallback ability name',
              description: 'Fallback ability description',
              phase: 'Fallback phase',
              team: 'Fallback team',
              instruction: 'Fallback moderator instruction',
            };
      const translated = (value: string) =>
        language === 'en' ? { fa: value, en: '' } : { fa: '', en: value };
      const role: RoleDefinition = {
        ...roleWith({
          name: translated(fallback.ability),
          description: translated(fallback.description),
          targets: { ...investigator.abilities[0].targets, teams: ['citizens'] },
          effects: [{ kind: 'manual', instruction: translated(fallback.instruction) }],
        }),
        description: translated(fallback.role),
      };
      const scenario = {
        ...workshopScenario,
        phases: workshopScenario.phases.map((phase) =>
          phase.id === 'night' ? { ...phase, name: translated(fallback.phase) } : phase,
        ),
        teams: workshopScenario.teams.map((team) =>
          team.id === 'citizens' ? { ...team, name: translated(fallback.team) } : team,
        ),
      };
      const before = structuredClone({ role, scenario });
      const tree = RoleAbilityPreview({ role, scenario, describe: true });
      for (const value of Object.values(fallback)) expect(text(tree)).toContain(value);
      expect(fields(tree).get(language === 'en' ? 'Available during' : 'زمان استفاده')).toBe(fallback.phase);
      expect(fields(tree).get(language === 'en' ? 'Target team' : 'تیم هدف')).toBe(fallback.team);
      expect({ role, scenario }).toEqual(before);
    },
  );

  it('uses ability, phase and team IDs when all their translated names are empty', () => {
    const role = roleWith({
      id: 'TEST_ONLY_empty_name_ability',
      name: { fa: '', en: '' },
      targets: { ...investigator.abilities[0].targets, teams: ['citizens'] },
    });
    const scenario = {
      ...workshopScenario,
      phases: workshopScenario.phases.map((phase) => ({ ...phase, name: { fa: '', en: '' } })),
      teams: workshopScenario.teams.map((team) => ({ ...team, name: { fa: '', en: '' } })),
    };
    const tree = RoleAbilityPreview({ role, scenario });
    expect(elements(tree).find((node) => node.type === 'strong')?.props.children).toBe(
      'TEST_ONLY_empty_name_ability',
    );
    expect(fields(tree).get('Available during')).toBe('night');
    expect(fields(tree).get('Target team')).toBe('citizens');
  });

  it('explains manual powers through the real manual profile without calling an empty ability list powerless', () => {
    const seer = looneyWerewolfBase.roles.find((role) => role.id === 'seer')!;
    const before = structuredClone(looneyWerewolfBase);
    const tree = RoleAbilityPreview({ role: seer, scenario: looneyWerewolfBase, describe: true });
    expect(seer.abilities).toEqual([]);
    expect(text(tree)).toContain(seer.description.en);
    expect(text(tree)).toContain('Follow the role description and scenario guide for its actions.');
    expect(text(tree)).toContain('The moderator records any required outcomes.');
    expect(text(tree)).not.toMatch(/no (?:powers|abilities)|has no (?:powers|abilities)|cannot act/i);
    expect(elements(tree).some((node) => node.type === 'select' || node.type === 'button')).toBe(false);
    expect(looneyWerewolfBase).toEqual(before);
  });

  it('renders the selected ability description, phase names and declared cap without changing its definition', () => {
    const role = roleWith({ maxUses: 2 });
    const before = structuredClone(role);
    const tree = preview(role);
    expect(text(tree)).toContain(role.abilities[0].name.en);
    expect(text(tree)).toContain(role.abilities[0].description.en);
    expect(fields(tree).get('Available during')).toBe('Night; attack then investigation');
    expect(fields(tree).get('Use limit per game')).toBe('2');
    expect(fields(tree).get('Targets')).toBe('1 to 1');
    expect(fields(tree).get('Self-target')).toBe('Not allowed');
    expect(fields(tree).get('Repeated target')).toBe('Allowed');
    expect(role).toEqual(before);
  });

  it.each([
    [null, 'No total cap'],
    [0, '0'],
    [1, '1'],
  ] as const)('distinguishes use cap %s from spent or remaining uses', (maxUses, expected) => {
    expect(fields(preview(roleWith({ maxUses }))).get('Use limit per game')).toBe(expected);
  });

  it.each([
    ['only', 'never', 'Self only', 'Never'],
    ['allowed', 'not-consecutive', 'Allowed', 'Not on consecutive uses'],
  ] as const)('shows exact self and repeat constraints (%s, %s)', (self, repeat, own, repeated) => {
    const role = roleWith({
      targets: { ...investigator.abilities[0].targets, min: 0, max: 2, self, repeat },
    });
    const values = fields(preview(role));
    expect(values.get('Targets')).toBe('0 to 2');
    expect(values.get('Self-target')).toBe(own);
    expect(values.get('Repeated target')).toBe(repeated);
  });

  it('shows status, team, uniqueness, recheck and manual instructions from the actual target policy', () => {
    const role = roleWith({
      consumeOn: 'attempt',
      targets: {
        ...investigator.abilities[0].targets,
        statuses: ['eliminated', 'inactive'],
        teams: ['citizens'],
        unique: false,
        recheck: 'resolution',
      },
      effects: [
        {
          kind: 'manual',
          instruction: {
            fa: 'نتیجه آزمایشی را با دلیل ثبت کن.',
            en: 'TEST_ONLY record the result with a reason.',
          },
        },
      ],
    });
    const tree = preview(role);
    const values = fields(tree);
    expect(values.get('Target status')).toBe('Eliminated, Inactive');
    expect(values.get('Target team')).toBe('Citizens');
    expect(values.get('Same target within one action')).toBe('Allowed');
    expect(values.get('Status and team check')).toBe('When the phase resolves');
    expect(values.get('When a use is spent')).toBe('When the action is attempted');
    expect(text(tree)).toContain('TEST_ONLY record the result with a reason.');
  });

  it.each([
    [null, 'Any team'],
    [[], 'No team'],
    [['citizens', 'mafia'], 'Citizens, Mafia'],
  ] as const)(
    'distinguishes an unrestricted team selector from an empty or explicit selector',
    (teams, expected) => {
      const values = fields(preview(roleWith({ targets: { ...investigator.abilities[0].targets, teams } })));
      expect(values.get('Target team')).toBe(expected);
      expect(values.get('Same target within one action')).toBe('Not allowed');
    },
  );

  it.each([
    ['submission', 'When the action is recorded'],
    ['attempt', 'When the action is attempted'],
    ['success', 'After a successful action'],
    ['manual', 'By a moderator ruling'],
  ] as const)('states when the selected %s policy spends a use', (consumeOn, expected) => {
    expect(fields(preview(roleWith({ consumeOn }))).get('When a use is spent')).toBe(expected);
  });

  it.each([
    ['submission', 'When the action is recorded'],
    ['resolution', 'When the phase resolves'],
    ['both', 'When recorded and when the phase resolves'],
  ] as const)('states when target status and team are checked for %s', (recheck, expected) => {
    expect(
      fields(preview(roleWith({ targets: { ...investigator.abilities[0].targets, recheck } }))).get(
        'Status and team check',
      ),
    ).toBe(expected);
  });

  it('uses Persian role, ability and phase labels when the language changes', () => {
    bridge.language = 'fa';
    const tree = preview(investigator, true);
    expect(text(tree)).toContain(investigator.description.fa);
    expect(text(tree)).toContain(investigator.abilities[0].name.fa);
    expect(text(tree)).toContain(investigator.abilities[0].description.fa);
    expect(fields(tree).get('زمان استفاده')).toBe('شب؛ حمله سپس کاوش');
    expect(text(tree)).not.toContain('Abilities and role actions');
  });

  it('escapes imported role and ability text instead of rendering active markup', () => {
    const payload = '<script>TEST_ONLY()</script><img src=x onerror=TEST_ONLY()> ';
    const role = {
      ...roleWith({
        name: { fa: payload, en: payload },
        description: { fa: payload, en: payload },
      }),
      description: { fa: payload, en: payload },
    };
    const markup = renderToStaticMarkup(
      createElement(RoleAbilityPreview, { role, scenario: workshopScenario, describe: true }),
    );
    expect(markup).toContain('&lt;script&gt;');
    expect(markup).toContain('&lt;img');
    expect(markup).not.toMatch(/<script|<img\s/i);
  });
});
