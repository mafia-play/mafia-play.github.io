import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import {
  createGame,
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
} from '../../src/domain';
import type { GameCommand, GameState, ManualStateChange } from '../../src/domain';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import type { LocalStore, WorkspaceSession } from '../../src/storage';
import { createInput, envelope, run, started } from '../domain/fixtures';
import { makeStore } from '../storage/helpers';
import { ownedGame, ownedUses } from './ability-ownership-fixture';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ app: {} as Record<string, any> }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { ManualRulingDialog } from '../../src/features/ModeratorControls';
import { Button } from '../../src/ui/components';

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
const callbacks = {
  validateDocument,
  validateEvent: validateStoredEvent,
  validateGameHistory: validateHistory,
};
const reason = 'TEST_ONLY_PRIVATE_ROLE_AND_TEAM_DECISION';
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function field(runner: HookHarness<ReactNode>, label: string, index = 0) {
  const parent = elements(runner.value).filter((node) => node.props.label === label)[index]!;
  return elements(parent.props.children).find((node) => ['select', 'textarea'].includes(String(node.type)))!;
}
function change(runner: HookHarness<ReactNode>, label: string, value: string, index = 0) {
  field(runner, label, index).props.onChange({ target: { value } });
  runner.render();
}
function button(runner: HookHarness<ReactNode>, label: string) {
  return elements(runner.value).find((node) => node.type === Button && text(node) === label)!;
}
function mount(game: GameState, correction = false) {
  const onClose = vi.fn();
  const runner = new HookHarness<ReactNode>(() =>
    ManualRulingDialog({ game, playerId: 'p2', correction, onClose }),
  );
  mounted.push(runner);
  runner.render();
  return { runner, onClose };
}
function prepare(runner: HookHarness<ReactNode>, kind = 'set-role-and-team', roleId = 'opponent') {
  change(runner, 'Change type', kind);
  change(runner, 'New role', roleId);
  change(runner, 'Reason (private)', reason);
}
function completePhase(runner: HookHarness<ReactNode>) {
  elements(runner.value)
    .find((node) => node.type === 'input' && node.props.type === 'checkbox')!
    .props.onChange({ target: { checked: true } });
  runner.render();
}
async function persist(
  store: LocalStore,
  session: WorkspaceSession,
  state: GameState,
  command: GameCommand,
  suffix = '',
) {
  const request = envelope(state, command, suffix);
  const result = executeCommand(state, request);
  if (result.status !== 'accepted') throw new Error(`TEST_ONLY refused ${command.type}`);
  await store.commitGame(session, {
    gameId: state.id,
    expectedRevision: result.baseRevision,
    commitId: request.commandId,
    snapshot: result.nextState,
    events: result.events,
  });
  return result.nextState;
}
async function initialize(store: LocalStore, session: WorkspaceSession) {
  const input = createInput(),
    created = createGame(input);
  if (created.status !== 'accepted') throw new Error('TEST_ONLY refused creation');
  await store.commitGame(session, {
    gameId: input.id,
    expectedRevision: null,
    commitId: input.commandId,
    snapshot: created.nextState,
    events: created.events,
  });
  const assigned = await persist(store, session, created.nextState, {
    type: 'set-allocation',
    method: 'manual',
    allocation: [
      { playerId: 'p1', roleId: 'observer' },
      { playerId: 'p2', roleId: 'ordinary' },
      { playerId: 'p3', roleId: 'ordinary' },
      { playerId: 'p4', roleId: 'opponent' },
    ],
  });
  return persist(store, session, assigned, { type: 'start-game' });
}
beforeEach(() => {
  bridge.app = { saving: false, command: vi.fn(async () => null), report: vi.fn() };
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.restoreAllMocks();
});

