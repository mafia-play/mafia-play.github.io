# Cancelled history reads, December 30, 2026

Statistics and Game History now stop journal pagination when their game, workspace or mounted view expires. The existing `readAllGameEvents` helper accepts an optional AbortSignal and checks it before each storage read and after that read settles. Both views pass the signal owned by their effect. Game History also ignores an old read error after cleanup.

The before probe cancelled while the first page resolved, then observed three more reads and a returned 3,001-event list. The same controlled helper probe after the fix observed zero later reads and an AbortError, with no partial journal returned. This was unnecessary reading and retained work; no cross-workspace display leak was observed.

The integrator reran all ten focused helper/consumer tests under Node 24. They pass for pre-cancellation, pending/short-page/error cancellation, ordinary pagination, existing limit refusal, unmount and workspace/game changes. TypeScript and scoped formatting also passed in the agent review. The private before/after receipts and integrator report remain in `.local-work/todo-completion-2026-12-30/`.

The currently pending storage read may still finish. Its result is discarded before another page starts. This change does not claim interruption of an IndexedDB read, physical-device performance or full-release acceptance. It changes no database, stored journal, Backup format or scenario rule. CI stays disabled and publication remains a separate verified step.
