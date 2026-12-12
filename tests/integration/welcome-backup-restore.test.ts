import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { WorkspaceGate } from '../../src/ui/WorkspaceGate';
import { Button, Modal } from '../../src/ui/components';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ language: 'en' as 'en' | 'fa', app: {} as Record<string, any> }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: bridge.language },
    setPrefs: vi.fn(),
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
  }),
}));
type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function mount(props: Parameters<typeof WorkspaceGate>[0] = {}) {
  const runner = new HookHarness<ReactNode>(() => WorkspaceGate(props));
  mounted.push(runner);
  runner.render();
  return runner;
}
function click(runner: HookHarness<ReactNode>, label: string) {
  elements(runner.value)
    .find((element) => element.type === Button && element.props.children === label)!
    .props.onClick();
  runner.render();
}
function panel(runner: HookHarness<ReactNode>) {
  return elements(runner.value).find((element) => element.props.mode === 'restore')!;
}
function selection(runner: HookHarness<ReactNode>) {
  return elements(runner.value).find((element) => element.type === 'select')!;
}
function restoredInfo() {
  return {
    id: 'RESTORED_ID',
    label: 'TEST_ONLY imported games',
    protection: 'encrypted',
    lockEpoch: 0,
    createdAt: '2026-12-12T00:00:00.000Z',
  };
}
beforeEach(() => {
  bridge.language = 'en';
  vi.stubGlobal('localStorage', { getItem: vi.fn(() => null) });
  bridge.app = {
    loading: false,
    saving: false,
    session: null,
    store: {},
    workspaces: [],
    createWorkspace: vi.fn(),
    unlock: vi.fn(),
  };
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.unstubAllGlobals();
});

