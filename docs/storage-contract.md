# Storage, workspace and Backup contract, database layout 2

Status: shared contract approved for internal implementation on 2026-11-23. KDF performance and real-device behavior remain release gates. This product document defines the boundary between `src/storage/`, domain and UI; storage has no direct domain, React or network-service dependency.

## 1. Decision and scope

User data stays in IndexedDB for the current origin. localStorage does not hold games, roles, keys, passphrases or Backup. Static files and service worker have a separate responsibility; clearing application cache must not delete the database.

| Option                              | Fit                                                                                                                                     | Decision                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Raw IndexedDB with a custom wrapper | Sufficient transactions/compound keys, but lifecycle, errors and completion require implementation/tests.                               | Possible, without a demonstrated benefit from rebuilding a general wrapper. |
| Bundled `idb`                       | Close to the standard API, request Promises and tx.done; suits keyed collections and CAS.                                               | Selected approach; exact version/lockfile belong to tooling.                |
| Dexie                               | Useful query/schema/reactivity features; no current need for reactive queries or complex joins. Transaction-lifetime rules still apply. | Extra dependency is not currently justified.                                |

No dependency loads from a CDN. Unit tests use fake-indexeddb and Vitest; a fake does not prove disk, quota, Safari, eviction or power-loss behavior.

## 2. Data and versions

- Default database: `mafia-platform-local`; IndexedDB layout version `2`.
- Storage wire schema `1`; default Backup envelope `1`, optional compressed output `2`. These differ from scenario-rule and engineContract versions.
- Collections: `games`, `groups`, `presets`, `scenarios`, `settings`, `history`.
- Payloads are JSON-safe null, booleans, strings, finite numbers, arrays and plain objects. Reject Date, Map, Set, bigint, undefined, functions, cycles and custom prototypes.
- Reject `__proto__`, `prototype` and `constructor` at every depth. Never merge imports unsafely into existing objects.
- IDs are bounded nonempty strings. Workspace isolation belongs in storage keys, not GameState.workspaceId, so restoring to a fresh namespace does not change game meaning.

| Store        | Key                               | Data/purpose                                                                                                                  |
| ------------ | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `workspaces` | `id`                              | Public label/times/layout, lockEpoch, protection mode and random DEK wrapped with a passphrase-derived key                    |
| `documents`  | `[workspaceId, collection, id]`   | Revision, tombstone or encoded payload; workspace and workspace+collection indexes                                            |
| `events`     | `[workspaceId, gameId, sequence]` | Append-only event coordination headers and encoded payload; workspace and workspace+game indexes                              |
| `commits`    | `[workspaceId, gameId, commitId]` | Idempotency request fingerprint and resulting revision/lastSequence; sensitive receipt data encrypted in protected workspaces |
| `metadata`   | `reset-epoch`                     | Only `{key:'reset-epoch',schemaVersion:1,resetEpoch:number}`, a durable nonprivate invalidation counter                       |

Database migration 1 to 2 adds only metadata and initial resetEpoch=0. The four previous stores, payloads, ciphertext, AAD, revisions and IDs do not change. Record schema and v1 Backup stay version 1. versionchange closes an old connection; incompatible tabs or blocked upgrades produce visible errors rather than data deletion.

Existing document revisions are positive integers. expectedRevision:null means the caller expects an ID never to have existed; first revision is 1. All writes require numeric revision expectations. Deletion retains a tombstone with a new revision to prevent delete/recreate ABA; copying a game uses a new ID.

## 3. Shared API

This block specifies types/behavior, not product implementation code:

