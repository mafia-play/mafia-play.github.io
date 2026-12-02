# Storage and transfer evidence, internal development

Recorded on 2026-11-23. This is not an independent security audit, physical-device test or authorization for release.

## Recorded test run

`npx vitest run tests/storage tests/integration/domain-storage.test.ts` ran in the then-current checkout:

- 5 test files, 39 tests passed, zero failures.
- 36 storage tests and 3 domain/storage integration tests.
- Environment: Node.js `v24.22.3`, Vitest `5.1.1`, `fake-indexeddb` `6.2.8` and Node WebCrypto.
- Last recorded run: 09:35, runner local time, America/Los_Angeles; Vitest reported 1.72 seconds. This is not a KDF or mobile-browser benchmark.
- Typecheck reported no storage or domain/storage test errors. At that point PublicDisplay still used the removed public-projection `reason` field; this was reported to its UI owner. The integration owner records whole-project status.

## Actual coverage

| Boundary                    | Evidence                                                                                                                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CRUD, resume and isolation  | Multiple workspaces, read/update/delete, connection close/reopen, independent data, tombstones and ABA prevention.                                                                                                              |
| CAS                         | Two independent connections with a shared revision; only one distinct writer succeeds.                                                                                                                                          |
| Atomic commit               | Injected quota failure after the snapshot and part of a batch, plus an asynchronous unique-index failure; snapshot, events and receipt all roll back, with no success notification.                                             |
| Idempotency                 | Concurrent retry and retry after reopen produce one receipt and batch; reuse of a command with different content is rejected.                                                                                                   |
| Workspace lock              | BroadcastChannel between instances, durable epoch, read/write/resume without receiving a notification, delayed notification and forged token.                                                                                   |
| Encryption                  | Random DEK wrapped with PBKDF2/AES-GCM, unwrap independent of the implementation helper, non-extractable key, no plaintext data/passphrase, fresh nonce, wrong phrase, ciphertext tamper, AAD swap and plaintext downgrade.     |
| Bounded untrusted Backup    | Plain/encrypted round-trip, single-game or collection selection, file size before reading, malformed/deep JSON, prototype key, duplicate identity, incomplete sequence/batch, unknown version and KDF bounds before derivation. |
| Stage/restore               | No stage write; forged, foreign-instance and consumed tokens; concurrent restore; multi-record rollback and retry; fresh namespace and preservation of previous data.                                                           |
| Delete and Reset            | Atomic clear of this DB's four stores, preservation of unrelated DBs, invalidated sessions and no stale-tab overwrite, rollback of clear and deletion limited to one workspace.                                                 |
| DB version                  | An unknown future version is rejected without reset or downgrade and its data remains intact.                                                                                                                                   |
| Domain integration          | Synthetic game creation, allocation, card disclosure, manual night, public announcement, encrypted export/restore, reopen and exact replay.                                                                                     |
| Semantic import consistency | A structurally valid snapshot inconsistent with its log, and a schema-valid event with a forged result, are rejected before restore even with a recomputed checksum.                                                            |

Fixtures are deliberately synthetic. These tests do not verify a published Mafia scenario's rules.

## Integration contract

The application must open `openLocalStore` with trusted `validateDocument`, `validateEvent` and `validateGameHistory` callbacks. The history callback uses `replayGame(null,events)` and a canonical structural comparison with the snapshot. Snapshot and events are immutable in the callback; a callback failure does not echo private data in the storage message. Generic storage without callbacks checks bounded JSON, structure and CAS only, not game rules or meaning.

On resume or visibilitychange, the application must call `refreshSession`. Lock, workspace deletion and reset have distinct notifications. Reset is called only after explicit UI confirmation. A complete game Backup must contain every event with its snapshot.

## Limits and open work

- `fake-indexeddb` runs IndexedDB in memory. It does not prove disk durability, eviction, real quota, private browsing or power-loss behavior.
- Multiple instances and notifications were tested in Node. Frozen real tabs, Safari/iOS, WebKit, Firefox and Chromium still need browser/device checks.
- The 600,000-iteration cost is an initial choice. Mobile latency, memory and UX have not been benchmarked.
- Hard file/JSON bounds apply. The later revision added signal/cancellation and the async Worker callback tested in the addendum below. Device progress/cancel UX and main-thread parsing/serialization remain UI/performance gates.
- `durability:'strict'` and persistence are browser requests. An independent Backup is still needed.
- This layer does not guarantee protection against XSS, a powerful extension, an infected device, owner manipulation of the browser or physical memory erasure.
- These tests do not cover UI accessibility, cold offline startup, the service worker, CSP, PWA installation or moderator acceptance.

