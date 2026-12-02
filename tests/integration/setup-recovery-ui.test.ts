import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { useDraft } from '../../src/app/useDraft';
import { SetupDraftRecovery } from '../../src/features/setup/SetupDraftRecovery';
import { validSetupDraft, type SetupDraft } from '../../src/features/setup/setupRecovery';
import { Button } from '../../src/ui/components';

const bridge = vi.hoisted(() => ({
  app: {} as Record<string, any>,
  records: new Map<string, any>(),
  draft: null as any,
  draftId: 'draft.setup-v2.new',
  originKey: 'new',
  busy: vi.fn(),
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ t: (_fa: string, en: string) => en, n: String, prefs: { language: 'en' } }),
}));
vi.mock('../../src/app/utilities', () => ({ downloadBlob: vi.fn() }));
type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
const value = (name: string): SetupDraft => ({
  name,
  scenarioKey: 'TEST_ONLY_missing_rules@9.0.0',
  mode: 'custom',
  presetId: null,
  players: [{ id: 'TEST_ONLY_original_id', name: 'TEST_ONLY original roster' }],
  counts: { TEST_ONLY_role: 1 },
  method: 'ordered',
});
const key = (session: { workspaceId: string }, id: string) => `${session.workspaceId}/${id}`;
function elements(tree: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(tree)) return tree.flatMap(elements);
  return isValidElement<Props>(tree) ? [tree, ...elements(tree.props.children)] : [];
}
function text(tree: ReactNode): string {
  if (typeof tree === 'string' || typeof tree === 'number') return String(tree);
  if (Array.isArray(tree)) return tree.map(text).join(' ');
  return isValidElement<Props>(tree) ? text(tree.props.children) : '';
}
function button(runner: HookHarness<ReactNode>, label: string) {
  const node = elements(runner.value).find((entry) => entry.type === Button && text(entry) === label);
  if (!node) throw new Error(`TEST_ONLY missing recovery action ${label}`);
  return node;
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((yes) => {
    resolve = yes;
  });
  return { promise, resolve };
}
function mount(frames: ReactNode[] = []) {
  const runner = new HookHarness(() => {
    const draft = useDraft(bridge.draftId, () => value('TEST_ONLY current form'), validSetupDraft);
    bridge.draft = draft;
    const tree = SetupDraftRecovery({
      draft,
      draftId: bridge.draftId,
      legacyId: 'draft.setup.new',
      originKey: bridge.originKey,
      onBusyChange: bridge.busy,
      parentBusy: bridge.app.saving === true,
      isParentBusy: () => bridge.app.parentInFlight === true,
    });
    frames.push(tree);
    return tree;
  });
  mounted.push(runner);
  runner.render();
  return runner;
}
beforeEach(() => {
  bridge.records.clear();
  bridge.busy.mockReset();
  bridge.draftId = 'draft.setup-v2.new';
  bridge.originKey = 'new';
  bridge.records.set('TEST_ONLY_workspace/draft.setup.new', {
    revision: 4,
    value: value('TEST_ONLY older private source'),
  });
  bridge.app = {
    session: { workspaceId: 'TEST_ONLY_workspace' },
    report: vi.fn(),
    store: {
      read: vi.fn(async (session, _collection, id) =>
        structuredClone(bridge.records.get(key(session, id)) ?? null),
      ),
      put: vi.fn(async (session, _collection, id, next, options) => {
        const target = key(session, id),
          prior = bridge.records.get(target);
        if ((prior?.revision ?? null) !== options.expectedRevision) throw new Error('REVISION_CONFLICT');
        const saved = { revision: (prior?.revision ?? 0) + 1, value: structuredClone(next) };
        bridge.records.set(target, saved);
        return saved;
      }),
    },
  };
  vi.stubGlobal('window', new EventTarget());
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.unstubAllGlobals();
});

