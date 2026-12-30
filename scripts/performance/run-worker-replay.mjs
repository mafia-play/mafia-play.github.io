// Run: Node 24 scripts/performance/run-worker-replay.mjs --input <project Backup file>
// Native Node Worker threads exercise the actual client and dispatcher. No browser claim.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

if (Number(process.versions.node.split('.')[0]) !== 24) throw new Error('Run this receipt with Node 24');
const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const argument = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index < 0 ? fallback : process.argv[index + 1];
};
const insideProject = (relative) => {
  const resolved = path.resolve(project, relative);
  if (!resolved.startsWith(`${project}${path.sep}`)) throw new Error('Files must stay in the project folder');
  return resolved;
};
const input = insideProject(
  argument(
    '--input',
    '.local-work/todo-completion-2026-12-30/performance/TEST_ONLY-browser-history-100-335.plain-gzip-v2.json',
  ),
);
const output = insideProject(
  argument('--output', '.local-work/todo-completion-2026-12-30/performance/chunked-node-worker-replay.json'),
);
const digest = (value) => createHash('sha256').update(value).digest('hex');
const round = (value) => Number(value.toFixed(2));
const jobs = [];
const cancellations = [];
class NodePort {
  onmessage = null;
  onerror = null;
  onmessageerror = null;
  started = new Map();
  terminated = 0;
  onPost = null;
  constructor() {
    this.worker = new Worker(new URL('./node-engine-worker.mjs', import.meta.url), {
      workerData: { project },
    });
    this.exited = new Promise((resolve) => this.worker.once('exit', resolve));
    this.worker.on('message', (data) => {
      if (data.nodePerformanceWorkerReady) return;
      const started = this.started.get(data.requestId);
      if (started)
        jobs.push({
          ...started.metadata,
          requestId: data.requestId,
          roundTripBeforeReceiverValidationMs: round(performance.now() - started.at),
          responseStatus: data.status,
        });
      this.onmessage?.({ data });
    });
    this.worker.on('error', () => this.onerror?.({ preventDefault() {} }));
    this.worker.on('messageerror', () => this.onmessageerror?.({}));
  }
  postMessage(message) {
    const metadata = {
      eventCount: message.payload.events.length,
      firstSequence: message.payload.events[0]?.sequence ?? null,
      lastSequence: message.payload.events.at(-1)?.sequence ?? null,
      baseRevision: message.payload.base?.revision ?? null,
    };
    this.started.set(message.requestId, { at: performance.now(), metadata });
    this.worker.postMessage(message);
    this.onPost?.(message);
  }
  terminate() {
    this.terminated++;
    void this.worker.terminate();
  }
}

const server = await createServer({
  root: project,
  configFile: false,
  cacheDir: path.join(project, '.local-work/todo-completion-2026-12-30/performance/main-worker-vite-cache'),
  server: { middlewareMode: true, hmr: { port: 0 } },
  appType: 'custom',
});
let client;
let port;
try {
  const { EngineClient } = await server.ssrLoadModule('/src/app/engineClient.ts');
  const { replayHistory } = await server.ssrLoadModule('/src/app/replayHistory.ts');
  const { parseBackup } = await server.ssrLoadModule('/src/storage/backup.ts');
  const inputBytes = fs.readFileSync(input);
  const parsed = await parseBackup(new Blob([inputBytes]), undefined);
  const workspace = parsed.bundle.workspaces[0];
  const snapshot = workspace.documents.find((record) => record.collection === 'games').value;
  const events = workspace.events;
  port = new NodePort();
  client = new EngineClient({ workerFactory: () => port });
  client.setContext(Object.freeze({}));
  const start = performance.now();
  const verified = await replayHistory((payload, options) => client.run('replay', payload, options), events);
  const totalMs = performance.now() - start;
  assert.equal(verified.valid, true);
  assert.deepEqual(verified.state, snapshot);
  const successfulJobs = jobs.slice();
  assert.ok(successfulJobs.every((job) => job.eventCount <= 16 && job.responseStatus === 'success'));
  const controller = new AbortController();
  const replacement = new AbortController();
  const submittedOptions = { signal: controller.signal };
  let laterJobs = 0;
  let abortedAt = null;
  port.onPost = () => {
    if (laterJobs === 0) submittedOptions.signal = replacement.signal;
    if (++laterJobs === 2)
      setTimeout(() => {
        abortedAt = performance.now();
        controller.abort();
      }, 10);
  };
  let returnedPartialState = false;
  try {
    await replayHistory(
      (payload, options) => client.run('replay', payload, options),
      events,
      submittedOptions,
    );
    returnedPartialState = true;
  } catch (error) {
    cancellations.push({
      code: error.code,
      abortToRejectionMs: round(performance.now() - abortedAt),
      jobsStarted: laterJobs,
      returnedPartialState,
      nativeTerminateCalls: port.terminated,
      callerReplacedOptionsSignal: submittedOptions.signal === replacement.signal,
      replacementSignalAborted: replacement.signal.aborted,
    });
    assert.equal(error.code, 'ENGINE_CANCELLED');
  }
  assert.equal(returnedPartialState, false);
  assert.equal(port.terminated, 1);
  await port.exited;
  const files = [
    'src/app/replayHistory.ts',
    'src/app/engineClient.ts',
    'src/domain/engine.worker.ts',
    'scripts/performance/node-engine-worker.mjs',
    'scripts/performance/run-worker-replay.mjs',
  ];
  const report = {
    schemaVersion: 1,
    observedAt: new Date().toISOString(),
    node: process.versions.node,
    platform: `${process.platform}/${process.arch}`,
    scope:
      'Actual EngineClient, shared replay adapter and domain dispatcher in a native Node Worker thread. No storage write, rule inference or main-thread replay engine. The separately regenerated TEST_ONLY Backup is not the earlier timing artifact bytes.',
    exclusions: [
      'Browser DedicatedWorker, CSP and offline caching',
      'IndexedDB and encrypted restore',
      'Android/iOS and human acceptance',
    ],
    timingScope:
      'One native-thread pass. Per-job round trips include startup and transfer until the main receiver callback, before receiver validation. Total time includes complete-history preparation and receiver validation.',
    input: {
      path: path.relative(project, input),
      bytes: inputBytes.length,
      sha256: digest(inputBytes),
      events: events.length,
      revision: snapshot.revision,
      lifecycle: snapshot.lifecycle,
    },
    totalMs: round(totalMs),
    jobs: successfulJobs,
    jobCount: successfulJobs.length,
    maxJobRoundTripMs: Math.max(...successfulJobs.map((job) => job.roundTripBeforeReceiverValidationMs)),
    unchangedJobTimeoutMs: 30_000,
    finalSnapshotEqual: true,
    finalSnapshotSha256: digest(JSON.stringify(verified.state)),
    cancellation: cancellations,
    sourceDigests: files.map((file) => {
      const bytes = fs.readFileSync(path.join(project, file));
      return { path: file, bytes: bytes.length, sha256: digest(bytes) };
    }),
  };
  fs.writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(
    JSON.stringify({
      receipt: path.relative(project, output),
      jobCount: report.jobCount,
      totalMs: report.totalMs,
      maxJobRoundTripMs: report.maxJobRoundTripMs,
      finalSnapshotEqual: true,
      cancellation: report.cancellation,
    }) + '\n',
  );
} finally {
  client?.dispose();
  if (port) {
    port.worker.unref();
    if (!port.terminated) port.terminate();
    await port.exited;
  }
  await server.close();
}
