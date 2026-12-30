// Native Node Worker-thread adapter for local measurements, not a browser Worker.
import path from 'node:path';
import { parentPort, workerData } from 'node:worker_threads';
import { createServer } from 'vite';

const server = await createServer({
  root: workerData.project,
  configFile: false,
  cacheDir: path.join(
    workerData.project,
    '.local-work/todo-completion-2026-12-30/performance/worker-vite-cache',
  ),
  server: { middlewareMode: true, hmr: { port: 0 } },
  appType: 'custom',
});
const { processEngineRequest } = await server.ssrLoadModule('/src/domain/engine.worker.ts');
parentPort.on('message', (message) => parentPort.postMessage(processEngineRequest(message)));
parentPort.postMessage({ nodePerformanceWorkerReady: true });