describe('explicit older setup recovery interface', () => {
  it('discovers without adoption, shows both reviewed values, and writes only after separate confirmation', async () => {
    const runner = mount();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('TEST_ONLY current form');
    expect(bridge.app.store.put).not.toHaveBeenCalled();
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    const summaries = elements(runner.value).filter(
      (node) => typeof node.type === 'function' && node.type.name === 'DraftSummary',
    );
    expect(summaries.map((node) => node.props.value.name)).toEqual([
      'TEST_ONLY older private source',
      'TEST_ONLY current form',
    ]);
    expect(text(runner.value)).toContain('No destination record has been saved yet');
    expect(text(runner.value)).toContain('does not promise an atomic copy of the latest source');
    expect(bridge.app.store.put).not.toHaveBeenCalled();
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await runner.settle();
    expect(bridge.app.store.put).toHaveBeenCalledTimes(1);
    expect(bridge.draft.value).toEqual(value('TEST_ONLY older private source'));
    expect(bridge.records.get('TEST_ONLY_workspace/draft.setup.new')).toEqual({
      revision: 4,
      value: value('TEST_ONLY older private source'),
    });
    expect(text(runner.value)).toContain('The reviewed version was copied into this form');
  });

  it('requires another source review after a changed revision and preserves all current input meanwhile', async () => {
    const runner = mount();
    await runner.settle();
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    bridge.records.set('TEST_ONLY_workspace/draft.setup.new', {
      revision: 5,
      value: value('TEST_ONLY newer source'),
    });
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await runner.settle();
    expect(text(runner.value)).toContain('The older draft changed after review');
    expect(bridge.draft.value.name).toBe('TEST_ONLY current form');
    expect(bridge.app.store.put).not.toHaveBeenCalled();
    button(runner, 'Review versions again').props.onClick();
    await runner.settle();
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('TEST_ONLY newer source');
  });

  it.each(['saving', 'parentInFlight'] as const)(
    'blocks a reviewed copy during another parent %s operation',
    async (flag) => {
      const runner = mount();
      await runner.settle();
      button(runner, 'Review older setup').props.onClick();
      await runner.settle();
      const oldCopy = button(runner, 'Copy reviewed version into this setup');
      bridge.app[flag] = true;
      if (flag === 'saving') runner.render();
      oldCopy.props.onClick();
      await runner.settle();
      runner.render();
      expect(button(runner, 'Copy reviewed version into this setup').props.disabled).toBe(true);
      expect(bridge.app.store.put).not.toHaveBeenCalled();
      expect(bridge.draft.value.name).toBe('TEST_ONLY current form');
      bridge.app[flag] = false;
      runner.render();
      button(runner, 'Copy reviewed version into this setup').props.onClick();
      await runner.settle();
      expect(bridge.draft.value.name).toBe('TEST_ONLY older private source');
    },
  );

  it('offers explicit input preservation and destination reload if another writer changed it before preview', async () => {
    bridge.records.set('TEST_ONLY_workspace/draft.setup-v2.new', {
      revision: 1,
      value: value('TEST_ONLY current form'),
    });
    const runner = mount();
    await runner.settle();
    bridge.records.set('TEST_ONLY_workspace/draft.setup-v2.new', {
      revision: 2,
      value: value('TEST_ONLY other writer'),
    });
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    expect(text(runner.value)).toContain('Current input or the saved destination changed');
    expect(bridge.draft.value.name).toBe('TEST_ONLY current form');
    expect(button(runner, 'Download current input')).toBeDefined();
    button(runner, 'Replace form with saved destination').props.onClick();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('TEST_ONLY other writer');
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('TEST_ONLY older private source');
  });

  it('keeps newer local input during a pending copy and reports saved without claiming it was adopted', async () => {
    const runner = mount();
    await runner.settle();
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    const started = deferred<void>(),
      release = deferred<void>();
    const normalWrite = bridge.app.store.put.getMockImplementation();
    bridge.app.store.put.mockImplementationOnce(async (...args: unknown[]) => {
      started.resolve();
      await release.promise;
      return normalWrite(...args);
    });
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await started.promise;
    expect(bridge.draft.value.name).toBe('TEST_ONLY current form');
    bridge.draft.update(value('TEST_ONLY newest local edit'));
    runner.render();
    release.resolve();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('TEST_ONLY newest local edit');
    expect(text(runner.value)).toContain('your newer local edits were kept in the form');
    expect(bridge.app.store.put.mock.calls.map((call: any[]) => call[4].expectedRevision)).toEqual([null, 1]);
  });

  it('preserves input after quota failure and retries only after an explicit destination reload', async () => {
    const runner = mount();
    await runner.settle();
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    bridge.app.store.put.mockRejectedValueOnce(new Error('TEST_ONLY quota failure'));
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('TEST_ONLY current form');
    expect(bridge.draft.conflict).toBe(true);
    expect(text(runner.value)).toContain('The copy was not saved');
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await runner.settle();
    expect(bridge.app.store.put).toHaveBeenCalledTimes(1);
    button(runner, 'Replace form with saved destination').props.onClick();
    await runner.settle();
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('TEST_ONLY older private source');
    expect(bridge.app.store.put).toHaveBeenCalledTimes(2);
  });

  it('omits the previous private preview on the first render after a workspace change', async () => {
    const frames: ReactNode[] = [];
    const runner = mount(frames);
    await runner.settle();
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    expect(
      elements(runner.value).some((node) => node.props.value?.name === 'TEST_ONLY older private source'),
    ).toBe(true);
    const start = frames.length;
    bridge.app.session = { workspaceId: 'TEST_ONLY_other_workspace' };
    runner.render();
    await runner.settle();
    for (const frame of frames.slice(start))
      expect(
        elements(frame).some((node) => node.props.value?.name === 'TEST_ONLY older private source'),
      ).toBe(false);
    expect(bridge.draft.value.name).toBe('TEST_ONLY current form');
    expect(bridge.app.store.put).not.toHaveBeenCalled();
  });

  it('does not adopt or report a late saved result in a new workspace', async () => {
    const runner = mount();
    await runner.settle();
    button(runner, 'Review older setup').props.onClick();
    await runner.settle();
    const started = deferred<void>(),
      release = deferred<void>();
    const normalWrite = bridge.app.store.put.getMockImplementation();
    bridge.app.store.put.mockImplementationOnce(async (...args: unknown[]) => {
      started.resolve();
      await release.promise;
      return normalWrite(...args);
    });
    button(runner, 'Copy reviewed version into this setup').props.onClick();
    await started.promise;
    bridge.app.session = { workspaceId: 'TEST_ONLY_other_workspace' };
    runner.render();
    await runner.settle();
    release.resolve();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('TEST_ONLY current form');
    expect(bridge.records.has('TEST_ONLY_other_workspace/draft.setup-v2.new')).toBe(false);
    expect(text(runner.value)).not.toContain('The reviewed version was copied');
    expect(bridge.records.get('TEST_ONLY_workspace/draft.setup-v2.new').value.name).toBe(
      'TEST_ONLY older private source',
    );
  });

  it.each(['origin', 'store', 'unmount'] as const)(
    'ignores a late preview after changing %s',
    async (boundary) => {
      const runner = mount();
      await runner.settle();
      const normalRead = bridge.app.store.read.getMockImplementation();
      const readStarted = deferred<void>(),
        release = deferred<void>();
      bridge.app.store.read.mockImplementationOnce(async (...args: unknown[]) => {
        readStarted.resolve();
        await release.promise;
        return normalRead(...args);
      });
      button(runner, 'Review older setup').props.onClick();
      await readStarted.promise;
      if (boundary === 'origin') {
        bridge.originKey = 'copy:new';
        bridge.draftId = 'draft.setup-v2.copy.new';
      }
      if (boundary === 'store') bridge.app.store = { ...bridge.app.store };
      if (boundary === 'unmount') runner.unmount();
      else {
        runner.render();
        await runner.settle();
      }
      const busyCount = bridge.busy.mock.calls.length;
      release.resolve();
      await runner.settle();
      expect(
        elements(runner.value).some(
          (node) => typeof node.type === 'function' && node.type.name === 'DraftSummary',
        ),
      ).toBe(false);
      expect(bridge.busy.mock.calls.length).toBe(busyCount);
      expect(bridge.app.store.put).not.toHaveBeenCalled();
    },
  );
});
