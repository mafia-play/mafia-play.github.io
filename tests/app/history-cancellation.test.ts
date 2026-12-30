import { describe, expect, it, vi } from 'vitest';
import { readAllGameEvents } from '../../src/app/history';
import type { GameEvent } from '../../src/domain';
import type { LocalStore, WorkspaceSession } from '../../src/storage/types';
import { createGame } from '../../src/domain';
import { createInput } from '../domain/fixtures';

const session = Object.freeze({}) as WorkspaceSession;
const created = createGame(createInput());
if (created.status !== 'accepted') throw new Error('Synthetic fixture creation failed');
const template = created.events[0];
const page = (start: number, length: number): GameEvent[] =>
  Array.from({ length }, (_, offset) => ({ ...template, sequence: start + offset }));
const storage = (readGameEvents: ReturnType<typeof vi.fn>) => ({ readGameEvents }) as unknown as LocalStore;
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

describe('journal read cancellation between pages', () => {
  it('does not start a read for an already expired scope', async () => {
    const controller = new AbortController();
    controller.abort();
    const read = vi.fn();
    await expect(
      readAllGameEvents(storage(read), session, 'synthetic', controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError', message: 'HISTORY_READ_ABORTED' });
    expect(read).not.toHaveBeenCalled();
  });

  it('waits for a non-interruptible pending read, discards it and starts no next page', async () => {
    const pending = deferred<GameEvent[]>();
    const read = vi.fn(() => pending.promise);
    const controller = new AbortController();
    let settled = false;
    const reading = readAllGameEvents(storage(read), session, 'synthetic', controller.signal);
    const checked = expect(reading).rejects.toMatchObject({ name: 'AbortError' });
    void reading.then(
      () => {
        settled = true;
      },
      () => {
        settled = true;
      },
    );
    controller.abort();
    await Promise.resolve();
    expect(settled).toBe(false);
    pending.resolve(page(1, 1000));
    await checked;
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('checks cancellation before returning a short final page', async () => {
    const controller = new AbortController();
    const read = vi.fn(async () => {
      controller.abort();
      return page(1, 1);
    });
    await expect(
      readAllGameEvents(storage(read), session, 'synthetic', controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('treats a pending error from an expired scope as cancellation', async () => {
    const pending = deferred<GameEvent[]>();
    const controller = new AbortController();
    const read = vi.fn(() => pending.promise);
    const reading = readAllGameEvents(storage(read), session, 'synthetic', controller.signal);
    const checked = expect(reading).rejects.toMatchObject({
      name: 'AbortError',
      message: 'HISTORY_READ_ABORTED',
    });
    controller.abort();
    pending.reject(new Error('Synthetic stale read failure'));
    await checked;
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('preserves existing callers and exact page order when no signal is supplied', async () => {
    const read = vi.fn().mockResolvedValueOnce(page(1, 1000)).mockResolvedValueOnce(page(1001, 1));
    const events = await readAllGameEvents(storage(read), session, 'synthetic');
    expect(events.map((event) => event.sequence)).toEqual(
      Array.from({ length: 1001 }, (_, index) => index + 1),
    );
    expect(read.mock.calls).toEqual([
      [session, 'synthetic', { afterSequence: 0, limit: 1000 }],
      [session, 'synthetic', { afterSequence: 1000, limit: 1000 }],
    ]);
  });

  it('preserves an active-scope storage error and the existing history-limit refusal', async () => {
    const failure = new Error('Synthetic active read failure');
    await expect(
      readAllGameEvents(storage(vi.fn().mockRejectedValue(failure)), session, 'synthetic'),
    ).rejects.toBe(failure);
    const repeated = vi.fn().mockResolvedValueOnce(page(1, 1000)).mockResolvedValueOnce(page(1000, 1));
    await expect(readAllGameEvents(storage(repeated), session, 'synthetic')).rejects.toThrow('HISTORY_LIMIT');
  });
});
