import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import type { GameEvent } from '../../src/domain';
import { createGame } from '../../src/domain';
import { createInput } from '../domain/fixtures';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ app: {} as Record<string, any> }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: 'en' },
    t: (_fa: string, en: string) => en,
    n: String,
    date: String,
  }),
}));
import { StatsPage } from '../../src/features/StatsPage';
import { GameHistory } from '../../src/features/GameHistory';

const mounted: HookHarness<ReactNode>[] = [];
const fixture = (id = 'synthetic-current') => {
  const result = createGame({ ...createInput(), id });
  if (result.status !== 'accepted') throw new Error('Synthetic creation failed');
  return result;
};
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
function mount(hook: () => ReactNode) {
  const runner = new HookHarness(hook);
  mounted.push(runner);
  runner.render();
  return runner;
}
function fullPage(): GameEvent[] {
  const event = fixture().events[0];
  return Array.from({ length: 1000 }, (_, index) => ({ ...event, sequence: index + 1 }));
}
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('journal consumers cancel old-scope pagination', () => {
  it('stops Stats pagination after unmount while the first page is pending', async () => {
    const pending = deferred<GameEvent[]>();
    const read = vi.fn(() => pending.promise);
    bridge.app = {
      games: [fixture().nextState],
      store: { readGameEvents: read },
      session: {},
      report: vi.fn(),
    };
    const runner = mount(() => StatsPage());
    expect(read).toHaveBeenCalledTimes(1);
    runner.unmount();
    pending.resolve(fullPage());
    await runner.settle();
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('continues a new Stats workspace without starting another old-workspace page', async () => {
    const oldPage = deferred<GameEvent[]>();
    const oldRead = vi.fn(() => oldPage.promise);
    bridge.app = {
      games: [fixture().nextState],
      store: { readGameEvents: oldRead },
      session: {},
      report: vi.fn(),
    };
    const runner = mount(() => StatsPage());
    const fresh = fixture('synthetic-new-workspace');
    const newRead = vi.fn(async () => fresh.events);
    const newSession = Object.freeze({});
    bridge.app = {
      games: [fresh.nextState],
      store: { readGameEvents: newRead },
      session: newSession,
      report: vi.fn(),
    };
    runner.render();
    await runner.settle();
    oldPage.resolve(fullPage());
    await runner.settle();
    expect(oldRead).toHaveBeenCalledTimes(1);
    expect(newRead).toHaveBeenCalledExactlyOnceWith(newSession, fresh.nextState.id, {
      afterSequence: 0,
      limit: 1000,
    });
  });

  it('stops GameHistory pagination after a game change and loads the new journal', async () => {
    const oldPage = deferred<GameEvent[]>();
    const fresh = fixture('synthetic-next-game');
    const read = vi
      .fn()
      .mockImplementationOnce(() => oldPage.promise)
      .mockResolvedValue(fresh.events);
    const report = vi.fn();
    bridge.app = { store: { readGameEvents: read }, session: {}, report };
    let game = fixture().nextState;
    const runner = mount(() => GameHistory({ game }));
    game = fresh.nextState;
    runner.render();
    await runner.settle();
    oldPage.resolve(fullPage());
    await runner.settle();
    expect(read).toHaveBeenCalledTimes(2);
    expect(read.mock.calls.map((call) => call[1])).toEqual(['synthetic-current', 'synthetic-next-game']);
    expect(report).not.toHaveBeenCalled();
  });

  it('suppresses a GameHistory storage error that arrives after unmount', async () => {
    const pending = deferred<GameEvent[]>();
    const report = vi.fn();
    bridge.app = { store: { readGameEvents: vi.fn(() => pending.promise) }, session: {}, report };
    const runner = mount(() => GameHistory({ game: fixture().nextState }));
    runner.unmount();
    pending.reject(new Error('Synthetic old-scope storage failure'));
    await runner.settle();
    expect(report).not.toHaveBeenCalled();
  });
});
