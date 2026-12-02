# Application audit: data boundaries and UI races

Recorded on 2026-11-23. This audit combines code review with controlled Promise and IndexedDB tests. It is not acceptance evidence from real mobile browsers or permission for public release. The review covered AppProvider, useDraft, history, PrivateCards, GamePage, PublicDisplay and ModeratorControls. Related integration work was still changing in the shared checkout; the observations below retain their original scope.

## Findings and fixes

### AUD-01: record identity was not bound to its key, P1, fixed and tested

Paths: `src/app/validation.ts` and `src/storage/{types,backup,store}.ts`. A Backup with a valid checksum could contain two group keys, `first` and `other`, both at revision 1, with the first payload declaring `id: 'other'`. GroupsPage used `group.value.id` and could address the other record. CAS alone did not prevent this.

Storage now passes the actual record key as the third trusted validation argument. Game, group and preset `value.id` must match that key; a scenario must match `id@version`. The check applies to read, write, export, stage and restore. Settings and history retain their bounded JSON and draft rules; this change does not rewrite data or URLs.

`tests/app/record-identity.test.ts` covers portable input rejection before restore, preservation of existing data, invalid writes, reads, exports and restore. `validation.test.ts` covers the four identity families, versions and settings without an ID.

### AUD-02: pending state and flush missed queued edits, P1, fixed and tested

Paths: `src/app/useDraft.ts` and `src/app/draftQueue.ts`. Holding write A, queuing AB and then completing A allowed A's old finally handler to clear pending too early. Flush also waited only for the Promise captured at its start, excluding edits queued while it waited.

Pending now counts tasks. Edit revisions coalesce work that has not started, and flush continues until the queue tail is stable. Each queued value is independent of later caller mutation. A CAS conflict stops the queue and preserves the latest local value without automatic rebase. Before-unload reads synchronous queue state.

`tests/app/draftQueue.test.ts` covers two writes, edits during flush, coalescing without duplicate revisions, CAS failure and outside mutation.

### AUD-03: an old workspace completion could affect a new draft, P1, fixed and tested

Holding A's read, switching to workspace B or another document, then rejecting A with WORKSPACE_LOCKED allowed an old catch handler to set conflict state or report into B. The active revision and ready state were not reset consistently.

Each DraftQueue now captures its initial store, session and ID. A render guard prevents old-context state from appearing. Disposal prevents new edits, publication and reports; accepted jobs retain only their original adapter and key. An old flush returns false, and an absent new document starts with an expected revision of null.

Tests cover late read success and failure, the old queue, flush, a fresh revision and preservation of an unreadable document. They do not guarantee completion of I/O after a browser is forcibly closed.

### AUD-04: stale note saves and leaving Notes could lose the latest text, P1, fixed in Node tests, browser acceptance open

Initially, holding the `ModeratorNotes` command in GamePage for A, typing AB and releasing A allowed the old response or saved value to replace AB. Switching from Notes to Table before debounce could also produce a Backup with the old game notes: the separate draft settings were saved, but the note queue was disposed before game.notes was flushed. A draft CAS failure disabled the editor without a recovery export of that draft text.

`src/app/useModeratorNote.ts`, connected in `src/features/GamePage.tsx`, is owned by the GamePage lifecycle rather than the Notes tab. The private-card early return does not expose the draft in the DOM. Its `flush(): Promise<boolean>` saves the local draft first, shares concurrent game commands, repeats when an edit arrives during a command and waits for the final acknowledgement. Export requires successful flush; failure returns to Notes. Aborting the dialog blocks a late download.

A draft conflict preserves the entered text and offers download, reload, comparison and an explicit choice. `useDraft.reload()` is user initiated. It replaces the queue only when no work is pending, makes the old flush return false and reads again without writing or automatic rebase. A later game-note change invalidates a previous comparison. Recovery of an already committed draft clears it without repeating the command. Validation and editing were aligned with the existing 20,000-character domain limit, without blocking valid legacy notes of that size. GameState/GameEvent structures and P0 files were unchanged.

