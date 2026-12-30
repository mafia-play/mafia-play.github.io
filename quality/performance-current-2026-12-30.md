# Large workload measurements, December 30, 2026

Reusable local probes now exercise real domain commands, replay, statistics and Backup codecs for 30, 50 and 100 players. Every player has five independent ability resources. The separate longer-history case has 1,024 note edits. Independent expectations check players/resources, revisions, resource consumption, bounded undo history, accepted journals, explicit outcomes and timeline totals.

## Node measurements

The [workload receipt](performance-workloads-2026-12-30.json) records one Node 24.24.0 run on Windows x64, including machine details, source digests and timing scope. All four histories replayed to their exact snapshots and all sixteen plain/encrypted v1/gzip-v2 codec round trips passed.

| Players | Events | Whole-domain replay |
| ------- | ------ | ------------------- |
| 30      | 195    | 13.73 seconds       |
| 50      | 235    | 18.32 seconds       |
| 100     | 335    | 42.45 seconds       |
| 30      | 1,091  | 107.38 seconds      |

The largest accepted bundle had 2,048,218 nodes, below the unchanged 4,194,304-node ceiling. One thousand distinct short journals produced correct statistics; generation plus derivation took 13.70 seconds and aggregation alone took 32.59 ms. Those durations are separate operations and are not a browser-rendering benchmark.

The longer replay times exposed a single-job scheduling limitation. The new shared replay adapter retains complete-history validation and sends bounded work to the existing Worker operation. The [native Node Worker receipt](performance-worker-2026-12-30.json) records a separately regenerated 100-player fixture, 335 events and 21 jobs, with an exact final snapshot match. Total time was 58.34 seconds; the longest request round trip was 3.87 seconds, measured before receiver validation. The existing 30-second per-job deadline remains. This measures bounded scheduling, not a speedup claim.

Replacing the caller options' signal during job one and aborting the original controller during job two still rejected in 0.94 ms, invoked native thread termination once and returned no successful prefix. This is a native Node thread result, not a browser DedicatedWorker or IndexedDB restore result.

## Reproduction and checks

Use Node 24 from the project root. `scripts/performance/run-current-workloads.mjs` writes its receipt into ignored `.local-work/` by default. `scripts/performance/run-worker-replay.mjs` accepts a synthetic Backup file and an in-project output path. Their source fingerprints and exact inputs are recorded in the receipts. Six workload-contract tests verify the resource/replay/Backup/cancellation boundaries without asserting machine-specific speed limits.

## Limits still requiring observation

The receipts do not pass the physical Android/iOS, desktop browser matrix, memory/quota/eviction, human-use or full-release performance gate. The Node codec work showed seconds of scheduled-timer delay, including roughly 3.5 seconds in a large Backup preparation stage. Main-thread preparation, UI responsiveness and peak memory still need actual browser/device assessment. Node RSS includes the probe's retained workloads and cannot be presented as a phone memory measurement. The separate production browser receipt records any actual restore/replay result.
