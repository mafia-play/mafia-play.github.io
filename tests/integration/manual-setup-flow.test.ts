import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import {
  createGame,
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  validateScenario,
} from '../../src/domain';
import type { CreateGameInput, GameCommand, GameEvent, GameState } from '../../src/domain';
import { syntheticScenario } from '../domain/fixtures';
import { collidingOriginScenario, originScenario } from '../domain/composition-origin-fixtures';
import { SetupPage } from '../../src/features/SetupPage';
import { ManualAssignmentEditor } from '../../src/features/setup/ManualAssignmentEditor';
import { RoleAbilityPreview } from '../../src/features/setup/RoleAbilityPreview';
import { RolePicker } from '../../src/features/setup/RolePicker';
import { Button } from '../../src/ui/components';
import { validSetupDraft, type SetupDraft } from '../../src/features/setup/setupRecovery';
import {
  mafiaPlayNegotiation10Once,
  mafiaPlayNegotiation10Unlimited,
} from '../../src/data/scenarios/mafia-play-negotiation10';

const bridge = vi.hoisted(() => ({
  app: {} as Record<string, any>,
  draft: null as any,
  serial: 0,
  game: null as GameState | null,
  events: [] as GameEvent[],
  operations: [] as string[],
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/app/useDraft', () => ({ useDraft: () => bridge.draft }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: 'en', usageMode: 'expert' },
    t: (_fa: string, en: string) => en,
    n: String,
  }),
}));
vi.mock('../../src/app/utilities', async () => ({
  ...(await vi.importActual<typeof import('../../src/app/utilities')>('../../src/app/utilities')),
  newId: (prefix: string) => `TEST_ONLY_${prefix}_${++bridge.serial}`,
}));

type Props = Record<string, any>;
type Page = HookHarness<ReactNode>;
type CreateInput = Pick<CreateGameInput, 'name' | 'scenario' | 'mode' | 'presetId' | 'players' | 'seats'>;
const mounted: Page[] = [];

function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value)
    ? [value, ...elements(value.props.children), ...elements(value.props.actions)]
    : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ').replace(/\s+/gu, ' ').trim();
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function button(tree: ReactNode, label: string): ReactElement<Props> {
  const result = elements(tree).find(
    (node) => (node.type === Button || node.type === 'button') && text(node) === label,
  );
  if (!result) throw new Error(`TEST_ONLY missing button ${label}`);
  return result;
}
function field(tree: ReactNode, label: string): ReactElement<Props> {
  const parent = elements(tree).find((node) => node.props.label === label);
  const result =
    parent && elements(parent.props.children).find((node) => ['input', 'select'].includes(String(node.type)));
  if (!result) throw new Error(`TEST_ONLY missing field ${label}`);
  return result;
}
function child(tree: ReactNode, component: unknown): ReactElement<Props> {
  const result = elements(tree).find((node) => node.type === component);
  if (!result) throw new Error('TEST_ONLY missing expected component');
  return result;
}
function mount() {
  const navigate = vi.fn();
  const runner = new HookHarness<ReactNode>(() => SetupPage({ navigate }));
  mounted.push(runner);
  runner.render();
  return { runner, navigate };
}
function change(runner: Page, label: string, value: string) {
  field(runner.value, label).props.onChange({ target: { value } });
  runner.render();
}
function editor(runner: Page) {
  const props = child(runner.value, ManualAssignmentEditor).props as Parameters<
    typeof ManualAssignmentEditor
  >[0];
  return { props, tree: ManualAssignmentEditor(props) };
}
function chooseRole(runner: Page, playerId: string, roleId: string) {
  const view = editor(runner);
  const index = view.props.players.findIndex((player) => player.id === playerId);
  const player = view.props.players[index];
  const control = elements(view.tree).find(
    (node) => node.props['aria-label'] === `Role for ${player.name} (seat ${index + 1})`,
  );
  if (!control) throw new Error('TEST_ONLY missing player role select');
  control.props.onChange({ target: { value: roleId } });
  runner.render();
}
function fill(runner: Page) {
  button(editor(runner).tree, 'Fill empty seats from remaining cards').props.onClick();
  runner.render();
}
function manual(runner: Page) {
  change(runner, 'Dealing method', 'manual');
}
function selectedObserver(runner: Page) {
  manual(runner);
  chooseRole(runner, 'p3', 'observer');
  fill(runner);
}
function hold<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

