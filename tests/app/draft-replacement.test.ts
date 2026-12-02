import { describe, expect, it, vi } from 'vitest';
import { DraftQueue, type DraftPersistence } from '../../src/app/draftQueue';

type Value = { text: string };
const valid = (value: unknown): value is Value => !!value && typeof (value as Value).text === 'string';
function deferred<T>() {
  let resolve!: (value: T) => void, reject!: (reason: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
function fixture(write: DraftPersistence<Value>['write'], revision: number | null = 5) {
  const onChange = vi.fn(),
    onError = vi.fn();
  const queue = new DraftQueue<Value>({
    initial: { text: 'Current input' },
    valid,
    onChange,
    onError,
    persistence: {
      read: async () => (revision === null ? null : { revision, value: { text: 'Current input' } }),
      write,
    },
  });
  return { queue, onChange, onError };
}

describe('reviewed whole-draft replacement', () => {
  it('saves an absent destination with null CAS before adopting the reviewed value', async () => {
    const started = deferred<void>(),
      writing = deferred<{ revision: number }>();
    const write = vi.fn<DraftPersistence<Value>['write']>(() => {
      started.resolve();
      return writing.promise;
    });
    const { queue } = fixture(write, null);
    await queue.load();
    const operation = queue.replaceReviewed(
      { text: 'Reviewed older input' },
      { value: { text: 'Current input' }, revision: null },
    );
    await started.promise;
    expect(queue.snapshot).toMatchObject({ value: { text: 'Current input' }, pending: true });
    expect(write).toHaveBeenCalledExactlyOnceWith({ text: 'Reviewed older input' }, null);
    writing.resolve({ revision: 1 });
    expect(await operation).toEqual({ status: 'saved', adopted: true, revision: 1 });
    expect(queue.snapshot).toMatchObject({
      value: { text: 'Reviewed older input' },
      pending: false,
      conflict: false,
    });
    expect(await queue.flush()).toBe(true);
    expect(write).toHaveBeenCalledTimes(1);
  });

  it('drains a pending current edit before comparing its reviewed revision', async () => {
    const started = deferred<void>(),
      writing = deferred<{ revision: number }>();
    const write = vi
      .fn<DraftPersistence<Value>['write']>()
      .mockImplementationOnce(() => {
        started.resolve();
        return writing.promise;
      })
      .mockResolvedValueOnce({ revision: 7 });
    const { queue } = fixture(write);
    await queue.load();
    queue.update({ text: 'Latest current edit' });
    await started.promise;
    const replacement = queue.replaceReviewed(
      { text: 'Reviewed copy' },
      { value: { text: 'Latest current edit' }, revision: 6 },
    );
    writing.resolve({ revision: 6 });
    expect(await replacement).toEqual({ status: 'saved', adopted: true, revision: 7 });
    expect(write.mock.calls).toEqual([
      [{ text: 'Latest current edit' }, 5],
      [{ text: 'Reviewed copy' }, 6],
    ]);
  });

  it('keeps an edit queued during replacement and carries the accepted revision into its next full-value write', async () => {
    const started = deferred<void>(),
      writing = deferred<{ revision: number }>();
    const write = vi
      .fn<DraftPersistence<Value>['write']>()
      .mockImplementationOnce(() => {
        started.resolve();
        return writing.promise;
      })
      .mockResolvedValueOnce({ revision: 7 })
      .mockResolvedValueOnce({ revision: 8 });
    const { queue } = fixture(write);
    await queue.load();
    const replacement = queue.replaceReviewed(
      { text: 'Reviewed copy' },
      { value: { text: 'Current input' }, revision: 5 },
    );
    await started.promise;
    queue.update({ text: 'Newer local input' });
    writing.resolve({ revision: 6 });
    expect(await replacement).toEqual({ status: 'saved', adopted: false, revision: 6 });
    expect(queue.snapshot.value).toEqual({ text: 'Newer local input' });
    expect(await queue.flush()).toBe(true);
    expect(write.mock.calls).toEqual([
      [{ text: 'Reviewed copy' }, 5],
      [{ text: 'Newer local input' }, 6],
    ]);
    expect(
      await queue.replaceReviewed(
        { text: 'Another reviewed copy' },
        { value: { text: 'Newer local input' }, revision: 7 },
      ),
    ).toEqual({ status: 'saved', adopted: true, revision: 8 });
  });

  it('refuses a simultaneous replacement rather than queueing another copy', async () => {
    const started = deferred<void>(),
      writing = deferred<{ revision: number }>();
    const write = vi.fn<DraftPersistence<Value>['write']>(() => {
      started.resolve();
      return writing.promise;
    });
    const { queue } = fixture(write);
    await queue.load();
    const review = { value: { text: 'Current input' }, revision: 5 };
    const first = queue.replaceReviewed({ text: 'First' }, review);
    expect(await queue.replaceReviewed({ text: 'Second' }, review)).toEqual({ status: 'busy' });
    await started.promise;
    writing.resolve({ revision: 6 });
    expect(await first).toEqual({ status: 'saved', adopted: true, revision: 6 });
    expect(write).toHaveBeenCalledTimes(1);
  });

  it.each([
    { value: { text: 'Different input' }, revision: 5 },
    { value: { text: 'Current input' }, revision: 4 },
  ])('refuses a stale review without changing the queue or writing', async (review) => {
    const write = vi.fn<DraftPersistence<Value>['write']>();
    const { queue } = fixture(write);
    await queue.load();
    expect(await queue.replaceReviewed({ text: 'Copy' }, review)).toEqual({ status: 'stale' });
    expect(queue.snapshot).toMatchObject({ value: { text: 'Current input' }, conflict: false });
    expect(write).not.toHaveBeenCalled();
  });

  it.each(['REVISION_CONFLICT', 'QUOTA_EXCEEDED'])(
    'preserves visible input on %s and requires explicit reload before retry',
    async (code) => {
      const write = vi.fn<DraftPersistence<Value>['write']>().mockRejectedValue(new Error(code));
      const { queue, onError } = fixture(write);
      await queue.load();
      const review = { value: { text: 'Current input' }, revision: 5 };
      expect(await queue.replaceReviewed({ text: 'Copy' }, review)).toEqual({ status: 'failed' });
      expect(queue.snapshot).toMatchObject({
        value: { text: 'Current input' },
        conflict: true,
        pending: false,
      });
      expect(await queue.replaceReviewed({ text: 'Copy' }, review)).toEqual({ status: 'failed' });
      expect(write).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledTimes(1);
      const reloaded = fixture(async () => ({ revision: 8 }), 7);
      await reloaded.queue.load();
      expect(
        await reloaded.queue.replaceReviewed(
          { text: 'Copy after explicit reload' },
          { value: { text: 'Current input' }, revision: 7 },
        ),
      ).toEqual({ status: 'saved', adopted: true, revision: 8 });
    },
  );

  it('ignores a late accepted replacement after disposal and never publishes against a new context', async () => {
    const started = deferred<void>(),
      writing = deferred<{ revision: number }>();
    const { queue, onChange, onError } = fixture(() => {
      started.resolve();
      return writing.promise;
    });
    await queue.load();
    const replacement = queue.replaceReviewed(
      { text: 'Old context copy' },
      { value: { text: 'Current input' }, revision: 5 },
    );
    await started.promise;
    queue.dispose();
    onChange.mockClear();
    writing.resolve({ revision: 6 });
    expect(await replacement).toEqual({ status: 'saved', adopted: false, revision: 6 });
    expect(queue.snapshot.value).toEqual({ text: 'Current input' });
    expect(onChange).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it('captures caller data before awaits instead of accepting a mutated review or replacement', async () => {
    const write = vi.fn<DraftPersistence<Value>['write']>().mockResolvedValue({ revision: 6 });
    const { queue } = fixture(write);
    await queue.load();
    const next = { text: 'Reviewed copy' },
      review = { value: { text: 'Current input' }, revision: 5 };
    const replacement = queue.replaceReviewed(next, review);
    next.text = 'Changed after confirmation';
    review.value.text = 'Forged current input';
    expect(await replacement).toEqual({ status: 'saved', adopted: true, revision: 6 });
    expect(write).toHaveBeenCalledExactlyOnceWith({ text: 'Reviewed copy' }, 5);
  });
});
