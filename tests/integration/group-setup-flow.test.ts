import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import type { PlayerGroup } from '../../src/app/AppProvider';
import type { StoredDocument } from '../../src/storage';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({
  app: null as any,
  drafts: new Map<string, any>(),
  records: new Map<string, any>(),
  serial: 0,
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/app/utilities', async () => ({
  ...(await vi.importActual<typeof import('../../src/app/utilities')>('../../src/app/utilities')),
  newId: vi.fn((kind: string) => `TEST_ONLY_${kind}_${++bridge.serial}`),
}));
vi.mock('../../src/app/useDraft', () => ({
  useDraft: (key: string, initial: () => unknown, valid: (value: unknown) => boolean) => {
    const scopedKey = `${bridge.app.session?.workspaceId ?? 'locked'}:${key}`;
    if (!bridge.drafts.has(scopedKey)) {
      const model: any = {
        value: initial(),
        ready: true,
        pending: false,
        conflict: false,
        durable: null,
      };
      model.update = vi.fn((next: unknown) => {
        if (!valid(next)) throw new Error('TEST_ONLY invalid draft update');
        model.value = structuredClone(next);
        return true;
      });
      model.flush = vi.fn(async () => {
        model.durable = structuredClone(model.value);
        return true;
      });
      bridge.drafts.set(scopedKey, model);
    }
    return { ...bridge.drafts.get(scopedKey) };
  },
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { newId } from '../../src/app/utilities';
import { GroupsPage } from '../../src/features/GroupsPage';

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  return [
    value,
    ...elements(value.props.children),
    ...elements(value.props.actions),
    ...elements(value.props.action),
  ];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function button(tree: ReactNode, label: string) {
  const found = elements(tree).find((node) => node.props.onClick && text(node) === label);
  if (!found) throw new Error(`TEST_ONLY missing button: ${label}`);
  return found;
}
function field(tree: ReactNode, label: string): ReactElement<Props> {
  const found = elements(tree).find((node) => node.props.label === label);
  if (!found || !isValidElement<Props>(found.props.children))
    throw new Error(`TEST_ONLY missing field: ${label}`);
  return found.props.children;
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((yes) => {
    resolve = yes;
  });
  return { promise, resolve };
}
function draft(key: string, workspace = 'TEST_ONLY_workspace') {
  const found = bridge.drafts.get(`${workspace}:${key}`);
  if (!found) throw new Error(`TEST_ONLY missing draft: ${key}`);
  return found;
}
function group(): StoredDocument<PlayerGroup> {
  return {
    id: 'TEST_ONLY:group:1',
    revision: 4,
    value: {
      id: 'TEST_ONLY:group:1',
      name: 'TEST_ONLY original group',
      players: [{ id: 'TEST_ONLY_existing_player', name: 'Ali' }],
    },
  };
}
function recordKey(workspace: string, id: string) {
  return `${workspace}:${id}`;
}
function putGroup(workspace: string, id: string, value: PlayerGroup, expected: number | null): boolean {
  const key = recordKey(workspace, id);
  const previous = bridge.records.get(key);
  if ((previous?.revision ?? null) !== expected) {
    bridge.app.report(Object.assign(new Error('REVISION_CONFLICT'), { code: 'REVISION_CONFLICT' }));
    return false;
  }
  const saved = { id, revision: (expected ?? 0) + 1, value: structuredClone(value) };
  bridge.records.set(key, saved);
  if (bridge.app.session?.workspaceId === workspace)
    bridge.app.groups = [...bridge.app.groups.filter((entry: any) => entry.id !== id), saved];
  return true;
}
function installGroup(record = group()) {
  bridge.records.set(recordKey(bridge.app.session.workspaceId, record.id), structuredClone(record));
  bridge.app.groups = [structuredClone(record)];
  return record;
}
function mount() {
  const navigate = vi.fn();
  const page = new HookHarness<ReactNode>(() => GroupsPage({ navigate }));
  mounted.push(page);
  let editor: HookHarness<ReactNode> | null = null;
  let editorElement: ReactElement<Props> | undefined;
  let editorKey: string | null = null;
  const refresh = () => {
    page.render();
    const next = elements(page.value).find(
      (node) => typeof node.type === 'function' && node.props.selection && node.props.onStart,
    );
    if (!next) {
      editor?.unmount();
      editor = null;
      editorElement = undefined;
      editorKey = null;
      return;
    }
    if (!editor || editorKey !== next.key) {
      editor?.unmount();
      editor = new HookHarness<ReactNode>(() =>
        (editorElement!.type as (props: Props) => ReactNode)(editorElement!.props),
      );
      mounted.push(editor);
      editorKey = next.key;
    }
    editorElement = next;
    editor.render();
  };
  refresh();
  return {
    page,
    navigate,
    refresh,
    get editor() {
      if (!editor) throw new Error('TEST_ONLY editor is closed');
      return editor;
    },
    get hasEditor() {
      return editor !== null;
    },
    async settle() {
      await page.settle();
      refresh();
      if (editor) await editor.settle();
      refresh();
    },
    unmount() {
      editor?.unmount();
      page.unmount();
    },
  };
}
type Mounted = ReturnType<typeof mount>;
async function openNew(screen: Mounted) {
  button(screen.page.value, 'New group').props.onClick();
  await screen.settle();
  return draft('draft.group.new');
}
async function openExisting(screen: Mounted) {
  button(screen.page.value, 'Edit').props.onClick();
  await screen.settle();
  return draft(`draft.group.existing.${group().id}`);
}
function paste(screen: Mounted, value: string) {
  field(screen.editor.value, 'Add several names at once').props.onChange({ target: { value } });
  screen.refresh();
}
function addNames(screen: Mounted, value: string) {
  paste(screen, value);
  button(screen.editor.value, 'Add names to the list').props.onClick();
  screen.refresh();
}
beforeEach(() => {
  bridge.drafts.clear();
  bridge.records.clear();
  bridge.serial = 0;
  vi.mocked(newId).mockClear();
  bridge.app = {
    store: {},
    session: { workspaceId: 'TEST_ONLY_workspace' },
    groups: [],
    scenarios: [],
    presets: [],
    games: [],
    saving: false,
    notify: vi.fn(),
    report: vi.fn(),
    deleteDocument: vi.fn(),
    command: vi.fn(),
    saveDocument: vi.fn(
      async (_collection: string, id: string, value: PlayerGroup, expected: number | null) =>
        putGroup(bridge.app.session.workspaceId, id, value, expected),
    ),
  };
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.restoreAllMocks();
});

describe('Groups to scenario setup', () => {
  it('opens setup for the saved card without a group, draft or game write', () => {
    const saved = installGroup();
    const screen = mount();
    button(screen.page.value, 'Set up game').props.onClick();
    expect(screen.navigate).toHaveBeenCalledExactlyOnceWith('/new?group=TEST_ONLY%3Agroup%3A1');
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(draft('draft.group.selection').update).not.toHaveBeenCalled();
    expect(draft('draft.group.selection').flush).not.toHaveBeenCalled();
    expect(bridge.app.groups).toEqual([saved]);
  });

  it('adds duplicate-name people with distinct IDs and saves their full list after draft flush', async () => {
    const screen = mount();
    const model = await openNew(screen);
    const firstFlush = deferred<boolean>();
    addNames(screen, ' Ali \r\nAli\nمحمد\u200cرضا');
    const candidate = structuredClone(model.value.value);
    expect(candidate.players.map((player: any) => player.name)).toEqual(['Ali', 'Ali', 'محمد\u200cرضا']);
    expect(new Set(candidate.players.map((player: any) => player.id)).size).toBe(3);
    expect(field(screen.editor.value, 'Add several names at once').props.value).toBe('');
    model.flush.mockImplementationOnce(() => firstFlush.promise);
    button(screen.editor.value, 'Save group').props.onClick();
    await screen.settle();
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    firstFlush.resolve(true);
    await screen.settle();
    expect(bridge.app.saveDocument).toHaveBeenCalledExactlyOnceWith('groups', candidate.id, candidate, null);
    expect(bridge.records.get(recordKey('TEST_ONLY_workspace', candidate.id)).value).toEqual(candidate);
    expect(screen.navigate).not.toHaveBeenCalled();
    expect(screen.hasEditor).toBe(false);
  });

  it.each([
    ['Ali\nBad\u0000name', 'Line 2 contains a control character.'],
    [`Ali\n${'x'.repeat(101)}`, 'The name on line 2 exceeds 100 characters.'],
  ])('retains a refused pasted list without adding a prefix or allocating IDs', async (value, message) => {
    const saved = installGroup();
    const screen = mount();
    const model = await openExisting(screen);
    const callsBefore = vi.mocked(newId).mock.calls.length;
    addNames(screen, value);
    expect(model.value.value.players).toEqual(saved.value.players);
    expect(vi.mocked(newId).mock.calls.length).toBe(callsBefore);
    expect(field(screen.editor.value, 'Add several names at once').props.value).toBe(value);
    expect(text(screen.editor.value)).toContain(message);
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
  });

  it('requires adding the pending names before saving and choosing a scenario', async () => {
    installGroup();
    const screen = mount();
    await openExisting(screen);
    paste(screen, 'Same name\nSame name');
    expect(button(screen.editor.value, 'Save and choose scenario').props.disabled).toBe(true);
    expect(button(screen.editor.value, 'Save group').props.disabled).toBe(true);
    button(screen.editor.value, 'Add names to the list').props.onClick();
    screen.refresh();
    expect(button(screen.editor.value, 'Save and choose scenario').props.disabled).toBe(false);
  });

  it('navigates only after the group and both subsequent draft settlements finish', async () => {
    const screen = mount();
    const model = await openNew(screen);
    addNames(screen, 'Ali\nSara');
    const candidate = structuredClone(model.value.value);
    const initial = deferred<boolean>(),
      commit = deferred<boolean>(),
      following = deferred<boolean>(),
      selection = deferred<boolean>();
    model.flush.mockImplementationOnce(() => initial.promise).mockImplementationOnce(() => following.promise);
    bridge.app.saveDocument.mockImplementationOnce(
      async (_collection: string, id: string, value: PlayerGroup, expected: number | null) => {
        const allowed = await commit.promise;
        return allowed && putGroup('TEST_ONLY_workspace', id, value, expected);
      },
    );
    const selected = draft('draft.group.selection');
    selected.flush.mockClear();
    selected.flush.mockImplementationOnce(() => selection.promise);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(screen.navigate).not.toHaveBeenCalled();
    initial.resolve(true);
    await screen.settle();
    expect(bridge.app.saveDocument).toHaveBeenCalledTimes(1);
    expect(bridge.records.has(recordKey('TEST_ONLY_workspace', candidate.id))).toBe(false);
    expect(screen.navigate).not.toHaveBeenCalled();
    commit.resolve(true);
    await screen.settle();
    expect(bridge.records.get(recordKey('TEST_ONLY_workspace', candidate.id)).value).toEqual(candidate);
    expect(model.value.value.id).not.toBe(candidate.id);
    expect(selected.flush).not.toHaveBeenCalled();
    expect(screen.navigate).not.toHaveBeenCalled();
    following.resolve(true);
    await screen.settle();
    expect(selected.flush).toHaveBeenCalledTimes(1);
    expect(screen.navigate).not.toHaveBeenCalled();
    selection.resolve(true);
    await screen.settle();
    expect(screen.navigate).toHaveBeenCalledExactlyOnceWith(`/new?group=${encodeURIComponent(candidate.id)}`);
  });

  it('keeps the edited group open when durable saving fails', async () => {
    const saved = installGroup();
    const screen = mount();
    const model = await openExisting(screen);
    addNames(screen, 'New player');
    const candidate = structuredClone(model.value);
    bridge.app.saveDocument.mockResolvedValueOnce(false);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    expect(model.value).toEqual(candidate);
    expect(bridge.records.get(recordKey('TEST_ONLY_workspace', saved.id))).toEqual(saved);
    expect(screen.hasEditor).toBe(true);
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('does not write or navigate after a refused initial draft flush', async () => {
    const screen = mount();
    const model = await openNew(screen);
    addNames(screen, 'Ali');
    model.flush.mockResolvedValueOnce(false);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(screen.hasEditor).toBe(true);
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('keeps a durable group without navigating when the following editor draft cannot settle', async () => {
    const screen = mount();
    const model = await openNew(screen);
    addNames(screen, 'Ali');
    const id = model.value.value.id;
    model.flush.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    expect(bridge.records.has(recordKey('TEST_ONLY_workspace', id))).toBe(true);
    expect(screen.navigate).not.toHaveBeenCalled();
    expect(bridge.app.notify).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringContaining('next draft could not be settled'),
      'warn',
    );
  });

  it('does not navigate if closing the saved editor selection cannot settle', async () => {
    const screen = mount();
    const model = await openNew(screen);
    addNames(screen, 'Ali');
    const id = model.value.value.id;
    draft('draft.group.selection').flush.mockResolvedValueOnce(false);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    expect(bridge.records.has(recordKey('TEST_ONLY_workspace', id))).toBe(true);
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('retains dirty text and blocks saving after the stored group revision changes', async () => {
    const saved = installGroup();
    const screen = mount();
    const model = await openExisting(screen);
    field(screen.editor.value, 'Group name').props.onChange({
      target: { value: 'TEST_ONLY dirty local name' },
    });
    screen.refresh();
    installGroup({ ...saved, revision: 5, value: { ...saved.value, name: 'TEST_ONLY external saved name' } });
    screen.refresh();
    expect(model.value.value.name).toBe('TEST_ONLY dirty local name');
    expect(button(screen.editor.value, 'Save and choose scenario').props.disabled).toBe(true);
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('keeps the captured expected revision when another writer wins during the first draft flush', async () => {
    const saved = installGroup();
    const screen = mount();
    const model = await openExisting(screen);
    addNames(screen, 'TEST_ONLY local player');
    const initial = deferred<boolean>();
    model.flush.mockImplementationOnce(() => initial.promise);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    installGroup({ ...saved, revision: 5, value: { ...saved.value, name: 'TEST_ONLY external winner' } });
    screen.refresh();
    initial.resolve(true);
    await screen.settle();
    expect(bridge.app.saveDocument).toHaveBeenCalledWith('groups', saved.id, expect.any(Object), 4);
    expect(bridge.app.report).toHaveBeenCalledWith(expect.objectContaining({ code: 'REVISION_CONFLICT' }));
    expect(bridge.records.get(recordKey('TEST_ONLY_workspace', saved.id)).value.name).toBe(
      'TEST_ONLY external winner',
    );
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('ignores a late group-save completion after a workspace change', async () => {
    const screen = mount();
    await openNew(screen);
    addNames(screen, 'Ali');
    const committed = deferred<boolean>();
    bridge.app.saveDocument.mockImplementationOnce(() => committed.promise);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    bridge.app = { ...bridge.app, session: { workspaceId: 'TEST_ONLY_other_workspace' }, groups: [] };
    screen.refresh();
    committed.resolve(true);
    await screen.settle();
    expect(screen.navigate).not.toHaveBeenCalled();
    expect(draft('draft.group.selection').value.kind).toBe('new');
  });

  it('ignores an old selection-settlement completion after a workspace change', async () => {
    const screen = mount();
    await openNew(screen);
    addNames(screen, 'Ali');
    const selection = deferred<boolean>();
    draft('draft.group.selection').flush.mockImplementationOnce(() => selection.promise);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    bridge.app = { ...bridge.app, session: { workspaceId: 'TEST_ONLY_other_workspace' }, groups: [] };
    screen.refresh();
    selection.resolve(true);
    await screen.settle();
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('does not navigate from a selection-settlement completion after leaving the page', async () => {
    const screen = mount();
    await openNew(screen);
    addNames(screen, 'Ali');
    const selection = deferred<boolean>();
    draft('draft.group.selection').flush.mockImplementationOnce(() => selection.promise);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    screen.unmount();
    selection.resolve(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('does not navigate an old save after the user chooses a new group in the same workspace', async () => {
    const screen = mount();
    await openNew(screen);
    addNames(screen, 'Ali');
    const selection = deferred<boolean>();
    draft('draft.group.selection').flush.mockImplementationOnce(() => selection.promise);
    button(screen.editor.value, 'Save and choose scenario').props.onClick();
    await screen.settle();
    expect(screen.navigate).not.toHaveBeenCalled();
    expect(button(screen.page.value, 'New group').props.disabled).toBe(false);
    await openNew(screen);
    expect(screen.hasEditor).toBe(true);
    selection.resolve(true);
    await screen.settle();
    expect(draft('draft.group.selection').value.kind).toBe('new');
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('keeps unadded bulk text in the flushed editor draft after closing and reopening', async () => {
    const screen = mount();
    const model = await openNew(screen);
    paste(screen, 'Ali\nAli\nمحمد\u200cرضا');
    elements(screen.editor.value)
      .find((node) => node.props.onClose)!
      .props.onClose();
    await screen.settle();
    expect(model.durable.namesText).toBe('Ali\nAli\nمحمد\u200cرضا');
    expect(screen.hasEditor).toBe(false);
    await openNew(screen);
    expect(field(screen.editor.value, 'Add several names at once').props.value).toBe(
      'Ali\nAli\nمحمد\u200cرضا',
    );
    expect(model.value.value.players).toEqual([]);
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
  });

  it('retains an unadded list across an external group update, close and reopen', async () => {
    const original = installGroup();
    const screen = mount();
    const model = await openExisting(screen);
    paste(screen, 'Unadded name\nUnadded name');
    installGroup({
      ...original,
      revision: 5,
      value: { ...original.value, name: 'TEST_ONLY externally revised' },
    });
    screen.refresh();
    expect(model.value.revision).toBe(4);
    expect(model.value.value).toEqual(original.value);
    expect(field(screen.editor.value, 'Add several names at once').props.value).toBe(
      'Unadded name\nUnadded name',
    );
    expect(button(screen.editor.value, 'Save and choose scenario').props.disabled).toBe(true);
    elements(screen.editor.value)
      .find((node) => node.props.onClose)!
      .props.onClose();
    await screen.settle();
    expect(model.durable.namesText).toBe('Unadded name\nUnadded name');
    await openExisting(screen);
    expect(model.value.revision).toBe(4);
    expect(field(screen.editor.value, 'Add several names at once').props.value).toBe(
      'Unadded name\nUnadded name',
    );
    expect(text(screen.editor.value)).toContain('The stored group changed');
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
  });

  it('preserves an unadded list when a saved collision is continued as a new group', async () => {
    const screen = mount();
    const model = await openNew(screen);
    addNames(screen, 'Ali');
    const original = structuredClone(model.value.value) as PlayerGroup;
    paste(screen, 'Extra person\nExtra person');
    installGroup({ id: original.id, revision: 1, value: original });
    screen.refresh();
    expect(model.value.value.id).toBe(original.id);
    expect(field(screen.editor.value, 'Add several names at once').props.value).toBe(
      'Extra person\nExtra person',
    );
    button(screen.editor.value, 'Continue as a new group').props.onClick();
    screen.refresh();
    expect(model.value.value.id).not.toBe(original.id);
    expect(model.value.value.players).toEqual(original.players);
    expect(field(screen.editor.value, 'Add several names at once').props.value).toBe(
      'Extra person\nExtra person',
    );
    expect(bridge.records.get(recordKey('TEST_ONLY_workspace', original.id)).value).toEqual(original);
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(screen.navigate).not.toHaveBeenCalled();
  });

  it('rejects an oversized paste as a whole while retaining the previous pending text', async () => {
    const screen = mount();
    const model = await openNew(screen);
    paste(screen, 'Ali\nAli');
    const callsBefore = vi.mocked(newId).mock.calls.length;
    expect(field(screen.editor.value, 'Add several names at once').props.maxLength).toBeUndefined();
    paste(screen, 'x'.repeat(102001));
    expect(field(screen.editor.value, 'Add several names at once').props.value).toBe('Ali\nAli');
    expect(model.value.namesText).toBe('Ali\nAli');
    expect(model.value.value.players).toEqual([]);
    expect(vi.mocked(newId).mock.calls.length).toBe(callsBefore);
    expect(text(screen.editor.value)).toContain('This list is too long');
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
  });
});