describe('welcome backup recovery entry', () => {
  it('notifies its parent only after selecting a nonempty successful restore', () => {
    const onRestored = vi.fn();
    const runner = mount({ onRestored });
    click(runner, 'Restore from a backup file');
    expect(onRestored).not.toHaveBeenCalled();
    panel(runner).props.onRestored([]);
    runner.render();
    expect(onRestored).not.toHaveBeenCalled();
    elements(runner.value)
      .find((element) => element.type === Modal)!
      .props.onClose();
    runner.render();
    expect(onRestored).not.toHaveBeenCalled();
    click(runner, 'Restore from a backup file');
    panel(runner).props.onRestored([restoredInfo()]);
    runner.render();
    expect(onRestored).toHaveBeenCalledOnce();
    expect(selection(runner).props.value).toBe('RESTORED_ID');
    expect(panel(runner)).toBeUndefined();
    expect(bridge.app.unlock).not.toHaveBeenCalled();
    expect(bridge.app.session).toBeNull();
  });

  it('selects the last opened encrypted collection while keeping it locked', async () => {
    const first = { ...restoredInfo(), id: 'FIRST_ID' },
      second = restoredInfo();
    bridge.app.workspaces = [first, second];
    const getItem = vi.fn(() => second.id);
    vi.stubGlobal('localStorage', { getItem });
    const runner = mount();
    expect(getItem).toHaveBeenCalledExactlyOnceWith('mafia-active-workspace');
    expect(selection(runner).props.value).toBe(second.id);
    expect(elements(runner.value).find((element) => element.props.type === 'password')!.props.value).toBe('');
    expect(bridge.app.unlock).not.toHaveBeenCalled();
    expect(bridge.app.session).toBeNull();
    const form = elements(runner.value).find((element) => element.type === 'form')!;
    await form.props.onSubmit({ preventDefault: vi.fn() });
    expect(bridge.app.unlock).toHaveBeenCalledExactlyOnceWith(second.id, undefined);
  });

  it.each([null, 'REMOVED_ID'])(
    'falls back to the first collection when the preferred key is %s',
    (preferred) => {
      bridge.app.workspaces = [{ ...restoredInfo(), id: 'FIRST_ID' }, restoredInfo()];
      vi.stubGlobal('localStorage', { getItem: vi.fn(() => preferred) });
      const runner = mount();
      expect(selection(runner).props.value).toBe('FIRST_ID');
      expect(bridge.app.unlock).not.toHaveBeenCalled();
    },
  );

  it('uses the first collection when browser storage access is denied', () => {
    bridge.app.workspaces = [{ ...restoredInfo(), id: 'FIRST_ID' }, restoredInfo()];
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => {
        throw new DOMException('Access denied', 'SecurityError');
      }),
    });
    const runner = mount();
    expect(selection(runner).props.value).toBe('FIRST_ID');
    expect(bridge.app.unlock).not.toHaveBeenCalled();
    expect(bridge.app.session).toBeNull();
  });

  it.each(['en', 'fa'] as const)(
    'opens and closes a restore-only %s dialog without a blank collection',
    (language) => {
      bridge.language = language;
      const runner = mount();
      expect(panel(runner)).toBeUndefined();
      click(runner, language === 'fa' ? 'بازیابی از فایل پشتیبان' : 'Restore from a backup file');
      expect(panel(runner).props.mode).toBe('restore');
      const modal = elements(runner.value).find((element) => element.type === Modal)!;
      expect(modal.props.title).toBe(language === 'fa' ? 'بازیابی پشتیبان' : 'Restore a backup');
      modal.props.onClose();
      runner.render();
      expect(panel(runner)).toBeUndefined();
      expect(bridge.app.createWorkspace).not.toHaveBeenCalled();
      expect(bridge.app.unlock).not.toHaveBeenCalled();
    },
  );

  it('selects a restored protected collection after metadata changes without unlocking it', () => {
    const runner = mount();
    click(runner, 'Restore from a backup file');
    const imported = restoredInfo();
    const completed = panel(runner).props.onRestored;
    bridge.app.workspaces = [imported];
    runner.render();
    completed([imported]);
    runner.render();
    expect(panel(runner)).toBeUndefined();
    expect(selection(runner).props.value).toBe(imported.id);
    expect(elements(runner.value).find((element) => element.props.type === 'password')!.props.value).toBe('');
    expect(bridge.app.unlock).not.toHaveBeenCalled();
    expect(bridge.app.createWorkspace).not.toHaveBeenCalled();
    expect(bridge.app.session).toBeNull();
  });

  it('keeps a restored selection while a newer metadata request is pending, then confirms or removes it', () => {
    const existing = { ...restoredInfo(), id: 'EXISTING_ID' };
    bridge.app.workspaces = [existing];
    const runner = mount();
    click(runner, 'Restore from a backup file');
    const imported = restoredInfo();
    panel(runner).props.onRestored([imported]);
    runner.render();
    expect(selection(runner).props.value).toBe(imported.id);
    expect(
      elements(runner.value).find(
        (element) => element.type === 'option' && element.props.value === imported.id,
      ),
    ).toBeDefined();
    bridge.app.workspaces = [existing, imported];
    runner.render();
    expect(selection(runner).props.value).toBe(imported.id);
    bridge.app.workspaces = [existing];
    runner.render();
    expect(selection(runner).props.value).toBe(existing.id);
    bridge.app.workspaces = [];
    runner.render();
    expect(selection(runner)).toBeUndefined();
    expect(elements(runner.value).find((element) => element.props.children === 'Get started')).toBeDefined();
  });

  it('preserves an active create form when another collection appears', () => {
    const runner = mount();
    const nameField = elements(runner.value).find((element) => element.props.label === 'Collection name')!;
    (nameField.props.children as ReactElement<Props>).props.onChange({
      target: { value: 'TEST_ONLY unsaved collection' },
    });
    runner.render();
    bridge.app.workspaces = [restoredInfo()];
    runner.render();
    expect(selection(runner)).toBeUndefined();
    expect(
      elements(runner.value).some((element) => element.props.value === 'TEST_ONLY unsaved collection'),
    ).toBe(true);
  });

  it('clears an unconfirmed restored selection when the storage owner changes', () => {
    const runner = mount();
    click(runner, 'Restore from a backup file');
    panel(runner).props.onRestored([restoredInfo()]);
    runner.render();
    expect(selection(runner).props.value).toBe('RESTORED_ID');
    bridge.app.store = null;
    runner.render();
    expect(selection(runner)).toBeUndefined();
    expect(elements(runner.value).some((element) => element.props.value === 'RESTORED_ID')).toBe(false);
  });

  it('contains a lazy-load failure inside the dialog and presents bounded reload recovery', () => {
    const runner = mount();
    click(runner, 'Restore from a backup file');
    const boundary = elements(runner.value).find(
      (element) => typeof element.type === 'function' && element.type.name === 'RestoreErrorBoundary',
    )!;
    const Boundary = boundary.type as any;
    const instance = new Boundary(boundary.props);
    instance.state = Boundary.getDerivedStateFromError(new Error('PRIVATE chunk URL'));
    const fallback = instance.render();
    expect(elements(fallback).some((element) => element.props.role === 'alert')).toBe(true);
    expect(elements(fallback).some((element) => element.props.children === 'Reload the app')).toBe(true);
    expect(JSON.stringify(fallback)).not.toContain('PRIVATE chunk URL');
    expect(elements(runner.value).find((element) => element.type === Modal)!.props.onClose).toBeTypeOf(
      'function',
    );
  });
});