describe('manual role and team ruling', () => {
  it('saves ordered conversion and completed deaths in one revision with private replay and Backup', async () => {
    const { store } = await makeStore(callbacks);
    const session = await store.createWorkspace({
      label: 'TEST_ONLY combined ruling',
      protection: { mode: 'plain' },
    });
    const original = await initialize(store, session),
      publicBefore = projectPublicGame(original);
    const commit = vi.spyOn(store, 'commitGame');
    let pending!: Promise<GameState>;
    bridge.app.command = vi.fn((state: GameState, command: GameCommand) => {
      pending = persist(store, session, state, command, '-dialog');
      return pending;
    });
    const { runner, onClose } = mount(original);
    prepare(runner);
    expect(text(runner.value)).toContain('Team assigned with this role:');
    expect(text(runner.value)).toContain('Team B');
    expect(
      elements(field(runner, 'New role'))
        .filter((node) => node.type === 'option')
        .map((node) => node.props.value),
    ).toEqual(['observer', 'ordinary', 'opponent']);
    button(runner, 'Add an effect').props.onClick();
    runner.render();
    change(runner, 'Player', 'p3', 1);
    completePhase(runner);
    button(runner, 'Save ruling').props.onClick();
    const converted = await pending;
    await runner.settle();
    const effects: ManualStateChange[] = [
      { kind: 'set-role', playerId: 'p2', roleId: 'opponent' },
      { kind: 'set-team', playerId: 'p2', teamId: 'opposition' },
      { kind: 'set-status', playerId: 'p3', status: 'eliminated' },
    ];
    expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(
      original,
      expect.objectContaining({ type: 'record-manual-ruling', reason, effects, resolvesPhase: true }),
    );
    expect(commit).toHaveBeenCalledOnce();
    expect(converted.revision).toBe(original.revision + 1);
    expect(converted.rulings.at(-1)?.effects).toEqual(effects);
    expect(converted.players.find((player) => player.id === 'p2')).toMatchObject({
      roleId: 'opponent',
      teamId: 'opposition',
      initialRoleId: 'ordinary',
      initialTeamId: 'town',
    });
    expect(converted.phase?.resolved).toBe(true);
    expect(onClose).toHaveBeenCalledOnce();
    expect((await store.read<GameState>(session, 'games', original.id))?.value).toEqual(converted);
    expect(projectPublicGame(converted)).toEqual(publicBefore);
    expect(projectPrivateRole(converted, 'p2')?.role?.name.en).toBe('SECRET_OPPONENT_ROLE');
    expect(projectPrivateRole(converted, 'p2')?.team?.en).toBe('Team B');
    expect(replayGame(null, await readAllGameEvents(store, session, original.id))).toEqual({
      valid: true,
      state: converted,
    });
    const backup = await store.exportBackup(
      { kind: 'game', session, gameId: original.id },
      { passphrase: 'TEST_ONLY portable ruling phrase' },
    );
    const stage = await store.stageImport(backup, { passphrase: 'TEST_ONLY portable ruling phrase' });
    const restored = await store.restoreImport(stage, { protection: { mode: 'plain' } });
    const imported = await store.unlockWorkspace(restored[0]!.id);
    const recovered = (await store.read<GameState>(imported, 'games', original.id))!.value;
    expect(recovered).toEqual(converted);
    expect(replayGame(null, await readAllGameEvents(store, imported, original.id))).toEqual({
      valid: true,
      state: converted,
    });
    expect(projectPublicGame(recovered)).toEqual(publicBefore);
    const announced = await persist(store, imported, recovered, {
      type: 'announce-phase-result',
      text: 'Fixture player 3 is eliminated',
    });
    const publicAfter = projectPublicGame(announced);
    expect(publicAfter.players.find((player) => player.id === 'p3')?.status).toBe('eliminated');
    expect(JSON.stringify(publicAfter)).not.toContain('SECRET_');
    expect(JSON.stringify(publicAfter)).not.toContain(reason);
    expect(publicAfter.players.every((player) => !('roleId' in player) && !('teamId' in player))).toBe(true);
  });

  it('keeps the combined proposal and private reason after a real stale-save refusal', async () => {
    const first = await makeStore(callbacks),
      second = await makeStore({ ...callbacks, name: first.name });
    const session = await first.store.createWorkspace({
      label: 'TEST_ONLY stale ruling',
      protection: { mode: 'plain' },
    });
    const other = await second.store.unlockWorkspace(session.workspaceId);
    const original = await initialize(first.store, session);
    const { runner, onClose } = mount(original);
    prepare(runner);
    completePhase(runner);
    const newer = await persist(second.store, other, original, {
      type: 'rename-game',
      name: 'TEST_ONLY other tab saved first',
    });
    let pending!: Promise<GameState | null>;
    bridge.app.command = vi.fn((state: GameState, command: GameCommand) => {
      pending = persist(first.store, session, state, command, '-stale-dialog').catch((error) => {
        bridge.app.report(error);
        return null;
      });
      return pending;
    });
    button(runner, 'Save ruling').props.onClick();
    expect(await pending).toBeNull();
    await runner.settle();
    expect(bridge.app.report).toHaveBeenCalledWith(expect.objectContaining({ code: 'REVISION_CONFLICT' }));
    expect(onClose).not.toHaveBeenCalled();
    expect(field(runner, 'Change type').props.value).toBe('set-role-and-team');
    expect(field(runner, 'New role').props.value).toBe('opponent');
    expect(field(runner, 'Reason (private)').props.value).toBe(reason);
    expect(
      elements(runner.value).find((node) => node.type === 'input' && node.props.type === 'checkbox')!.props
        .checked,
    ).toBe(true);
    const durable = (await first.store.read<GameState>(session, 'games', original.id))!.value;
    expect(durable).toEqual(newer);
    expect(durable.players.find((player) => player.id === 'p2')).toMatchObject({
      roleId: 'ordinary',
      teamId: 'town',
    });
    expect(durable.rulings).toHaveLength(original.rulings.length);
  });

  it('retains identity-only role changes as one effect without changing team', async () => {
    const original = started();
    let updated = original;
    bridge.app.command = vi.fn(async (state: GameState, command: GameCommand) => {
      updated = run(state, command).state;
      return updated;
    });
    const { runner } = mount(original);
    prepare(runner, 'set-role');
    expect(text(runner.value)).not.toContain('Team assigned with this role:');
    button(runner, 'Save ruling').props.onClick();
    await runner.settle();
    expect(bridge.app.command).toHaveBeenCalledWith(
      original,
      expect.objectContaining({
        effects: [{ kind: 'set-role', playerId: 'p2', roleId: 'opponent' }],
        resolvesPhase: false,
      }),
    );
    expect(updated.players.find((player) => player.id === 'p2')).toMatchObject({
      roleId: 'opponent',
      teamId: 'town',
    });
  });

  it('records combined correction without rewriting the earlier announcement', async () => {
    const resolved = run(started(), {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_original_result',
      issueCodes: [],
      reason: 'TEST_ONLY original private reason',
      effects: [],
      resolvesPhase: true,
    }).state;
    const original = run(resolved, { type: 'announce-phase-result', text: 'No public exit' }).state;
    const publicBefore = projectPublicGame(original);
    let updated = original;
    bridge.app.command = vi.fn(async (state: GameState, command: GameCommand) => {
      updated = run(state, command).state;
      return updated;
    });
    const { runner, onClose } = mount(original, true);
    prepare(runner);
    button(runner, 'Save ruling').props.onClick();
    await runner.settle();
    expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(
      original,
      expect.objectContaining({
        type: 'record-correction',
        reason,
        effects: [
          { kind: 'set-role', playerId: 'p2', roleId: 'opponent' },
          { kind: 'set-team', playerId: 'p2', teamId: 'opposition' },
        ],
      }),
    );
    expect(bridge.app.command.mock.calls[0][1]).not.toHaveProperty('resolvesPhase');
    expect(updated.phase).toMatchObject({ resolved: true, announced: false, correctionPending: true });
    expect(updated.disclosures).toEqual(original.disclosures);
    expect(projectPublicGame(updated)).toEqual(publicBefore);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not transfer, revoke or grant owned abilities through identity changes', async () => {
    let original = ownedGame();
    const grant = original.abilityOwnership!.grants.find((entry) => entry.ownerPlayerId === 'p1')!;
    original = ownedUses(original, grant.id, 1);
    let updated = original;
    bridge.app.command = vi.fn(async (state: GameState, command: GameCommand) => {
      updated = run(state, command).state;
      return updated;
    });
    const { runner } = mount(original);
    change(runner, 'Player', 'p1');
    prepare(runner, 'set-role-and-team', 'idle');
    button(runner, 'Add an effect').props.onClick();
    runner.render();
    change(runner, 'Player', 'p3', 1);
    change(runner, 'Change type', 'set-role-and-team', 1);
    change(runner, 'New role', 'role-inspect', 1);
    button(runner, 'Save ruling').props.onClick();
    await runner.settle();
    expect(updated.revision).toBe(original.revision + 1);
    expect(updated.abilityOwnership).toEqual(original.abilityOwnership);
    expect(updated.resources).toEqual(original.resources);
    expect(updated.players.find((player) => player.id === 'p1')?.roleId).toBe('idle');
    expect(updated.players.find((player) => player.id === 'p3')?.roleId).toBe('role-inspect');
    expect(projectPrivateRole(updated, 'p1')?.abilities.map((ability) => ability.name.en)).toEqual([
      'inspect',
    ]);
    expect(projectPrivateRole(updated, 'p3')?.abilities).toEqual([]);
    expect(projectPublicGame(updated)).toEqual(projectPublicGame(original));
  });
});
