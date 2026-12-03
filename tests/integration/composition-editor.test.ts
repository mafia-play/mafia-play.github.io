import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { manualScenario } from '../../src/data/manual-scenario';
import { workshopScenario } from '../../src/data/workshop-scenario';
import * as compiler from '../../src/features/catalog/composer';
import type { CompositionDraftV1 } from '../../src/features/catalog/composer';
import type { ScenarioDefinition } from '../../src/domain';

const bridge = vi.hoisted(() => ({ model: null as any, available: [] as any[], flush: vi.fn() }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/useDraft', () => ({
  useDraft: () => ({
    ...bridge.model,
    update: (value: CompositionDraftV1) => {
      bridge.model.value = structuredClone(value);
      return true;
    },
    flush: bridge.flush,
  }),
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { CompositionEditor, composerSourceAvailability } from '../../src/features/catalog/CompositionEditor';

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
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
function button(runner: HookHarness<ReactNode>, label: string) {
  return elements(runner.value).find((node) => node.props.onClick && text(node) === label)!;
}
function field(runner: HookHarness<ReactNode>, label: string) {
  return elements(runner.value).find((node) => node.props.label === label)!.props
    .children as ReactElement<Props>;
}
function mount(onUse = vi.fn(async (_scenario: ScenarioDefinition) => true)) {
  const onClose = vi.fn();
  const runner = new HookHarness<ReactNode>(() =>
    CompositionEditor({ draftKey: 'draft.builder.test', available: bridge.available, onUse, onClose }),
  );
  mounted.push(runner);
  runner.render();
  return { runner, onUse, onClose };
}
async function generated(runner: HookHarness<ReactNode>) {
  button(runner, 'Generate preview').props.onClick();
  await vi.waitFor(
    () => {
      runner.render();
      expect(elements(runner.value).some((node) => node.props['aria-label'] === 'Composition preview')).toBe(
        true,
      );
    },
    { interval: 5 },
  );
}
async function ready(): Promise<CompositionDraftV1> {
  let value = compiler.emptyCompositionDraft('TEST_ONLY_editor_output');
  for (const definition of bridge.available)
    value = compiler.addComposerSource(value, await compiler.pinComposerSource(definition));
  value = compiler.chooseCompositionContract(value, value.sources[0].sha256);
  return {
    ...value,
    roles: value.roles.map((entry) => ({ ...entry, count: 1 })),
    phaseBindings: value.phaseBindings.map((entry) => ({ ...entry, contractPhaseId: entry.phaseId })),
    manualAcknowledged: true,
  };
}
beforeEach(async () => {
  bridge.available = ['a', 'b'].map((id) => ({
    ...structuredClone(manualScenario),
    id: `TEST_ONLY_${id}`,
    familyId: `TEST_ONLY_${id}`,
  }));
  bridge.model = { value: await ready(), ready: true, pending: false, conflict: false };
  bridge.flush = vi.fn(async () => true);
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.restoreAllMocks();
});

describe('explicit composition preview and use', () => {
  it('generates a reviewable manual preview and changes nothing until explicit use', async () => {
    const { runner, onUse, onClose } = mount();
    const before = structuredClone(bridge.model.value);
    expect(button(runner, 'Use generated draft').props.disabled).toBe(true);
    await generated(runner);
    expect(onUse).not.toHaveBeenCalled();
    expect(bridge.model.value).toEqual(before);
    expect(text(runner.value)).toContain('Custom; manual moderation');
    button(runner, 'Use generated draft').props.onClick();
    await vi.waitFor(() => expect(onUse).toHaveBeenCalledTimes(1), { interval: 5 });
    const result = onUse.mock.calls[0][0] as unknown as ScenarioDefinition;
    expect(result.execution).toBe('manual');
    expect(result.winRules).toEqual([]);
    expect(result.phases.every((phase) => phase.resolution === 'manual' && !phase.voting)).toBe(true);
    expect(result.composition?.manualAcknowledged).toBe(true);
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1), { interval: 5 });
    expect(bridge.flush).toHaveBeenCalled();
  });

  it('invalidates a preview and its agreement when counts or bindings change', async () => {
    const { runner, onUse } = mount();
    await generated(runner);
    const oldUse = button(runner, 'Use generated draft').props.onClick;
    field(runner, 'Citizen · TEST_ONLY_a · 1.0.0 · citizen').props.onChange({ target: { value: '3' } });
    runner.render();
    expect(
      bridge.model.value.roles.find(
        (entry: any) =>
          entry.sourceHash === bridge.model.value.sources[0].sha256 && entry.roleId === 'citizen',
      ).count,
    ).toBe(3);
    expect(bridge.model.value.manualAcknowledged).toBe(false);
    expect(button(runner, 'Use generated draft').props.disabled).toBe(true);
    oldUse();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(onUse).not.toHaveBeenCalled();
  });

  it('requires review of a retained missing version and rechecks a later changed local version', async () => {
    const { runner, onUse } = mount();
    await generated(runner);
    const original = bridge.available[0];
    bridge.available = bridge.available.slice(1);
    runner.render();
    button(runner, 'Use generated draft').props.onClick();
    await vi.waitFor(
      () => {
        runner.render();
        expect(text(runner.value)).toContain('Explicitly review its retained version.');
        expect(button(runner, 'Use generated draft').props.disabled).toBe(false);
      },
      { interval: 5 },
    );
    expect(onUse).not.toHaveBeenCalled();
    button(runner, 'Use the retained version').props.onClick();
    runner.render();
    // Catalog checking can publish a notice before this Use request finishes.
    const compiled = await compiler.compileComposition(bridge.model.value);
    let finishCompilation!: (value: typeof compiled) => void;
    vi.spyOn(compiler, 'compileComposition').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishCompilation = resolve;
        }),
    );
    bridge.available = [
      { ...original, description: { fa: '', en: 'TEST_ONLY changed local content' } },
      ...bridge.available,
    ];
    runner.render();
    button(runner, 'Use generated draft').props.onClick();
    await vi.waitFor(
      () => {
        runner.render();
        expect(text(runner.value)).toContain('Local version changed; previous copy retained');
      },
      { interval: 5 },
    );
    expect(onUse).not.toHaveBeenCalled();
    expect(button(runner, 'Use generated draft').props.disabled).toBe(true);
    finishCompilation(compiled);
    await vi.waitFor(
      () => {
        runner.render();
        expect(button(runner, 'Use generated draft').props.disabled).toBe(false);
        expect(text(runner.value)).toContain('Explicitly review its retained version.');
      },
      { interval: 5 },
    );
    button(runner, 'Use the retained version').props.onClick();
    runner.render();
    expect(button(runner, 'Use generated draft').props.disabled).toBe(false);
    button(runner, 'Use generated draft').props.onClick();
    await vi.waitFor(() => expect(onUse).toHaveBeenCalledTimes(1), { interval: 5 });
    expect((onUse.mock.calls[0][0] as unknown as ScenarioDefinition).composition?.sources).toContainEqual(
      expect.objectContaining({ scenarioId: original.id, sha256: bridge.model.value.sources[0].sha256 }),
    );
  });

  it('adds a pinned source with zero cards and visible source restrictions', async () => {
    bridge.available = [workshopScenario];
    bridge.model.value = compiler.emptyCompositionDraft('TEST_ONLY_empty_editor');
    const { runner, onUse } = mount();
    field(runner, 'Add an exact version').props.onChange({ target: { value: '0' } });
    runner.render();
    button(runner, 'Add source without cards').props.onClick();
    await vi.waitFor(
      () => {
        runner.render();
        expect(bridge.model.value.sources).toHaveLength(1);
      },
      { interval: 5 },
    );
    expect(bridge.model.value.roles.map((entry: any) => entry.count)).toEqual([0, 0, 0, 0]);
    expect(elements(runner.value).some((node) => node.props.hint === 'Minimum: 1 · Maximum: 1')).toBe(true);
    expect(text(runner.value)).toContain('Companion cards are never added automatically.');
    expect(onUse).not.toHaveBeenCalled();
  });

  it('keeps the selected exact source when another version is inserted at its prior array index', async () => {
    bridge.model.value = compiler.emptyCompositionDraft('TEST_ONLY_reordered_editor');
    const selected = bridge.available[1];
    const { runner } = mount();
    field(runner, 'Add an exact version').props.onChange({ target: { value: '1' } });
    runner.render();
    const inserted = { ...structuredClone(manualScenario), id: 'TEST_ONLY_inserted', version: '9.0.0' };
    bridge.available = [bridge.available[0], inserted, selected];
    runner.render();
    expect(field(runner, 'Add an exact version').props.value).toBe('2');
    button(runner, 'Add source without cards').props.onClick();
    await vi.waitFor(
      () => {
        runner.render();
        expect(bridge.model.value.sources).toHaveLength(1);
      },
      { interval: 5 },
    );
    expect(bridge.model.value.sources[0].snapshot).toEqual(selected);
    expect(bridge.model.value.sources[0].scenarioId).not.toBe(inserted.id);
  });

  it('refuses to pin substituted content under the selected ID/version and retains the composition input', async () => {
    bridge.model.value = compiler.emptyCompositionDraft('TEST_ONLY_changed_candidate');
    const { runner } = mount();
    field(runner, 'Add an exact version').props.onChange({ target: { value: '1' } });
    runner.render();
    const add = button(runner, 'Add source without cards').props.onClick;
    bridge.available = bridge.available.map((entry, index) =>
      index === 1 ? { ...entry, description: { fa: '', en: 'TEST_ONLY replacement' } } : entry,
    );
    runner.render();
    expect(button(runner, 'Add source without cards').props.disabled).toBe(true);
    add();
    runner.render();
    expect(text(runner.value)).toContain('Choose the exact version again.');
    expect(bridge.model.value.sources).toEqual([]);
  });

  it('preserves inputs and the external draft after a compiler refusal or failed handoff', async () => {
    bridge.model.value = {
      ...bridge.model.value,
      phaseBindings: bridge.model.value.phaseBindings.map((entry: any, index: number) =>
        index === 2 ? { ...entry, contractPhaseId: null } : entry,
      ),
    };
    const onUse = vi.fn(async (_scenario: ScenarioDefinition) => false);
    const { runner, onClose } = mount(onUse);
    const before = structuredClone(bridge.model.value);
    button(runner, 'Generate preview').props.onClick();
    await vi.waitFor(
      () => {
        runner.render();
        expect(text(runner.value)).toContain('Choose a destination for every source phase.');
      },
      { interval: 5 },
    );
    expect(bridge.model.value).toEqual(before);
    expect(onUse).not.toHaveBeenCalled();
    bridge.model.value = {
      ...before,
      phaseBindings: before.phaseBindings.map((entry: any) => ({ ...entry, contractPhaseId: entry.phaseId })),
    };
    runner.render();
    await generated(runner);
    button(runner, 'Use generated draft').props.onClick();
    await vi.waitFor(() => expect(onUse).toHaveBeenCalledTimes(1), { interval: 5 });
    expect(onClose).not.toHaveBeenCalled();
    expect(bridge.model.value.sources).toEqual(before.sources);
  });

  it('does not apply an async preview after another recovered draft replaced its input', async () => {
    const compiled = await compiler.compileComposition(bridge.model.value);
    let complete!: (value: typeof compiled) => void;
    vi.spyOn(compiler, 'compileComposition').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          complete = resolve;
        }),
    );
    const { runner, onUse } = mount();
    button(runner, 'Generate preview').props.onClick();
    bridge.model.value = { ...bridge.model.value, name: { fa: '', en: 'TEST_ONLY newer draft' } };
    runner.render();
    complete(compiled);
    await runner.settle();
    expect(elements(runner.value).some((node) => node.props['aria-label'] === 'Composition preview')).toBe(
      false,
    );
    expect(onUse).not.toHaveBeenCalled();
  });

  it('keeps recovered inputs intact while a conflict blocks use and handles incomplete binding arrays visibly', () => {
    bridge.model.value = { ...bridge.model.value, roles: [], teamBindings: [], phaseBindings: [] };
    bridge.model.conflict = true;
    const before = structuredClone(bridge.model.value);
    const { runner, onUse } = mount();
    expect(text(runner.value)).toContain('A phase selection is incomplete');
    expect(text(runner.value)).toContain('A team selection is incomplete');
    expect(text(runner.value)).toContain('A role selection is incomplete');
    expect(button(runner, 'Use generated draft').props.disabled).toBe(true);
    button(runner, 'Generate preview').props.onClick();
    expect(onUse).not.toHaveBeenCalled();
    expect(bridge.model.value).toEqual(before);
  });

  it('checks missing, identical and conflicting local identities without a label fallback', async () => {
    const sources = bridge.model.value.sources;
    const sameLabel = { ...bridge.available[0], id: 'other-id' };
    expect((await composerSourceAvailability(sources.slice(0, 1), [sameLabel]))[0].status).toBe('missing');
    expect((await composerSourceAvailability(sources.slice(0, 1), [bridge.available[0]]))[0].status).toBe(
      'matching',
    );
    expect(
      (
        await composerSourceAvailability(sources.slice(0, 1), [
          bridge.available[0],
          { ...bridge.available[0], description: { fa: '', en: 'TEST_ONLY conflict' } },
        ])
      )[0].status,
    ).toBe('changed');
  });
});
