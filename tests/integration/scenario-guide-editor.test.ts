import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { manualScenario } from '../../src/data/manual-scenario';
import type { RuleSource, ScenarioGuideV1 } from '../../src/domain';
import { validateScenario } from '../../src/domain';
import { ScenarioGuideEditor } from '../../src/features/catalog/ScenarioGuideEditor';
import { exportScenarioPackage, parseScenarioPackage } from '../../src/features/catalog/packages';
import { Button, Field } from '../../src/ui/components';
import { HookHarness } from './hookHarness';

const locale = vi.hoisted(() => ({ language: 'en' as 'fa' | 'en' }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: locale.language },
    t: (fa: string, en: string) => (locale.language === 'fa' ? fa : en),
    n: String,
  }),
}));

const SOURCES: readonly RuleSource[] = [
  { id: 'TEST_ONLY_source_a', title: 'Same source title', url: null, locator: null, accessedAt: null },
  { id: 'TEST_ONLY_source_b', title: 'Same source title', url: null, locator: null, accessedAt: null },
];
function guide(count = 1): ScenarioGuideV1 {
  return {
    version: 1,
    title: { fa: 'راهنمای آزمون', en: 'TEST_ONLY guide' },
    sections: Array.from({ length: count }, (_unused, index) => ({
      id: `guide-section-${index + 1}`,
      title: { fa: `بخش ${index + 1}`, en: `TEST_ONLY section ${index + 1}` },
      body: { fa: 'متن آزمون', en: 'TEST_ONLY instructions' },
      ruleRefs: ['TEST_ONLY_source_a'],
    })),
  };
}
type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  if (typeof value.type === 'function' && value.type !== Button && value.type !== Field)
    return [value, ...elements((value.type as (props: Props) => ReactNode)(value.props))];
  return [value, ...elements(value.props.children)];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join('');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
const mounted: HookHarness<ReactNode>[] = [];
function mount(initial: ScenarioGuideV1 | undefined, initialSources = SOURCES) {
  let value = initial;
  let sources = initialSources;
  const onChange = vi.fn((next: ScenarioGuideV1 | undefined) => {
    value = next;
  });
  const runner = new HookHarness<ReactNode>(() => ScenarioGuideEditor({ guide: value, sources, onChange }));
  mounted.push(runner);
  runner.render();
  return {
    runner,
    onChange,
    get value() {
      return value;
    },
    setSources(next: readonly RuleSource[]) {
      sources = next;
      runner.render();
    },
  };
}
function button(tree: ReactNode, label: string) {
  const found = elements(tree).find((node) => node.type === Button && text(node.props.children) === label);
  if (!found) throw new Error(`Missing button: ${label}`);
  return found;
}
function section(tree: ReactNode, index = 0): ReactElement<Props> {
  const found = elements(tree).filter(
    (node) => node.type === 'fieldset' && node.props.className === 'builder-item',
  )[index];
  if (!found) throw new Error('Missing guide section');
  return found;
}
function field(tree: ReactNode, label: string) {
  const found = elements(tree).find((node) => node.type === Field && node.props.label === label);
  if (!found) throw new Error(`Missing field: ${label}`);
  return elements(found.props.children).find((node) => node.type === 'input' || node.type === 'textarea')!;
}
function sourceChoice(tree: ReactNode, label: string) {
  const found = elements(tree).find((node) => node.type === 'label' && text(node.props.children) === label);
  if (!found) throw new Error(`Missing source choice: ${label}`);
  return elements(found.props.children).find((node) => node.type === 'input')!;
}
function click(mountedEditor: ReturnType<typeof mount>, label: string) {
  button(mountedEditor.runner.value, label).props.onClick();
  mountedEditor.runner.render();
}
beforeEach(() => {
  locale.language = 'en';
});
afterEach(() => {
  for (const runner of mounted.splice(0)) runner.unmount();
});

