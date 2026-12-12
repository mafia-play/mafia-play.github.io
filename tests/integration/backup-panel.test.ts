import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ app: {} as Record<string, any>, download: vi.fn() }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/app/utilities', () => ({
  downloadBlob: (...args: unknown[]) => bridge.download(...args),
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ t: (_fa: string, en: string) => en, n: String }),
}));
import { BackupPanel } from '../../src/features/BackupPanel';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  return [value, ...elements(value.props.children)];
}
const mounted: HookHarness<ReactNode>[] = [];
function mount(props: Parameters<typeof BackupPanel>[0] = {}) {
  const runner = new HookHarness<ReactNode>(() => BackupPanel(props));
  mounted.push(runner);
  runner.render();
  return runner;
}
function check(runner: HookHarness<ReactNode>, label: string, checked: boolean) {
  const element = elements(runner.value).find(
    (element) => element.type === 'label' && (element.props.children as ReactNode[]).includes(label),
  )!;
  elements(element)
    .find((child) => child.type === 'input')!
    .props.onChange({ target: { checked } });
  runner.render();
}
function download(runner: HookHarness<ReactNode>) {
  elements(runner.value)
    .find((element) => element.props.children === 'Download backup')!
    .props.onClick();
}
beforeEach(() => {
  bridge.download.mockReset();
  bridge.app = {
    session: { workspaceId: 'A' },
    workspaces: [
      { id: 'A', protection: 'plain' },
      { id: 'B', protection: 'plain' },
    ],
    store: {
      exportBackup: vi.fn(async () => new Blob(['synthetic backup'])),
      unlockWorkspace: vi.fn(async () => ({ workspaceId: 'B' })),
      discardSession: vi.fn(),
      lock: vi.fn(),
      releaseImport: vi.fn(),
    },
    clearNotice: vi.fn(),
    refreshWorkspaces: vi.fn(async () => {}),
    report: vi.fn(),
  };
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('backup operations in the interface', () => {
  it('clears an earlier failed file check before retrying with a valid passphrase', async () => {
    const staged = { summary: { version: 2, workspaceCount: 1, labels: ['Synthetic collection'] } };
    bridge.app.store.stageImport = vi
      .fn()
      .mockRejectedValueOnce({ code: 'INVALID_PASSPHRASE_OR_CORRUPT' })
      .mockResolvedValueOnce(staged);
    const runner = mount();
    const fileInput = elements(runner.value).find((element) => element.props.type === 'file')!;
    fileInput.props.onChange({ target: { files: [new Blob(['synthetic file'])] } });
    runner.render();
    const checkFile = () =>
      elements(runner.value)
        .find((element) => element.props.children === 'Check file')!
        .props.onClick();
    checkFile();
    await runner.settle();
    expect(bridge.app.report).toHaveBeenCalledExactlyOnceWith({ code: 'INVALID_PASSPHRASE_OR_CORRUPT' });
    bridge.app.clearNotice.mockClear();
    checkFile();
    expect(bridge.app.clearNotice).toHaveBeenCalledOnce();
    await runner.settle();
    expect(elements(runner.value).some((element) => element.props.children === 'File check passed')).toBe(
      true,
    );
    expect(bridge.app.report).toHaveBeenCalledOnce();
  });

  it('passes explicit compression and a cancellation signal without changing legacy defaults', async () => {
    const runner = mount();
    check(runner, 'Encrypt the file', false);
    check(runner, 'Compress the file (version 2)', true);
    download(runner);
    await runner.settle();
    expect(bridge.app.store.exportBackup).toHaveBeenCalledExactlyOnceWith(
      { kind: 'workspaces', sessions: [bridge.app.session] },
      { compression: 'gzip', signal: expect.any(AbortSignal) },
    );
    expect(bridge.download).toHaveBeenCalledOnce();
  });

  it('aborts on leaving the page and never downloads a late result', async () => {
    let resolve!: (blob: Blob) => void;
    bridge.app.store.exportBackup = vi.fn(
      () =>
        new Promise<Blob>((yes) => {
          resolve = yes;
        }),
    );
    const runner = mount();
    check(runner, 'Encrypt the file', false);
    download(runner);
    await runner.settle();
    const signal = bridge.app.store.exportBackup.mock.calls[0][1].signal as AbortSignal;
    runner.unmount();
    expect(signal.aborted).toBe(true);
    resolve(new Blob(['late synthetic result']));
    for (let turn = 0; turn < 10; turn++) await Promise.resolve();
    expect(bridge.download).not.toHaveBeenCalled();
    expect(bridge.app.report).not.toHaveBeenCalled();
  });

  it('discards temporary export sessions without locking other workspace tabs', async () => {
    const runner = mount();
    check(runner, 'Encrypt the file', false);
    const include = elements(runner.value).find((element) => element.props.label === 'Include')!;
    (include.props.children as ReactElement<Props>).props.onChange({ target: { value: 'all' } });
    runner.render();
    download(runner);
    await runner.settle();
    expect(bridge.app.store.discardSession).toHaveBeenCalledExactlyOnceWith({ workspaceId: 'B' });
    expect(bridge.app.store.lock).not.toHaveBeenCalled();
    expect(bridge.download).toHaveBeenCalledOnce();
  });

  it('restores from the locked screen without exporting, unlocking or creating an empty collection', async () => {
    bridge.app.session = null;
    const staged = { summary: { version: 2, workspaceCount: 1, labels: ['Synthetic import'] } };
    const restored = [{ id: 'NEW_ID', label: 'Synthetic import', protection: 'encrypted' }];
    bridge.app.store.stageImport = vi.fn(async () => staged);
    bridge.app.store.restoreImport = vi.fn(async () => restored);
    const onRestored = vi.fn();
    const runner = mount({ mode: 'restore', onRestored });
    expect(elements(runner.value).some((element) => element.props.children === 'Create a backup')).toBe(
      false,
    );
    selectFile(runner);
    click(runner, 'Check file');
    await runner.settle();
    const destination = elements(runner.value).find(
      (element) => element.props.label === 'New passphrase: at least 12 characters',
    )!;
    elements(destination)
      .find((element) => element.type === 'input')!
      .props.onChange({ target: { value: 'TEST_ONLY destination phrase' } });
    runner.render();
    click(runner, 'Restore into new workspaces');
    await runner.settle();
    expect(bridge.app.store.restoreImport).toHaveBeenCalledExactlyOnceWith(staged, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY destination phrase' },
      labelSuffix: ' (restored)',
      signal: expect.any(AbortSignal),
    });
    expect(bridge.app.refreshWorkspaces).toHaveBeenCalledOnce();
    expect(onRestored).toHaveBeenCalledExactlyOnceWith(restored);
    expect(bridge.app.store.unlockWorkspace).not.toHaveBeenCalled();
    expect(bridge.app.store.exportBackup).not.toHaveBeenCalled();
    expect(bridge.app.session).toBeNull();
  });

  it('hides old file secrets immediately and releases a staged token through its original store', async () => {
    const previous = bridge.app.store;
    const staged = { summary: { version: 1, workspaceCount: 1, labels: ['OLD_PRIVATE_LABEL'] } };
    previous.stageImport = vi.fn(async () => staged);
    const runner = mount({ mode: 'restore' });
    selectFile(runner);
    const oldFileKey = elements(runner.value).find((element) => element.props.type === 'file')!.key;
    click(runner, 'Check file');
    await runner.settle();
    const input = elements(runner.value).find((element) => element.props.autoComplete === 'new-password')!;
    input.props.onChange({ target: { value: 'TEST_ONLY PRIVATE destination phrase' } });
    runner.render();
    bridge.app.store = { releaseImport: vi.fn() };
    bridge.app.session = null;
    runner.render();
    expect(
      elements(runner.value).some(
        (element) => element.props.value === 'TEST_ONLY PRIVATE destination phrase',
      ),
    ).toBe(false);
    expect(elements(runner.value).some((element) => element.props.children === 'File check passed')).toBe(
      false,
    );
    expect(elements(runner.value).find((element) => element.props.type === 'file')!.key).not.toBe(oldFileKey);
    expect(previous.releaseImport).toHaveBeenCalledExactlyOnceWith(staged);
    expect(bridge.app.store.releaseImport).not.toHaveBeenCalled();
  });

  it('aborts file checking on close and releases a late staged result without reporting or restoring', async () => {
    let resolve!: (stage: unknown) => void;
    bridge.app.store.stageImport = vi.fn(
      () =>
        new Promise((yes) => {
          resolve = yes;
        }),
    );
    const store = bridge.app.store;
    const runner = mount({ mode: 'restore' });
    selectFile(runner);
    click(runner, 'Check file');
    await runner.settle();
    const signal = store.stageImport.mock.calls[0][1].signal;
    runner.unmount();
    expect(signal.aborted).toBe(true);
    const staged = { summary: { labels: ['LATE_PRIVATE_LABEL'] } };
    resolve(staged);
    await runner.settle();
    expect(store.releaseImport).toHaveBeenCalledExactlyOnceWith(staged);
    expect(bridge.app.report).not.toHaveBeenCalled();
  });

  it('forwards cancellation and never adopts a restored result after a session changes during refresh', async () => {
    let refreshed!: () => void;
    bridge.app.refreshWorkspaces = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          refreshed = resolve;
        }),
    );
    bridge.app.store.stageImport = vi.fn(async () => ({ summary: { labels: ['Synthetic import'] } }));
    bridge.app.store.restoreImport = vi.fn(async () => [{ id: 'NEW_ID' }]);
    const onRestored = vi.fn();
    const runner = mount({ mode: 'restore', onRestored });
    selectFile(runner);
    click(runner, 'Check file');
    await runner.settle();
    check(runner, 'Encrypt the destination workspaces', false);
    click(runner, 'Restore into new workspaces');
    await runner.settle();
    const signal = bridge.app.store.restoreImport.mock.calls[0][1].signal;
    bridge.app.session = { workspaceId: 'OTHER' };
    runner.render();
    expect(signal.aborted).toBe(true);
    refreshed();
    await runner.settle();
    expect(onRestored).not.toHaveBeenCalled();
    expect(bridge.app.report).not.toHaveBeenCalled();
  });

  it('cancels an active import request and permits a fresh file check', async () => {
    bridge.app.store.stageImport = vi.fn(
      (_file, { signal }: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject({ code: 'OPERATION_ABORTED' }), { once: true });
        }),
    );
    const runner = mount({ mode: 'restore' });
    selectFile(runner);
    click(runner, 'Check file');
    await runner.settle();
    click(runner, 'Cancel operation');
    await runner.settle();
    expect(
      elements(runner.value).find((element) => element.props.children === 'Check file')!.props.disabled,
    ).toBe(false);
    expect(bridge.app.report).not.toHaveBeenCalled();
    expect(
      elements(runner.value).some(
        (element) =>
          Array.isArray(element.props.children) && element.props.children.includes('Operation cancelled.'),
      ),
    ).toBe(true);
  });
});

function selectFile(runner: HookHarness<ReactNode>) {
  elements(runner.value)
    .find((element) => element.props.type === 'file')!
    .props.onChange({ target: { files: [new Blob(['TEST_ONLY backup'])] } });
  runner.render();
}
function click(runner: HookHarness<ReactNode>, label: string) {
  elements(runner.value)
    .find((element) => element.props.children === label)!
    .props.onClick();
  runner.render();
}