```ts
type Collection = 'games' | 'groups' | 'presets' | 'scenarios' | 'settings' | 'history';
type ExpectedRevision = number | null;
type Document<T> = { id: string; revision: number; value: T };

openLocalStore({ validateDocument?, validateEvent?, validateGameHistory?, ...options }?): Promise<LocalStore>;
store.listWorkspaces(): Promise<WorkspaceInfo[]>;
store.createWorkspace({ label, protection }): Promise<WorkspaceSession>;
store.unlockWorkspace(workspaceId, passphrase?): Promise<WorkspaceSession>;
store.discardSession(session): void;
store.lock(session): Promise<void>;
store.refreshSession(session): Promise<void>;
store.deleteWorkspace(session): Promise<void>;
store.resetAllData(): Promise<void>;
store.read<T>(session, collection, id): Promise<Document<T> | null>;
store.list<T>(session, collection): Promise<Document<T>[]>;
store.put<T>(session, collection, id, value, { expectedRevision }): Promise<Document<T>>;
store.delete(session, collection, id, { expectedRevision }): Promise<void>;
store.commitGame(session, input): Promise<{ revision: number; lastSequence: number; replayed: boolean }>;
store.readGameEvents<T>(session, gameId, { afterSequence?, limit? }?): Promise<T[]>;
store.subscribe(listener): () => void;
store.storageStatus(): Promise<{ usage?: number; quota?: number; persisted?: boolean }>;
store.requestPersistence(): Promise<boolean | undefined>;
store.close(): void;

store.exportBackup(selection, { passphrase?, compression?: 'gzip', signal? }?): Promise<Blob>;
store.stageImport(fileOrText, { passphrase?, signal? }?): Promise<StagedImport>;
store.releaseImport(stage): void;
store.restoreImport(stage, { protection, labelSuffix?, signal? }): Promise<WorkspaceInfo[]>;

validateGameHistory(snapshot, events, { signal? }): void | Promise<void>;
```

Protection is explicit: `{mode:'plain'}` or `{mode:'encrypted',passphrase:string}`. WorkspaceSession and StagedImport are opaque, without raw keys/payloads. Instance ownership and WeakMap identity establish token validity; lookalike objects, copies, TypeScript casts or modified summaries confer no authority. Lock/close invalidates sessions. Staging summary is immutable and grants no write authority.

Each request captures its submitted revision, selected workspace/collection/game scope, passphrase, compression and restore protection before asynchronous work. Later caller edits do not change an operation already in progress. Session tokens retain their identity and durable validity checks; an AbortSignal remains live so cancellation can still stop pending work. Unsupported strict durability falls back to a standard transaction; failure to create either transaction returns the existing stable storage error without announcing a save.

validateDocument(collection,value,recordId) and validateEvent(value) are synchronous trusted application callbacks applied during stage/read/write, returning fixed failures without echoing private data. Construct storage with exact game/scenario/event domain validators so unknown engine versions reject before restore. Callbacks never come from imported files or mutate payloads. The third argument is the actual key; app validation checks value.id===recordId for games/groups/presets and id@version for scenarios. Read/write/export/stage/restore all enforce identity so a payload cannot redirect a later edit to another record.

read/list access every collection consistently. put is for nongame collections; games use commitGame to preserve the history invariant. Game deletion atomically writes its tombstone and removes that game's events/receipts. Names, archive and game state change through domain commands and commitGame.

discardSession synchronously/idempotently removes only that token and key reference from the instance's WeakMap/Set, even after close. It changes no database, lockEpoch or BroadcastChannel and does not lock another session/tab for the workspace. Use it for an unused late unlock or failed attachment. The deliberate lock button still calls lock(session), without discarding that token first. Removing references does not guarantee physical memory erasure.

TypeScript generics improve caller typing but do not prove T's meaning. Storage checks JSON/version/safety; domain/app own exact GameState semantics and imported support claims. An imported tested:true never makes a role executable or certified.

## 4. Atomic game commits and multiple tabs

commitGame accepts gameId, expectedRevision, snapshot, events and commitId. commitId is the domain commandId. Snapshot coordination headers contain revision/lastSequence; events contain gameId, commandId, sequence, revision and index, with JSON-safe remaining payload.

- New game: expectedRevision:null and snapshot revision 1. Domain planning may use base revision/lastSequence 0 before a saved document exists.
- Existing game: snapshot revision is expectedRevision+1.
- Global sequences start at 1 and remain contiguous; command-batch index starts at 0. A command's events share its new revision/commitId.
- snapshot.lastSequence is the last committed sequence. Each commit has at least one event, and IDs/header values agree.
- Snapshot does not embed the journal. Storage/domain revisions agree at commitGame.

Operation order:

1. Validate input/headers and calculate a canonical fingerprint. Perform crypto/serialization outside the write transaction.
2. Read current snapshot/sequence to prepare payloads with correct AAD; this read alone does not authorize a write.
3. Open one readwrite transaction for workspace, documents, events and commits. Recheck workspace, session, current revision and last sequence inside it.
4. Revision mismatch aborts without writes as REVISION_CONFLICT. No last-write-wins or automatic reexecution against a new state.
5. Write new snapshot, every batch event and receipt in that transaction. UI says saved only after tx.done.
6. Notify after commit; notification failure does not reverse a successful commit.

