import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createGame, executeCommand, replayGame } from '../../src/domain';
import type { GameCommand, GameEvent, GameState, ReplayResult } from '../../src/domain';
import { processEngineRequest } from '../../src/domain/engine.worker';
import { EngineClient, type EngineWorkerPort, type EngineWorkerRequest } from '../../src/app/engineClient';
import {
  replayHistory,
  type ReplayHistoryPayload,
  type ReplayHistoryRunner,
} from '../../src/app/replayHistory';
import { AGGREGATE_JSON_OPTIONS, assertJson, freezeJson } from '../../src/storage/json';
import { createInput, envelope } from '../domain/fixtures';

let state: GameState;
let events: GameEvent[];
beforeAll(() => {
  const input = { ...createInput(), historyPolicy: 'budgeted-v1' as const };
  const created = createGame(input);
  if (created.status !== 'accepted') throw new Error('Synthetic creation failed');
  state = created.nextState;
  events = [...created.events];
  const commit = (command: GameCommand) => {
    const accepted = executeCommand(state, envelope(state, command));
    if (accepted.status !== 'accepted') throw new Error('Synthetic command refused');
    state = accepted.nextState;
    events.push(...accepted.events);
  };
  commit({
    type: 'set-allocation',
    method: 'manual',
    allocation: state.players.map((player, index) => ({
      playerId: player.id,
      roleId: index === 0 ? 'observer' : index === 3 ? 'opponent' : 'ordinary',
    })),
  });
  commit({ type: 'start-game' });
  for (let index = 0; index < 80; index++)
    commit({ type: 'rename-game', name: `Synthetic revision ${index}` });
  commit({
    type: 'finish-game',
    outcome: {
      kind: 'winners',
      basis: 'manual',
      winnerTeamIds: ['town'],
      winnerPlayerIds: [],
      reason: 'Synthetic completion',
      ruleRefs: [],
    },
  });
});

function dispatcher(payload: ReplayHistoryPayload): ReplayResult {
  const request = { version: 1, requestId: 1, generation: 1, operation: 'replay', payload };
  // Actual complete base-plus-chunk and individual safety ceilings remain in force.
  assertJson(request, AGGREGATE_JSON_OPTIONS);
  if (payload.base) assertJson(payload.base);
  payload.events.forEach((event) => assertJson(event));
  const response = processEngineRequest(request);
  if (response.status !== 'success' || response.operation !== 'replay')
    throw new Error('Dispatcher refused replay');
  return freezeJson(response.value);
}
class Port implements EngineWorkerPort {
  onmessage: EngineWorkerPort['onmessage'] = null;
  onerror: EngineWorkerPort['onerror'] = null;
  onmessageerror: EngineWorkerPort['onmessageerror'] = null;
  requests: EngineWorkerRequest[] = [];
  terminate = vi.fn();
  postMessage(request: unknown) {
    this.requests.push(structuredClone(request) as EngineWorkerRequest);
  }
  reply() {
    this.onmessage?.({ data: processEngineRequest(this.requests.at(-1)) } as MessageEvent);
  }
}
const clients: EngineClient[] = [];
function clientFixture() {
  const port = new Port();
  const client = new EngineClient({ workerFactory: () => port });
  clients.push(client);
  client.setContext(Object.freeze({}));
  const run: ReplayHistoryRunner = (payload, options) => client.run('replay', payload, options);
  return { port, client, run };
}
const turn = async () => {
  for (let index = 0; index < 8; index++) await Promise.resolve();
};
afterEach(() => {
  clients.splice(0).forEach((client) => client.dispose());
  vi.useRealTimers();
});