On 2026-11-23, `tests/integration/moderator-note.test.ts` had 10 passing tests, `tests/integration/game-note-backup.test.ts` had 4, and the earlier draftQueue suite had 8; typecheck passed. `tests/integration/hookHarness.ts` runs the real hooks and components with controlled React hooks, effects and Promises. Cases include A/AB, concurrent flush, draft CAS, explicit reload after another change, legacy recovery, Notes to Table, blocked Backup during conflict and a late save during a private card. This is not DOM, browser IndexedDB or offline acceptance evidence.

Remaining browser work: use a deliberately slow A/AB save, move from Notes to Table, export and inspect or restore the latest game.notes; create a conflict in two real tabs and verify no overwrite or export until resolution; download the failed text, reload, compare and choose; leave and reopen the page to recover the draft; abort a dialog and verify no download; inspect the private DOM and accessibility tree for notes; test actual network loss after preparation.

Durability here means the draft write succeeded. Page-exit cleanup cannot guarantee a new game command completes. Forced closure during I/O can lose the latest edit; conflicted text held only in memory should be downloaded before leaving. No forced-flush guarantee is made.

### AUD-05: a failed lock transaction left private UI visible, P1, owner fix inspected, UI test open

With a private card or note open, a failed durable lock could make `store.lock` invalidate the local session while `AppProvider.lock` cleared it only after a successful await. Its catch path could leave the old private UI visible.

The revised AppProvider clears local session state before awaiting the durable lock. A cross-tab lock error is reported separately. This is code-review evidence; an injected browser failure was not yet verified.

### AUD-06: an old-context error could clear the new workspace, P1, handed to the owner

Holding a command or load in A, attaching B and then rejecting A with WORKSPACE_LOCKED allowed an old global report to clear B. Two unlock requests could also finish in reverse order. A shared saving boolean could become false while another operation was still pending.

The required fix was a generation token for entry intent, session references for operations, guarded return and catch paths, and a pending counter. WORKSPACE_NOT_FOUND after reset or resume must also clear the relevant UI. Load success already used sequence and session guards; error and input paths needed the same treatment. GameHistory's direct `.catch(app.report)` required a stale-error guard.

### AUD-07: public channel namespace and lifecycle, P1/P2, fixed and tested

Restoring a game creates a new workspace ID while preserving the game ID. The old `mafia-public:gameId` channel could therefore mix independent games. Routing now includes both workspace and game IDs.

Two moderator tabs in one workspace also shared an unscoped close message: closing one could clear the other's display. Older states lacked a revision guard, and abrupt publisher death could leave the display connected indefinitely.

`src/app/public-channel.ts` now tracks a separate publisherId, nondecreasing revision and liveness for each publisher. Only one latest permitted view is retained; the publisher map stores revision/lastSeen only. A close removes only its own publisher and requests refresh. Older states and conflicting states at the same revision cannot overwrite the newer result. Heartbeats run every 4 seconds; expiry after more than 12 seconds shows a warning while retaining the last public view. This does not guarantee background browser scheduling. Duplicates do not cause an endless refresh. Pagehide closes a publisher; pageshow creates a fresh ID. Workspace and game components are encoded in the channel.

The parser checks exact nested keys and rejects a full GameState, player role or team fields, notes, scenario, reason, ruleRefs and the moderator timer rather than stripping them. Getters, prototype keys and non-JSON values are rejected. Bounds include 32 MiB per channel message, 80,000 bytes per string, 16 publisher candidates, 128 closed tombstones, and the domain limits of 10,000 players and 100 teams. These are safety bounds, not performance guarantees.

PublicDisplay has no DB or session access and receives only the projection. After finish it may show winnerTeamNames and names from winnerPlayerIds; a private UI reason is never included. A null phaseName produces no active-phase heading. This local browser channel does not authenticate against a malicious same-origin script. The 24 tests in `tests/app/public-channel.test.ts` cover payload and finish claims, namespaces, publishers, revisions, expiry and bounds. Real BroadcastChannel and BFCache acceptance remained open.

### AUD-08: creation could capture old form data before flush, P1, owner fix inspected, UI test open

Starting creation while a draft save was pending, then editing names or roles during flush, allowed an old closure to retain d and its validation. Busy state was set only after await, so the created game could differ from the saved draft.

The revised SetupPage sets busy before await and places all form controls in a fieldset with disabled={busy}. The creation snapshot stays fixed through normal form input until completion. Fixing flush alone could not refresh the old closure; this UI change complements it. Browser QA with a held Promise and form edits was still required.