The same commitId/fingerprint returns its original result with replayed:true. Different content under one ID is COMMIT_ID_REUSED. One concurrent transaction wins first; a losing retry decrypts/compares its receipt outside the transaction. Protected-workspace fingerprints are not plaintext in the database.

BroadcastChannel carries only workspace/collection/id/revision invalidations or workspace/lockEpoch lock messages, without roles, player names, payloads, passphrases or keys. Missing notifications do not weaken CAS. Correctness does not depend on Web Locks, localStorage leases or device clocks. Notifications trigger reload; stale writers see expected/actual revision. Lock increments durable workspace lockEpoch in a transaction and invalidates cooperating sessions. Every read/write/refreshSession checks the database epoch. The UI refreshes on resume/visibilitychange so frozen tabs need not receive a notification. Long decryption rechecks session validity before returning data.

Await only IndexedDB Promises inside transactions; no fetch, WebCrypto, timer, UI or file reads. Request durability:'strict' where supported, with standard fallback and no absolute-durability promise.

## 5. Workspace encryption

Optional protection uses WebCrypto in a secure context:

- PBKDF2-HMAC-SHA-256 with an independent random 16-byte workspace salt; initial cost 600,000 iterations, recorded in metadata.
- Random AES-GCM 256-bit data key (DEK); the derived passphrase key only wraps/unwraps it. Stored DEK is wrapped; an unlocked session key is extractable:false. The temporary initial wrapping key is extractable and is not retained as an accessible app reference after unwrap. Every encrypt/wrap uses a fresh random 12-byte nonce and a 128-bit tag.
- Canonical AAD binds format/schemaVersion, workspaceId, collection/record identity and revision. Events/receipts also bind their identity/sequence. Swapped ciphertext must not decode.
- AES-GCM unwrap rejects a wrong passphrase or corrupted wrapped key. No simple passphrase hash is stored. Wrapped-key AAD binds workspaceId, key version and wrap purpose.
- Passphrases use exact text without trim or Unicode normalization. New encryption accepts at least 12 code points and at most 1024 UTF-8 bytes. This is not a strength guarantee; UI recommends a long unique phrase.
- Raw keys/passphrases are not stored in IndexedDB, sessionStorage, localStorage, logs or Backup. Session key references live only in active memory and are removed on lock. JavaScript/GC cannot guarantee immediate erasure.
- Workspace labels, IDs, approximate record counts/sizes and revision metadata are public. Game/player names, roles, notes and events stay inside encrypted payloads.

This helps against casual reading of closed data files. It is not an account-security boundary against same-origin XSS, privileged extensions, compromised devices, open-session debugging, screen recording or someone knowing the phrase. Plain workspaces are logical separation only. Cooperating tabs lock through notifications/lockEpoch; malicious tabs and physical memory erasure are not guaranteed. Lock cannot reverse an already committed transaction.

Change passphrase/protection by export and restore into a fresh workspace, avoiding risky in-place rewriting. Deleting the old workspace is a separate confirmed action. Forgotten passphrases have no server recovery.

## 6. Backup files and stage/restore

Export selects one game, selected collections in a workspace, or selected workspaces. A full export includes every requested workspace; a locked one needs unlock rather than silent omission. Each workspace is read as a consistent readonly snapshot, then crypto runs after reading. A game's events/snapshot come from the same transaction.

The v1 envelope has only two allowlisted forms:

- plain: format=`mafia-platform-backup`, version=1, createdAt, versioned payload and SHA-256 over canonical header/payload. Checksum detects accidental corruption, not authorship/authenticity.
- encrypted: the same format/version/time, KDF name/hash/iterations/salt, AES-GCM cipher with IV/tagLength, and ciphertext. Canonical header is AAD. File passphrase is independent of workspace protection, with fresh salt/nonce. Header/ciphertext tampering must fail authentication.

Payload contains workspaces, documents, game snapshots and events. Idempotency receipts need not migrate to a new namespace. Preserve document/game internal IDs and revisions for references/replay; always create a fresh workspace namespace. Keep existing older scenario versions as data; domain/app reassess executable trust.

