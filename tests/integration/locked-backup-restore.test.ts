import { afterEach, describe, expect, it, vi } from 'vitest';
import { BackupHistoryVerifier } from '../../src/app/backupHistoryVerifier';
import type { EngineWorkerPort } from '../../src/app/engineClient';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import { createGame, type GameState } from '../../src/domain';
import { processEngineRequest } from '../../src/domain/engine.worker';
import { createInput } from '../domain/fixtures';
import { makeStore, rawDatabase } from '../storage/helpers';

class ReplayPort implements EngineWorkerPort {
  onmessage: EngineWorkerPort['onmessage'] = null;
  onerror: EngineWorkerPort['onerror'] = null;
  onmessageerror: EngineWorkerPort['onmessageerror'] = null;
  terminated = false;
  postMessage(request: unknown) {
    const copy = structuredClone(request);
    queueMicrotask(() => {
      if (!this.terminated) this.onmessage?.({ data: processEngineRequest(copy) } as MessageEvent);
    });
  }
  terminate() {
    this.terminated = true;
  }
}
const verifiers: BackupHistoryVerifier[] = [];
function callbacks() {
  const verifier = new BackupHistoryVerifier({ workerFactory: () => new ReplayPort() });
  verifiers.push(verifier);
  return { validateDocument, validateEvent: validateStoredEvent, validateGameHistory: verifier.validate };
}
afterEach(() => verifiers.splice(0).forEach((verifier) => verifier.dispose()));

describe('encrypted game recovery without an active collection', () => {
  it.each(['fresh', 'locked'] as const)(
    'validates and restores into a %s store without unlocking or reading existing data',
    async (destination) => {
      const source = (await makeStore(callbacks())).store;
      const sourceSession = await source.createWorkspace({
        label: 'TEST_ONLY source',
        protection: { mode: 'plain' },
      });
      const input = createInput();
      const created = createGame(input);
      if (created.status !== 'accepted') throw new Error('Synthetic game creation failed');
      await source.commitGame(sourceSession, {
        gameId: input.id,
        expectedRevision: null,
        commitId: input.commandId,
        snapshot: created.nextState,
        events: created.events,
      });
      const file = await source.exportBackup(
        { kind: 'workspaces', sessions: [sourceSession] },
        { passphrase: 'TEST_ONLY backup file phrase' },
      );
      await source.lock(sourceSession);

      const { store, name } = await makeStore(callbacks());
      let existingId: string | undefined;
      if (destination === 'locked') {
        const session = await store.createWorkspace({
          label: 'TEST_ONLY existing',
          protection: { mode: 'encrypted', passphrase: 'TEST_ONLY existing phrase' },
        });
        existingId = session.workspaceId;
        await store.put(
          session,
          'settings',
          'preserve-existing',
          { sentinel: 'TEST_ONLY preserved encrypted data' },
          { expectedRevision: null },
        );
        await store.lock(session);
      }
      const raw = await rawDatabase(name);
      const namespaces = ['workspaces', 'documents', 'events', 'commits', 'metadata'] as const;
      const before = await Promise.all(namespaces.map((namespace) => raw.getAll(namespace)));
      const reads = vi.spyOn(store, 'read'),
        lists = vi.spyOn(store, 'list'),
        unlocks = vi.spyOn(store, 'unlockWorkspace');
      await expect(
        store.stageImport(file, { passphrase: 'TEST_ONLY incorrect file phrase' }),
      ).rejects.toMatchObject({ code: 'INVALID_PASSPHRASE_OR_CORRUPT' });
      await expect(store.stageImport(new Blob(['{"invalid":true}']))).rejects.toMatchObject({
        code: 'INVALID_DATA',
      });
      const cancelled = new AbortController();
      cancelled.abort();
      await expect(
        store.stageImport(file, { passphrase: 'TEST_ONLY backup file phrase', signal: cancelled.signal }),
      ).rejects.toMatchObject({ code: 'OPERATION_ABORTED' });
      expect(await Promise.all(namespaces.map((namespace) => raw.getAll(namespace)))).toEqual(before);
      const stage = await store.stageImport(file, { passphrase: 'TEST_ONLY backup file phrase' });
      expect(stage.summary).toMatchObject({
        workspaceCount: 1,
        gameCount: 1,
        eventCount: created.events.length,
      });
      expect(await Promise.all(namespaces.map((namespace) => raw.getAll(namespace)))).toEqual(before);
      const restored = await store.restoreImport(stage, {
        protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored phrase' },
      });
      expect(restored).toHaveLength(1);
      expect(restored[0].id).not.toBe(sourceSession.workspaceId);
      expect(restored[0].id).not.toBe(existingId);
      expect((await store.listWorkspaces()).map((workspace) => workspace.id)).toEqual(
        expect.arrayContaining([restored[0].id, ...(existingId ? [existingId] : [])]),
      );
      expect(await store.listWorkspaces()).toHaveLength(destination === 'fresh' ? 1 : 2);
      expect(reads).not.toHaveBeenCalled();
      expect(lists).not.toHaveBeenCalled();
      expect(unlocks).not.toHaveBeenCalled();
      const previousRows = await Promise.all(
        namespaces.map(async (namespace) =>
          (await raw.getAll(namespace)).filter(
            (row) => 'workspaceId' in row && row.workspaceId === existingId,
          ),
        ),
      );
      const initialRows = before.map((rows) =>
        rows.filter((row) => 'workspaceId' in row && row.workspaceId === existingId),
      );
      expect(previousRows).toEqual(initialRows);
      const importedRows = (await raw.getAll('documents')).filter(
        (row) => row.workspaceId === restored[0].id,
      );
      expect(importedRows.every((row) => row.payload?.mode === 'encrypted')).toBe(true);
      const restoredSession = await store.unlockWorkspace(restored[0].id, 'TEST_ONLY restored phrase');
      expect((await store.read<GameState>(restoredSession, 'games', input.id))?.value).toEqual(
        created.nextState,
      );
      expect(await store.readGameEvents(restoredSession, input.id)).toEqual(created.events);
    },
  );
});