### AUD-09: composite scenario key length, P2, fixed and tested

The domain schema allows an ID of 128 characters and a version of 80. An id@version key can therefore reach 209 characters, while storage previously limited every key to 128. A domain-valid scenario with a long ID failed to save.

The approved fix gives `recordKey` a separate limit of 256 code points while `id` remains limited to 128. Collection write, read, delete, notification, export, stage and restore use the new key bound. Workspace, game and event IDs and domain payload bounds were not raised. No hashing, truncation, normalization or text rewriting occurs. A 209-character scenario key, a prefixed draft.builder key, a 256-character record, round-trip and deletion succeed. A 257-character key is rejected by the API and by a Backup with a recomputed checksum; a group.id of 129 remains invalid. These two boundary tests were added to `tests/app/record-identity.test.ts`.

## Privacy boundaries confirmed in code

- PrivateCards renders only the current card, shows it after recording disclosure, and invalidates the request generation on hide, blur, visibility, pagehide, pageshow and hashchange.
- Shell is keyed by workspaceId and GamePage by gameId. The current route does not reuse card state across games or workspaces. This is code evidence, not verification of a particular device's screenshots or task switcher.
- PublicDisplay is outside AppProvider and neither unlocks a workspace nor loads the DB. Its publisher uses projectPublicGame. The projection allowlist has separate domain tests.
- Backup and a full report are private. Workspace encryption does not protect a printed PDF, a plain export or a device or extension with access.
- ModeratorControls records a manual decision through a reason and command. A night result stays private until a separate announcement. UI code review does not replace scenario Golden Tests.

## Test evidence

1. `npx vitest run tests/app/validation.test.ts tests/app/record-identity.test.ts tests/storage tests/integration/domain-storage.test.ts`: 7 files and 75 tests passed at 09:48, runner local time, America/Los_Angeles.
2. `npx vitest run tests/app`: 5 files and 60 tests passed at 09:51, runner local time, America/Los_Angeles. This reviewer's changes account for 8 queue tests, 4 identity-boundary tests and 32 validator tests; the remainder are existing setup and utility tests.
3. `npx vitest run tests/storage tests/integration/domain-storage.test.ts tests/app`: 10 files and 99 tests passed at 09:53, runner local time, America/Los_Angeles, before the public protocol was added.
4. `npx vitest run tests/app/public-channel.test.ts`: 24 tests passed at 09:59, runner local time, America/Los*Angeles. The finish case passes through the real domain command, projection and channel parser and checks that SECRET* is absent from the message.
5. `npx vitest run tests/storage tests/integration/domain-storage.test.ts tests/app`: 11 files and 123 tests passed at 10:00, runner local time, America/Los_Angeles, including the new public protocol.
6. `npx vitest run tests/storage tests/integration/domain-storage.test.ts tests/app`: 11 files and 125 tests passed at 10:02, runner local time, America/Los_Angeles, including the two composite-key boundary tests.
7. `npm run typecheck` passed after integration of the protocol, public UI and composite-key fix. This describes the shared checkout at that time; the integration owner records final build and whole-suite results independently.

This document claims no browser QA, screen reader test, native Safari/iOS test or final security certification. Passing these tests does not close the open findings above or the release gates.

## Worker and async Backup implementation

EngineClient in `src/app/engineClient.ts` and the endpoint in `src/domain/engine.worker.ts` exchange data only. The session token stays on the main thread. Changing its identity, clearing the session or disposing the client invalidates the active Worker and previous Promises. Request IDs, generations and Worker instance identity reject late responses. The Worker has five fixed operations, no DB, key or network connection, and no synchronous fallback when unavailable. The full contract is in `docs/worker-contract.md`.

The 19 tests in `tests/app/engineClient.test.ts` cover FIFO order, the active-plus-pending bound, caller mutation after enqueue, queued and active abort, context change or null, late callbacks, incorrect metadata, timeout, disposal, worker and message errors, private errors without echo, unavailable Worker and real dispatch of the five operations. An aggregate fixture above 500,000 nodes reaches semantic validation; it intentionally is not a valid event, so rejection is correct. These mock tests do not prove a real DedicatedWorker or an offline asset cache.

