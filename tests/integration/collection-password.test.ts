import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { WorkspaceGate } from '../../src/ui/WorkspaceGate';
import { SettingsPage } from '../../src/features/SettingsPage';
import { Button } from '../../src/ui/components';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({
  language: 'en' as 'en' | 'fa',
  app: {} as Record<string, any>,
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: bridge.language },
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    n: String,
    setPrefs: vi.fn(),
  }),
}));
vi.mock('../../src/offline/client', () => ({
  getOfflineStatus: async () => ({ state: 'unsupported' }),
}));

type Props = Record<string, any>;
type View = HookHarness<ReactNode>;
const mounted: View[] = [];
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function mount(component: () => ReactNode): View {
  const view = new HookHarness(component);
  mounted.push(view);
  view.render();
  return view;
}
function input(view: View, type: string) {
  return elements(view.value).find((node) => node.type === 'input' && node.props.type === type);
}
function field(view: View, label: string) {
  const parent = elements(view.value).find((node) => node.props.label === label)!;
  return elements(parent.props.children).find((node) => node.type === 'input')!;
}
function button(view: View, label: string) {
  return elements(view.value).find((node) => node.type === Button && text(node) === label)!;
}
async function submit(view: View) {
  const form = elements(view.value).find((node) => node.type === 'form')!;
  await form.props.onSubmit({ preventDefault: vi.fn() });
  view.render();
}

beforeEach(() => {
  bridge.language = 'en';
  bridge.app = {
    loading: false,
    saving: false,
    store: { storageStatus: async () => ({}) },
    workspaces: [],
    createWorkspace: vi.fn(async () => true),
    unlock: vi.fn(async () => false),
    report: vi.fn(),
  };
});
afterEach(() => {
  for (const view of mounted.splice(0)) view.unmount();
});

describe('optional collection passwords', () => {
  it.each(['en', 'fa'] as const)('starts a fresh %s collection without a password', async (language) => {
    bridge.language = language;
    const view = mount(WorkspaceGate);
    expect(input(view, 'checkbox')!.props.checked).toBe(false);
    expect(input(view, 'password')).toBeUndefined();
    expect(text(view.value)).toContain(
      language === 'fa' ? 'حساب کاربری یا رمز نیاز نداری' : 'No account or password',
    );
    await submit(view);
    expect(bridge.app.createWorkspace).toHaveBeenCalledExactlyOnceWith(
      language === 'fa' ? 'بازی‌های من' : 'My games',
      { mode: 'plain' },
    );
    expect(bridge.app.unlock).not.toHaveBeenCalled();
  });

  it('encrypts only after an explicit choice and passes the chosen password', async () => {
    const view = mount(WorkspaceGate);
    input(view, 'checkbox')!.props.onChange({ target: { checked: true } });
    view.render();
    expect(input(view, 'password')!.props).toMatchObject({ required: true, minLength: 12 });
    field(view, 'Collection password').props.onChange({ target: { value: 'TEST_ONLY optional collection' } });
    view.render();
    await submit(view);
    expect(bridge.app.createWorkspace).toHaveBeenCalledExactlyOnceWith('My games', {
      mode: 'encrypted',
      passphrase: 'TEST_ONLY optional collection',
    });
  });

  it('keeps an existing encrypted collection locked after a failed password', async () => {
    bridge.app.workspaces = [
      { id: 'TEST_ONLY_encrypted', label: 'TEST_ONLY games', protection: 'encrypted' },
    ];
    const view = mount(WorkspaceGate);
    expect(input(view, 'password')!.props.required).toBe(true);
    field(view, 'Collection password').props.onChange({ target: { value: 'TEST_ONLY wrong password' } });
    view.render();
    await submit(view);
    expect(bridge.app.unlock).toHaveBeenCalledExactlyOnceWith(
      'TEST_ONLY_encrypted',
      'TEST_ONLY wrong password',
    );
    expect(input(view, 'password')!.props.value).toBe('TEST_ONLY wrong password');
    expect(bridge.app.createWorkspace).not.toHaveBeenCalled();
  });

  it('opens an existing plain collection without asking for a password', async () => {
    bridge.app.workspaces = [{ id: 'TEST_ONLY_plain', label: 'TEST_ONLY games', protection: 'plain' }];
    const view = mount(WorkspaceGate);
    expect(input(view, 'password')).toBeUndefined();
    await submit(view);
    expect(bridge.app.unlock).toHaveBeenCalledExactlyOnceWith('TEST_ONLY_plain', undefined);
    expect(bridge.app.createWorkspace).not.toHaveBeenCalled();
  });

  it('offers a separate plain collection without changing the protected collection', async () => {
    const workspaces = [{ id: 'TEST_ONLY_encrypted', label: 'TEST_ONLY existing', protection: 'encrypted' }];
    bridge.app.workspaces = workspaces;
    const view = mount(WorkspaceGate);
    button(view, 'Create another collection').props.onClick();
    view.render();
    expect(input(view, 'password')).toBeUndefined();
    await submit(view);
    expect(bridge.app.createWorkspace).toHaveBeenCalledExactlyOnceWith('My games', { mode: 'plain' });
    expect(bridge.app.unlock).not.toHaveBeenCalled();
    expect(workspaces).toEqual([
      { id: 'TEST_ONLY_encrypted', label: 'TEST_ONLY existing', protection: 'encrypted' },
    ]);
  });

  it.each(['en', 'fa'] as const)(
    'also makes protection optional when creating from %s Settings',
    async (language) => {
      bridge.language = language;
      const settings = mount(() => SettingsPage({ initialTab: 'workspaces' }));
      button(settings, language === 'fa' ? 'فضای جدید' : 'New workspace').props.onClick();
      settings.render();
      const dialog = elements(settings.value).find(
        (node) => typeof node.type === 'function' && node.type.name === 'CreateWorkspaceDialog',
      )!;
      const view = mount(() => (dialog.type as (props: Props) => ReactNode)(dialog.props));
      expect(input(view, 'checkbox')!.props.checked).toBe(false);
      expect(input(view, 'password')).toBeUndefined();
      field(view, language === 'fa' ? 'نام فضا' : 'Workspace name').props.onChange({
        target: { value: 'TEST_ONLY collection' },
      });
      view.render();
      const create = button(view, language === 'fa' ? 'ساخت و باز کردن' : 'Create & open');
      expect(create.props.disabled).toBe(false);
      await create.props.onClick();
      await view.settle();
      expect(bridge.app.createWorkspace).toHaveBeenCalledExactlyOnceWith('TEST_ONLY collection', {
        mode: 'plain',
      });
    },
  );
});