| Limit                               | Initial value                                                                |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| UTF-8 file size before parsing      | 64 MiB                                                                       |
| JSON depth                          | 32                                                                           |
| Nodes in one document payload/event | 500,000, independently per record                                            |
| Aggregate bundle/envelope nodes     | 4,194,304, alongside the 64 MiB limit                                        |
| One string                          | 1 MiB UTF-8                                                                  |
| Domain/workspace/game/event ID      | 128 code points                                                              |
| Collection document key             | 256 code points for id@version/draft prefixes, without truncation or hashing |
| Workspaces per file                 | 64                                                                           |
| Total documents                     | 10,000                                                                       |
| Total events                        | 100,000                                                                      |
| V1 input PBKDF2 iterations          | 600,000 through 2,000,000                                                    |

These are per-operation import/export memory/CPU guards, not maximum games a user may create. Only envelope ciphertext has a string-length exception; the total-file ceiling and payload string limits remain. Check depth, cycles and prototype keys before freeze/clone. One event cannot consume the aggregate file budget.

After structure/history validation, export constructs a final envelope within the same importable limits. Account for encrypted base64 expansion: if even ciphertext without headers exceeds 64 MiB, fail BACKUP_TOO_LARGE before KDF/Blob. Check exact serialized envelope size before Blob too. Deliver neither a partial file nor silent plaintext fallback. This guarantees current-format bounds, not future-version acceptance or publisher authenticity.

Smaller workspace/collection/game selection helps multi-game output. V1 cannot divide one game's journal into files. Optional compressed v2 addresses a large single game without deleting history. No public archive, fetchable URL, executable, eval, dynamic import or script is accepted/executed from a file.

### 6.1. Compressed envelope v2

Decision recorded 2026-12-01: compression:'gzip' creates v2. Omitting it preserves v1. Import reads both; internal payload version stays 1. Database, IDs, record format, local-data AAD and v1 files are unchanged.

Encode canonical bundle text as UTF-8, then one standard gzip stream/member. Compression metadata is exactly `{name:'gzip',compressedBytes,uncompressedBytes}` with positive integer actual lengths; input cannot raise application budgets.

- plain: v2 shared header, compression metadata, base64 gzip bytes in payload and SHA-256 over canonical header/payload. Checksum is not a publisher signature.
- encrypted: v2 header/compression metadata, existing KDF/cipher and ciphertext. Encrypt raw gzip bytes with AES-GCM and authenticate compression metadata in canonical AAD. Preserve independent file phrase and fresh salt/nonce. Ciphertext length is exactly compressedBytes+16.
- Encrypted import authenticates AES-GCM before decompression; unauthenticated ciphertext never reaches the decoder. Plain import checks checksum before gzip.
- Native CompressionStream/DecompressionStream are the only codec path. Missing API/gzip support gives COMPRESSION_UNAVAILABLE, without downgrading format or protection.

File and expanded text are each capped at 64 MiB. Depth/string/node/record/history limits are not increased. uncompressedBytes/compressedBytes is at most 2048. Each stream operation has 30 seconds. These are product safeguards, not measured device-speed claims.

Before decode, validate numbers, ratio, gzip byte length and ceilings. While reading, running output must not exceed declared length or 64 MiB, and final length must match exactly. Parse all valid UTF-8 output as one bounded JSON document, then run bundle/history/epoch checks. Ignore no trailing text after a complete JSON value. Native failures for truncation, bad trailers or extra data reject import.

The encoder emits one member. Input gzip validation delegates to native decoding: WHATWG requires one member, while the locally checked Node implementation also accepts RFC 1952 concatenated members. Where accepted, only the entire output with exact length, ceiling, ratio, deadline, checksum/AAD and one valid JSON document is allowed. Other environments may reject that nonportable file; cross-browser support is not promised and the app does not emit it. No custom DEFLATE decoder was added to equalize environments.

Cancellation, timeout or budget exhaustion cancels stream reader/writer, without a Blob, token or accepted write. Timeout/ratio overflow use LIMIT_EXCEEDED with nonprivate compressionTime/compressionRatio detail; expanded overflow uses decompressedBytes. Corrupt streams/exact-length mismatch use CORRUPT_BACKUP; oversized export remains BACKUP_TOO_LARGE.