Storage now accepts a history callback returning `void | Promise<void>` with a signal. A stage token is issued only after all checks complete. Restore validation and crypto run outside the transaction; the final write checks the durable resetEpoch. DB v2 adds only nonprivate metadata. Twelve async tests and three migration tests cover callback rejection, cancellation, reset without a notification, releaseImport, byte preservation and unlock/replay. Details are in `quality/storage-evidence.md`.

The last related run had **12 files and 140 passing tests**, using the command in that evidence file, starting at 10:25:59. A concurrent whole-project typecheck encountered StatsPage while it was being edited; this was reported to root. No file owned by another contributor was changed to resolve it.

The large encrypted single-game file issue remains **P1 open** in `docs/open-issues.md`. Rejection with `BACKUP_TOO_LARGE` before a download above the bound was tested. This must not be presented as support for every size or closure of the Backup gate.

Ownership of `useDraft` and `draftQueue` was transferred to the `useModeratorNote` owner for explicit reload after a conflict. This reviewer did not edit them after transfer. The A/AB and conflict-recovery UI cases still required review with that change and a browser.

## Second AppProvider review and limited fix

### AUD-10: an expired load could invalidate a new workspace load, P1, fixed and tested

Path: `src/app/AppProvider.tsx`, function `load` and its calls after await in `saveDocument`, `command`, `create` and deletion. Before the fix, `load(s)` incremented `loadSequence` before checking that s was still the current session.

Controlled reproduction: hold completion of a write from A; open B and hold B's game read; release A's completion so its callback calls `load(A)`; then release B's data. Previously load(A) changed the sequence and failed with an expired token, while B's valid response was discarded for having an older sequence. B could remain with an empty games list. This reproduces the async API boundary, not a particular browser disk schedule.

The fix checks `sessionRef.current === s` before changing the sequence or starting a read. A test of AppProvider itself, using HookHarness and an adapter with held I/O, verifies retention of `game-B`, no further read with A's token and no stale error message.

### AUD-11: attach hid its own failure by incrementing the epoch, P1, fixed and tested

Path: `attach` and `authenticate` in the same file. Reproduction: unlock succeeds, but reading a game fails with `INVALID_DATA`. The previous attach called clearSession and advanced the epoch. The outer authenticate catch then treated the current failure as stale and suppressed the report. The UI returned to the gate without explaining the failure. An attach that completed after lock during its final workspace-list await could also return true.

Attach now returns a boolean and checks the epoch and session reference after each await. For a failure belonging to that attach, clear and report happen without an await between them. A stale failure cannot clear a newer message. Authenticate returns the same boolean. The outer `DialogNoticeContext` is retained.

### AUD-12: an unlocked but unattached session token remained in RAM, P2, fixed and tested

ClearSession owns UI and Worker state; by itself it does not remove storage session Set/WeakMap entries. If attach failed after unlock, the token and CryptoKey references could remain in the instance until close or reset. A global lock to remove one unused token would unnecessarily affect other tabs in that workspace.

The approved `discardSession(session):void` API removes only that token from the same instance's Set/WeakMap. It is idempotent and performs no DB write, lockEpoch change or broadcast. Failed or expired attach and an unused late unlock use it. General clearSession and the lock button retain the existing global lock path. Removing an application reference does not guarantee physical memory erasure.

The encrypted-workspace storage test rejects the discarded token on read and refresh while retaining another session in the same instance and a session from an independent connection. Workspace records, epochs and notifications remain unchanged. Repeated discard and discard after close are harmless.

### Final evidence for this fix

`npx vitest run tests/integration/app-provider.test.ts tests/storage/encryption.test.ts`: **2 files and 14 tests passed**, recorded start 10:33:19, duration 2.49 seconds. The first eight run AppProvider itself with HookHarness and the real EngineClient; storage I/O and Worker ports are mocked to control response order. The six encryption tests use test IndexedDB and WebCrypto. `npm run typecheck` passed after this change.

Besides the two races above, tests cover an expired attach response, lock during the final await, late unlock without a global lock, an old lock message for a new token, state clearing and compute termination on closed/versionchange, and propagation of the history signal into replay. These are not DOM, browser DedicatedWorker, BFCache or real-mobile tests. UI and browser acceptance remain separate gates.
