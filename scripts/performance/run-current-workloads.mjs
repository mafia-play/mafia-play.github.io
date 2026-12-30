// Node evidence only. Run with Node 24 from the project root.
// Output defaults to the ignored in-project performance work folder.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

if (Number(process.versions.node.split('.')[0]) !== 24) throw new Error('Run this receipt with Node 24');
const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const argument = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index < 0 ? fallback : process.argv[index + 1];
};
const output = path.resolve(
  project,
  argument('--output', '.local-work/todo-completion-2026-12-30/performance/current-node-workloads.json'),
);
if (!output.startsWith(`${project}${path.sep}`)) throw new Error('Receipt must stay in the project folder');
const editCount = Number(argument('--edits', '128'));
const largeHistoryEdits = Number(argument('--history-edits', '1024'));
const statisticsGames = Number(argument('--statistics-games', '1000'));
for (const value of [editCount, largeHistoryEdits, statisticsGames])
  if (!Number.isSafeInteger(value) || value < 1 || value > 10_000) throw new Error('Invalid workload count');
fs.mkdirSync(path.dirname(output), { recursive: true });
const hash = (value) => createHash('sha256').update(value).digest('hex');
const round = (value) => Number(value.toFixed(2));
const distribution = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    samples: values.length,
    meanMs: round(values.reduce((a, b) => a + b, 0) / values.length),
    p50Ms: round(sorted[Math.floor((values.length - 1) * 0.5)]),
    p95Ms: round(sorted[Math.floor((values.length - 1) * 0.95)]),
    maxMs: round(sorted.at(-1)),
  };
};
const sourceFiles = [
  'src/domain/engine.ts',
  'src/domain/replay.ts',
  'src/domain/history.ts',
  'src/domain/validation.ts',
  'src/domain/safety.ts',
  'src/storage/backup.ts',
  'src/storage/compression.ts',
  'src/storage/json.ts',
  'src/app/statistics.ts',
  'scripts/performance/workloads.ts',
  'scripts/performance/assertions.ts',
  'scripts/performance/run-current-workloads.mjs',
];
const report = {
  schemaVersion: 1,
  observedAt: new Date().toISOString(),
  complete: false,
  environment: {
    node: process.versions.node,
    platform: process.platform,
    architecture: process.arch,
    cpu: os.cpus()[0]?.model,
    logicalCpus: os.cpus().length,
  },
  configuration: {
    players: [30, 50, 100],
    abilitiesPerPlayer: 5,
    editsPerPlayerProfile: editCount,
    largeHistory: { players: 30, edits: largeHistoryEdits },
    statisticsGames,
  },
  scope:
    'Real pure engine, replay, Backup codec and statistics code through Vite SSR. Synthetic rules, names and outcomes. No player data or private state is written to the receipt.',
  timingScope:
    'One measured pass per workload without a warmup. Command distributions contain different successive commands, not repeated independent experiments. Timer lateness is a Node event-loop probe with a 5 ms interval. Memory observations are process snapshots, not peaks.',
  exclusions: [
    'Physical Android or iPhone',
    'Browser rendering and DedicatedWorker transport',
    'IndexedDB, disk durability and quota',
    'Offline cache and network behavior',
    'Human usability',
    'Scenario balance or publisher-rule certification',
    'Full-release acceptance',
  ],
  sourceDigests: sourceFiles.map((file) => {
    const bytes = fs.readFileSync(path.join(project, file));
    return { path: file, bytes: bytes.length, sha256: hash(bytes) };
  }),
  profiles: [],
};
const flush = () => fs.writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
const progress = (value) => process.stdout.write(`${JSON.stringify(value)}\n`);
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function timed(name, action, rows) {
  let last = performance.now();
  let maxTimerLatenessMs = 0;
  const tick = setInterval(() => {
    const now = performance.now();
    maxTimerLatenessMs = Math.max(maxTimerLatenessMs, now - last - 5);
    last = now;
  }, 5);
  await delay(6);
  const start = performance.now();
  try {
    const value = await action();
    const ms = performance.now() - start;
    await delay(1);
    const memory = process.memoryUsage();
    rows.push({
      name,
      ms: round(ms),
      maxTimerLatenessMs: round(maxTimerLatenessMs),
      rssBytesAfter: memory.rss,
      heapUsedBytesAfter: memory.heapUsed,
    });
    progress({ stage: name, ms: round(ms), maxTimerLatenessMs: round(maxTimerLatenessMs) });
    flush();
    return value;
  } finally {
    clearInterval(tick);
  }
}

