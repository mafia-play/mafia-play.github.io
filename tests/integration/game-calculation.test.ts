import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState, WinCheckpoint, WinEvaluation } from '../../src/domain';
import { started } from '../domain/fixtures';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ app: {} as Record<string, any> }));
vi.mock('react', async () => (await import('./hookHarness')).mockReactHooks);
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
import { useGameCalculation } from '../../src/app/useGameCalculation';

const mounted: HookHarness<unknown>[] = [];
const result: WinEvaluation = {
  status: 'resolved',
  outcome: {
    kind: 'winners',
    winnerTeamIds: ['town'],
    winnerPlayerIds: [],
    basis: 'rule',
    reason: 'rules:TEST_ONLY',
    ruleRefs: [],
  },
};
function request() {
  let resolve!: (value: WinEvaluation) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<WinEvaluation>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
function mount() {
  let game: GameState = started();
  let checkpoint: WinCheckpoint = 'manual';
  let enabled = true;
  const observed: (WinEvaluation | null)[] = [];
  const runner = new HookHarness(() => {
    const value = useGameCalculation(game, 'evaluateWin', enabled, checkpoint);
    observed.push(value.value);
    return value;
  });
  mounted.push(runner);
  runner.render();
  return {
    runner,
    observed,
    change(next: { game?: GameState; checkpoint?: WinCheckpoint; enabled?: boolean }) {
      game = next.game ?? game;
      checkpoint = next.checkpoint ?? checkpoint;
      enabled = next.enabled ?? enabled;
      observed.length = 0;
      runner.render();
    },
    get game() {
      return game;
    },
  };
}
beforeEach(() => {
  bridge.app = {
    session: { workspaceId: 'TEST_ONLY_calculation' },
    compute: vi.fn(async () => result),
    report: vi.fn(),
  };
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('private calculation revision and checkpoint boundaries', () => {
  it('keeps the legacy manual evaluation payload and reuses a presentation render', async () => {
    const { runner, game } = mount();
    await runner.settle();
    expect(runner.value.value).toEqual(result);
    expect(bridge.app.compute).toHaveBeenCalledExactlyOnceWith(
      'evaluateWin',
      { state: game, checkpoint: 'manual' },
      { signal: expect.any(AbortSignal) },
    );
    runner.render();
    expect(bridge.app.compute).toHaveBeenCalledTimes(1);
  });

  it.each(['checkpoint', 'revision', 'game', 'session', 'disabled'] as const)(
    'conceals the old result on the first render after changing %s',
    async (boundary) => {
      const fixture = mount();
      await fixture.runner.settle();
      expect(fixture.runner.value.value).toEqual(result);
      bridge.app.compute.mockImplementation(() => new Promise(() => {}));
      if (boundary === 'session') bridge.app.session = { ...bridge.app.session };
      fixture.change({
        ...(boundary === 'checkpoint' ? { checkpoint: 'after-phase' as const } : {}),
        ...(boundary === 'revision'
          ? { game: { ...fixture.game, revision: fixture.game.revision + 1 } }
          : {}),
        ...(boundary === 'game' ? { game: { ...fixture.game, id: 'TEST_ONLY_other_game' } } : {}),
        ...(boundary === 'disabled' ? { enabled: false } : {}),
      });
      expect(fixture.observed[0]).toBeNull();
      expect(fixture.runner.value.value).toBeNull();
    },
  );

  it('aborts an old checkpoint request and ignores its late response', async () => {
    const old = request();
    const next = request();
    bridge.app.compute.mockImplementationOnce(() => old.promise).mockImplementationOnce(() => next.promise);
    const fixture = mount();
    const oldSignal = bridge.app.compute.mock.calls[0][2].signal as AbortSignal;
    fixture.change({ checkpoint: 'after-elimination' });
    expect(oldSignal.aborted).toBe(true);
    expect(bridge.app.compute.mock.calls[1][1].checkpoint).toBe('after-elimination');
    next.resolve({ status: 'ongoing' });
    await fixture.runner.settle();
    old.resolve(result);
    await fixture.runner.settle();
    expect(fixture.runner.value).toEqual({ value: { status: 'ongoing' }, loading: false });
  });

  it('reports a live failure but ignores an aborted request failure', async () => {
    const old = request();
    const next = request();
    bridge.app.compute.mockImplementationOnce(() => old.promise).mockImplementationOnce(() => next.promise);
    const fixture = mount();
    fixture.change({ checkpoint: 'after-phase' });
    old.reject(new Error('TEST_ONLY_cancelled'));
    await fixture.runner.settle();
    expect(bridge.app.report).not.toHaveBeenCalled();
    const failure = new Error('TEST_ONLY_live_failure');
    next.reject(failure);
    await fixture.runner.settle();
    expect(bridge.app.report).toHaveBeenCalledExactlyOnceWith(failure);
    expect(fixture.runner.value).toEqual({ value: null, loading: false });
  });
});