## Application validation boundary

The document callback gained a third recordId argument during UI review. Payload identity is checked against the actual key on read, write, export, stage and restore. Six tests in `tests/app/record-identity.test.ts` cover a valid-checksum Backup with a diverted ID, invalid writes, reads/exports of previously invalid data and revalidation during restore. The last two test a 209-character composite key, the 256-character record-key bound and rejection of 257 in the API and Backup. Domain, workspace and event IDs remain limited to 128. Details are in `quality/app-audit.md`.

Initial ownership covered `src/storage/`, `tests/storage/`, `tests/integration/domain-storage.test.ts` and `docs/storage-contract.md`. UI/domain were unchanged in that first stage; adapter and Worker ownership was assigned separately later. This work performed no deployment, remote Git or package-configuration change.

## Worker, async callbacks and DB v2

Final related command in the same checkout:

`npx vitest run tests/storage tests/integration/domain-storage.test.ts tests/app/engineClient.test.ts tests/app/validation.test.ts tests/app/record-identity.test.ts tests/app/public-channel.test.ts`

Result: **12 files and 140 tests passed, zero failures**. Recorded Vitest start: 10:25:59; duration: 5.92 seconds. This is one Node run, not a browser, KDF or phone benchmark. Concurrent tests run by other owners are excluded.

### Additional evidence

- The 12 tests in `tests/storage/async-history.test.ts` cover awaited history rejection on stage, restore and export, including rejection with undefined; no premature token, controlled retry and signal propagation.
- The same file covers local reset/close, cross-connection reset without BroadcastChannel, stale tokens, reset during crypto, transaction abort and releaseImport. No write transaction is held across an awaited validator.
- The 3 tests in `tests/storage/migration.test.ts` cover populated v1 plain/encrypted event, settings and receipt bytes unchanged in v2, unlock/replay, versionchange, blocked upgrade and epoch-clear rollback.
- The 4 tests in `tests/storage/backup-budget.test.ts` cover plain/encrypted round-trip with an aggregate above 500,000 nodes, rejection of a single oversized record and rejection of encrypted expansion before Blob/KDF. The aggregate limit remains 4,194,304 nodes and the file limit 64 MiB.
- The 19 tests in `tests/app/engineClient.test.ts` cover the five-operation allowlist, terminate, mocked ports, bounded queue, queued/active cancellation, late callbacks, context change/null, timeout, static errors without a synchronous fallback and aggregate replay.
- Legacy `validateStoredHistory` uses separate aggregate and per-event budgets. An additional test accepts two individually safe records while rejecting one oversized record. The main application uses the Worker for heavy replay.

### Backup budget probe

`node tests/performance/probe-backup-budget.mjs tests/performance/backup-budget-after.json` used 100 players, 500 ability resources, 100 accepted intents, revision 103 and 103 events. Snapshot: 97,091 nodes and 1,502,435 bytes; journal: 524,555 nodes and 8,010,869 bytes; bundle: 621,657 nodes and 9,513,480 bytes; largest event: 5,763 nodes and 89,334 bytes.

`backup-budget-probe.json` records the earlier incorrect aggregate-versus-record check. `backup-budget-after.json` records valid input after separating the limits; the earlier report is retained. The probe writes no DB data and tests structural budgets only, not encrypted round-trip, a browser Worker or device performance.

### Open size limit and integration result

`docs/open-issues.md` retains P1-BACKUP-LARGE: a single 54.7 MB journal can exceed the encrypted file bound after base64 expansion. `BACKUP_TOO_LARGE` rejects it before Blob creation. Compression/multipart were absent at this checkpoint, and history is not dropped. Preventing an unimportable download does not close large-Backup F15.

A concurrent typecheck encountered JSX in progress at `src/features/StatsPage.tsx:64`. That result was reported to integration and is not a whole-project pass.

After Stats stabilized, typecheck passed. Root authorized two AppProvider fixes and the limited `discardSession` API. It performs no I/O and only discards token/key references, without changing an epoch or stored data.

`npx vitest run tests/integration/app-provider.test.ts tests/storage/encryption.test.ts` ran at 10:33:19: 14 tests passed in 2 files, duration 2.49 seconds; typecheck passed. One of the six encryption tests checks invalidation of one token while two other sessions in the same and separate connections remain valid, with metadata and notifications unchanged. Eight AppProvider tests use HookHarness and controlled I/O for attach/load races, a closed connection and Worker abort.

These 14 targeted tests overlap the 140-test run and must not be added to it. Browser/device acceptance and the large-Backup release gate remain separate. See AUD-10 through AUD-12 in `quality/app-audit.md`.
