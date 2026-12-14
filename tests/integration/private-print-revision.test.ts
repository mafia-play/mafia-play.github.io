import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import type { GameCommand, GameState } from '../../src/domain';
import { assigned, envelope, makeGame, run } from '../domain/fixtures';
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
import { PrintCards } from '../../src/features/PrivateCards';
import { Button } from '../../src/ui/components';
import { executeCommand } from '../../src/domain';

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
function nodes(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  return isValidElement<Props>(value) ? [value, ...nodes(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
const button = (runner: HookHarness<ReactNode>) => nodes(runner.value).find((node) => node.type === Button)!;
const checkbox = (runner: HookHarness<ReactNode>) =>
  nodes(runner.value).find((node) => node.props.type === 'checkbox')!;
const deck = (runner: HookHarness<ReactNode>) =>
  nodes(runner.value).find((node) => node.props.className === 'print-deck');
function acknowledge(runner: HookHarness<ReactNode>, checked = true, render = true) {
  checkbox(runner).props.onChange({ target: { checked } });
  if (render) runner.render();
}
function mount(game = assigned()) {
  const context = { game };
  const runner = new HookHarness<ReactNode>(() => PrintCards({ game: context.game, onClose: vi.fn() }));
  mounted.push(runner);
  bridge.app.command = vi.fn(async (state: GameState, command: GameCommand) => {
    context.game = run(state, command).state;
    runner.render();
    return context.game;
  });
  runner.render();
  return { context, runner };
}
function correct(context: { game: GameState }) {
  context.game = run(context.game, {
    type: 'correct-allocation',
    reason: 'TEST_ONLY print revision changed',
    allocation: context.game.players.map((player) => ({
      playerId: player.id,
      roleId: player.id === 'p1' ? 'opponent' : player.id === 'p4' ? 'observer' : player.roleId!,
    })),
  }).state;
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((finish) => {
    resolve = finish;
  });
  return { promise, resolve };
}
beforeEach(() => {
  bridge.app = { store: {}, session: { workspaceId: 'TEST_ONLY_print' }, saving: false, report: vi.fn() };
  vi.useFakeTimers();
  vi.stubGlobal('document', { body: { dataset: {} } });
  vi.stubGlobal('window', Object.assign(new EventTarget(), { print: vi.fn() }));
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('private print release and exact revision binding', () => {
  it.each(['setup', 'active', 'paused'] as const)(
    'records every card before preparing a %s print',
    async (lifecycle) => {
      let game = assigned();
      if (lifecycle !== 'setup') game = run(game, { type: 'start-game' }).state;
      if (lifecycle === 'paused') game = run(game, { type: 'pause-game' }).state;
      const { runner, context } = mount(game);
      expect(button(runner).props.disabled).toBe(true);
      expect(deck(runner)).toBeUndefined();
      acknowledge(runner);
      button(runner).props.onClick();
      await runner.settle(100);
      expect(
        bridge.app.command.mock.calls.map(([state, command]: [GameState, GameCommand]) => ({
          revision: state.revision,
          command,
        })),
      ).toEqual(
        game.seats.map((seat, index) => ({
          revision: game.revision + index,
          command: { type: 'record-role-disclosure', playerId: seat.playerId },
        })),
      );
      expect(context.game.disclosures).toHaveLength(4);
      expect(deck(runner)).toBeDefined();
      expect(text(deck(runner))).toContain('SECRET_OBSERVER_ROLE');
      expect(text(deck(runner))).toContain('SECRET_OPPONENT_ROLE');
      expect(document.body.dataset.print).toBe('roles');
      vi.advanceTimersByTime(100);
      expect(window.print).toHaveBeenCalledOnce();
      expect(executeCommand(context.game, envelope(context.game, { type: 'undo-command' }))).toMatchObject({
        status: 'rejected',
        issues: [{ code: 'NOTHING_TO_UNDO' }],
      });
      if (lifecycle === 'setup')
        expect(
          executeCommand(
            context.game,
            envelope(context.game, {
              type: 'set-allocation',
              method: 'manual',
              allocation: game.players.map((p) => ({ playerId: p.id, roleId: p.roleId! })),
            }),
          ),
        ).toMatchObject({ status: 'rejected', issues: [{ code: 'SETUP_LOCKED' }] });
      window.dispatchEvent(new Event('afterprint'));
      runner.render();
      expect(deck(runner)).toBeUndefined();
      expect(document.body.dataset.print).toBeUndefined();
      expect(checkbox(runner).props.checked).toBe(false);
    },
  );

  it('conceals an old prepared deck and cancels its timer after a role correction', async () => {
    const { runner, context } = mount();
    acknowledge(runner);
    button(runner).props.onClick();
    await runner.settle(100);
    expect(deck(runner)).toBeDefined();
    correct(context);
    runner.render();
    expect(deck(runner)).toBeUndefined();
    expect(checkbox(runner).props.checked).toBe(false);
    vi.advanceTimersByTime(100);
    expect(window.print).not.toHaveBeenCalled();
    expect(document.body.dataset.print).toBeUndefined();
    acknowledge(runner);
    button(runner).props.onClick();
    await runner.settle(100);
    expect(context.game.disclosures).toHaveLength(8);
    expect(deck(runner)).toBeDefined();
    vi.advanceTimersByTime(100);
    expect(window.print).toHaveBeenCalledOnce();
  });

  it.each(['session', 'store', 'game', 'revision'] as const)(
    'refuses retained permission and print handlers after %s changes',
    async (kind) => {
      const { runner, context } = mount();
      acknowledge(runner);
      const retained = button(runner).props.onClick;
      const oldAck = checkbox(runner).props.onChange;
      if (kind === 'session') bridge.app.session = { workspaceId: 'TEST_ONLY_print' };
      if (kind === 'store') bridge.app.store = {};
      if (kind === 'game') context.game = { ...context.game, id: 'TEST_ONLY_other_game' };
      if (kind === 'revision')
        context.game = run(context.game, { type: 'rename-game', name: 'TEST_ONLY changed' }).state;
      runner.render();
      retained();
      oldAck({ target: { checked: true } });
      await runner.settle();
      expect(bridge.app.command).not.toHaveBeenCalled();
      expect(deck(runner)).toBeUndefined();
      expect(checkbox(runner).props.checked).toBe(false);
    },
  );

  it.each([false, true])(
    'rejects an old ready handler after acknowledgment is withdrawn, render=%s',
    async (render) => {
      const { runner } = mount();
      acknowledge(runner);
      const retained = button(runner).props.onClick;
      acknowledge(runner, false, render);
      retained();
      await runner.settle();
      expect(bridge.app.command).not.toHaveBeenCalled();
    },
  );

  it.each(['print', 'acknowledgment'] as const)(
    'refuses a retained %s handler while another save is pending',
    async (kind) => {
      const { runner } = mount();
      if (kind === 'print') acknowledge(runner);
      const retained = kind === 'print' ? button(runner).props.onClick : checkbox(runner).props.onChange;
      bridge.app = { ...bridge.app, saving: true };
      runner.render();
      retained({ target: { checked: true } });
      await runner.settle();
      expect(bridge.app.command).not.toHaveBeenCalled();
      expect(checkbox(runner).props.checked).toBe(kind === 'print');
      expect(deck(runner)).toBeUndefined();
    },
  );

  it('allows only its own observed disclosure revision during an awaited save', async () => {
    const { runner, context } = mount();
    const request = deferred<GameState | null>();
    const ordinary = bridge.app.command;
    bridge.app.command = vi.fn((state: GameState, command: GameCommand) => {
      if (bridge.app.command.mock.calls.length > 1) return ordinary(state, command);
      context.game = run(state, command).state;
      runner.render();
      return request.promise;
    });
    acknowledge(runner);
    button(runner).props.onClick();
    runner.render();
    expect(deck(runner)).toBeUndefined();
    request.resolve(context.game);
    await runner.settle(100);
    expect(bridge.app.command).toHaveBeenCalledTimes(4);
    expect(deck(runner)).toBeDefined();
  });

  it.each(['correction', 'session', 'unmount'] as const)(
    'ignores an awaited disclosure after %s invalidates preparation',
    async (kind) => {
      const { runner, context } = mount(
        run(assigned(), { type: 'record-role-disclosure', playerId: 'p1' }).state,
      );
      const request = deferred<GameState | null>();
      let updated: GameState | null = null;
      bridge.app.command = vi.fn((state: GameState, command: GameCommand) => {
        updated = run(state, command).state;
        return request.promise;
      });
      acknowledge(runner);
      button(runner).props.onClick();
      if (kind === 'unmount') runner.unmount();
      else {
        if (kind === 'session') bridge.app.session = { workspaceId: 'TEST_ONLY_new_scope' };
        if (kind === 'correction') correct(context);
        runner.render();
      }
      request.resolve(updated);
      await runner.settle(100);
      vi.advanceTimersByTime(200);
      expect(bridge.app.command).toHaveBeenCalledOnce();
      expect(window.print).not.toHaveBeenCalled();
      expect(document.body.dataset.print).toBeUndefined();
      if (kind !== 'unmount') expect(deck(runner)).toBeUndefined();
    },
  );

  it('waits for the known final revision when parent props lag behind its own commits', async () => {
    const { runner, context } = mount();
    let final = context.game;
    bridge.app.command = vi.fn(async (state: GameState, command: GameCommand) => {
      final = run(state, command).state;
      return final;
    });
    acknowledge(runner);
    button(runner).props.onClick();
    await runner.settle(100);
    expect(bridge.app.command).toHaveBeenCalledTimes(4);
    expect(deck(runner)).toBeUndefined();
    vi.advanceTimersByTime(100);
    expect(window.print).not.toHaveBeenCalled();
    context.game = final;
    runner.render();
    expect(deck(runner)).toBeDefined();
    vi.advanceTimersByTime(100);
    expect(window.print).toHaveBeenCalledOnce();
  });

  it('does not authorize an unrelated newer revision after its own commits finish', async () => {
    const { runner, context } = mount();
    let final = context.game;
    bridge.app.command = vi.fn(async (state: GameState, command: GameCommand) => {
      final = run(state, command).state;
      return final;
    });
    acknowledge(runner);
    button(runner).props.onClick();
    await runner.settle(100);
    context.game = run(final, {
      type: 'set-note',
      note: { id: 'later', text: 'TEST_ONLY later edit' },
    }).state;
    runner.render();
    vi.advanceTimersByTime(100);
    expect(deck(runner)).toBeUndefined();
    expect(window.print).not.toHaveBeenCalled();
    expect(checkbox(runner).props.checked).toBe(false);
  });

  it.each(['null', 'reject', 'wrong-revision', 'missing-disclosure'] as const)(
    'does not prepare cards after %s reply',
    async (kind) => {
      const { runner } = mount();
      bridge.app.command = vi.fn(async (state: GameState, command: GameCommand) => {
        if (kind === 'null') return null;
        if (kind === 'reject') throw new Error('TEST_ONLY print command rejection');
        const updated = run(state, command).state;
        return kind === 'wrong-revision'
          ? { ...updated, revision: updated.revision + 1 }
          : { ...updated, disclosures: [] };
      });
      acknowledge(runner);
      button(runner).props.onClick();
      await runner.settle(100);
      expect(deck(runner)).toBeUndefined();
      expect(text(runner.value)).toContain('Print preparation was not confirmed');
      expect(window.print).not.toHaveBeenCalled();
      expect(bridge.app.report).toHaveBeenCalledTimes(kind === 'reject' ? 1 : 0);
    },
  );

  it('deduplicates a retained double click while the first release awaits confirmation', async () => {
    const { runner } = mount();
    const request = deferred<GameState | null>();
    bridge.app.command = vi.fn(() => request.promise);
    acknowledge(runner);
    const retained = button(runner).props.onClick;
    retained();
    retained();
    runner.render();
    expect(bridge.app.command).toHaveBeenCalledOnce();
    request.resolve(null);
    await runner.settle();
  });

  it('cancels a prepared print timer and print mode on unmount', async () => {
    const { runner } = mount();
    acknowledge(runner);
    button(runner).props.onClick();
    await runner.settle(100);
    expect(document.body.dataset.print).toBe('roles');
    runner.unmount();
    vi.advanceTimersByTime(100);
    expect(window.print).not.toHaveBeenCalled();
    expect(document.body.dataset.print).toBeUndefined();
  });

  it('clears a failed native print attempt without leaving a private deck armed', async () => {
    const { runner } = mount();
    vi.mocked(window.print).mockImplementation(() => {
      throw new Error('TEST_ONLY print unavailable');
    });
    acknowledge(runner);
    button(runner).props.onClick();
    await runner.settle(100);
    vi.advanceTimersByTime(100);
    runner.render();
    expect(deck(runner)).toBeUndefined();
    expect(document.body.dataset.print).toBeUndefined();
    expect(bridge.app.report).toHaveBeenCalledOnce();
  });

  it.each(['unassigned', 'finished', 'archived'] as const)(
    'refuses %s cards without disclosure or private DOM',
    async (kind) => {
      let game = kind === 'unassigned' ? makeGame() : assigned();
      if (kind === 'finished') {
        game = run(game, { type: 'start-game' }).state;
        game = run(game, {
          type: 'finish-game',
          outcome: {
            kind: 'draw',
            winnerTeamIds: [],
            winnerPlayerIds: [],
            basis: 'manual',
            reason: 'TEST_ONLY done',
            ruleRefs: [],
          },
        }).state;
      }
      if (kind === 'archived') game = run(game, { type: 'archive-game' }).state;
      const { runner } = mount(game);
      acknowledge(runner);
      button(runner).props.onClick();
      await runner.settle();
      expect(button(runner).props.disabled).toBe(true);
      expect(deck(runner)).toBeUndefined();
      expect(bridge.app.command).not.toHaveBeenCalled();
    },
  );
});