ImportSummary.version reports actual envelope 1 or 2 and optional compression:'gzip'. Tokens issue only after all checks. Restore retains atomic fresh namespace, quota/abort handling and resetEpoch. Compression does not guarantee every payload shrinks; incompressible data may still exceed the ceiling. RAM, device and actual offline acceptance remain separate.

Recorded references checked on 2026-12-01: [Compression Standard](https://compression.spec.whatwg.org/) and [RFC 1952 section 2.2](https://www.rfc-editor.org/rfc/rfc1952#section-2.2). This translation does not claim a new source review.

stageImport opens no write transaction:

1. Check Blob size/text bytes before JSON.parse.
2. Parse and check depth/node/string budgets, forbidden prototype keys and exact envelope shape.
3. Reject unknown versions; validate bounded KDF/IV/salt/numbers/base64 before any write.
4. Authenticate encrypted data, then parse bounded payload; match plain checksum.
5. Check schema, duplicate identities, valid revisions, contiguous sequences, snapshot/event relationships and all workspace bounds.
6. Await the trusted history callback, if present, then recheck local epoch, cancellation and durable resetEpoch.
7. Only then issue an opaque token with counts/protection/version summary and detached frozen internal data. Summary does not establish scenario trust.

Every full-file game needs batches from revision 1 through final revision and every sequence. Reject snapshots without events. After document/event/sequence checks and before token issuance, await trusted validateGameHistory(snapshot,events,{signal}); previous synchronous two-argument callbacks remain compatible. The app awaits Worker replay from base:null and compares snapshot structurally, independent of key order. Promise rejection, even undefined, is failure. This callback runs for stage/restore/export, not every ordinary autosave. Callbacks are not imported, and certify neither publisher identity nor scenario rules.

All these awaits are outside transactions. An operation-owned controller, caller signal and RAM operationEpoch govern local cancellation. reset/close invalidate active instance operations; releaseImport cancels a restore using that token. Forward signal to EngineClient so cancellation terminates Worker computation; storage cannot interrupt arbitrary synchronous callback code. Parsing, initial validation, cloning and serialization still cost main-thread time; responsiveness/device checks remain separate.

restoreImport accepts only a token from the same instance and marks it restoring to prevent concurrent use. Revalidate structure/history. Before writing, generate fresh workspace IDs and keys/nonces and prepare records. The final transaction checks durable resetEpoch against staging and token validity, then atomically inserts all fresh workspaces/data. Another tab's Reset cannot resurrect deleted data from an old stage after await, even with missing BroadcastChannel. Epoch check and writes share one transaction so Reset cannot interleave.

Quota, abort, corruption, wrong phrase and unknown version preserve every previous document. Restore never merges/overwrites an old namespace. Success consumes the token once. Recoverable failure permits retry only if instance/epoch are still valid. releaseImport drops staged references and aborts dependents. Export rechecks sessions/resetEpoch after history/crypto awaits; cancelled files never return to the caller.

## 7. Errors, recovery and UI

Errors have stable class/code; the app translates their display messages. Details echo no private payload or passphrase.

| Code                                                                         | Required behavior                                                                                 |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| REVISION_CONFLICT                                                            | Return expected/actual; reload state and rebuild the command only with an explicit user decision. |
| COMMIT_ID_REUSED                                                             | One command ID was used for different content; no overwrite.                                      |
| WORKSPACE_LOCKED / WORKSPACE_NOT_FOUND                                       | Unlock/select workspace; do not replace the error with fabricated empty data.                     |
| INVALID_PASSPHRASE_OR_CORRUPT                                                | Do not distinguish a wrong phrase from corrupt ciphertext with false certainty; no data change.   |
| UNSUPPORTED_VERSION                                                          | Preserve unknown data; no automatic Reset/downgrade.                                              |
| INVALID_JSON / INVALID_DATA / LIMIT_EXCEEDED / CORRUPT_BACKUP                | Reject input, issue no token and preserve prior data.                                             |
| INVALID_IMPORT_TOKEN                                                         | Reject forged, released, consumed or foreign-instance stages.                                     |
| OPERATION_ABORTED                                                            | Caller/reset/invalidation cancellation; no new file/token and rollback incomplete writes.         |
| BACKUP_TOO_LARGE                                                             | Final output cannot fit its import ceiling; no Blob/download or plaintext downgrade.              |
| COMPRESSION_UNAVAILABLE                                                      | Native codec unavailable; do not read/create compressed output or change protection.              |
| QUOTA_EXCEEDED                                                               | Preserve valid prior snapshot, expose unsaved state and offer export/space management.            |
| STORAGE_UNAVAILABLE / STORAGE_BLOCKED / DATABASE_CLOSED / CRYPTO_UNAVAILABLE | Real error state; no fabricated success or silent temporary-memory fallback.                      |

Refresh restores only the last successful commit. Undo/Redo are domain commands with new events, never silent history deletion. Detected corruption needs a visible error and independent export/restore path. Storage does not guess outcomes or automatically repair inconsistent snapshots.

navigator.storage.estimate() is an estimate, not reserved capacity. persist() asks the browser through an appropriate UI action; false/unavailable is normal. Never automatically purge older games. versionchange closes old connections; blocked upgrades show a clear message and preserve unknown old data.

Workspace deletion and full Reset are separate explicitly scoped confirmation paths, not part of import. deleteWorkspace(session) atomically deletes only the selected workspace/dependents. resetAllData() clears four user-data stores and increments nonprivate resetEpoch in metadata in the same transaction; rollback restores both. It touches no other database, unrelated localStorage or whole-origin cache, and requires neither deleteDatabase nor upgrade. In-memory keys/stages invalidate, active operations abort, and data-reset/workspace-deleted notifications reach cooperating tabs. A frozen tab without notifications rejects read/write/resume because its workspace is missing; old stage/restore also fails durable epoch checks. Tests/migrations never automatically Reset a user's database. UI owns deliberate confirmation and invocation.

## 8. Required tests

- Create/read/update/delete, tombstones, workspace isolation and connection close/reopen recovery.
- Two independent connections at one revision: exactly one commit succeeds, with a visible stale-writer error.
- Snapshot, events and receipt all commit or none; synthetic abort/quota/error leaves no partial snapshot.
- Same-content commitId retry is idempotent; different content, sequence and header mismatch reject.
- Encryption leaves no private plaintext in raw records; wrong phrase/tampering/AAD swap reject, nonces are fresh and lock invalidates sessions.
- Cross-instance lock, frozen tabs without notifications, and stale-epoch read/write/resume rejection.
- Plain/encrypted Backup round trips; corrupt ciphertext/header, unknown version, incomplete/deep/large JSON, prototype keys, duplicate IDs and missing sequences reject without writes.
- Forged/mutated stages and repeated restore reject; fresh restore preserves prior data even on failure.
- Refused asynchronous document/event validators, awaited supported history callbacks, cancellation during await/crypto/write, Reset without notifications, token release and no write transaction during Worker validation.
- Populated plain/encrypted v1 database migration, prior record bytes preserved, unlock/replay, versionchange and blocked upgrade.
- Aggregate records above 500,000 nodes round-trip; oversized individual records reject; encrypted over-limit export creates no Blob.
- V2 plain/encrypted large journals, independent v1 compatibility, authenticated metadata, corrupt/truncated gzip, false lengths/ratios, timeout/abort/quota without tokens or prior-data changes.
- Fake tests have limited scope. Actual multiple-tab, persistence, crash recovery, Safari and quota gates remain in the release plan.

## 9. Durability limits and decision sources

Transaction atomicity is not absolute durability. Browser-data deletion, private browsing, eviction, device failure, closure before write completion and future browser policies remain possible. Even strict/persisted storage does not replace independent Backup. There is no server copy, cloud sync or passphrase recovery.

Official/primary references recorded as checked on 2026-11-23:

- [idb transaction lifetime and tx.done](https://github.com/jakearchibald/idb)
- [Indexed Database API transactions/durability](https://www.w3.org/TR/IndexedDB/)
- [MDN transaction durability](https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/transaction)
- [Dexie auto-commit restrictions](https://dexie.org/docs/Dexie/Dexie.transaction%28%29)
- [MDN WebCrypto deriveKey](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey)
- [MDN AES-GCM nonce and AAD](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams)
- [OWASP PBKDF2 work factor](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [fake-indexeddb in-memory testing](https://github.com/dumbmatter/fakeIndexedDB)

File limits, schema, API, idempotency and restore parameters are product decisions, not mandatory standards attributed to those sources. Translation changes no storage version, identifiers, cryptography or runtime implementation.
