# Storage request safety, December 30, 2026

Pending storage requests now preserve the choices submitted by their caller. The change fixes three reproduced issues in `src/storage/store.ts` without changing database layout, storage identifiers, encryption AAD or Backup formats.

- A stale nongame save or delete could reread a changed options object and accept revision 2 after it had been submitted for revision 1. Four plain/encrypted regressions now require `REVISION_CONFLICT`, no saved notification and the exact newer value after close/reopen.
- Export could change its selected collections, workspaces or game while waiting. Mutable options could also replace encrypted gzip output with plaintext, change the staging phrase or switch restoration protection. Seven regressions now check the originally requested scope, encrypted v2 output and encrypted fresh-namespace restore/unlock.
- When strict durability was unsupported, a failure to create the standard transaction escaped as a raw exception. Two failure cases now return `QUOTA_EXCEEDED` or `DATABASE_CLOSED`, retain the old document and emit no saved notification. A successful fallback is also checked after reopening.

The request keeps the actual AbortSignal and opaque session identities. Capturing options does not bypass cancellation, lock epochs or the transactional revision check.

## Verification

The integrator reran all 110 storage tests in 11 files under Node 24 on December 30. All passed, with no failed or pending tests. The new test files contain 14 cases. TypeScript and scoped formatting passed in the agent review; the final integrated checks are recorded separately. Private red/green and integrator reports remain in `.local-work/todo-completion-2026-12-30/`.

These are synthetic fake-indexeddb tests with the existing WebCrypto implementation. They do not establish physical-device power-loss, disk/quota/eviction or human acceptance, and do not explain the historical missing-workspace observation. The existing database and real browser collections were not reset. CI and publication settings were unchanged by this fix.