beforeEach(() => {
  bridge.serial = 0;
  bridge.game = null;
  bridge.events = [];
  bridge.operations = [];
  const scenario = syntheticScenario();
  const draft: SetupDraft = {
    name: 'TEST_ONLY manual setup',
    scenarioKey: 'fixture@1.0.0',
    mode: 'standard',
    presetId: 'four',
    players: [
      { id: 'p1', name: 'TEST_ONLY same name' },
      { id: 'p2', name: 'TEST_ONLY same name' },
      { id: 'p3', name: 'TEST_ONLY chosen player' },
      { id: 'p4', name: 'TEST_ONLY other player' },
    ],
    counts: { observer: 1, ordinary: 2, opponent: 1 },
    method: 'random',
  };
  bridge.draft = {
    value: draft,
    ready: true,
    conflict: false,
    pending: false,
    update: vi.fn((value: SetupDraft) => {
      bridge.draft.value = value;
    }),
    flush: vi.fn(async () => {
      bridge.operations.push('flush');
      return true;
    }),
    reload: vi.fn(async () => ({ ready: true, conflict: false, value: bridge.draft.value })),
  };
  bridge.app = {
    store: {},
    session: { workspaceId: 'TEST_ONLY_workspace' },
    saving: false,
    games: [],
    scenarios: [{ id: 'fixture', revision: 1, value: scenario }],
    groups: [],
    presets: [],
    notify: vi.fn(),
    report: vi.fn(),
    saveDocument: vi.fn(),
    create: vi.fn(async (input: CreateInput) => {
      bridge.operations.push('create');
      const result = createGame({
        ...input,
        id: 'TEST_ONLY_game',
        commandId: 'TEST_ONLY_create',
        at: '2026-12-02T10:00:00.000Z',
      });
      if (result.status !== 'accepted')
        throw new Error(`TEST_ONLY creation refused ${JSON.stringify(result)}`);
      bridge.game = result.nextState;
      bridge.events.push(...result.events);
      return result.nextState;
    }),
    command: vi.fn(async (state: GameState, command: GameCommand) => {
      bridge.operations.push(command.type);
      const result = executeCommand(state, {
        gameId: state.id,
        commandId: `TEST_ONLY_command_${state.revision + 1}`,
        expectedRevision: state.revision,
        at: '2026-12-02T10:00:01.000Z',
        actor: { kind: 'moderator' },
        command,
      });
      if (result.status !== 'accepted')
        throw new Error(`TEST_ONLY command refused ${JSON.stringify(result)}`);
      bridge.game = result.nextState;
      bridge.events.push(...result.events);
      return result.nextState;
    }),
  };
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('manual setup UI to game commands', () => {
  it.each([mafiaPlayNegotiation10Once, mafiaPlayNegotiation10Unlimited])(
    'assigns named players the pinned roles and armor instructions for $id',
    async (profile) => {
      const deck = [
        'boss',
        'negotiator',
        'mafia',
        'doctor',
        'detective',
        'sniper',
        'armored',
        'reporter',
        'citizen',
        'citizen',
      ];
      const players = deck.map((_role, index) => ({
        id: `p${index + 1}`,
        name: index < 2 ? 'TEST_ONLY same name' : `TEST_ONLY named player ${index + 1}`,
      }));
      bridge.draft.value = {
        ...bridge.draft.value,
        scenarioKey: `${profile.id}@1.0.0`,
        presetId: 'negotiation10',
        players,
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
      };
      const { runner, navigate } = mount();
      manual(runner);
      chooseRole(runner, 'p7', 'armored');
      expect(button(runner.value, 'Create game').props.disabled).toBe(true);
      fill(runner);
      expect(editor(runner).props.complete).toBe(true);
      const armor = profile.roles.find((role) => role.id === 'armored')!;
      const preview = text(RoleAbilityPreview({ role: armor, scenario: profile, describe: true }));
      expect(preview).toContain(
        profile.id.endsWith('-once') ? 'one night-armor charge' : 'unlimited night armor',
      );
      expect(preview).toContain('The moderator records any required outcomes');
      button(runner.value, 'Create game').props.onClick();
      await runner.settle();
      expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
        type: 'set-allocation',
        method: 'manual',
        allocation: players.map((player, index) => ({ playerId: player.id, roleId: deck[index] })),
      });
      expect(bridge.game!.scenario).toEqual(profile);
      expect(bridge.game!.players.map((player) => player.name)).toEqual(players.map((player) => player.name));
      expect(bridge.game!.players.map((player) => player.roleId)).toEqual(deck);
      expect(bridge.game!.players.filter((player) => player.teamId === 'mafia')).toHaveLength(3);
      expect(bridge.game!.scenario.guide).toEqual(profile.guide);
      expect(projectPrivateRole(bridge.game!, 'p7')?.role?.description).toEqual(armor.description);
      expect(JSON.stringify(projectPublicGame(bridge.game!))).not.toContain('roleId');
      expect(replayGame(null, bridge.events)).toEqual({ valid: true, state: bridge.game });
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/TEST_ONLY_game');
    },
  );

  it.each(['keep', 'restart'] as const)(
    'reviews a once-to-unlimited armor change before the moderator can %s named assignments',
    async (confirmation) => {
      const players = Array.from({ length: 10 }, (_unused, index) => ({
        id: `p${index + 1}`,
        name: index < 2 ? 'TEST_ONLY same name' : `TEST_ONLY named player ${index + 1}`,
      }));
      bridge.draft.value = {
        ...bridge.draft.value,
        scenarioKey: 'mafia-play-negotiation10-once@1.0.0',
        presetId: 'negotiation10',
        players,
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
      };
      const { runner, navigate } = mount();
      manual(runner);
      chooseRole(runner, 'p3', 'armored');
      chooseRole(runner, 'p2', 'doctor');
      fill(runner);
      const earlier = structuredClone(bridge.draft.value.manualAssignment);
      expect(editor(runner).props.complete).toBe(true);
      expect(button(runner.value, 'Create game').props.disabled).toBe(false);

      change(runner, 'Scenario', 'mafia-play-negotiation10-unlimited@1.0.0');
      expect(bridge.draft.value.players).toEqual(players);
      expect(bridge.draft.value.manualAssignment).toEqual(earlier);
      expect(editor(runner).props.scenario).toBe(mafiaPlayNegotiation10Unlimited);
      expect(editor(runner).props.current).toBe(false);
      expect(editor(runner).props.complete).toBe(false);
      expect(text(editor(runner).tree)).toContain('Earlier choices are retained for review');
      expect(text(editor(runner).tree)).toContain('Review earlier choices with the current rules');
      const armor = elements(editor(runner).tree).find(
        (node) => node.type === RoleAbilityPreview && node.props.role.id === 'armored',
      )!;
      expect(armor.props.scenario).toBe(mafiaPlayNegotiation10Unlimited);
      expect(text(RoleAbilityPreview(armor.props as Parameters<typeof RoleAbilityPreview>[0]))).toContain(
        'unlimited night armor',
      );
      for (const label of ['Create game', 'Create and open game']) {
        expect(button(runner.value, label).props.disabled).toBe(true);
        button(runner.value, label).props.onClick();
      }
      await runner.settle();
      expect(bridge.app.create).not.toHaveBeenCalled();
      expect(bridge.app.command).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
      expect(bridge.draft.value.manualAssignment).toEqual(earlier);

      if (confirmation === 'keep') {
        button(editor(runner).tree, 'Keep these choices with the current rules').props.onClick();
        runner.render();
        expect(bridge.draft.value.manualAssignment).toEqual({
          ...earlier,
          scenarioKey: 'mafia-play-negotiation10-unlimited@1.0.0',
        });
      } else {
        button(editor(runner).tree, 'Start assignments for this deck').props.onClick();
        runner.render();
        expect(bridge.draft.value.manualAssignment.assignments).toEqual([]);
        expect(editor(runner).props.current).toBe(true);
        expect(editor(runner).props.complete).toBe(false);
        expect(button(runner.value, 'Create game').props.disabled).toBe(true);
        chooseRole(runner, 'p3', 'armored');
        chooseRole(runner, 'p2', 'doctor');
        fill(runner);
      }
      expect(bridge.draft.value.players).toEqual(players);
      expect(editor(runner).props.current).toBe(true);
      expect(editor(runner).props.complete).toBe(true);
      expect(text(editor(runner).tree)).not.toContain('Earlier choices are retained for review');
      expect(button(runner.value, 'Create game').props.disabled).toBe(false);
      button(runner.value, 'Create game').props.onClick();
      await runner.settle();
      const allocation = [
        { playerId: 'p1', roleId: 'boss' },
        { playerId: 'p2', roleId: 'doctor' },
        { playerId: 'p3', roleId: 'armored' },
        { playerId: 'p4', roleId: 'negotiator' },
        { playerId: 'p5', roleId: 'mafia' },
        { playerId: 'p6', roleId: 'detective' },
        { playerId: 'p7', roleId: 'sniper' },
        { playerId: 'p8', roleId: 'reporter' },
        { playerId: 'p9', roleId: 'citizen' },
        { playerId: 'p10', roleId: 'citizen' },
      ];
      expect(bridge.operations).toEqual(['flush', 'create', 'set-allocation']);
      expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
        type: 'set-allocation',
        method: 'manual',
        allocation,
      });
      expect(bridge.game!.scenario).toEqual(mafiaPlayNegotiation10Unlimited);
      expect(bridge.game!.players.map(({ id, name }) => ({ id, name }))).toEqual(players);
      expect(bridge.game!.players.map(({ id, roleId }) => ({ playerId: id, roleId }))).toEqual(allocation);
      expect(projectPrivateRole(bridge.game!, 'p3')?.role?.description).toEqual(
        mafiaPlayNegotiation10Unlimited.roles.find((role) => role.id === 'armored')!.description,
      );
      expect(bridge.game!.resources).toEqual([]);
      expect(bridge.game!.disclosures).toEqual([]);
      expect(replayGame(null, bridge.events)).toEqual({ valid: true, state: bridge.game });
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/TEST_ONLY_game');
    },
  );

  it('starts with no chosen player roles and blocks both creation entry points until complete', async () => {
    const { runner, navigate } = mount();
    manual(runner);
    expect(bridge.draft.value.manualAssignment.assignments).toEqual([]);
    expect(editor(runner).props.complete).toBe(false);
    const selects = elements(editor(runner).tree).filter((node) => node.type === 'select');
    expect(selects).toHaveLength(4);
    expect(selects.map((node) => node.props.value)).toEqual(['', '', '', '']);
    expect(new Set(selects.map((node) => node.props['aria-label'])).size).toBe(4);
    for (const label of ['Create game', 'Create and open game']) {
      const action = button(runner.value, label);
      expect(action.props.disabled).toBe(true);
      action.props.onClick();
    }
    await runner.settle();
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('keeps the explicitly selected role when filling and assigns its actual abilities to that player', async () => {
    const { runner, navigate } = mount();
    manual(runner);
    chooseRole(runner, 'p3', 'observer');
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    const previews = elements(editor(runner).tree).filter((node) => node.type === RoleAbilityPreview);
    expect(previews).toHaveLength(1);
    expect(text(RoleAbilityPreview(previews[0].props as Parameters<typeof RoleAbilityPreview>[0]))).toContain(
      'SECRET_INSPECT',
    );
    fill(runner);
    expect(button(runner.value, 'Create game').props.disabled).toBe(false);
    button(runner.value, 'Create game').props.onClick();
    await runner.settle();
    expect(bridge.operations).toEqual(['flush', 'create', 'set-allocation']);
    expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
      type: 'set-allocation',
      method: 'manual',
      allocation: [
        { playerId: 'p1', roleId: 'ordinary' },
        { playerId: 'p2', roleId: 'ordinary' },
        { playerId: 'p3', roleId: 'observer' },
        { playerId: 'p4', roleId: 'opponent' },
      ],
    });
    expect(bridge.game?.allocationMethod).toBe('manual');
    expect(bridge.game?.resources).toEqual([
      { playerId: 'p3', abilityId: 'inspect', uses: 0, targetHistory: [] },
    ]);
    expect(projectPrivateRole(bridge.game!, 'p3')?.abilities.map((ability) => ability.name.en)).toEqual([
      'SECRET_INSPECT',
    ]);
    expect(projectPrivateRole(bridge.game!, 'p1')?.abilities).toEqual([]);
    expect(JSON.stringify(projectPublicGame(bridge.game!))).not.toContain('SECRET_INSPECT');
    expect(replayGame(null, bridge.events)).toEqual({ valid: true, state: bridge.game });
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/TEST_ONLY_game');
  });

  it('refuses a second choice of the last role card even through a captured select callback', () => {
    const { runner } = mount();
    manual(runner);
    chooseRole(runner, 'p3', 'observer');
    const before = structuredClone(bridge.draft.value.manualAssignment);
    const firstSelect = elements(editor(runner).tree).find((node) => node.type === 'select')!;
    expect(
      elements(firstSelect.props.children).find((node) => node.props.value === 'observer')?.props.disabled,
    ).toBe(true);
    chooseRole(runner, 'p1', 'observer');
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
  });

  it.each([
    {
      name: 'different pinned sources',
      scenario: originScenario,
      secondRoleId: 'b-citizen',
      secondSourceId: 'TEST_ONLY_source_b',
    },
    {
      name: 'equal imported source labels with different effective definitions',
      scenario: collidingOriginScenario,
      secondRoleId: 'citizen',
      secondSourceId: 'TEST_ONLY_source_a',
    },
  ])(
    'keeps ordered same-name role review distinct for $name',
    async ({ scenario: makeScenario, secondRoleId, secondSourceId }) => {
      const scenario = makeScenario();
      expect(validateScenario(scenario)).toMatchObject({ valid: true, issues: [] });
      bridge.app.scenarios = [{ id: scenario.id, revision: 1, value: scenario }];
      bridge.draft.value = {
        ...bridge.draft.value,
        scenarioKey: `${scenario.id}@${scenario.version}`,
        presetId: 'TEST_ONLY_deck',
        players: bridge.draft.value.players.slice(0, 2),
        counts: { 'a-citizen': 1, [secondRoleId]: 1 },
      };
      const { runner } = mount();
      change(runner, 'Dealing method', 'ordered');
      const review = elements(runner.value).find(
        (node) =>
          node.type === 'details' &&
          elements(node.props.children).some(
            (entry) =>
              entry.type === 'summary' && text(entry) === 'Review seat-order assignments, moderator only',
          ),
      );
      expect(review).toBeDefined();
      const rows = elements(review)
        .filter((node) => node.type === 'li')
        .map(text);
      expect(rows).toHaveLength(2);
      expect(rows[0]).toContain(
        'Citizen · Same source name · TEST_ONLY_source_a · 1.0.0 · citizen · Definition ID: a-citizen',
      );
      expect(rows[1]).toContain(
        `Citizen · Same source name · ${secondSourceId} · 1.0.0 · citizen · Definition ID: ${secondRoleId}`,
      );
      expect(rows[0]).not.toBe(rows[1]);
      button(runner.value, 'Create game').props.onClick();
      await runner.settle();
      expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
        type: 'set-allocation',
        method: 'ordered',
        allocation: [
          { playerId: 'p1', roleId: 'a-citizen' },
          { playerId: 'p2', roleId: secondRoleId },
        ],
      });
    },
  );

  it('shows the available Persian role name when an English manual option has no translation', () => {
    const scenario = syntheticScenario();
    const modified = {
      ...scenario,
      roles: scenario.roles.map((role) =>
        role.id === 'observer' ? { ...role, name: { fa: 'نقش آزمون', en: '' } } : role,
      ),
    };
    expect(validateScenario(modified)).toMatchObject({ valid: true, issues: [] });
    bridge.app.scenarios = [{ id: modified.id, revision: 1, value: modified }];
    const { runner } = mount();
    manual(runner);
    const select = elements(editor(runner).tree).find((node) => node.type === 'select')!;
    const option = elements(select.props.children).find((node) => node.props.value === 'observer')!;
    expect(text(option)).toBe('نقش آزمون · 1 available');
    chooseRole(runner, 'p3', 'observer');
    expect(bridge.draft.value.manualAssignment.assignments).toEqual([{ playerId: 'p3', roleId: 'observer' }]);
    fill(runner);
    expect(editor(runner).props.complete).toBe(true);
  });

  it('can save a valid deck as a favorite before private manual choices are complete', async () => {
    const { runner, navigate } = mount();
    manual(runner);
    chooseRole(runner, 'p3', 'observer');
    const before = structuredClone(bridge.draft.value.manualAssignment);
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    const save = button(runner.value, 'Save favorite composition');
    expect(save.props.disabled).toBe(false);
    bridge.app.saveDocument.mockResolvedValue(true);
    save.props.onClick();
    await runner.settle();
    expect(bridge.app.saveDocument).toHaveBeenCalledExactlyOnceWith(
      'presets',
      'TEST_ONLY_preset_1',
      {
        id: 'TEST_ONLY_preset_1',
        name: 'TEST_ONLY manual setup',
        scenarioId: 'fixture',
        scenarioVersion: '1.0.0',
        roleCounts: { observer: 1, ordinary: 2, opponent: 1 },
        playerCount: 4,
      },
      null,
    );
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('retains old assignments when the scenario changes and requires an explicit new assignment start', async () => {
    const { runner } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value.manualAssignment);
    change(runner, 'Scenario', 'custom-manual@1.0.0');
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(editor(runner).props.current).toBe(false);
    expect(text(editor(runner).tree)).toContain('Earlier choices are retained');
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    button(runner.value, 'Create game').props.onClick();
    await runner.settle();
    expect(bridge.app.create).not.toHaveBeenCalled();
    button(editor(runner).tree, 'Start assignments for this deck').props.onClick();
    runner.render();
    expect(bridge.draft.value.manualAssignment.assignments).toEqual([]);
    expect(editor(runner).props.current).toBe(true);
    fill(runner);
    button(runner.value, 'Create game').props.onClick();
    await runner.settle();
    expect(bridge.game?.scenario.id).toBe('custom-manual');
    expect(bridge.game?.players.every((player) => player.roleId === 'citizen')).toBe(true);
    expect(bridge.game?.resources).toEqual([]);
  });

  it('requires review for a different version even when the roster, role IDs and counts are equal', () => {
    const next = { ...syntheticScenario(), version: '2.0.0' };
    bridge.app.scenarios.push({ id: 'TEST_ONLY_next_version', revision: 1, value: next });
    const { runner } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value.manualAssignment);
    change(runner, 'Scenario', 'fixture@2.0.0');
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(editor(runner).props.current).toBe(false);
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
  });

  it('requires review after deck editing without silently dropping the formerly chosen role', () => {
    const { runner } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value.manualAssignment);
    button(runner.value, 'Customize this composition').props.onClick();
    runner.render();
    child(runner.value, RolePicker).props.onChange('observer', 0);
    runner.render();
    child(runner.value, RolePicker).props.onChange('ordinary', 3);
    runner.render();
    expect(bridge.draft.value.counts).toEqual({ observer: 0, ordinary: 3, opponent: 1 });
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(editor(runner).props.current).toBe(false);
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    editor(runner).props.onFill();
    runner.render();
    expect(bridge.draft.value.manualAssignment).toEqual(before);
  });

  it('cannot restart assignments for an oversized deck and retains choices until the deck is corrected', () => {
    const { runner } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value.manualAssignment);
    button(runner.value, 'Customize this composition').props.onClick();
    runner.render();
    child(runner.value, RolePicker).props.onChange('ordinary', 1000);
    runner.render();
    expect(bridge.draft.value.counts).toEqual({ observer: 1, ordinary: 1000, opponent: 1 });
    expect(editor(runner).props.current).toBe(false);
    expect(editor(runner).props.disabled).toBe(true);
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    const restart = button(editor(runner).tree, 'Start assignments for this deck');
    expect(restart.props.disabled).toBe(true);
    expect(() => restart.props.onClick()).not.toThrow();
    runner.render();
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    child(runner.value, RolePicker).props.onChange('ordinary', 2);
    runner.render();
    expect(editor(runner).props.current).toBe(true);
    expect(editor(runner).props.complete).toBe(true);
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(button(runner.value, 'Create game').props.disabled).toBe(false);
  });

  it('requires review when a same-size group replaces the roster despite matching display names', () => {
    const group = {
      id: 'TEST_ONLY_group',
      revision: 1,
      value: {
        id: 'TEST_ONLY_group',
        name: 'TEST_ONLY replacement',
        players: ['q1', 'q2', 'q3', 'q4'].map((id) => ({ id, name: 'TEST_ONLY same name' })),
      },
    };
    bridge.app.groups = [group];
    const { runner } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value.manualAssignment);
    change(runner, 'Saved group', group.id);
    expect(bridge.draft.value.players).toEqual(group.value.players);
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(editor(runner).props.current).toBe(false);
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    button(editor(runner).tree, 'Start assignments for this deck').props.onClick();
    runner.render();
    expect(bridge.draft.value.manualAssignment.playerIds).toEqual(['q1', 'q2', 'q3', 'q4']);
    expect(bridge.draft.value.manualAssignment.assignments).toEqual([]);
  });

  it('keeps role ownership by ID through a name edit and a seating change', async () => {
    const { runner } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value.manualAssignment);
    elements(runner.value)
      .find((node) => node.props['aria-label'] === 'Player at seat 3')!
      .props.onChange({ target: { value: 'TEST_ONLY renamed' } });
    runner.render();
    elements(runner.value)
      .find((node) => node.props['aria-label'] === 'Move to previous seat: TEST_ONLY renamed')!
      .props.onClick();
    runner.render();
    expect(bridge.draft.value.players.map((player: { id: string }) => player.id)).toEqual([
      'p1',
      'p3',
      'p2',
      'p4',
    ]);
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(editor(runner).props.current).toBe(true);
    expect(editor(runner).props.complete).toBe(true);
    button(runner.value, 'Create game').props.onClick();
    await runner.settle();
    expect(bridge.game?.seats).toEqual([
      { number: 1, playerId: 'p1' },
      { number: 2, playerId: 'p3' },
      { number: 3, playerId: 'p2' },
      { number: 4, playerId: 'p4' },
    ]);
    expect(projectPrivateRole(bridge.game!, 'p3')).toMatchObject({
      playerName: 'TEST_ONLY renamed',
      seat: 2,
      role: { name: { en: 'SECRET_OBSERVER_ROLE' } },
      abilities: [{ name: { en: 'SECRET_INSPECT' } }],
    });
    expect(bridge.game?.players.find((player) => player.id === 'p2')?.roleId).toBe('ordinary');
  });

  it('restores retained partial choices after a controller remount without filling them automatically', () => {
    const { runner } = mount();
    manual(runner);
    chooseRole(runner, 'p3', 'observer');
    const before = structuredClone(bridge.draft.value);
    runner.unmount();
    const reopened = mount().runner;
    expect(bridge.draft.value).toEqual(before);
    expect(editor(reopened).props.current).toBe(true);
    expect(editor(reopened).props.complete).toBe(false);
    expect(button(reopened.value, 'Create game').props.disabled).toBe(true);
    const chosen = elements(editor(reopened).tree)
      .filter((node) => node.type === 'select')
      .map((node) => node.props.value);
    expect(chosen).toEqual(['', '', 'observer', '']);
    expect(bridge.app.create).not.toHaveBeenCalled();
  });

  it('lets the moderator explicitly clear recovered stale rows even when no visible player has a role', () => {
    const { runner } = mount();
    manual(runner);
    bridge.draft.value.manualAssignment.assignments = [
      { playerId: 'removed1', roleId: 'observer' },
      { playerId: 'removed2', roleId: 'ordinary' },
      { playerId: 'removed3', roleId: 'ordinary' },
      { playerId: 'removed4', roleId: 'opponent' },
    ];
    expect(validSetupDraft(bridge.draft.value)).toBe(true);
    runner.render();
    const before = structuredClone(bridge.draft.value.manualAssignment);
    expect(editor(runner).props.current).toBe(true);
    expect(text(editor(runner).tree)).toContain('0 of 4 players have a role');
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    fill(runner);
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    expect(bridge.app.notify).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringContaining('do not fit this deck'),
      'warn',
    );
    const restart = button(editor(runner).tree, 'Start role choices again');
    expect(restart.props.disabled).toBe(false);
    restart.props.onClick();
    runner.render();
    expect(bridge.draft.value.manualAssignment.assignments).toEqual([]);
    fill(runner);
    expect(editor(runner).props.complete).toBe(true);
    expect(button(runner.value, 'Create game').props.disabled).toBe(false);
  });

  it('waits for the exact draft flush, prevents double creation and freezes choices while waiting', async () => {
    const pending = hold<boolean>();
    bridge.draft.flush.mockImplementation(() => pending.promise);
    const { runner, navigate } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value.manualAssignment);
    const action = button(runner.value, 'Create game');
    action.props.onClick();
    action.props.onClick();
    await runner.settle();
    expect(bridge.draft.flush).toHaveBeenCalledTimes(1);
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(editor(runner).props.disabled).toBe(true);
    editor(runner).props.onRestart();
    runner.render();
    expect(bridge.draft.value.manualAssignment).toEqual(before);
    pending.resolve(true);
    await runner.settle();
    expect(bridge.app.create).toHaveBeenCalledTimes(1);
    expect(bridge.app.command).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/game/TEST_ONLY_game');
  });

  it('preserves manual choices and creates no game after a stale draft flush refuses', async () => {
    const { runner, navigate } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value);
    bridge.draft.flush.mockImplementation(async () => {
      bridge.draft.conflict = true;
      return false;
    });
    button(runner.value, 'Create game').props.onClick();
    await runner.settle();
    expect(bridge.draft.value).toEqual(before);
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(button(runner.value, 'Create game').props.disabled).toBe(true);
    expect(text(runner.value)).toContain('Another tab changed this draft');
  });

  it('does not create the old manual game when the workspace changes during the pending flush', async () => {
    const pending = hold<boolean>();
    bridge.draft.flush.mockImplementation(() => pending.promise);
    const { runner, navigate } = mount();
    selectedObserver(runner);
    button(runner.value, 'Create game').props.onClick();
    await runner.settle();
    bridge.app.session = { workspaceId: 'TEST_ONLY_other_workspace' };
    runner.render();
    pending.resolve(true);
    await runner.settle();
    expect(bridge.app.create).not.toHaveBeenCalled();
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('leaves the completed manual draft intact when game creation fails', async () => {
    const { runner, navigate } = mount();
    selectedObserver(runner);
    const before = structuredClone(bridge.draft.value);
    bridge.app.create.mockResolvedValue(null);
    button(runner.value, 'Create game').props.onClick();
    await runner.settle();
    expect(bridge.draft.value).toEqual(before);
    expect(bridge.app.command).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(button(runner.value, 'Create game').props.disabled).toBe(false);
  });
});
