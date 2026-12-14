# Connection closure and workspace continuity

Reviewed December 14, 2026 (Los Angeles), against source checkpoint `ef62b67`. This is a new reproducible session-lifetime defect, not an explanation of the [historical missing-workspace observation](loading-recovery-review-2026-11-23.md).

## Reproduction and correction

Workspace creation and unlock await a final IndexedDB transaction before issuing their opaque session. A transaction `complete` listener can close the store before the awaiting method resumes. The previous implementation still created and returned a session afterward, even though `close()` had already cleared session authority and key references. The token looked like success to the caller but could not be used on that closed store.

Four regression cases reproduced this for plain/encrypted creation and plain/encrypted unlock. Before the fix, all four unexpectedly resolved instead of rejecting; two abnormal-termination preservation cases already passed. `BrowserLocalStore.#newSession` now checks the existing open-state guard before creating a token or retaining its key reference. A closed instance returns `DATABASE_CLOSED` and grants no new session authority. This enforces the existing [storage contract](../docs/storage-contract.md), without changing its wire format.

Closing after a transaction commits does not roll that transaction back. The tests explicitly reopen the same database, find the already committed workspace and recover its data. They do not erase it, create a replacement, retry the creation automatically or change a storage name. Earlier games and their journal remain unchanged.

## Actual checks

- All eight cases in [the lifecycle suite](../tests/storage/connection-lifecycle.test.ts) pass. They cover the four completion races, two abnormal connection closures and two aborted version changes, using plain and encrypted workspaces.
- An abnormal close invalidates the old instance and token. A new instance rejects the foreign token, then opens the same stored workspace explicitly and reads its committed snapshot/events.
- An attempted version-3 upgrade that aborts leaves layout version 2 and every workspace/document/event/receipt row unchanged. Explicit reopening and same-command idempotent retry still work.
- The full storage suite passes 96 tests in nine files, with zero failures or pending tests. TypeScript passes.

Private before/after logs and JSON results are in `.local-work/review-probes/storage-lifecycle-*-2026-12-14.*`. Only synthetic fixtures were used; their passphrase is labeled `TEST_ONLY`. No database version, schema, identity, AAD, encryption policy, Backup format or public data was changed. No commit, push or deployment was performed by this reviewer.

## Limits

These are Node 24.23.0 tests using fake-indexeddb. The race uses a standard transaction completion listener; abnormal closure uses that test package's explicit simulation helper. This does not establish physical durability, browser-process termination, Safari behavior, eviction, quota or human acceptance. The original incident's URL/profile/device and cause remain unverified, so question 178 and full persistence acceptance stay open. The root integrator owns integration and release checks.