describe('complete history through bounded Worker jobs', () => {
  it('matches whole-domain replay while passing only the prior verified base to later chunks', async () => {
    const requests: ReplayHistoryPayload[] = [];
    const returned: GameState[] = [];
    const result = await replayHistory(async (payload) => {
      requests.push(payload);
      const verified = dispatcher(payload);
      if (verified.valid) returned.push(verified.state);
      return verified;
    }, events);
    expect(result).toEqual(replayGame(null, events));
    expect(result).toEqual({ valid: true, state });
    expect(requests).toHaveLength(6);
    expect(requests[0].base).toBeNull();
    for (let index = 0; index < requests.length; index++) {
      expect(requests[index].events.length).toBeLessThanOrEqual(16);
      if (index) expect(requests[index].base).toBe(returned[index - 1]);
    }
    expect(requests.flatMap((request) => request.events).map((event) => event.sequence)).toEqual(
      Array.from({ length: 84 }, (_, index) => index + 1),
    );
  });

  it('rejects a real repeated command beyond undo history that naive separate replay jobs would accept', async () => {
    const changed = structuredClone(events);
    changed[71] = { ...changed[71], id: changed[3].id, commandId: changed[3].commandId };
    let naiveBase: GameState | null = null;
    for (let offset = 0; offset < changed.length; offset += 16) {
      const naive = dispatcher({ base: naiveBase, events: changed.slice(offset, offset + 16) });
      expect(naive.valid).toBe(true);
      if (naive.valid) naiveBase = naive.state;
    }
    expect(naiveBase).toEqual(state);
    const run = vi.fn(async (payload: ReplayHistoryPayload) => dispatcher(payload));
    expect(await replayHistory(run, changed)).toMatchObject({
      valid: false,
      issues: [{ code: 'DUPLICATE_REPLAY_COMMAND' }],
    });
    expect(run).not.toHaveBeenCalled();
    expect(replayGame(null, changed)).toMatchObject({
      valid: false,
      issues: [{ code: 'DUPLICATE_REPLAY_COMMAND' }],
    });
  });

  it.each(['order', 'creation', 'recorded-position'] as const)(
    'rejects cross-chunk %s corruption without exposing a prefix result',
    async (kind) => {
      const changed = structuredClone(events);
      if (kind === 'order') changed[16] = { ...changed[16], sequence: changed[16].sequence + 1 };
      else if (kind === 'creation') changed[16] = { ...changed[16], type: 'game.created' };
      else (changed[16].payload.position as unknown as { name: string }).name = 'Synthetic forged position';
      const requests: ReplayHistoryPayload[] = [];
      const result = await replayHistory(async (payload) => {
        requests.push(payload);
        return dispatcher(payload);
      }, changed);
      expect(result.valid).toBe(false);
      expect(requests).toHaveLength(2);
    },
  );

  it('uses one detached snapshot when the caller mutates later events between jobs', async () => {
    const mutable = structuredClone(events);
    let calls = 0;
    const result = await replayHistory(async (payload) => {
      const result = dispatcher(payload);
      if (++calls === 1)
        (mutable[16].payload.position as unknown as { name: string }).name = 'Synthetic caller mutation';
      return result;
    }, mutable);
    expect(result).toEqual({ valid: true, state });
    expect(replayGame(null, mutable).valid).toBe(false);
  });

  it('retains whole-journal count, aggregate and individual-record ceilings before dispatch', async () => {
    const run = vi.fn();
    await expect(replayHistory(run, Array(100_001).fill(null))).rejects.toMatchObject({
      code: 'ENGINE_INVALID_REQUEST',
    });
    const perRecord = { values: Array.from({ length: 5 }, () => Array(100_000).fill(0)) };
    await expect(replayHistory(run, [perRecord] as unknown as GameEvent[])).rejects.toMatchObject({
      code: 'ENGINE_INVALID_REQUEST',
    });
    const individuallyBounded = { values: Array.from({ length: 5 }, () => Array(90_000).fill(0)) };
    assertJson(individuallyBounded);
    await expect(replayHistory(run, Array(10).fill(individuallyBounded))).rejects.toMatchObject({
      code: 'ENGINE_INVALID_REQUEST',
    });
    expect(run).not.toHaveBeenCalled();
  });

  it('keeps an individually valid larger record alone within a bounded base-plus-chunk envelope', async () => {
    const large = {
      commandId: 'synthetic-large',
      values: Array.from({ length: 3 }, () => Array(90_000).fill(0)),
    };
    const bounded = {
      commandId: 'synthetic-small',
      values: Array.from({ length: 2 }, () => Array(90_000).fill(0)),
    };
    const requests: ReplayHistoryPayload[] = [];
    // Transport partition test only. These inert JSON records are not domain events.
    const result = await replayHistory(
      async (payload) => {
        assertJson(
          { version: 1, requestId: 1, generation: 1, operation: 'replay', payload },
          AGGREGATE_JSON_OPTIONS,
        );
        payload.events.forEach((event) => assertJson(event));
        if (payload.base) assertJson(payload.base);
        requests.push(payload);
        return { valid: true, state };
      },
      [large, bounded] as unknown as GameEvent[],
    );
    expect(result.valid).toBe(true);
    expect(requests.map((request) => request.events.length)).toEqual([1, 1]);
  });

  it('checks abort before dispatch and after a completed chunk before another job starts', async () => {
    const controller = new AbortController();
    controller.abort();
    const unused = vi.fn();
    await expect(replayHistory(unused, events, { signal: controller.signal })).rejects.toMatchObject({
      code: 'ENGINE_CANCELLED',
    });
    expect(unused).not.toHaveBeenCalled();
    const during = new AbortController();
    const run = vi.fn(async (payload: ReplayHistoryPayload) => {
      const result = dispatcher(payload);
      during.abort();
      return result;
    });
    await expect(replayHistory(run, events, { signal: during.signal })).rejects.toMatchObject({
      code: 'ENGINE_CANCELLED',
    });
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('keeps the submitted signal when caller options change during a pending chunk', async () => {
    const original = new AbortController();
    const replacement = new AbortController();
    const options = { signal: original.signal };
    let release!: (result: ReplayResult) => void;
    const pending = new Promise<ReplayResult>((resolve) => {
      release = resolve;
    });
    const run = vi.fn((payload: ReplayHistoryPayload) =>
      run.mock.calls.length === 1 ? pending : Promise.resolve(dispatcher(payload)),
    );
    const reading = replayHistory(run, events, options);
    const rejected = expect(reading).rejects.toMatchObject({ code: 'ENGINE_CANCELLED' });
    options.signal = replacement.signal;
    original.abort();
    release(dispatcher(run.mock.calls[0][0]));
    await rejected;
    expect(run).toHaveBeenCalledTimes(1);
    expect(replacement.signal.aborted).toBe(false);
  });

  it.each(['abort', 'context', 'dispose'] as const)(
    'terminates an active later chunk on %s and ignores a retained late callback',
    async (action) => {
      const { client, port, run } = clientFixture();
      const controller = new AbortController();
      const reading = replayHistory(run, events, { signal: controller.signal });
      const rejected = expect(reading).rejects.toMatchObject({
        code:
          action === 'abort'
            ? 'ENGINE_CANCELLED'
            : action === 'context'
              ? 'ENGINE_CONTEXT_CHANGED'
              : 'ENGINE_CLOSED',
      });
      port.reply();
      await turn();
      expect(port.requests).toHaveLength(2);
      const late = port.onmessage!;
      if (action === 'abort') controller.abort();
      else if (action === 'context') client.setContext(Object.freeze({}));
      else client.dispose();
      await rejected;
      expect(port.terminate).toHaveBeenCalledOnce();
      late({ data: processEngineRequest(port.requests.at(-1)) } as MessageEvent);
      await turn();
      expect(port.requests).toHaveLength(2);
    },
  );

  it('keeps the existing 30-second deadline for each job and terminates a timed-out later chunk', async () => {
    vi.useFakeTimers();
    const { port, run } = clientFixture();
    const reading = replayHistory(run, events);
    const rejected = expect(reading).rejects.toMatchObject({ code: 'ENGINE_TIMEOUT' });
    await vi.advanceTimersByTimeAsync(29_999);
    port.reply();
    await turn();
    expect(port.requests).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(29_999);
    expect(port.terminate).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await rejected;
    expect(port.terminate).toHaveBeenCalledOnce();
    expect(port.requests).toHaveLength(2);
  });

  it('lets the Worker retain the empty-journal creation refusal', async () => {
    const result = await replayHistory(async (payload) => dispatcher(payload), []);
    expect(result).toMatchObject({ valid: false, issues: [{ code: 'CREATION_EVENT_REQUIRED' }] });
  });
});
