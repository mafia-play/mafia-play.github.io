import { afterEach, describe, expect, it, vi } from 'vitest';
import { BackupHistoryVerifier } from '../../src/app/backupHistoryVerifier';
import type { EngineWorkerPort, EngineWorkerRequest } from '../../src/app/engineClient';
import { processEngineRequest } from '../../src/domain/engine.worker';
import { createGame, executeCommand } from '../../src/domain';
import { createInput, envelope } from '../domain/fixtures';

class WorkerPort implements EngineWorkerPort {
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
const verifiers: BackupHistoryVerifier[] = [];
function fixture() {
  const workers: WorkerPort[] = [];
  const verifier = new BackupHistoryVerifier({
    workerFactory: () => {
      const worker = new WorkerPort();
      workers.push(worker);
      return worker;
    },
  });
  verifiers.push(verifier);
  const created = createGame(createInput());
  if (created.status !== 'accepted') throw new Error('Synthetic creation failed');
  return { verifier, workers, snapshot: created.nextState, events: created.events };
}
function multiChunkJournal() {
  const created = createGame({ ...createInput(), historyPolicy: 'budgeted-v1' });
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
const nextChunk = async () => {
  for (let index = 0; index < 10; index++) await Promise.resolve();
};
afterEach(() => {
  verifiers.splice(0).forEach((verifier) => verifier.dispose());
  vi.useRealTimers();
});

describe('session-independent backup history verification', () => {
  it('waits for every verified chunk before accepting the exact snapshot', async () => {
    const { verifier, workers } = fixture();
    const journal = multiChunkJournal();
    let completed = false;
    const checked = verifier.validate(journal.state, journal.events, {});
    const settled = Promise.resolve(checked).then(() => {
      completed = true;
    });
    expect(workers[0].requests[0].payload).toMatchObject({ base: null });
    for (let index = 0; index < 3; index++) {
      expect(completed).toBe(false);
      expect(workers[0].requests).toHaveLength(index + 1);
      const request = workers[0].requests[index];
      expect(request.operation).toBe('replay');
      if (request.operation === 'replay') expect(request.payload.events.length).toBeLessThanOrEqual(16);
      workers[0].reply();
      await nextChunk();
    }
    await settled;
    expect(completed).toBe(true);
  });

  it('rejects a final snapshot mismatch after every chunk has been verified', async () => {
    const { verifier, workers } = fixture();
    const journal = multiChunkJournal();
    const checked = verifier.validate(
      { ...journal.state, name: 'Synthetic unrecorded rename' },
      journal.events,
      {},
    );
    const rejected = expect(checked).rejects.toThrow('HISTORY_SNAPSHOT_MISMATCH');
    for (let index = 0; index < 3; index++) {
      workers[0].reply();
      await nextChunk();
    }
    await rejected;
  });

  it('replays actual history without a collection session, shares a batch and disposes when idle', async () => {
    vi.useFakeTimers();
    const { verifier, workers, snapshot, events } = fixture();
    for (let index = 0; index < 3; index++) {
      const checked = verifier.validate(snapshot, events, {});
      expect(workers).toHaveLength(1);
      expect(Object.keys(workers[0].requests.at(-1)!).sort()).toEqual([
        'generation',
        'operation',
        'payload',
        'requestId',
        'version',
      ]);
      workers[0].reply();
      await checked;
    }
    expect(workers[0].terminate).not.toHaveBeenCalled();
    vi.runOnlyPendingTimers();
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    const next = verifier.validate(snapshot, events, {});
    expect(workers).toHaveLength(2);
    workers[1].reply();
    await next;
  });

  it('rejects a plausible snapshot that differs from the fully replayed history', async () => {
    const { verifier, workers, snapshot, events } = fixture();
    const checked = verifier.validate({ ...snapshot, name: 'Changed outside history' }, events, {});
    const rejected = expect(checked).rejects.toThrow('HISTORY_SNAPSHOT_MISMATCH');
    workers[0].reply();
    await rejected;
  });

  it('terminates aborted work, ignores its retained callback and permits a separate retry', async () => {
    const { verifier, workers, snapshot, events } = fixture();
    const controller = new AbortController();
    const checked = verifier.validate(snapshot, events, { signal: controller.signal });
    const rejected = expect(checked).rejects.toMatchObject({ code: 'ENGINE_CANCELLED' });
    const late = workers[0].onmessage!;
    controller.abort();
    await rejected;
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    let completed = false;
    const retry = Promise.resolve(verifier.validate(snapshot, events, {})).then(() => {
      completed = true;
    });
    late({ data: processEngineRequest(workers[0].requests[0]) } as MessageEvent);
    await Promise.resolve();
    expect(completed).toBe(false);
    workers[1].reply();
    await retry;
  });

  it('does not start a Worker for a pre-aborted request or after lifecycle disposal', async () => {
    const { verifier, workers, snapshot, events } = fixture();
    const controller = new AbortController();
    controller.abort();
    await expect(verifier.validate(snapshot, events, { signal: controller.signal })).rejects.toMatchObject({
      code: 'ENGINE_CANCELLED',
    });
    expect(workers).toHaveLength(0);
    const checked = verifier.validate(snapshot, events, {});
    const rejected = expect(checked).rejects.toMatchObject({ code: 'ENGINE_CLOSED' });
    verifier.dispose();
    verifier.dispose();
    await rejected;
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    await expect(verifier.validate(snapshot, events, {})).rejects.toMatchObject({ code: 'ENGINE_CLOSED' });
    expect(workers).toHaveLength(1);
  });

  it('keeps queued work alive when another request is cancelled', async () => {
    const { verifier, workers, snapshot, events } = fixture();
    const controller = new AbortController();
    const first = verifier.validate(snapshot, events, {});
    const queued = verifier.validate(snapshot, events, { signal: controller.signal });
    const rejected = expect(queued).rejects.toMatchObject({ code: 'ENGINE_CANCELLED' });
    controller.abort();
    await rejected;
    expect(workers[0].terminate).not.toHaveBeenCalled();
    workers[0].reply();
    await first;
  });

  it.each(['close', 'abort'] as const)(
    'rejects a resolved response if %s happens before its continuation resumes',
    async (action) => {
      const { verifier, workers, snapshot, events } = fixture();
      const controller = new AbortController();
      const checked = verifier.validate(snapshot, events, { signal: controller.signal });
      const rejected = expect(checked).rejects.toMatchObject({
        code: action === 'close' ? 'ENGINE_CLOSED' : 'ENGINE_CANCELLED',
      });
      workers[0].reply();
      if (action === 'close') verifier.dispose();
      else controller.abort();
      await rejected;
    },
  );
});