const server = await createServer({
  root: project,
  configFile: false,
  cacheDir: path.join(project, '.local-work/todo-completion-2026-12-30/performance/vite-cache'),
  server: { middlewareMode: true },
  appType: 'custom',
});
try {
  const api = await server.ssrLoadModule('/src/domain/index.ts');
  const fixtures = await server.ssrLoadModule('/tests/domain/fixtures.ts');
  const backup = await server.ssrLoadModule('/src/storage/backup.ts');
  const storageJson = await server.ssrLoadModule('/src/storage/json.ts');
  const statistics = await server.ssrLoadModule('/src/app/statistics.ts');
  const { buildWorkload, workloadBundle } = await server.ssrLoadModule('/scripts/performance/workloads.ts');
  const { assertWorkload, jsonCost } = await server.ssrLoadModule('/scripts/performance/assertions.ts');
  report.budgets = {
    backup: storageJson.LIMITS,
    defaultWorkerTimeoutMs: 30_000,
    budgetedHistoryNodes: 100_000,
    budgetedHistoryStringUnits: 2_097_152,
  };

  for (const configuration of [
    ...[30, 50, 100].map((playerCount) => ({
      playerCount,
      noteEdits: editCount,
      id: `current-${playerCount}`,
    })),
    { playerCount: 30, noteEdits: largeHistoryEdits, id: 'current-long-history' },
  ]) {
    const profile = { id: configuration.id, ...configuration, stages: [], backupModes: [] };
    report.profiles.push(profile);
    const workload = await timed(
      `${profile.id}:commands`,
      () => buildWorkload(configuration),
      profile.stages,
    );
    const timeline = await timed(
      `${profile.id}:independent-expectations`,
      () => assertWorkload(workload),
      profile.stages,
    );
    profile.correctness = {
      acceptedRequestedCommands: true,
      independentStateAndTimelineExpectations: true,
      revision: workload.state.revision,
      eventCount: workload.events.length,
      resourceCount: workload.state.resources.length,
      activeMs: timeline.activeMs,
      historyTrimWarnings: workload.trimWarnings,
    };
    profile.commandDistribution = distribution(workload.commandMs.map((row) => row.ms));
    profile.commandTypes = [...new Set(workload.commandMs.map((row) => row.type))].map((type) => ({
      type,
      ...distribution(workload.commandMs.filter((row) => row.type === type).map((row) => row.ms)),
    }));
    profile.snapshot = jsonCost(workload.state);
    profile.preFinishSnapshot = jsonCost(workload.beforeFinish);
    profile.preFinishUndoCount = workload.beforeFinish.undoStack.length;
    profile.journal = jsonCost(workload.events);
    profile.journalSha256 = hash(JSON.stringify(workload.events));
    const replay = await timed(
      `${profile.id}:full-replay`,
      () => api.replayGame(null, workload.events),
      profile.stages,
    );
    assert.equal(replay.valid, true, `Replay failed in ${profile.id}`);
    assert.deepEqual(replay.state, workload.state);
    profile.correctness.fullReplayEqualsSnapshot = true;
    profile.replayExceedsDefaultWorkerTimeout = profile.stages.at(-1).ms > 30_000;
    const bundle = workloadBundle([workload]);
    profile.bundle = jsonCost(bundle);
    try {
      await timed(`${profile.id}:bundle-validation`, () => backup.validateBundle(bundle), profile.stages);
      profile.bundleValidation = { valid: true };
    } catch (error) {
      profile.bundleValidation = { valid: false, code: error.code, details: error.details };
      if (error.code !== 'LIMIT_EXCEEDED') throw error;
      progress({ profile: profile.id, refused: profile.bundleValidation });
    }
    if (profile.bundleValidation.valid) {
      for (const [mode, compression, passphrase] of [
        ['plain-v1', undefined, undefined],
        ['encrypted-v1', undefined, 'synthetic benchmark backup phrase'],
        ['plain-gzip-v2', 'gzip', undefined],
        ['encrypted-gzip-v2', 'gzip', 'synthetic benchmark backup phrase'],
      ]) {
        const row = { mode, stages: [] };
        profile.backupModes.push(row);
        try {
          const file = await timed(
            `${profile.id}:${mode}:serialize`,
            () => backup.serializeBackup(bundle, passphrase, undefined, compression),
            row.stages,
          );
          row.fileBytes = file.size;
          const parsed = await timed(
            `${profile.id}:${mode}:parse`,
            () => backup.parseBackup(file, passphrase),
            row.stages,
          );
          assert.deepEqual(parsed.bundle, bundle);
          assert.equal(parsed.encrypted, passphrase !== undefined);
          assert.equal(parsed.version, compression ? 2 : 1);
          row.roundTripEqual = true;
        } catch (error) {
          if (error.code !== 'BACKUP_TOO_LARGE') throw error;
          row.refusal = { code: error.code, details: error.details ?? null };
        }
      }
    }
    flush();
    progress({
      completedProfile: profile.id,
      revision: workload.state.revision,
      bundleNodes: profile.bundle.nodes,
      replayExceedsDefaultWorkerTimeout: profile.replayExceedsDefaultWorkerTimeout,
    });
  }

  report.statistics = {
    scope:
      '1000 distinct real-engine-created synthetic journals, with only their small derived summaries retained. Player IDs repeat intentionally across sessions. No full event arrays are retained between sessions.',
    stages: [],
  };
  const timelines = await timed(
    'statistics:derive-real-journals',
    () => {
      const rows = [];
      for (let index = 0; index < statisticsGames; index++) {
        const playerCount = [30, 50, 100][index % 3];
        const input = {
          ...fixtures.createInput(playerCount),
          id: `statistics-${index}`,
          commandId: `statistics-create-${index}`,
          historyPolicy: 'budgeted-v1',
          scenario: { ...fixtures.syntheticScenario(), initialPhaseId: 'day' },
        };
        const created = api.createGame(input);
        assert.equal(created.status, 'accepted');
        let state = created.nextState;
        const events = [...created.events];
        for (const command of [
          {
            type: 'set-allocation',
            method: 'manual',
            allocation: state.players.map((player, seat) => ({
              playerId: player.id,
              roleId: seat === 0 ? 'observer' : seat === playerCount - 1 ? 'opponent' : 'ordinary',
            })),
          },
          { type: 'start-game' },
          {
            type: 'finish-game',
            outcome: {
              kind: 'winners',
              basis: 'manual',
              winnerTeamIds: ['town'],
              winnerPlayerIds: [],
              reason: 'Synthetic statistics benchmark result',
              ruleRefs: [],
            },
          },
        ]) {
          const accepted = api.executeCommand(state, fixtures.envelope(state, command));
          assert.equal(accepted.status, 'accepted');
          state = accepted.nextState;
          events.push(...accepted.events);
        }
        const derived = statistics.deriveTimeline(state, events, state.updatedAt);
        assert.equal(derived.status, 'known');
        assert.equal(derived.value.activeMs, 1000);
        rows.push(derived.value);
      }
      return rows;
    },
    report.statistics.stages,
  );
  const aggregate = await timed(
    'statistics:aggregate',
    () => statistics.aggregateStatistics(timelines),
    report.statistics.stages,
  );
  assert.equal(aggregate.completed, statisticsGames);
  assert.equal(aggregate.cancelled, 0);
  assert.equal(aggregate.unfinished, 0);
  assert.equal(aggregate.compositions.length, Math.min(3, statisticsGames));
  assert.equal(aggregate.scenarios.length, 1);
  assert.equal(aggregate.scenarios[0].activeMs, statisticsGames * 1000);
  assert.equal(aggregate.teams.find((row) => row.teamId === 'town').won, statisticsGames);
  assert.equal(aggregate.players.find((row) => row.id === 'p1').played, statisticsGames);
  assert.equal(aggregate.players.find((row) => row.id === 'p1').explicitIndividualWins, 0);
  report.statistics.correctness = {
    games: statisticsGames,
    completed: aggregate.completed,
    compositionGroups: aggregate.compositions.length,
    uniquePlayerIds: aggregate.players.length,
    activeMs: aggregate.scenarios[0].activeMs,
    individualWinsInvented: false,
  };
  report.statistics.derivedSummaries = jsonCost(timelines);
  report.statistics.aggregates = jsonCost(aggregate);
  report.complete = true;
  report.completedAt = new Date().toISOString();
  flush();
  progress({ receipt: path.relative(project, output), complete: true });
} catch (error) {
  report.failure = {
    name: error?.name ?? 'Error',
    code: error?.code ?? null,
    message: String(error?.message ?? error),
  };
  flush();
  throw error;
} finally {
  await server.close();
}
