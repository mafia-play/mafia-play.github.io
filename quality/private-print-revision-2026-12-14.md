# Private print revision and disclosure checks

Reviewed December 14, 2026 (Los Angeles), continuing checkpoint `6aa1b0c`. This records the `PrintCards` adapter change and its focused tests. The root integrator owns the application build, production browser review and publication decision.

## Demonstrated defects

The prior print dialog retained a boolean permission and rendered roles from the live game prop. Two independent probes failed: a setup role correction left a private print deck mounted with the changed allocation, and the earlier delayed callback still invoked `window.print()`. The old adapter also rendered the deck without persisting role-disclosure commands, so printing did not establish the ordinary disclosure barrier.

A further pair of retained-handler probes failed while the revision remained unchanged: a callback captured before another save began could start disclosure preparation, or accept the checkbox despite its disabled state. Both now read the current saving state.

The original failing logs and captured original print section remain in ignored `.local-work/review-probes/`. The checks use synthetic players and role definitions.

## Resulting behavior

Acknowledgment, prepared cards and the delayed print callback are bound to the store, unlocked session, game ID and exact revision. An explicit request saves one role disclosure per player in seat order before private print DOM appears. The adapter checks each accepted result's revision, sequence, unchanged deal and newly appended disclosure. Its own known disclosure revisions may advance during awaits; an unrelated revision or changed workspace cancels preparation. If parent props lag behind the last accepted save, it waits for that exact final revision.

The prepared deck contains detached private-card projections from the confirmed final result. A correction never replaces their contents with new live role data. Any mismatching scope immediately hides the deck, cancels the pending callback and requires acknowledgment and fresh disclosure records again. Unmount and `afterprint` clear print mode. Native printing errors are reported without leaving an armed private deck.

Printing requires an assigned deal and a game in setup, active play or pause, matching the existing disclosure command admission. Unassigned, finished and archived games show an unavailable explanation. No domain admission, storage identifier, encryption contract, Backup format, private role/observation component or print stylesheet changed. Existing source-origin captions are retained.

## Actual checks

- [private-print-revision.test.ts](../tests/integration/private-print-revision.test.ts): 28 passing cases, covering persisted release order, ordinary deal/undo locks, fresh confirmation after correction, retained handlers, workspace/game changes, changes during awaits, parent prop lag, unrelated newer revisions, rejected or malformed results, duplicate clicks, delayed callbacks, unmount and print errors.
- [role-origin-print.test.ts](../tests/integration/role-origin-print.test.ts): 2 passing cases. The real async disclosure flow preserves captions and independently checks that ordinary allocation changes and undo are refused after print release.
- The focused run also includes all 7 existing private-card revision cases and 20 usage-mode flow cases. Total: 57 passing tests in 4 files under Node 24.23.0.
- TypeScript passes with `tsc --noEmit`.
- The root independently passed 115 focused domain/integration cases, including these print checks, and built production candidate `948554ecbba79046a320`. In the in-session browser, acknowledging print enabled its action; a second tab's timer save then cleared acknowledgment, disabled the action and left zero prepared print decks. The native print dialog was not opened in that review.

Private final result and log: `.local-work/review-probes/private-print-complete-2026-12-14.json` and `.log`. No Git, CI or deployment action was performed by this reviewer.

## Limits

Disclosure saves are individual accepted commands. If preparation stops after some saves, those records remain and ordinary deal undo stays locked; the interface explains this before confirmation. Canceling the browser print dialog also does not remove accepted records. The adapter cannot retract paper, screenshots or a PDF already released by the browser.

These are hook-level revision/privacy checks using real domain commands and a stubbed native print API. They do not certify printer layout, physical printing, device behavior, keyboard interaction in a real browser, Android/iOS use or moderator acceptance. The root browser review and existing release gates remain required.
