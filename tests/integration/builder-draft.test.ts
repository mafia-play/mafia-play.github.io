import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { manualScenario } from '../../src/data/manual-scenario';
import { validateScenario } from '../../src/domain/validation';
import { workshopScenario } from '../../src/data/workshop-scenario';
import { plotkinWerewolfBase } from '../../src/data/plotkin-werewolf';
import { ScenarioGuideEditor } from '../../src/features/catalog/ScenarioGuideEditor';
import { AbilityEditor, Choices } from '../../src/features/catalog/BuilderControls';

const bridge = vi.hoisted(() => ({ draft: null as any }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({
  useApp: () => ({
    scenarios: [],
    session: { workspaceId: 'builder-draft-workspace' },
    saving: false,
    saveDocument: vi.fn(),
    notify: vi.fn(),
    report: vi.fn(),
  }),
}));
vi.mock('../../src/app/useDraft', () => ({
  useDraft: (_key: string, initial: () => unknown) => {
    if (!bridge.draft) bridge.draft = { value: initial() };
    return {
      ...bridge.draft,
      ready: true,
      pending: false,
      conflict: false,
      flush: vi.fn(async () => true),
      update: (value: unknown) => {
        bridge.draft.value = value;
      },
    };
  },
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { BuilderPage } from '../../src/features/BuilderPage';
import { Modal } from '../../src/ui/components';
import { RedirectEffectEditor } from '../../src/features/catalog/RedirectEffectEditor';
import { DeferredEffectEditor } from '../../src/features/catalog/DeferredEffectEditor';
import { ItemRegistryEditor } from '../../src/features/catalog/ItemRegistryEditor';
import { AbilityOwnershipEditor } from '../../src/features/catalog/AbilityOwnershipEditor';
import {
  changePhaseActorOrder,
  PhaseActorOrderEditor,
} from '../../src/features/catalog/PhaseActorOrderEditor';
import {
  changeVotingPolicy,
  createVotingStage,
  VotingPolicyEditor,
} from '../../src/features/catalog/VotingPolicyEditor';
import { validScenarioDraft } from '../../src/features/catalog/drafts';
import {
  exportScenarioPackage,
  parseScenarioPackage,
  phaseSupport,
} from '../../src/features/catalog/packages';
import {
  WinPlayerSelectorEditor,
  changeWinPlayerSelector,
} from '../../src/features/catalog/WinPlayerSelectorEditor';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  return [value, ...elements(value.props.children)];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
const mounted: HookHarness<ReactNode>[] = [];
function mount() {
  const runner = new HookHarness<ReactNode>(() => {
    const editor = BuilderPage({ navigate: vi.fn() });
    return (editor.type as (props: Props) => ReactNode)(editor.props);
  });
  mounted.push(runner);
  runner.render();
  return runner;
}
beforeEach(() => {
  bridge.draft = null;
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('scenario builder draft defaults and feedback', () => {
  it('edits a copied guide without changing its source and removes the optional field cleanly', () => {
    bridge.draft = { value: structuredClone(plotkinWerewolfBase) };
    const originalGuide = structuredClone(plotkinWerewolfBase.guide);
    const runner = mount();
    const editor = () => elements(runner.value).find((element) => element.type === ScenarioGuideEditor)!;
    const changed = structuredClone(editor().props.guide);
    changed.sections[0].body.en = 'Instructions for this personal version';
    editor().props.onChange(changed);
    runner.render();
    expect(bridge.draft.value.guide.sections[0].body.en).toBe('Instructions for this personal version');
    expect(plotkinWerewolfBase.guide).toEqual(originalGuide);
    expect(validScenarioDraft(bridge.draft.value)).toBe(true);
    editor().props.onChange(undefined);
    runner.render();
    expect(bridge.draft.value).not.toHaveProperty('guide');
    expect(validScenarioDraft(bridge.draft.value)).toBe(true);
    expect(validateScenario(bridge.draft.value).valid).toBe(true);
    expect(parseScenarioPackage(exportScenarioPackage([bridge.draft.value]))[0]).not.toHaveProperty('guide');
    expect(plotkinWerewolfBase.guide).toEqual(originalGuide);
  });

  it('opts into recorded victory checkpoints only after an explicit nonmanual choice', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    const original = structuredClone(bridge.draft.value);
    const field = () => elements(runner.value).find((node) => node.props.label === 'Win checkpoint')!;
    const select = () => field().props.children as ReactElement<Props>;
    expect(original.requiredCapabilities).not.toContain('win-checkpoints.v1');
    select().props.onChange({ target: { value: 'after-phase' } });
    runner.render();
    expect(bridge.draft.value.winRules[0].checkpoint).toBe('after-phase');
    expect(bridge.draft.value.requiredCapabilities).toEqual([
      ...original.requiredCapabilities,
      'win-checkpoints.v1',
    ]);
    expect(validateScenario(bridge.draft.value).valid).toBe(true);
    expect(parseScenarioPackage(exportScenarioPackage([bridge.draft.value]))).toEqual([bridge.draft.value]);
    select().props.onChange({ target: { value: 'after-elimination' } });
    runner.render();
    expect(
      bridge.draft.value.requiredCapabilities.filter((cap: string) => cap === 'win-checkpoints.v1'),
    ).toHaveLength(1);
    expect(text(runner.value)).toContain('The moderator must confirm the result');
    expect(bridge.draft.value.roles).toEqual(original.roles);
  });

  it('preserves an imported nonmanual draft and offers an explicit capability repair', () => {
    bridge.draft = {
      value: {
        ...structuredClone(workshopScenario),
        winRules: workshopScenario.winRules.map((rule) => ({ ...rule, checkpoint: 'after-elimination' })),
      },
    };
    const original = structuredClone(bridge.draft.value);
    const runner = mount();
    expect(bridge.draft.value).toEqual(original);
    elements(runner.value)
      .find((node) => text(node) === 'Enable victory checkpoints' && node.props.onClick)!
      .props.onClick();
    runner.render();
    expect(bridge.draft.value.requiredCapabilities).toContain('win-checkpoints.v1');
    expect(bridge.draft.value.winRules).toEqual(original.winRules);
  });

  it('opts into separate ability ownership explicitly without rewriting role definitions', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    const original = structuredClone(bridge.draft.value);
    const form = () => {
      const editor = elements(runner.value).find((element) => element.type === AbilityOwnershipEditor)!;
      return AbilityOwnershipEditor(editor.props as Parameters<typeof AbilityOwnershipEditor>[0]);
    };
    const toggle = () => elements(form()).find((element) => element.type === 'input')!;
    expect(bridge.draft.value).not.toHaveProperty('abilityOwnership');
    toggle().props.onChange({ target: { checked: true } });
    runner.render();
    expect(bridge.draft.value.abilityOwnership).toEqual({ version: 1, initial: 'role-abilities' });
    expect(bridge.draft.value.roles).toEqual(original.roles);
    expect(bridge.draft.value.requiredCapabilities).toContain('ability-ownership.v1');
    expect(bridge.draft.value).not.toHaveProperty('grants');
    expect(parseScenarioPackage(exportScenarioPackage([bridge.draft.value]))).toEqual([bridge.draft.value]);
    const missingCapability = { ...bridge.draft.value, requiredCapabilities: original.requiredCapabilities };
    expect(
      phaseSupport(
        missingCapability,
        missingCapability.phases.find((phase: { id: string }) => phase.id === 'night')!,
      ).status,
    ).toBe('ruling-required');
    expect(
      validScenarioDraft({
        ...bridge.draft.value,
        abilityOwnership: { version: 0, initial: 'role-abilities' },
      }),
    ).toBe(false);
    toggle().props.onChange({ target: { checked: false } });
    runner.render();
    expect(bridge.draft.value).toEqual(original);
  });

  it('authors explicit item types without granting initial stock or changing existing roles', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    const originalRoles = structuredClone(bridge.draft.value.roles);
    const form = () => {
      const editor = elements(runner.value).find((element) => element.type === ItemRegistryEditor)!;
      return ItemRegistryEditor(editor.props as Parameters<typeof ItemRegistryEditor>[0]);
    };
    const toggle = () => elements(form()).find((element) => element.type === 'input')!;
    toggle().props.onChange({ target: { checked: true } });
    runner.render();
    expect(bridge.draft.value.items).toEqual({ version: 1, definitions: [] });
    expect(bridge.draft.value.requiredCapabilities).toContain('item-ownership.v1');
    expect(validateScenario(bridge.draft.value).valid).toBe(true);
    elements(form())
      .find((element) => text(element) === 'Add item type')!
      .props.onClick();
    runner.render();
    const names = elements(form()).find((element) => element.props.label?.[1] === 'Item name')!;
    names.props.onChange({ fa: 'ژتون آزمون', en: 'Test token' });
    runner.render();
    expect(bridge.draft.value.items.definitions).toMatchObject([
      { name: { fa: 'ژتون آزمون', en: 'Test token' } },
    ]);
    expect(bridge.draft.value.roles).toEqual(originalRoles);
    expect(parseScenarioPackage(exportScenarioPackage([bridge.draft.value]))).toEqual([bridge.draft.value]);
    expect(bridge.draft.value).not.toHaveProperty('inventory');
    expect(
      validScenarioDraft({ ...bridge.draft.value, items: { ...bridge.draft.value.items, version: 0 } }),
    ).toBe(false);
    toggle().props.onChange({ target: { checked: false } });
    runner.render();
    expect(bridge.draft.value).not.toHaveProperty('items');
    expect(bridge.draft.value.requiredCapabilities).not.toContain('item-ownership.v1');
    expect(bridge.draft.value.requiredCapabilities).toEqual(workshopScenario.requiredCapabilities);
  });

  it('authors deferred timing and eligibility explicitly and exports the declared capability', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    const abilityTree = () => {
      const editor = elements(runner.value).find((element) => element.type === AbilityEditor)!;
      return AbilityEditor(editor.props as Parameters<typeof AbilityEditor>[0]);
    };
    const effect = elements(abilityTree()).find((element) => element.props.label === 'Effect 1')!;
    (effect.props.children as ReactElement<Props>).props.onChange({ target: { value: 'defer' } });
    runner.render();
    const current = () => bridge.draft.value;
    const form = () => {
      const editor = elements(abilityTree()).find((element) => element.type === DeferredEffectEditor)!;
      return DeferredEffectEditor(editor.props as Parameters<typeof DeferredEffectEditor>[0]);
    };
    const change = (label: string, value: string | number) => {
      const field = elements(form()).find((element) => element.props.label === label)!;
      elements(field)
        .find((element) => element.type === 'input' || element.type === 'select')!
        .props.onChange({ target: { value } });
      runner.render();
    };
    const check = (label: string, checked: boolean) => {
      const wrapper = elements(form()).find(
        (element) => element.type === 'label' && text(element).trim() === label,
      )!;
      elements(wrapper)
        .find((element) => element.type === 'input')!
        .props.onChange({ target: { checked } });
      runner.render();
    };
    expect(current().requiredCapabilities).toContain('phase-deferred.v1');
    change('Transitions before execution', 0);
    expect(validScenarioDraft(current())).toBe(true);
    expect(validateScenario(current()).valid).toBe(false);
    expect(() => exportScenarioPackage([current()])).toThrow('INVALID_SCENARIO');
    expect(
      elements(form()).some(
        (element) => element.props.role === 'alert' && text(element).includes('integer from 1 to 100'),
      ),
    ).toBe(true);
    change('Transitions before execution', 100);
    change('Deferred effect recipient', 'actor');
    change('Effect at the due boundary', 'observe');
    change('Observation at execution', 'role');
    check('Require the source to retain the right to act', false);
    change('Source role', 'any');
    change('Source team', 'any');
    const statuses = (label: string, value: string[]) => {
      elements(form())
        .find((element) => element.props.label === label)!
        .props.onChange(value);
      runner.render();
    };
    statuses('Allowed source statuses', ['alive', 'eliminated']);
    statuses('Allowed target statuses at execution', ['inactive']);
    check('Require the target to retain the right to be targeted', false);
    check('Allow any target team at execution', false);
    expect(validScenarioDraft(current())).toBe(true);
    expect(validateScenario(current()).valid).toBe(false);
    const team = current().teams[0];
    check(team.name.en, true);
    expect(current().roles[0].abilities[0].effects[0]).toEqual({
      kind: 'defer',
      target: 'actor',
      afterTransitions: 100,
      sourcePolicy: { statuses: ['alive', 'eliminated'], mayAct: 'ignored', role: 'any', team: 'any' },
      targetPolicy: { statuses: ['inactive'], mayBeTargeted: 'ignored', teamIds: [team.id] },
      effect: { kind: 'observe', observation: 'role' },
    });
    expect(validateScenario(current()).valid).toBe(true);
    expect(parseScenarioPackage(exportScenarioPackage([current()]))).toEqual([current()]);
    expect(current().requiredCapabilities.filter((id: string) => id === 'phase-deferred.v1')).toHaveLength(1);
  });

  it('keeps a role referenced by winner filters until that reference is explicitly removed', () => {
    const base = structuredClone(manualScenario);
    const roleId = base.roles[0].id;
    const withRule = {
      ...base,
      winRules: [
        {
          id: 'individual-test',
          when: { op: 'literal' as const, value: false },
          checkpoint: 'manual' as const,
          priority: 1,
          winnerTeamIds: [base.teams[0].id],
          allowShared: false,
          ruleRefs: [],
        },
      ],
    };
    bridge.draft = {
      value: changeWinPlayerSelector(withRule, 'individual-test', {
        roleIds: [roleId],
        teamIds: null,
        statuses: ['alive'],
      }),
    };
    const runner = mount();
    const remove = () => elements(runner.value).find((element) => element.props.children === 'Remove role')!;
    remove().props.onClick();
    runner.render();
    expect(bridge.draft.value.roles.map((role: { id: string }) => role.id)).toContain(roleId);
    const editor = elements(runner.value).find((element) => element.type === WinPlayerSelectorEditor)!;
    const toggle = elements(
      WinPlayerSelectorEditor(editor.props as Parameters<typeof WinPlayerSelectorEditor>[0]),
    ).find((element) => element.type === 'input')!;
    toggle.props.onChange({ target: { checked: false } });
    runner.render();
    remove().props.onClick();
    expect(bridge.draft.value.roles.map((role: { id: string }) => role.id)).not.toContain(roleId);
    expect(validateScenario(bridge.draft.value).valid).toBe(true);
  });

  it('requires explicit individual filters, retains intermediate edits and clears without inventing team winners', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    const ruleId = bridge.draft.value.winRules[0].id;
    const form = () => {
      const editor = elements(runner.value).find(
        (element) => element.type === WinPlayerSelectorEditor && element.props.ruleId === ruleId,
      )!;
      return WinPlayerSelectorEditor(editor.props as Parameters<typeof WinPlayerSelectorEditor>[0]);
    };
    const toggle = () => elements(form()).find((element) => element.type === 'input')!;
    toggle().props.onChange({ target: { checked: true } });
    runner.render();
    expect(bridge.draft.value.winRules[0].winnerPlayers).toEqual({
      roleIds: [],
      teamIds: null,
      statuses: [],
    });
    expect(validScenarioDraft(bridge.draft.value)).toBe(true);
    expect(validateScenario(bridge.draft.value).valid).toBe(false);
    expect(bridge.draft.value.requiredCapabilities).toContain('individual-winners.v1');
    const choices = (label: string) =>
      elements(form()).find((element) => element.type === Choices && element.props.label === label)!;
    choices('Individual winner statuses').props.onChange(['eliminated']);
    runner.render();
    choices('Individual winner roles').props.onChange([bridge.draft.value.roles[0].id]);
    runner.render();
    const teamWinners = () =>
      elements(runner.value).find(
        (element) => element.type === Choices && element.props.label === 'Winning teams for this condition',
      )!;
    teamWinners().props.onChange([]);
    runner.render();
    const selected = bridge.draft.value.winRules[0];
    expect(selected.winnerTeamIds).toEqual([]);
    expect(selected.winnerPlayers.statuses).toEqual(['eliminated']);
    expect(parseScenarioPackage(exportScenarioPackage([bridge.draft.value]))[0]).toEqual(bridge.draft.value);
    toggle().props.onChange({ target: { checked: false } });
    runner.render();
    expect(bridge.draft.value.winRules[0]).not.toHaveProperty('winnerPlayers');
    expect(bridge.draft.value.winRules[0].winnerTeamIds).toEqual([]);
    expect(bridge.draft.value.requiredCapabilities).not.toContain('individual-winners.v1');
    expect(validScenarioDraft(bridge.draft.value)).toBe(true);
    expect(validateScenario(bridge.draft.value).valid).toBe(false);
    teamWinners().props.onChange([bridge.draft.value.teams[0].id]);
    expect(validateScenario(bridge.draft.value).valid).toBe(true);
  });

  it('keeps the individual capability until the last selector is removed and preserves other declarations', () => {
    const base = structuredClone(workshopScenario);
    const configured = {
      ...base,
      requiredCapabilities: [...base.requiredCapabilities, 'individual-winners.v1', 'phase-actor-order.v1'],
      winRules: base.winRules.map((rule) => ({
        ...rule,
        winnerPlayers: { roleIds: null, teamIds: null, statuses: ['alive' as const] },
      })),
    };
    const one = changeWinPlayerSelector(configured, configured.winRules[0].id, null);
    expect(one.requiredCapabilities).toContain('individual-winners.v1');
    const last = changeWinPlayerSelector(one, one.winRules[1].id, null);
    expect(last.requiredCapabilities).not.toContain('individual-winners.v1');
    expect(last.requiredCapabilities).toContain('phase-actor-order.v1');
    expect(configured.winRules.every((rule) => rule.winnerPlayers)).toBe(true);
  });

  it('keeps a capability used by another phase and keeps unrelated capability declarations', () => {
    const base = structuredClone(workshopScenario);
    const night = { ...base.phases[1], actorOrder: 'seat-ascending' as const };
    const scenario = {
      ...base,
      requiredCapabilities: [...base.requiredCapabilities, 'phase-actor-order.v1', 'phase-redirect.v1'],
      phases: [...base.phases.slice(0, 1), night, { ...night, id: 'another-night' }],
    };
    const cleared = changePhaseActorOrder(scenario, 'night', null);
    expect(cleared.phases[1]).not.toHaveProperty('actorOrder');
    expect(cleared.phases[2].actorOrder).toBe('seat-ascending');
    expect(cleared.requiredCapabilities).toContain('phase-actor-order.v1');
    const last = changePhaseActorOrder(cleared, 'another-night', null);
    expect(last.requiredCapabilities).not.toContain('phase-actor-order.v1');
    expect(last.requiredCapabilities).toContain('phase-redirect.v1');
    expect(scenario.phases[1].actorOrder).toBe('seat-ascending');
  });

  it('requires clearing actor order before authoring voting while allowing imported policies to disable', () => {
    const base = structuredClone(manualScenario);
    const phase = {
      ...base.phases[0],
      resolution: 'sequential' as const,
      actorOrder: 'seat-descending' as const,
    };
    const scenario = {
      ...base,
      phases: [phase, ...base.phases.slice(1)],
      requiredCapabilities: [...base.requiredCapabilities, 'phase-actor-order.v1'],
    };
    const onChange = vi.fn();
    const form = VotingPolicyEditor({ scenario, phaseId: phase.id, onChange });
    const toggle = elements(form).find(
      (element) => element.type === 'input' && element.props.type === 'checkbox',
    )!;
    expect(toggle.props.disabled).toBe(true);
    toggle.props.onChange({ target: { checked: true } });
    expect(onChange).not.toHaveBeenCalled();
    const voting = { version: 1 as const, stages: [createVotingStage('test-stage')] };
    expect(() => changeVotingPolicy(scenario, phase.id, voting)).toThrow('ACTOR_ORDER_REQUIRES_SEQUENTIAL');
    const imported = {
      ...scenario,
      requiredCapabilities: [...scenario.requiredCapabilities, 'phase-voting.v1'],
      phases: [{ ...phase, resolution: 'manual' as const, voting }, ...base.phases.slice(1)],
    };
    const repaired = changeVotingPolicy(imported, phase.id, null);
    expect(repaired.phases[0]).not.toHaveProperty('voting');
    expect(repaired.phases[0].actorOrder).toBe('seat-descending');
    expect(repaired.requiredCapabilities).toContain('phase-actor-order.v1');
  });

  it('authors seat direction explicitly and removes the optional field when cleared', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    const selectOrder = (value: string) => {
      const editor = elements(runner.value).find(
        (element) => element.type === PhaseActorOrderEditor && element.props.phaseId === 'night',
      )!;
      const field = elements(
        PhaseActorOrderEditor(editor.props as Parameters<typeof PhaseActorOrderEditor>[0]),
      ).find((element) => element.props.label === 'Actors sharing one ability')!;
      (field.props.children as ReactElement<Props>).props.onChange({ target: { value } });
      runner.render();
    };
    expect(bridge.draft.value.phases[1]).not.toHaveProperty('actorOrder');
    selectOrder('seat-descending');
    expect(bridge.draft.value.phases[1].actorOrder).toBe('seat-descending');
    expect(bridge.draft.value.requiredCapabilities).toContain('phase-actor-order.v1');
    expect(validScenarioDraft(bridge.draft.value)).toBe(true);
    expect(parseScenarioPackage(exportScenarioPackage([bridge.draft.value]))[0]).toEqual(bridge.draft.value);
    const capabilities = bridge.draft.value.requiredCapabilities.filter(
      (capability: string) => capability !== 'phase-actor-order.v1',
    );
    selectOrder('');
    expect(bridge.draft.value.phases[1]).not.toHaveProperty('actorOrder');
    expect(bridge.draft.value.requiredCapabilities).toEqual(capabilities);
    expect(validScenarioDraft(bridge.draft.value)).toBe(true);
  });

  it('preserves an imported incompatible actor order and offers a clear action', () => {
    bridge.draft = {
      value: {
        ...structuredClone(manualScenario),
        requiredCapabilities: [...manualScenario.requiredCapabilities, 'phase-actor-order.v1'],
        phases: manualScenario.phases.map((phase, index) =>
          index === 0 ? { ...phase, actorOrder: 'seat-ascending' } : phase,
        ),
      },
    };
    const runner = mount();
    const editor = elements(runner.value).find((element) => element.type === PhaseActorOrderEditor)!;
    const form = PhaseActorOrderEditor(editor.props as Parameters<typeof PhaseActorOrderEditor>[0]);
    expect(text(form)).toContain('Actor order runs only in a sequential phase without voting');
    const select = elements(form).find((element) => element.type === 'select')!;
    expect(select.props.disabled).toBe(false);
    expect(select.props.value).toBe('seat-ascending');
    expect(
      elements(select).filter((element) => element.type === 'option' && element.props.disabled),
    ).toHaveLength(2);
    expect(bridge.draft.value.phases[0].actorOrder).toBe('seat-ascending');
    select.props.onChange({ target: { value: '' } });
    runner.render();
    expect(bridge.draft.value.phases[0]).not.toHaveProperty('actorOrder');
  });

  it('authors explicit redirect bindings and retains its capability through package roundtrip', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    let editor = elements(runner.value).find((element) => element.type === AbilityEditor)!;
    let tree = AbilityEditor(editor.props as Parameters<typeof AbilityEditor>[0]);
    const effect = elements(tree).find((element) => element.props.label === 'Effect 1')!;
    (effect.props.children as ReactElement<Props>).props.onChange({ target: { value: 'redirect' } });
    runner.render();
    expect(bridge.draft.value.requiredCapabilities).toContain('phase-redirect.v1');
    expect(bridge.draft.value.roles[0].abilities[0].effects[0]).toMatchObject({
      kind: 'redirect',
      from: { kind: 'selected', index: 0 },
      to: { kind: 'actor' },
      limit: 'one-intent',
      chaining: 'single-hop',
      duration: 'phase',
      stacking: 'first-match',
    });
    editor = elements(runner.value).find((element) => element.type === AbilityEditor)!;
    tree = AbilityEditor(editor.props as Parameters<typeof AbilityEditor>[0]);
    const component = elements(tree).find((element) => element.type === RedirectEffectEditor)!;
    const form = RedirectEffectEditor(component.props as Parameters<typeof RedirectEffectEditor>[0]);
    const scope = elements(form).find((element) => element.props.label === 'Redirect ability scope')!;
    (scope.props.children as ReactElement<Props>).props.onChange({ target: { value: 'selected' } });
    runner.render();
    expect(validScenarioDraft(bridge.draft.value)).toBe(true);
    expect(validateScenario(bridge.draft.value).valid).toBe(false);
    expect(() => exportScenarioPackage([bridge.draft.value])).toThrow('INVALID_SCENARIO');
    const updated = elements(runner.value).find((element) => element.type === AbilityEditor)!;
    const restored = elements(AbilityEditor(updated.props as Parameters<typeof AbilityEditor>[0])).find(
      (element) => element.type === RedirectEffectEditor,
    )!;
    restored.props.onChange({
      ...restored.props.value,
      abilityIds: [bridge.draft.value.roles[1].abilities[0].id],
      limit: 'all-intents',
      chaining: 'follow',
    });
    runner.render();
    const roundtrip = parseScenarioPackage(exportScenarioPackage([bridge.draft.value]))[0];
    expect(roundtrip).toEqual(bridge.draft.value);
    expect(roundtrip.requiredCapabilities).toContain('phase-redirect.v1');
  });

  it('creates explicit bounded protection from the editor and declares its capability', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    const editor = elements(runner.value).find((element) => element.type === AbilityEditor)!;
    const tree = AbilityEditor(editor.props as Parameters<typeof AbilityEditor>[0]);
    const effect = elements(tree).find((element) => element.props.label === 'Effect 1')!;
    (effect.props.children as ReactElement<Props>).props.onChange({ target: { value: 'protect' } });
    runner.render();
    const definition = bridge.draft.value;
    expect(definition.requiredCapabilities).toContain('phase-protection.v1');
    expect(definition.roles[0].abilities[0].effects).toEqual([
      {
        kind: 'protect',
        target: 'selected',
        against: ['eliminate'],
        limit: 'one-effect',
        duration: 'phase',
        stacking: 'queue',
      },
    ]);
    expect(validateScenario(definition).valid).toBe(true);
  });

  it('lets a block name particular versioned abilities and keeps a valid explicit scope', () => {
    bridge.draft = { value: structuredClone(workshopScenario) };
    const runner = mount();
    let editor = elements(runner.value).find((element) => element.type === AbilityEditor)!;
    let tree = AbilityEditor(editor.props as Parameters<typeof AbilityEditor>[0]);
    const effect = elements(tree).find((element) => element.props.label === 'Effect 1')!;
    (effect.props.children as ReactElement<Props>).props.onChange({ target: { value: 'block' } });
    runner.render();
    editor = elements(runner.value).find((element) => element.type === AbilityEditor)!;
    tree = AbilityEditor(editor.props as Parameters<typeof AbilityEditor>[0]);
    const scope = elements(tree).find((element) => element.props.label === 'Block scope')!;
    (scope.props.children as ReactElement<Props>).props.onChange({ target: { value: 'selected' } });
    runner.render();
    editor = elements(runner.value).find((element) => element.type === AbilityEditor)!;
    tree = AbilityEditor(editor.props as Parameters<typeof AbilityEditor>[0]);
    const blocked = elements(tree).find(
      (element) => element.type === Choices && element.props.label === 'Blocked abilities',
    )!;
    const abilityId = bridge.draft.value.roles[1].abilities[0].id;
    blocked.props.onChange([abilityId]);
    expect(bridge.draft.value.requiredCapabilities).toContain('phase-block.v1');
    expect(bridge.draft.value.roles[0].abilities[0].effects[0]).toEqual({
      kind: 'block',
      target: 'selected',
      abilityIds: [abilityId],
      duration: 'phase',
    });
    expect(validateScenario(bridge.draft.value).valid).toBe(true);
  });

  it('starts a plain manual draft without claiming incomplete automation', () => {
    const runner = mount();
    expect(bridge.draft.value.execution).toBe('manual');
    expect(bridge.draft.value.phases).toEqual(manualScenario.phases);
    expect(
      validateScenario(bridge.draft.value).issues.some(
        (issue) => issue.code === 'INCOMPLETE_AUTOMATION_CONTRACT',
      ),
    ).toBe(false);
    expect(text(runner.value)).not.toContain('Not every phase can be calculated');
  });

  it('preserves a restored assisted draft and keeps raw validation codes in optional technical details', () => {
    const saved = {
      ...structuredClone(manualScenario),
      execution: 'assisted',
      name: { fa: 'سناریوی ذخیره‌شده', en: 'Saved scenario' },
    };
    bridge.draft = { value: saved };
    const runner = mount();
    expect(bridge.draft.value).toEqual(saved);
    expect(text(runner.value)).toContain('Not every phase can be calculated');
    expect(text(runner.value)).not.toContain('INCOMPLETE_AUTOMATION_CONTRACT');
    elements(runner.value)
      .find((element) => element.props.children === 'Check structure')!
      .props.onClick();
    runner.render();
    const modal = elements(runner.value).find((element) => element.type === Modal)!;
    const details = elements(modal).find((element) => element.type === 'details')!;
    expect(details.props.open).toBeUndefined();
    expect(text(details)).toContain('INCOMPLETE_AUTOMATION_CONTRACT');
    expect(bridge.draft.value).toEqual(saved);
  });
});
