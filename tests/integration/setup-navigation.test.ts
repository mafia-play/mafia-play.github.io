import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({
  app: {} as Record<string, unknown>,
  draft: null as any,
  draftKey: '',
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/app/useDraft', () => ({
  useDraft: (key: string, initial: () => unknown) => {
    bridge.draftKey = key;
    if (!bridge.draft) {
      bridge.draft = {
        value: initial(),
        ready: true,
        pending: false,
        conflict: false,
        flush: vi.fn(async () => true),
        reload: vi.fn(async () => ({ ready: true, conflict: false, value: bridge.draft.value })),
        update: (next: unknown) => {
          bridge.draft.value = next;
        },
      };
    }
    return bridge.draft;
  },
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { SetupPage } from '../../src/features/SetupPage';
import { GroupsPage } from '../../src/features/GroupsPage';
import { RolePicker } from '../../src/features/setup/RolePicker';
import { workshopScenario } from '../../src/data/workshop-scenario';
import { looneyWerewolfBase } from '../../src/data/looney-werewolf';
import { looneyWerewolfThreeWolves } from '../../src/data/scenarios/looney-werewolf-three-wolves';
import { mafiaPersianRussianBase } from '../../src/data/scenarios/mafia-persian-russian';
import { findProjectScenario, projectScenarios } from '../../src/features/catalog/builtins';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  return [value, ...elements(value.props.children), ...elements(value.props.actions)];
}
function fieldControl(tree: ReactNode, label: string): ReactElement<Props> {
  const field = elements(tree).find((item) => item.props.label === label);
  if (!field || !isValidElement<Props>(field.props.children)) throw new Error(`Missing field ${label}`);
  return field.props.children;
}
const mounted: HookHarness<ReactNode>[] = [];
function mount(
  options: {
    favoriteId?: string;
    copyId?: string;
    groupId?: string;
    task?: 'distributor';
    initialScenarioKey?: string;
  } = {},
) {
  const navigate = vi.fn();
  const runner = new HookHarness<ReactNode>(() => SetupPage({ navigate, ...options }));
  mounted.push(runner);
  runner.render();
  return { runner, navigate };
}
beforeEach(() => {
  bridge.draft = null;
  bridge.draftKey = '';
  bridge.app = {
    store: {},
    session: { workspaceId: 'TEST_ONLY_workspace' },
    games: [],
    scenarios: [],
    groups: [],
    presets: [],
    saving: false,
    create: vi.fn(async () => ({ id: 'new-game' })),
    command: vi.fn(async (game) => game),
    saveDocument: vi.fn(async () => true),
    notify: vi.fn(),
    report: vi.fn(),
  };
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('scenario links into setup', () => {
  const action = (runner: HookHarness<ReactNode>, label: string) =>
    elements(runner.value).find((node) => node.props.children === label)!;

  it('prepares all fifteen seats from the exact three-Wolf scenario link', () => {
    mount({ initialScenarioKey: 'looney-werewolf-three-wolves@1.0.0' });
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'looney-werewolf-three-wolves@1.0.0',
      mode: 'standard',
      presetId: 'fifteen-three-wolves',
      counts: { werewolf: 3, seer: 1, villager: 11 },
    });
    expect(bridge.draft.value.players).toHaveLength(15);
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('prepares the exact six-player variant on a fresh draft without creating a game', () => {
    mount({ initialScenarioKey: 'mafia-play-jester6-any-vote@1.0.0' });
    expect(bridge.draftKey).toBe('draft.setup-v2.new');
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'mafia-play-jester6-any-vote@1.0.0',
      mode: 'standard',
      presetId: 'jester6',
      counts: { don: 1, doctor: 1, citizen: 3, jester: 1 },
    });
    expect(bridge.draft.value.players).toHaveLength(6);
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('preserves an existing draft until the requested scenario is explicitly used', async () => {
    const first = mount();
    fieldControl(first.runner.value, 'Game name').props.onChange({
      target: { value: 'TEST_ONLY retained names' },
    });
    const before = structuredClone(bridge.draft.value);
    const { runner, navigate } = mount({ initialScenarioKey: 'mafia-play-classic10@1.0.0' });
    expect(bridge.draft.value).toEqual(before);
    expect(action(runner, 'Create game').props.disabled).toBe(true);
    action(runner, 'Use this scenario').props.onClick();
    await runner.settle();
    expect(bridge.draft.value.players).toEqual(before.players);
    expect(bridge.draft.value.name).toBe(before.name);
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'mafia-play-classic10@1.0.0',
      mode: 'standard',
      presetId: 'classic10',
      counts: { don: 1, mafia: 2, doctor: 1, detective: 1, citizen: 5 },
    });
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/new');
  });

  it('keeps the roster size when the requested preset has a different size', async () => {
    mount();
    const before = structuredClone(bridge.draft.value.players);
    const { runner } = mount({ initialScenarioKey: 'mafia-play-jester6-night@1.0.0' });
    action(runner, 'Use this scenario').props.onClick();
    await runner.settle();
    expect(bridge.draft.value.players).toEqual(before);
    expect(bridge.draft.value.players).toHaveLength(10);
    expect(bridge.draft.value.scenarioKey).toBe('mafia-play-jester6-night@1.0.0');
    expect(bridge.draft.value.presetId).toBeNull();
    expect(action(runner, 'Create game').props.disabled).toBe(true);
  });

  it('can keep the earlier setup and clear the declined link after saving', async () => {
    mount();
    const before = structuredClone(bridge.draft.value);
    const { runner, navigate } = mount({ initialScenarioKey: 'mafia-play-dadestan10@1.0.0' });
    action(runner, 'Continue current setup').props.onClick();
    await runner.settle();
    expect(bridge.draft.value).toEqual(before);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/new');
    expect(elements(runner.value).some((node) => node.props.children === 'Use this scenario')).toBe(false);
  });

  it('keeps the requested review open if the earlier draft cannot finish saving', async () => {
    mount();
    const before = structuredClone(bridge.draft.value);
    bridge.draft.flush = vi.fn(async () => false);
    const { runner, navigate } = mount({ initialScenarioKey: 'mafia-play-dadestan10@1.0.0' });
    action(runner, 'Continue current setup').props.onClick();
    await runner.settle();
    expect(navigate).not.toHaveBeenCalled();
    expect(bridge.draft.value).toEqual(before);
    expect(action(runner, 'Create game').props.disabled).toBe(true);
  });

  it('does not create an unavailable or retired linked definition', () => {
    const { runner } = mount({ initialScenarioKey: 'moderator-workshop@1.0.0' });
    expect(bridge.draft.value.scenarioKey).toBe('custom-manual@1.0.0');
    expect(action(runner, 'Create game').props.disabled).toBe(true);
    expect(elements(runner.value).some((node) => node.props.children === 'Use this scenario')).toBe(false);
    expect(bridge.app.create).not.toHaveBeenCalled();
  });

  it('does not silently choose between bundled and personal definitions sharing a version', () => {
    bridge.app.scenarios = [
      {
        id: 'TEST_ONLY_alias',
        revision: 1,
        value: { ...mafiaPersianRussianBase, id: 'mafia-play-jester6-night', version: '1.0.0' },
      },
    ];
    const { runner } = mount({ initialScenarioKey: 'mafia-play-jester6-night@1.0.0' });
    expect(bridge.draft.value.scenarioKey).toBe('custom-manual@1.0.0');
    expect(action(runner, 'Create game').props.disabled).toBe(true);
    expect(elements(runner.value).some((node) => node.props.children === 'Use this scenario')).toBe(false);
    expect(bridge.app.create).not.toHaveBeenCalled();
  });

  it('refuses a late apply action while the saved draft is conflicted', () => {
    mount();
    const { runner } = mount({ initialScenarioKey: 'mafia-play-classic10@1.0.0' });
    const before = structuredClone(bridge.draft.value);
    bridge.draft.conflict = true;
    runner.render();
    expect(action(runner, 'Use this scenario').props.disabled).toBe(true);
    action(runner, 'Use this scenario').props.onClick();
    runner.render();
    expect(bridge.draft.value).toEqual(before);
    expect(action(runner, 'Create game').props.disabled).toBe(true);
  });
});

describe('saved group setup flow', () => {
  const savedGroup = (id = 'TEST_ONLY_group', count = 9) => ({
    id,
    revision: 3,
    value: {
      id,
      name: `TEST_ONLY group ${id}`,
      players: Array.from({ length: count }, (_, index) => ({
        id: `${id}_player_${index + 1}`,
        name: index < 2 ? 'TEST_ONLY same name' : `TEST_ONLY name ${index + 1}`,
      })),
    },
  });
  const createButton = (tree: ReactNode) =>
    elements(tree).find((node) => node.props.children === 'Create game')!;
  const chooseRussian = (runner: HookHarness<ReactNode>) => {
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'mafia-persian-russian-base@1.0.0' },
    });
    runner.render();
  };

  it('opens group setup from its card without creating a game or changing the group', () => {
    const group = savedGroup('TEST_ONLY_group:one');
    const before = structuredClone(group);
    bridge.app.groups = [group];
    const navigate = vi.fn();
    const runner = new HookHarness<ReactNode>(() => GroupsPage({ navigate }));
    mounted.push(runner);
    runner.render();
    const action = elements(runner.value).find((node) => node.props.children === 'Set up game')!;
    expect(action.props.disabled).toBe(false);
    action.props.onClick();
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/new?group=TEST_ONLY_group%3Aone');
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(bridge.app.saveDocument).not.toHaveBeenCalled();
    expect(group).toEqual(before);
  });

  it('clones group names and distinct IDs and requires an explicit scenario choice', async () => {
    const group = savedGroup();
    bridge.app.groups = [group];
    const { runner } = mount({ groupId: group.id });
    expect(bridge.draftKey).toBe(`draft.setup-v2.group.${group.id}`);
    expect(bridge.draft.value).toMatchObject({
      name: group.value.name,
      groupId: group.id,
      groupName: group.value.name,
      groupScenarioChosen: false,
      scenarioKey: 'custom-manual@1.0.0',
    });
    expect(bridge.draft.value.players).toEqual(group.value.players);
    expect(bridge.draft.value.players).not.toBe(group.value.players);
    expect(bridge.draft.value.players[0]).not.toBe(group.value.players[0]);
    expect(new Set(bridge.draft.value.players.map((player: { id: string }) => player.id)).size).toBe(9);
    expect(createButton(runner.value).props.disabled).toBe(true);
    createButton(runner.value).props.onClick();
    await runner.settle();
    expect(bridge.app.create).not.toHaveBeenCalled();

    fieldControl(runner.value, 'Saved group').props.onChange({ target: { value: group.id } });
    runner.render();
    expect(bridge.draft.value.groupScenarioChosen).toBe(false);
    expect(createButton(runner.value).props.disabled).toBe(true);
  });

  it('keeps the entire named roster when choosing a matching scenario preset', async () => {
    const group = savedGroup();
    const before = structuredClone(group);
    bridge.app.groups = [group];
    const { runner, navigate } = mount({ groupId: group.id });
    chooseRussian(runner);
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'mafia-persian-russian-base@1.0.0',
      mode: 'standard',
      presetId: 'russian-9',
      counts: { mafia: 3, citizen: 6 },
      groupScenarioChosen: true,
      players: group.value.players,
    });
    expect(createButton(runner.value).props.disabled).toBe(false);
    createButton(runner.value).props.onClick();
    await runner.settle();
    const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(submitted.players).toEqual(group.value.players);
    expect(submitted.scenario).toEqual(mafiaPersianRussianBase);
    expect(submitted.presetId).toBe('russian-9');
    expect(group).toEqual(before);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/new-game');
  });

  it.each(['once', 'unlimited'])(
    'keeps all ten group members and the exact Negotiation %s table through creation',
    async (mode) => {
      const group = savedGroup(`TEST_ONLY_negotiation_${mode}`, 10);
      const before = structuredClone(group);
      bridge.app.groups = [group];
      const { runner, navigate } = mount({ groupId: group.id });
      const key = `mafia-play-negotiation10-${mode}@1.0.0`;
      fieldControl(runner.value, 'Scenario').props.onChange({ target: { value: key } });
      runner.render();
      expect(bridge.draft.value).toMatchObject({
        scenarioKey: key,
        mode: 'standard',
        presetId: 'negotiation10',
        groupScenarioChosen: true,
        players: before.value.players,
        counts: {
          boss: 1,
          negotiator: 1,
          mafia: 1,
          doctor: 1,
          detective: 1,
          sniper: 1,
          armored: 1,
          reporter: 1,
          citizen: 2,
        },
      });
      expect(createButton(runner.value).props.disabled).toBe(false);
      createButton(runner.value).props.onClick();
      await runner.settle();
      const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(submitted.players).toEqual(before.value.players);
      expect(submitted.scenario).toMatchObject({
        id: `mafia-play-negotiation10-${mode}`,
        version: '1.0.0',
        execution: 'manual',
        provenance: { unresolved: [] },
      });
      expect(submitted.scenario.guide.sections).toHaveLength(24);
      expect(submitted.presetId).toBe('negotiation10');
      expect(group).toEqual(before);
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/new-game');
    },
  );

  it('refuses mismatching presets and favorites even through captured handlers without losing names', () => {
    const group = savedGroup();
    bridge.app.groups = [group];
    bridge.app.presets = [
      {
        id: 'TEST_ONLY_favorite_seven',
        revision: 2,
        value: {
          id: 'TEST_ONLY_favorite_seven',
          name: 'TEST_ONLY seven-player deck',
          scenarioId: 'mafia-persian-russian-base',
          scenarioVersion: '1.0.0',
          playerCount: 7,
          roleCounts: { mafia: 2, citizen: 5 },
        },
      },
    ];
    const { runner } = mount({ groupId: group.id });
    chooseRussian(runner);
    const before = structuredClone(bridge.draft.value);
    const sixPreset = elements(runner.value).find((node) => node.key === 'russian-6')!;
    expect(sixPreset.props.disabled).toBe(true);
    sixPreset.props.onClick();
    runner.render();
    expect(bridge.draft.value).toEqual(before);
    for (const label of ['Start from a saved composition', 'Favorite composition']) {
      const control = fieldControl(runner.value, label);
      expect(
        elements(control.props.children).find((node) => node.props.value === 'TEST_ONLY_favorite_seven')!
          .props.disabled,
      ).toBe(true);
      control.props.onChange({ target: { value: 'TEST_ONLY_favorite_seven' } });
      runner.render();
      expect(bridge.draft.value).toEqual(before);
    }
    expect(group.value.players).toEqual(before.players);
  });

  it('accepts a same-size saved group in Standard and refuses a different-size group', () => {
    const matching = savedGroup('TEST_ONLY_matching', 10);
    const wrongSize = savedGroup('TEST_ONLY_wrong_size', 9);
    bridge.app.groups = [matching, wrongSize];
    const { runner } = mount();
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'plotkin-werewolf-base@1.0.0' },
    });
    runner.render();
    const before = structuredClone(bridge.draft.value);
    let control = fieldControl(runner.value, 'Saved group');
    expect(control.props.disabled).toBe(false);
    expect(
      elements(control.props.children).find((node) => node.props.value === wrongSize.id)!.props.disabled,
    ).toBe(true);
    control.props.onChange({ target: { value: wrongSize.id } });
    runner.render();
    expect(bridge.draft.value).toEqual(before);
    control = fieldControl(runner.value, 'Saved group');
    control.props.onChange({ target: { value: matching.id } });
    runner.render();
    expect(bridge.draft.value.players).toEqual(matching.value.players);
    expect(bridge.draft.value.players).not.toBe(matching.value.players);
    expect(bridge.draft.value.players[0]).not.toBe(matching.value.players[0]);
    expect(bridge.draft.value).toMatchObject({
      mode: 'standard',
      presetId: before.presetId,
      counts: before.counts,
      scenarioKey: before.scenarioKey,
      groupId: matching.id,
      groupScenarioChosen: true,
    });
    expect(createButton(runner.value).props.disabled).toBe(false);
    bridge.draft.value.players[0].name = 'TEST_ONLY local edit';
    expect(matching.value.players[0].name).toBe('TEST_ONLY same name');
  });

  it.each(['changed', 'deleted'] as const)(
    'retains the loaded captured group draft when its source is %s',
    (change) => {
      const group = savedGroup();
      bridge.app.groups = [group];
      const { runner } = mount({ groupId: group.id });
      chooseRussian(runner);
      bridge.draft.value.players.reverse();
      bridge.draft.value.name = 'TEST_ONLY edited setup';
      bridge.draft.value.method = 'ordered';
      const captured = structuredClone(bridge.draft.value);
      bridge.app.groups =
        change === 'deleted' ? [] : [{ ...savedGroup(group.id, 6), revision: group.revision + 1 }];
      runner.render();
      expect(bridge.draft.value).toEqual(captured);
      expect(createButton(runner.value).props.disabled).toBe(false);
      runner.unmount();
      const reopened = mount({ groupId: group.id });
      expect(bridge.draft.value).toEqual(captured);
      expect(createButton(reopened.runner.value).props.disabled).toBe(false);
    },
  );

  it.each(['route', 'workspace', 'unmount'] as const)(
    'ignores a late group-draft flush after a %s boundary',
    async (boundary) => {
      const first = savedGroup('TEST_ONLY_first'),
        second = savedGroup('TEST_ONLY_second');
      bridge.app.groups = [first, second];
      const options = { groupId: first.id };
      const { runner, navigate } = mount(options);
      chooseRussian(runner);
      const oldDraft = bridge.draft;
      let release!: (ok: boolean) => void;
      oldDraft.flush = vi.fn(() => new Promise<boolean>((resolve) => (release = resolve)));
      createButton(runner.value).props.onClick();
      await runner.settle(2);
      expect(oldDraft.flush).toHaveBeenCalledOnce();
      if (boundary === 'route') options.groupId = second.id;
      if (boundary === 'workspace')
        bridge.app = {
          ...bridge.app,
          store: {},
          session: { workspaceId: 'TEST_ONLY_next_workspace' },
        };
      if (boundary === 'unmount') runner.unmount();
      else {
        bridge.draft = null;
        runner.render();
      }
      const destination = bridge.draft,
        before = structuredClone(destination.value);
      release(true);
      await runner.settle();
      expect(bridge.app.create).not.toHaveBeenCalled();
      expect(bridge.app.command).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
      expect(destination.value).toEqual(before);
      expect(destination.value.groupId).toBe(boundary === 'route' ? second.id : first.id);
    },
  );

  it('blocks a missing requested group instead of creating a generic replacement', async () => {
    const { runner, navigate } = mount({ groupId: 'TEST_ONLY_missing_group' });
    expect(createButton(runner.value).props.disabled).toBe(true);
    createButton(runner.value).props.onClick();
    await runner.settle();
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('game setup interaction flow', () => {
  const favorite = () => ({
    id: 'favorite-seven',
    revision: 4,
    value: {
      id: 'favorite-seven',
      name: 'Saved seven',
      scenarioId: 'custom-manual',
      scenarioVersion: '1.0.0',
      playerCount: 7,
      roleCounts: { citizen: 5, mafia: 2, independent: 0 },
    },
  });

  it('opens the exact favorite selected in Groups and saves edits with its captured revision', async () => {
    bridge.app.presets = [favorite()];
    const { runner } = mount({ favoriteId: 'favorite-seven' });
    expect(bridge.draft.value).toMatchObject({
      name: 'Saved seven',
      favoriteId: 'favorite-seven',
      favoriteRevision: 4,
      scenarioKey: 'custom-manual@1.0.0',
    });
    expect(bridge.draft.value.players).toHaveLength(7);
    expect(bridge.draft.value.counts).toEqual({ citizen: 5, mafia: 2, independent: 0 });
    bridge.draft.value.name = 'Edited seven';
    runner.render();
    elements(runner.value)
      .find((element) => element.props.children === 'Update this composition')!
      .props.onClick();
    await runner.settle();
    expect(bridge.app.saveDocument).toHaveBeenCalledExactlyOnceWith(
      'presets',
      'favorite-seven',
      { ...favorite().value, name: 'Edited seven' },
      4,
    );
    expect(bridge.draft.value.favoriteRevision).toBe(5);
    expect(bridge.draft.value.favoriteId).toBe('favorite-seven');
  });

  it('retains edited favorite data after refresh and refuses to overwrite a newer revision', async () => {
    bridge.app.presets = [favorite()];
    const { runner } = mount({ favoriteId: 'favorite-seven' });
    bridge.draft.value.name = 'Unsaved local name';
    bridge.draft.value.counts = { citizen: 4, mafia: 2, independent: 1 };
    bridge.app.presets = [
      { ...favorite(), revision: 5, value: { ...favorite().value, name: 'Other tab name' } },
    ];
    runner.render();
    expect(bridge.draft.value.name).toBe('Unsaved local name');
    expect(bridge.draft.value.counts.independent).toBe(1);
    expect(bridge.draft.value.favoriteRevision).toBe(4);
    expect(
      elements(runner.value).find((element) => element.props.children === 'Update this composition')!.props
        .disabled,
    ).toBe(true);
    elements(runner.value)
      .find((element) => element.props.children === 'Replace with stored version')!
      .props.onClick();
    await runner.settle();
    expect(bridge.draft.reload).toHaveBeenCalledOnce();
    expect(bridge.draft.value.name).toBe('Other tab name');
    expect(bridge.draft.value.favoriteRevision).toBe(5);
  });

  it('keeps the captured favorite revision and edited text when a durable save fails', async () => {
    bridge.app.presets = [favorite()];
    bridge.app.saveDocument = vi.fn(async () => false);
    const { runner } = mount({ favoriteId: 'favorite-seven' });
    bridge.draft.value.name = 'Keep this edit';
    runner.render();
    elements(runner.value)
      .find((element) => element.props.children === 'Update this composition')!
      .props.onClick();
    await runner.settle();
    expect(bridge.draft.value.name).toBe('Keep this edit');
    expect(bridge.draft.value.favoriteRevision).toBe(4);
    expect(bridge.app.notify).not.toHaveBeenCalled();
  });

  it('blocks an absent scenario version instead of using the manual fallback for a favorite', () => {
    bridge.app.presets = [
      {
        ...favorite(),
        value: { ...favorite().value, scenarioId: 'not-installed', scenarioVersion: '9.0.0' },
      },
    ];
    const { runner } = mount({ favoriteId: 'favorite-seven' });
    expect(bridge.draft.value.scenarioKey).toBe('not-installed@9.0.0');
    expect(
      elements(runner.value).find((element) => element.props.children === 'Create game')!.props.disabled,
    ).toBe(true);
    expect(bridge.app.create).not.toHaveBeenCalled();
  });

  it('offers no development exercise in a fresh game or the bundled catalog', () => {
    const { runner } = mount();
    const options = elements(fieldControl(runner.value, 'Scenario').props.children);
    expect(options.map((option) => option.props.value)).toEqual([
      'custom-manual@1.0.0',
      'plotkin-werewolf-base@1.0.0',
      'looney-werewolf-base@1.0.0',
      'looney-werewolf-three-wolves@1.0.0',
      'mafia-persian-russian-base@1.0.0',
      'mafia-play-classic10@1.0.0',
      'mafia-play-jester6-night@1.0.0',
      'mafia-play-jester6-any-vote@1.0.0',
      'mafia-play-dadestan10@1.0.0',
      'mafia-play-negotiation10-once@1.0.0',
      'mafia-play-negotiation10-unlimited@1.0.0',
    ]);
    expect(projectScenarios.some((scenario) => scenario.id === 'moderator-workshop')).toBe(false);
  });

  it('offers the sourced manual profile and sends its complete guide with the chosen preset', async () => {
    const { runner, navigate } = mount();
    const playerIds = bridge.draft.value.players.map((player: { id: string }) => player.id);
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'plotkin-werewolf-base@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'plotkin-werewolf-base@1.0.0',
      mode: 'standard',
      presetId: 'base-10',
      counts: { werewolf: 2, seer: 1, villager: 7 },
    });
    expect(bridge.draft.value.players.map((player: { id: string }) => player.id)).toEqual(playerIds);
    const create = elements(runner.value).find((element) => element.props.children === 'Create game')!;
    expect(create.props.disabled).toBe(false);
    create.props.onClick();
    await runner.settle();
    const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(submitted.scenario).toMatchObject({ id: 'plotkin-werewolf-base', execution: 'manual' });
    expect(submitted.scenario.guide.sections).toHaveLength(13);
    expect(submitted.players).toHaveLength(10);
    expect(submitted.scenario.roles.map((role: { id: string }) => role.id)).not.toContain('moderator');
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/new-game');
  });

  it('creates the Classic ten-player table with its exact owner rules and retained roster', async () => {
    const { runner } = mount();
    const players = structuredClone(bridge.draft.value.players);
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'mafia-play-classic10@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'mafia-play-classic10@1.0.0',
      mode: 'standard',
      presetId: 'classic10',
      counts: { don: 1, mafia: 2, doctor: 1, detective: 1, citizen: 5 },
      players,
    });
    const create = elements(runner.value).find((element) => element.props.children === 'Create game')!;
    expect(create.props.disabled).toBe(false);
    create.props.onClick();
    await runner.settle();
    const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(submitted.scenario).toMatchObject({
      id: 'mafia-play-classic10',
      version: '1.0.0',
      execution: 'manual',
      initialPhaseId: 'intro-day',
      winRules: [],
    });
    expect(submitted.scenario.guide.sections).toHaveLength(22);
    expect(submitted.players).toEqual(players);
  });

  it('pins the selected Dadsetan table and first-day window with the retained players', async () => {
    const { runner } = mount();
    const players = structuredClone(bridge.draft.value.players);
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'mafia-play-dadestan10@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'mafia-play-dadestan10@1.0.0',
      mode: 'standard',
      presetId: 'dadestan10',
      counts: {
        boss: 1,
        destroyer: 1,
        trickster: 1,
        detective: 1,
        guardian: 1,
        sniper: 1,
        doctor: 1,
        prosecutor: 1,
        citizen: 2,
      },
      players,
    });
    const create = elements(runner.value).find((element) => element.props.children === 'Create game')!;
    expect(create.props.disabled).toBe(false);
    create.props.onClick();
    await runner.settle();
    const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(submitted.scenario).toMatchObject({
      id: 'mafia-play-dadestan10',
      version: '1.0.0',
      execution: 'manual',
      initialPhaseId: 'intro-day',
      winRules: [],
    });
    expect(submitted.scenario.guide.sections).toHaveLength(22);
    expect(
      submitted.scenario.phases.find((phase: { id: string }) => phase.id === 'recognition').transitions[0].to,
    ).toBe('first-day');
    expect(
      submitted.scenario.roles.find((role: { id: string }) => role.id === 'prosecutor').description.en,
    ).toContain('one other living player or pass');
    expect(submitted.players).toEqual(players);
  });

  it.each(['night', 'any-vote'])(
    'pins the Jester %s choice when creating a six-player game',
    async (variant) => {
      const { runner } = mount();
      fieldControl(runner.value, 'Player count').props.onChange({ target: { value: '6' } });
      runner.render();
      const players = structuredClone(bridge.draft.value.players);
      fieldControl(runner.value, 'Scenario').props.onChange({
        target: { value: `mafia-play-jester6-${variant}@1.0.0` },
      });
      runner.render();
      expect(bridge.draft.value).toMatchObject({
        scenarioKey: `mafia-play-jester6-${variant}@1.0.0`,
        mode: 'standard',
        presetId: 'jester6',
        counts: { don: 1, doctor: 1, citizen: 3, jester: 1 },
        players,
      });
      const create = elements(runner.value).find((element) => element.props.children === 'Create game')!;
      expect(create.props.disabled).toBe(false);
      create.props.onClick();
      await runner.settle();
      const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(submitted.scenario.id).toBe(`mafia-play-jester6-${variant}`);
      expect(submitted.scenario.guide.sections).toHaveLength(16);
      expect(
        submitted.scenario.phases.find((phase: { id: string }) => phase.id === 'night').wakeOrder,
      ).toEqual(variant === 'night' ? ['don', 'jester', 'doctor'] : ['don', 'doctor']);
      expect(submitted.players).toEqual(players);
    },
  );

  it('creates the distinct Looney manual profile with an app-example deck and its saved guide', async () => {
    const { runner, navigate } = mount();
    fieldControl(runner.value, 'Player count').props.onChange({ target: { value: '9' } });
    runner.render();
    const playerIds = bridge.draft.value.players.map((player: { id: string }) => player.id);
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'looney-werewolf-base@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'looney-werewolf-base@1.0.0',
      mode: 'standard',
      presetId: 'example-9',
      counts: { werewolf: 2, seer: 1, villager: 6 },
    });
    expect(bridge.draft.value.players.map((player: { id: string }) => player.id)).toEqual(playerIds);
    const create = elements(runner.value).find((element) => element.props.children === 'Create game')!;
    expect(create.props.disabled).toBe(false);
    create.props.onClick();
    await runner.settle();
    const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(submitted.scenario).toMatchObject({ id: 'looney-werewolf-base', execution: 'manual' });
    expect(submitted.scenario.guide).toEqual(looneyWerewolfBase.guide);
    expect(submitted.scenario.guide.title.en).toContain('Looney');
    expect(submitted.scenario.roles.map((role: { id: string }) => role.id)).not.toContain('moderator');
    expect(submitted.players).toHaveLength(9);
    expect(submitted.presetId).toBe('example-9');
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/new-game');
  });

  it('keeps fifteen names and pins the separate three-Wolf Looney guide', async () => {
    const { runner, navigate } = mount();
    fieldControl(runner.value, 'Player count').props.onChange({ target: { value: '15' } });
    runner.render();
    bridge.draft.value.players = bridge.draft.value.players.map((player: { id: string }, index: number) => ({
      ...player,
      name: `TEST_ONLY Looney seat ${index + 1}`,
    }));
    const players = structuredClone(bridge.draft.value.players);
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'looney-werewolf-three-wolves@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'looney-werewolf-three-wolves@1.0.0',
      mode: 'standard',
      presetId: 'fifteen-three-wolves',
      counts: { werewolf: 3, seer: 1, villager: 11 },
      players,
    });
    const create = elements(runner.value).find((element) => element.props.children === 'Create game')!;
    expect(create.props.disabled).toBe(false);
    create.props.onClick();
    await runner.settle();
    const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(submitted.scenario).toEqual(looneyWerewolfThreeWolves);
    expect(submitted.scenario.guide).not.toEqual(looneyWerewolfBase.guide);
    expect(submitted.scenario.roles.map((role: { id: string }) => role.id)).not.toContain('moderator');
    expect(submitted.players).toEqual(players);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/new-game');
  });

  it('creates Russian play with an exact one-third preset and its separate manual guide', async () => {
    const { runner, navigate } = mount();
    fieldControl(runner.value, 'Player count').props.onChange({ target: { value: '9' } });
    runner.render();
    const playerIds = bridge.draft.value.players.map((player: { id: string }) => player.id);
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'mafia-persian-russian-base@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value).toMatchObject({
      scenarioKey: 'mafia-persian-russian-base@1.0.0',
      mode: 'standard',
      presetId: 'russian-9',
      counts: { mafia: 3, citizen: 6 },
    });
    expect(bridge.draft.value.players.map((player: { id: string }) => player.id)).toEqual(playerIds);
    const create = elements(runner.value).find((element) => element.props.children === 'Create game')!;
    expect(create.props.disabled).toBe(false);
    create.props.onClick();
    await runner.settle();
    const submitted = (bridge.app.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(submitted.scenario).toMatchObject({ id: 'mafia-persian-russian-base', execution: 'manual' });
    expect(submitted.scenario.guide).toEqual(mafiaPersianRussianBase.guide);
    expect(submitted.scenario.phases.map((phase: { kind: string }) => phase.kind)).not.toContain('night');
    expect(submitted.scenario.roles).toHaveLength(2);
    expect(submitted.players).toHaveLength(9);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/new-game');
  });

  it('retains the exact retired scenario, roster and deck when restoring an existing draft', () => {
    const { runner } = mount();
    const players = bridge.draft.value.players.map((player: { id: string; name: string }, index: number) => ({
      ...player,
      name: `Saved player ${index + 1}`,
    }));
    const restored = {
      ...bridge.draft.value,
      name: 'Saved workshop session',
      scenarioKey: 'moderator-workshop@1.0.0',
      mode: 'standard',
      presetId: 'practice-10',
      players,
      counts: { attacker: 1, investigator: 1, mafia: 2, citizen: 6 },
    };
    bridge.draft.value = restored;
    runner.render();
    expect(bridge.draft.value).toEqual(restored);
    expect(elements(runner.value).find((item) => item.type === RolePicker)?.props.scenario).toBe(
      workshopScenario,
    );
    expect(elements(runner.value).find((item) => item.props.children === 'Create game')?.props.disabled).toBe(
      false,
    );
    expect(findProjectScenario('project:moderator-workshop@1.0.0')).toBe(workshopScenario);
  });

  it('applies a favorite as a complete matching deck while keeping existing player names', () => {
    bridge.app.presets = [
      {
        id: 'seven',
        revision: 3,
        value: {
          name: 'Seven-player custom deck',
          scenarioId: 'custom-manual',
          scenarioVersion: '1.0.0',
          playerCount: 7,
          roleCounts: { citizen: 5, mafia: 2, independent: 0 },
        },
      },
    ];
    const { runner } = mount();
    bridge.draft.value.players[0].name = 'Sara';
    const originalIds = bridge.draft.value.players.map((p: { id: string }) => p.id);
    fieldControl(runner.value, 'Favorite composition').props.onChange({ target: { value: 'seven' } });
    runner.render();
    expect(bridge.draft.value.players).toHaveLength(7);
    expect(bridge.draft.value.players[0].name).toBe('Sara');
    expect(bridge.draft.value.players.map((p: { id: string }) => p.id)).toEqual(originalIds.slice(0, 7));
    expect(bridge.draft.value.counts).toEqual({ citizen: 5, mafia: 2, independent: 0 });
    expect(elements(runner.value).find((x) => x.props.children === 'Create game')?.props.disabled).toBe(
      false,
    );
  });

  it('opens the created moderator page only after draft persistence and role allocation', async () => {
    const order: string[] = [];
    bridge.app.create = vi.fn(async (input) => {
      order.push('create');
      return { id: 'game-created', ...input };
    });
    bridge.app.command = vi.fn(async (game) => {
      order.push('allocation');
      return game;
    });
    const { runner, navigate } = mount();
    bridge.draft.flush = vi.fn(async () => {
      order.push('flush');
      return true;
    });
    const action = elements(runner.value).find((x) => x.props.children === 'Create game')!;
    expect(action.props.disabled).toBe(false);
    action.props.onClick();
    await runner.settle();
    expect(order).toEqual(['flush', 'create', 'allocation']);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/game-created');
    const call = (bridge.app.command as ReturnType<typeof vi.fn>).mock.calls[0][1];
    expect(call.type).toBe('set-allocation');
    expect(call.allocation).toHaveLength(10);
    expect(call.allocation.filter((x: { roleId: string }) => x.roleId === 'mafia')).toHaveLength(3);
  });

  it('keeps the user in setup if the durable draft cannot be committed', async () => {
    const { runner, navigate } = mount();
    bridge.draft.flush = vi.fn(async () => false);
    elements(runner.value)
      .find((x) => x.props.children === 'Create game')!
      .props.onClick();
    await runner.settle();
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('applies a visible scenario preset, preserves names, and unlocks only on customization', () => {
    bridge.app.scenarios = [{ id: 'saved-teaching-definition', value: workshopScenario }];
    const { runner } = mount();
    bridge.draft.value.players[0].name = 'Sara';
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'moderator-workshop@1.0.0' },
    });
    runner.render();
    const preset = elements(runner.value).find(
      (item) => item.props['aria-label'] === '7-player teaching exercise',
    )!;
    expect(preset.type).toBe('button');
    preset.props.onClick();
    runner.render();

    expect(bridge.draft.value.players).toHaveLength(7);
    expect(bridge.draft.value.players[0].name).toBe('Sara');
    expect(bridge.draft.value.mode).toBe('standard');
    expect(bridge.draft.value.presetId).toBe('practice-7');
    expect(bridge.draft.value.counts).toEqual({ attacker: 1, investigator: 1, mafia: 1, citizen: 4 });
    expect(fieldControl(runner.value, 'Player count').props.disabled).toBe(true);
    expect(elements(runner.value).find((item) => item.type === RolePicker)?.props.locked).toBe(true);
    expect(elements(runner.value).find((x) => x.props.children === 'Create game')?.props.disabled).toBe(
      false,
    );

    elements(runner.value)
      .find((item) => item.props.children === 'Customize this composition')!
      .props.onClick();
    runner.render();
    expect(bridge.draft.value.mode).toBe('custom');
    expect(bridge.draft.value.presetId).toBeNull();
    expect(fieldControl(runner.value, 'Player count').props.disabled).toBe(false);
    expect(elements(runner.value).find((item) => item.type === RolePicker)?.props.locked).toBe(false);
    expect(bridge.draft.value.counts).toEqual({ attacker: 1, investigator: 1, mafia: 1, citizen: 4 });

    fieldControl(runner.value, 'Game mode').props.onChange({ target: { value: 'standard' } });
    runner.render();
    expect(bridge.draft.value.mode).toBe('standard');
    expect(bridge.draft.value.presetId).toBe('practice-7');
    expect(elements(runner.value).find((x) => x.props.children === 'Create game')?.props.disabled).toBe(
      false,
    );
  });

  it('keeps creation blocked until a role-picker edit restores one card per player', () => {
    const { runner } = mount();
    let picker = elements(runner.value).find((item) => item.type === RolePicker)!;
    expect(picker.props.scenario.roles.map((role: { id: string }) => role.id)).toEqual([
      'citizen',
      'mafia',
      'independent',
    ]);
    picker.props.onChange('mafia', 4);
    runner.render();
    expect(elements(runner.value).find((x) => x.props.children === 'Create game')?.props.disabled).toBe(true);
    picker = elements(runner.value).find((item) => item.type === RolePicker)!;
    picker.props.onChange('citizen', 6);
    runner.render();
    expect(elements(runner.value).find((x) => x.props.children === 'Create game')?.props.disabled).toBe(
      false,
    );
    expect(bridge.draft.value.counts).toEqual({ citizen: 6, mafia: 4, independent: 0 });
  });

  it('selects an exact-size scenario preset without trimming names when no preset matches', () => {
    bridge.app.scenarios = [{ id: 'saved-teaching-definition', value: workshopScenario }];
    const { runner } = mount();
    bridge.draft.value.players[0].name = 'Sara';
    const originalPlayers = bridge.draft.value.players.map((player: { id: string; name: string }) => ({
      ...player,
    }));
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'moderator-workshop@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value.scenarioKey).toBe('moderator-workshop@1.0.0');
    expect(bridge.draft.value.mode).toBe('standard');
    expect(bridge.draft.value.presetId).toBe('practice-10');
    expect(bridge.draft.value.players).toEqual(originalPlayers);
    expect(bridge.draft.value.counts).toEqual({ attacker: 1, investigator: 1, mafia: 2, citizen: 6 });
    expect(
      elements(runner.value).find((item) => item.props['aria-label'] === '10-player teaching exercise')
        ?.props['aria-pressed'],
    ).toBe(true);
    expect(elements(runner.value).find((x) => x.props.children === 'Create game')?.props.disabled).toBe(
      false,
    );

    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'custom-manual@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value.mode).toBe('custom');
    fieldControl(runner.value, 'Player count').props.onChange({ target: { value: '13' } });
    runner.render();
    bridge.draft.value.players[12].name = 'Last named player';
    fieldControl(runner.value, 'Scenario').props.onChange({
      target: { value: 'moderator-workshop@1.0.0' },
    });
    runner.render();
    expect(bridge.draft.value.mode).toBe('custom');
    expect(bridge.draft.value.presetId).toBeNull();
    expect(bridge.draft.value.players).toHaveLength(13);
    expect(bridge.draft.value.players[12].name).toBe('Last named player');
    expect(bridge.draft.value.players.slice(0, 10)).toEqual(originalPlayers);
  });
});
