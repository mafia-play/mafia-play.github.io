import { afterEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import type { GameEvent, GameState, ReplayResult } from '../../src/domain';
import { createGame, executeCommand } from '../../src/domain';
import { processEngineRequest } from '../../src/domain/engine.worker';
import { EngineClientError } from '../../src/app/engineClient';
import type { ReplayHistoryPayload } from '../../src/app/replayHistory';
import { createInput, envelope } from '../domain/fixtures';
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
import { GameHistory } from '../../src/features/GameHistory';

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function journal(id = 'synthetic-chunked-view') {
  const created = createGame({ ...createInput(), id, historyPolicy: 'budgeted-v1' });
  if (created.status !== 'accepted') throw new Error('Synthetic creation failed');
  let state = created.nextState;
  const events = [...created.events];
  for (let index = 0; index < 35; index++) {
    const accepted = executeCommand(
      state,
      envelope(state, { type: 'rename-game', name: `Synthetic rename ${index}` }),
    );
    if (accepted.status !== 'accepted') throw new Error('Synthetic rename failed');
    state = accepted.nextState;
    events.push(...accepted.events);
  }
  return { state, events };
}
function setup() {
  const source = journal();
  const requests: {
    payload: ReplayHistoryPayload;
    signal?: AbortSignal;
    reply: () => void;
    fail: () => void;
  }[] = [];
  const report = vi.fn();
  const compute = vi.fn(
    (operation: string, payload: ReplayHistoryPayload, options: { signal?: AbortSignal }) =>
      new Promise<ReplayResult>((resolve, reject) => {
        expect(operation).toBe('replay');
        const cancel = () => reject(new EngineClientError('ENGINE_CANCELLED'));
        options.signal?.addEventListener('abort', cancel, { once: true });
        requests.push({
          payload,
          signal: options.signal,
          reply: () => {
            const response = processEngineRequest({
              version: 1,
              generation: 1,
              requestId: requests.length,
              operation,
              payload,
            });
            if (response.status !== 'success' || response.operation !== 'replay')
              throw new Error('Synthetic dispatcher failed');
            options.signal?.removeEventListener('abort', cancel);
            resolve(response.value);
          },
          fail: () => {
            options.signal?.removeEventListener('abort', cancel);
            reject(new EngineClientError('ENGINE_TIMEOUT'));
          },
        });
      }),
  );
  const read = vi.fn(async () => source.events);
  bridge.app = { store: { readGameEvents: read }, session: Object.freeze({}), report, compute };
  let game: GameState = source.state;
  const runner = new HookHarness<ReactNode>(() => GameHistory({ game }));
  mounted.push(runner);
  runner.render();
  return {
    runner,
    source,
    requests,
    report,
    read,
    setGame: (value: GameState) => {
      game = value;
    },
  };
}
function start(runner: HookHarness<ReactNode>) {
  const button = elements(runner.value).find(
    (element) => element.props.children === 'Reconstruct this moment',
  );
  expect(button?.props.disabled).toBe(false);
  button!.props.onClick();
}
function selectCursor(runner: HookHarness<ReactNode>, value: number) {
  const input = elements(runner.value).find((element) => element.props.type === 'range');
  expect(input).toBeDefined();
  input!.props.onChange({ target: { value: String(value) } });
}
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('private history view uses bounded replay', () => {
  it('clears the prior raw journal while another game read is pending', async () => {
    const { runner, read, setGame } = setup();
    await runner.settle();
    expect(text(runner.value)).toContain('Synthetic rename 34');
    const fresh = createGame({ ...createInput(), id: 'synthetic-pending-game' });
    if (fresh.status !== 'accepted') throw new Error('Synthetic creation failed');
    let release!: (events: GameEvent[]) => void;
    read.mockReturnValue(
      new Promise<GameEvent[]>((resolve) => {
        release = resolve;
      }),
    );
    setGame(fresh.nextState);
    runner.render();
    expect(text(runner.value)).not.toContain('Synthetic rename 34');
    expect(text(runner.value)).toContain('Loading history');
    release([...fresh.events]);
    await runner.settle();
    expect(text(runner.value)).not.toContain('Synthetic rename 34');
  });

  it('shows no verified prefix before the complete requested journal has passed', async () => {
    const { runner, requests } = setup();
    await runner.settle();
    start(runner);
    await runner.settle();
    for (let index = 0; index < 3; index++) {
      expect(text(runner.value)).not.toContain('Replay verified');
      expect(requests).toHaveLength(index + 1);
      if (index === 0) expect(requests[index].payload.base).toBeNull();
      requests[index].reply();
      await runner.settle();
    }
    expect(text(runner.value)).toContain('Replay verified');
    expect(text(runner.value)).toContain('State revision');
  });

  it('clears a verified result when a different prefix is selected', async () => {
    const { runner, requests } = setup();
    await runner.settle();
    start(runner);
    for (let index = 0; index < 3; index++) {
      requests[index].reply();
      await runner.settle();
    }
    expect(text(runner.value)).toContain('Replay verified');

    selectCursor(runner, 1);
    await runner.settle();
    expect(text(runner.value)).not.toContain('Replay verified');
    expect(text(runner.value)).not.toContain('State revision');
    start(runner);
    expect(requests[3].payload).toMatchObject({ base: null, events: [requests[0].payload.events[0]] });
    requests[3].reply();
    await runner.settle();
    expect(text(runner.value)).toContain('Replay verified');
    expect(text(runner.value)).toMatch(/State revision\s*:\s*1\s/u);
  });

  it('cancels a later chunk when the selected prefix changes and ignores its late response', async () => {
    const { runner, requests, report } = setup();
    await runner.settle();
    start(runner);
    requests[0].reply();
    await runner.settle();
    expect(requests).toHaveLength(2);
    const old = requests[1];

    selectCursor(runner, 1);
    await runner.settle();
    expect(old.signal?.aborted).toBe(true);
    old.reply();
    await runner.settle();
    expect(requests).toHaveLength(2);
    expect(report).not.toHaveBeenCalled();
    expect(text(runner.value)).not.toContain('Replay verified');
    start(runner);
    expect(requests[2].payload.base).toBeNull();
    expect(requests[2].payload.events).toHaveLength(1);
    requests[2].reply();
    await runner.settle();
    expect(text(runner.value)).toContain('Replay verified');
    expect(text(runner.value)).toMatch(/State revision\s*:\s*1\s/u);
  });

  it('clears a previous verified result before a new reconstruction can fail on a later chunk', async () => {
    const { runner, requests, report } = setup();
    await runner.settle();
    start(runner);
    for (let index = 0; index < 3; index++) {
      requests[index].reply();
      await runner.settle();
    }
    expect(text(runner.value)).toContain('Replay verified');

    start(runner);
    await runner.settle();
    expect(text(runner.value)).not.toContain('Replay verified');
    requests[3].reply();
    await runner.settle();
    expect(requests).toHaveLength(5);
    requests[4].fail();
    await runner.settle();
    expect(report).toHaveBeenCalledWith(expect.objectContaining({ code: 'ENGINE_TIMEOUT' }));
    expect(text(runner.value)).not.toContain('Replay verified');
    expect(text(runner.value)).not.toContain('State revision');
    const next = elements(runner.value).find(
      (element) => element.props.children === 'Reconstruct this moment',
    );
    expect(next?.props.disabled).toBe(false);
  });

  it.each(['game', 'workspace', 'unmount'] as const)(
    'cancels a later chunk on %s change without a stale result or error',
    async (change) => {
      const { runner, requests, read, setGame, report } = setup();
      await runner.settle();
      start(runner);
      requests[0].reply();
      await runner.settle();
      expect(requests).toHaveLength(2);
      const active = requests[1];
      if (change === 'unmount') runner.unmount();
      else {
        const fresh = createGame({ ...createInput(), id: 'synthetic-new-view' });
        if (fresh.status !== 'accepted') throw new Error('Synthetic creation failed');
        read.mockResolvedValue([...fresh.events]);
        setGame(fresh.nextState);
        if (change === 'workspace') bridge.app = { ...bridge.app, session: Object.freeze({}) };
        runner.render();
      }
      expect(active.signal?.aborted).toBe(true);
      active.reply();
      await runner.settle();
      expect(requests).toHaveLength(2);
      expect(report).not.toHaveBeenCalled();
      if (change !== 'unmount') {
        expect(text(runner.value)).not.toContain('Replay verified');
        const next = elements(runner.value).find(
          (element) => element.props.children === 'Reconstruct this moment',
        );
        expect(next?.props.disabled).toBe(false);
      }
    },
  );
});
