import { describe, expect, it } from 'vitest';
import { replayGame } from '../../src/domain';
import { deriveTimeline } from '../../src/app/statistics';
import {
  parseBackup,
  serializeBackup,
  validateBundle,
  validateBundleHistories,
} from '../../src/storage/backup';
import { buildWorkload, workloadBundle } from '../../scripts/performance/workloads';
import { assertWorkload, jsonCost } from '../../scripts/performance/assertions';

describe('current large-player workload invariants', () => {
  it.each([30, 50, 100] as const)(
    'preserves %i players, independent resources and explicit statistics',
    (playerCount) => {
      const workload = buildWorkload({ playerCount, noteEdits: 0, allDecisions: false });
      const timeline = assertWorkload(workload);
      expect(timeline.activeMs).toBe(4000);
      expect(workload.state.resources).toHaveLength(playerCount * 5);
      const replay = replayGame(null, workload.events);
      expect(replay.valid).toBe(true);
      if (replay.valid) expect(replay.state).toEqual(workload.state);
    },
  );

  it('bounds recent checkpoints without deleting the 100-player accepted journal', () => {
    const workload = buildWorkload({ playerCount: 100, noteEdits: 16, allDecisions: false });
    assertWorkload(workload);
    expect(workload.trimWarnings).toBeGreaterThan(0);
    expect(workload.events).toHaveLength(25);
    expect(workload.beforeFinish.undoStack.length).toBeLessThan(23);
    expect(jsonCost(workloadBundle([workload])).nodes).toBeGreaterThan(jsonCost(workload.state).nodes);
  });

  it('round-trips an actual 100-player compressed journal with history validation', async () => {
    const workload = buildWorkload({ playerCount: 100, noteEdits: 0, allDecisions: false });
    const bundle = validateBundle(workloadBundle([workload]));
    const file = await serializeBackup(bundle, undefined, undefined, 'gzip');
    const parsed = await parseBackup(file, undefined);
    expect(parsed.version).toBe(2);
    expect(parsed.compression).toBe('gzip');
    expect(parsed.bundle).toEqual(bundle);
    let validated = 0;
    await validateBundleHistories(parsed.bundle, (snapshot, events) => {
      const result = replayGame(null, events as typeof workload.events);
      expect(result.valid).toBe(true);
      if (result.valid) expect(result.state).toEqual(snapshot);
      validated++;
    });
    expect(validated).toBe(1);
  });

  it('retains refusal and cancellation boundaries for the actual large-player bundle', async () => {
    const workload = buildWorkload({ playerCount: 100, noteEdits: 0, allDecisions: false });
    const bundle = workloadBundle([workload]);
    const controller = new AbortController();
    controller.abort();
    let checked = false;
    await expect(
      validateBundleHistories(
        bundle,
        () => {
          checked = true;
        },
        controller.signal,
      ),
    ).rejects.toMatchObject({ code: 'OPERATION_ABORTED' });
    await expect(serializeBackup(bundle, undefined, controller.signal)).rejects.toMatchObject({
      code: 'OPERATION_ABORTED',
    });
    expect(checked).toBe(false);
    expect(replayGame(null, Array(100_001).fill(null))).toMatchObject({
      valid: false,
      issues: [{ code: 'REPLAY_LIMIT' }],
    });
    const gap = deriveTimeline(
      workload.state,
      workload.events.filter((_, index) => index !== 4),
      workload.state.updatedAt,
    );
    expect(gap).toEqual({ status: 'unknown', reason: 'HISTORY_HEAD_MISMATCH' });
  });
});
