import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { manualScenario } from '../../src/data/manual-scenario';
import type { ScenarioDefinition } from '../../src/domain';
import {
  addComposerSource,
  chooseCompositionContract,
  compileComposition,
  emptyCompositionDraft,
  pinComposerSource,
} from '../../src/features/catalog/composer';

const bridge = vi.hoisted(() => ({
  app: null as any,
  model: null as any,
  records: new Map<string, any>(),
  flush: vi.fn(),
  reload: vi.fn(),
  beforePut: null as null | (() => Promise<void>),
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/app/useDraft', () => ({
  useDraft: () => ({
    ...bridge.model,
    update: (value: ScenarioDefinition) => {
      bridge.model.value = structuredClone(value);
      return true;
    },
    flush: bridge.flush,
    reload: bridge.reload,
  }),
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { BuilderPage } from '../../src/features/BuilderPage';
import { CompositionEditor } from '../../src/features/catalog/CompositionEditor';

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  return [value, ...elements(value.props.children), ...elements(value.props.actions)];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function mount() {
  const runner = new HookHarness<ReactNode>(() => {
    const page = BuilderPage({ navigate: vi.fn() });
    return (page.type as (props: Props) => ReactNode)(page.props);
  });
  mounted.push(runner);
  runner.render();
  return runner;
}
async function editor(runner: HookHarness<ReactNode>) {
  elements(runner.value)
    .find((node) => node.props.onClick && text(node) === 'Compose roles from scenarios')!
    .props.onClick();
  let result!: ReactElement<Props>;
  await vi.waitFor(
    () => {
      runner.render();
      result = elements(runner.value).find((node) => node.type === CompositionEditor)!;
      expect(result).toBeTruthy();
    },
    { interval: 5 },
  );
  return result;
}
async function generated() {
  let input = addComposerSource(
    emptyCompositionDraft('TEST_ONLY_builder_composed'),
    await pinComposerSource(manualScenario),
  );
  input = chooseCompositionContract(input, input.sources[0].sha256);
  return (
    await compileComposition({
      ...input,
      roles: input.roles.map((entry) => ({ ...entry, count: 1 })),
      manualAcknowledged: true,
    })
  ).scenario;
}
beforeEach(() => {
  bridge.model = {
    value: {
      ...structuredClone(manualScenario),
      id: 'TEST_ONLY_existing_draft',
      name: { fa: '', en: 'TEST_ONLY original Builder draft' },
    },
    ready: true,
    pending: false,
    conflict: false,
  };
  bridge.records = new Map([
    [
      'TEST_ONLY_workspace',
      { id: 'draft.builder.new', revision: 7, value: structuredClone(bridge.model.value) },
    ],
  ]);
  bridge.flush = vi.fn(async () => true);
  bridge.beforePut = null;
  const store = {
    read: vi.fn(async (session: any) => structuredClone(bridge.records.get(session.workspaceId) ?? null)),
    put: vi.fn(
      async (
        session: any,
        _collection: string,
        _id: string,
        value: unknown,
        options: { expectedRevision: number },
      ) => {
        if (bridge.beforePut) await bridge.beforePut();
        const previous = bridge.records.get(session.workspaceId);
        if (previous?.revision !== options.expectedRevision)
          throw Object.assign(new Error('REVISION_CONFLICT'), { code: 'REVISION_CONFLICT' });
        const next = { ...previous, revision: previous.revision + 1, value: structuredClone(value) };
        bridge.records.set(session.workspaceId, next);
        return next;
      },
    ),
  };
  bridge.app = {
    store,
    session: { workspaceId: 'TEST_ONLY_workspace', encrypted: false },
    scenarios: [],
    saving: false,
    saveDocument: vi.fn(),
    notify: vi.fn(),
    report: vi.fn(),
  };
  bridge.reload = vi.fn(async () => {
    bridge.model.value = structuredClone(bridge.records.get(bridge.app.session.workspaceId).value);
    return { ...bridge.model };
  });
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.restoreAllMocks();
});

describe('Builder composition handoff', () => {
  it('persists the replacement by exact CAS before revealing it and leaves saving a version explicit', async () => {
    const runner = mount();
    const composer = await editor(runner);
    const original = structuredClone(bridge.model.value);
    const scenario = await generated();
    expect(bridge.model.value).toEqual(original);
    expect(await composer.props.onUse(scenario)).toBe(true);
    runner.render();
    expect(bridge.app.store.put).toHaveBeenCalledWith(
      bridge.app.session,
      'settings',
      'draft.builder.new',
      scenario,
      { expectedRevision: 7 },
    );
    expect(bridge.model.value).toEqual(scenario);
    expect(bridge.records.get('TEST_ONLY_workspace').value).toEqual(scenario);
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(text(runner.value)).toContain('Custom composition origins');
    expect(elements(runner.value).some((node) => node.type === CompositionEditor)).toBe(false);
  });

  it('closes from the parent after reload temporarily unmounts the composition editor', async () => {
    const runner = mount();
    const composer = await editor(runner);
    const scenario = await generated();
    let finishReload!: () => void;
    bridge.reload.mockImplementationOnce(() => {
      bridge.model.ready = false;
      return new Promise((resolve) => {
        finishReload = () => {
          bridge.model.value = structuredClone(bridge.records.get(bridge.app.session.workspaceId).value);
          bridge.model.ready = true;
          resolve({ ...bridge.model });
        };
      });
    });
    const pending = composer.props.onUse(scenario);
    await vi.waitFor(() => expect(finishReload).toBeTypeOf('function'), { interval: 5 });
    runner.render();
    expect(text(runner.value)).toContain('Restoring the draft');
    expect(elements(runner.value).some((node) => node.type === CompositionEditor)).toBe(false);
    finishReload();
    expect(await pending).toBe(true);
    runner.render();
    expect(bridge.model.value).toEqual(scenario);
    expect(text(runner.value)).toContain('Custom composition origins');
    expect(elements(runner.value).some((node) => node.type === CompositionEditor)).toBe(false);
  });

  it.each(['snapshot', 'throw'])(
    'reports a saved replacement accurately when reload fails through %s',
    async (failure) => {
      const runner = mount();
      const composer = await editor(runner);
      const scenario = await generated();
      bridge.reload.mockImplementationOnce(async () => {
        bridge.model.ready = false;
        bridge.model.conflict = true;
        if (failure === 'throw') throw new Error('TEST_ONLY reload failure');
        return { ...bridge.model };
      });
      expect(await composer.props.onUse(scenario)).toBe(false);
      runner.render();
      expect(bridge.records.get('TEST_ONLY_workspace').value).toEqual(scenario);
      expect(text(runner.value)).toContain(
        'The generated draft was saved, but this view could not reload it.',
      );
      expect(text(runner.value)).not.toContain('Stored data was not overwritten');
      expect(bridge.app.notify).toHaveBeenCalledWith(
        expect.any(String),
        expect.stringContaining('The generated draft was saved'),
        'warn',
      );
    },
  );

  it('preserves the visible old draft when another tab replaced the captured revision', async () => {
    const runner = mount();
    const composer = await editor(runner);
    const original = structuredClone(bridge.model.value);
    bridge.records.set('TEST_ONLY_workspace', {
      id: 'draft.builder.new',
      revision: 8,
      value: { ...original, name: { fa: '', en: 'TEST_ONLY external tab draft' } },
    });
    expect(await composer.props.onUse(await generated())).toBe(false);
    expect(bridge.model.value).toEqual(original);
    expect(bridge.reload).not.toHaveBeenCalled();
    expect(bridge.app.report).toHaveBeenCalledWith(expect.objectContaining({ code: 'REVISION_CONFLICT' }));
    expect(bridge.records.get('TEST_ONLY_workspace').value.name.en).toBe('TEST_ONLY external tab draft');
  });

  it('preserves the old draft after a storage failure and does not reveal the failed replacement', async () => {
    const runner = mount();
    const composer = await editor(runner);
    const original = structuredClone(bridge.model.value);
    bridge.app.store.put.mockRejectedValueOnce(
      Object.assign(new Error('QUOTA_EXCEEDED'), { code: 'QUOTA_EXCEEDED' }),
    );
    expect(await composer.props.onUse(await generated())).toBe(false);
    expect(bridge.model.value).toEqual(original);
    expect(bridge.records.get('TEST_ONLY_workspace').value).toEqual(original);
    expect(bridge.reload).not.toHaveBeenCalled();
    expect(bridge.app.report).toHaveBeenCalledWith(expect.objectContaining({ code: 'QUOTA_EXCEEDED' }));
  });

  it('rejects a changed local draft and an already saved output version', async () => {
    const runner = mount();
    const composer = await editor(runner);
    const scenario = await generated();
    bridge.model.value = { ...bridge.model.value, description: { fa: '', en: 'TEST_ONLY later user edit' } };
    runner.render();
    expect(await composer.props.onUse(scenario)).toBe(false);
    expect(bridge.app.store.put).not.toHaveBeenCalled();
    expect(bridge.model.value.description.en).toBe('TEST_ONLY later user edit');
    const next = await editor(runner);
    bridge.app.scenarios = [{ id: `${scenario.id}@${scenario.version}`, value: scenario, revision: 1 }];
    runner.render();
    expect(await next.props.onUse(scenario)).toBe(false);
    expect(bridge.app.store.put).not.toHaveBeenCalled();
  });

  it('cannot publish an old completion into a newly mounted workspace', async () => {
    const runner = mount();
    const composer = await editor(runner);
    const scenario = await generated();
    let finish!: () => void;
    bridge.beforePut = () =>
      new Promise((resolve) => {
        finish = resolve;
      });
    const pending = composer.props.onUse(scenario);
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'), { interval: 5 });
    runner.unmount();
    bridge.app = { ...bridge.app, session: { workspaceId: 'TEST_ONLY_other_workspace', encrypted: false } };
    bridge.model = {
      ...bridge.model,
      value: { ...structuredClone(manualScenario), id: 'TEST_ONLY_other_draft' },
    };
    bridge.records.set('TEST_ONLY_other_workspace', {
      id: 'draft.builder.new',
      revision: 3,
      value: structuredClone(bridge.model.value),
    });
    const next = mount();
    const before = structuredClone(bridge.model.value);
    finish();
    expect(await pending).toBe(false);
    next.render();
    expect(bridge.model.value).toEqual(before);
    expect(bridge.records.get('TEST_ONLY_other_workspace').value).toEqual(before);
    expect(bridge.reload).not.toHaveBeenCalled();
  });
});