describe('editable versioned scenario guides', () => {
  it('keeps an absent guide absent until explicitly added and removes the whole guide explicitly', () => {
    const editor = mount(undefined);
    expect(editor.onChange).not.toHaveBeenCalled();
    click(editor, 'Add a guide for this version');
    expect(editor.value).toMatchObject({
      version: 1,
      title: { en: 'Game guide' },
      sections: [{ id: 'guide-section-1', ruleRefs: [] }],
    });
    expect(editor.value!.sections).toHaveLength(1);
    expect(button(editor.runner.value, 'Remove section').props.disabled).toBe(true);
    const beforeCalls = editor.onChange.mock.calls.length;
    click(editor, 'Remove section');
    expect(editor.onChange).toHaveBeenCalledTimes(beforeCalls);
    click(editor, 'Remove the whole guide');
    expect(editor.value).toBeUndefined();
    expect(button(editor.runner.value, 'Add a guide for this version')).toBeDefined();
  });

  it('edits one language immutably without changing stable section identities or source refs', () => {
    const original = guide(2);
    const before = structuredClone(original);
    const editor = mount(original);
    field(editor.runner.value, 'Guide title · English').props.onChange({
      target: { value: 'TEST_ONLY renamed guide' },
    });
    editor.runner.render();
    field(section(editor.runner.value), 'Section title · Persian').props.onChange({
      target: { value: 'عنوان تازه' },
    });
    editor.runner.render();
    field(section(editor.runner.value), 'Section text · English').props.onChange({
      target: { value: 'TEST_ONLY changed instructions' },
    });
    editor.runner.render();
    expect(original).toEqual(before);
    expect(editor.value).not.toBe(original);
    expect(editor.value!.title).toEqual({ fa: 'راهنمای آزمون', en: 'TEST_ONLY renamed guide' });
    expect(editor.value!.sections[0]).toEqual({
      id: 'guide-section-1',
      title: { fa: 'عنوان تازه', en: 'TEST_ONLY section 1' },
      body: { fa: 'متن آزمون', en: 'TEST_ONLY changed instructions' },
      ruleRefs: ['TEST_ONLY_source_a'],
    });
    expect(editor.value!.sections[1]).toEqual(before.sections[1]);
  });

  it('adds collision-free stable IDs and never renumbers or reuses a removed section in the mounted editor', () => {
    const editor = mount(guide(2));
    click(editor, 'Add guide section');
    expect(editor.value!.sections.map((entry) => entry.id)).toEqual([
      'guide-section-1',
      'guide-section-2',
      'guide-section-3',
    ]);
    button(section(editor.runner.value, 1), 'Remove section').props.onClick();
    editor.runner.render();
    expect(editor.value!.sections.map((entry) => entry.id)).toEqual(['guide-section-1', 'guide-section-3']);
    click(editor, 'Add guide section');
    expect(editor.value!.sections.map((entry) => entry.id)).toEqual([
      'guide-section-1',
      'guide-section-3',
      'guide-section-4',
    ]);
  });

  it('caps sections at24 even if a disabled click handler is invoked', () => {
    const editor = mount(guide(23));
    click(editor, 'Add guide section');
    expect(editor.value!.sections).toHaveLength(24);
    expect(new Set(editor.value!.sections.map((entry) => entry.id)).size).toBe(24);
    expect(button(editor.runner.value, 'Add guide section').props.disabled).toBe(true);
    const beforeCalls = editor.onChange.mock.calls.length;
    click(editor, 'Add guide section');
    expect(editor.value!.sections).toHaveLength(24);
    expect(editor.onChange).toHaveBeenCalledTimes(beforeCalls);
  });

  it('selects references by source ID even when source titles are identical', () => {
    const editor = mount(guide());
    sourceChoice(section(editor.runner.value), 'Same source title (TEST_ONLY_source_b)').props.onChange({
      target: { checked: true },
    });
    editor.runner.render();
    expect(editor.value!.sections[0].ruleRefs).toEqual(['TEST_ONLY_source_a', 'TEST_ONLY_source_b']);
    sourceChoice(section(editor.runner.value), 'Same source title (TEST_ONLY_source_a)').props.onChange({
      target: { checked: false },
    });
    editor.runner.render();
    expect(editor.value!.sections[0].ruleRefs).toEqual(['TEST_ONLY_source_b']);
  });

  it('retains a removed source reference with a visible warning until explicitly repaired', () => {
    const editor = mount(guide());
    editor.setSources([SOURCES[1]]);
    expect(editor.onChange).not.toHaveBeenCalled();
    expect(
      elements(editor.runner.value)
        .filter((entry) => entry.props.role === 'alert')
        .map((entry) => text(entry.props.children))
        .join(''),
    ).toContain('TEST_ONLY_source_a');
    field(section(editor.runner.value), 'Section text · English').props.onChange({
      target: { value: 'TEST_ONLY revised wording' },
    });
    editor.runner.render();
    expect(editor.value!.sections[0].ruleRefs).toEqual(['TEST_ONLY_source_a']);
    sourceChoice(section(editor.runner.value), 'Same source title (TEST_ONLY_source_b)').props.onChange({
      target: { checked: true },
    });
    editor.runner.render();
    expect(editor.value!.sections[0].ruleRefs).toEqual(['TEST_ONLY_source_a', 'TEST_ONLY_source_b']);
    expect(
      validateScenario({
        ...manualScenario,
        guide: editor.value,
        provenance: { ...manualScenario.provenance, sources: [SOURCES[1]] },
      }).valid,
    ).toBe(false);
    sourceChoice(section(editor.runner.value), 'Missing source (TEST_ONLY_source_a)').props.onChange({
      target: { checked: false },
    });
    editor.runner.render();
    expect(editor.value!.sections[0].ruleRefs).toEqual(['TEST_ONLY_source_b']);
    expect(elements(editor.runner.value).some((entry) => entry.props.role === 'alert')).toBe(false);
    expect(
      validateScenario({
        ...manualScenario,
        guide: editor.value,
        provenance: { ...manualScenario.provenance, sources: [SOURCES[1]] },
      }).valid,
    ).toBe(true);
  });

  it('clears a missing-source warning when the same source ID is restored without mutating prose', () => {
    const original = guide();
    const editor = mount(original, []);
    expect(
      sourceChoice(section(editor.runner.value), 'Missing source (TEST_ONLY_source_a)').props.checked,
    ).toBe(true);
    editor.setSources(SOURCES);
    expect(editor.value).toBe(original);
    expect(editor.onChange).not.toHaveBeenCalled();
    expect(elements(editor.runner.value).some((entry) => entry.props.role === 'alert')).toBe(false);
    expect(
      sourceChoice(section(editor.runner.value), 'Same source title (TEST_ONLY_source_a)').props.checked,
    ).toBe(true);
  });

  it('keeps multiline imported markup as literal bilingual text through editing and package roundtrip', () => {
    const editor = mount(guide());
    const literal = '<script>TEST_ONLY</script>\n<img src=x onerror=TEST_ONLY>\n**No active markup**';
    field(section(editor.runner.value), 'Section text · English').props.onChange({
      target: { value: literal },
    });
    editor.runner.render();
    const control = field(section(editor.runner.value), 'Section text · English');
    expect(control.type).toBe('textarea');
    expect(control.props.value).toBe(literal);
    expect(control.props.maxLength).toBe(20000);
    expect(field(editor.runner.value, 'Guide title · English').props.maxLength).toBe(300);
    expect(
      elements(editor.runner.value).some((entry) => entry.props.dangerouslySetInnerHTML !== undefined),
    ).toBe(false);
    const scenario = {
      ...manualScenario,
      guide: editor.value,
      provenance: { ...manualScenario.provenance, sources: SOURCES },
    };
    const [recovered] = parseScenarioPackage(exportScenarioPackage([scenario]));
    expect(recovered.guide!.sections[0].body).toEqual({ fa: 'متن آزمون', en: literal });
  });

  it('renders Persian controls with separate RTL and LTR text fields', () => {
    locale.language = 'fa';
    const editor = mount(guide());
    expect(button(editor.runner.value, 'افزودن بخش راهنما')).toBeDefined();
    expect(field(section(editor.runner.value), 'متن بخش · فارسی').props.dir).toBe('rtl');
    expect(field(section(editor.runner.value), 'متن بخش · انگلیسی').props.dir).toBe('ltr');
  });
});
