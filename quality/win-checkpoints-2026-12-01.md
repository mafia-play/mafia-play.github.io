# Reviewed victory checkpoints, 2026-12-01

This change connects rules authored for `after-phase` and `after-elimination` to an explicit moderator result review. The optional `win-checkpoints.v1` capability records a private accepted transition. It does not automatically finish a game or establish a named scenario's rules. The contract is in [win-checkpoints-contract.md](../docs/win-checkpoints-contract.md).

## Accepted behavior

The engine compares the final positions of one accepted command. A new elimination or completion of the same phase opens a bounded checkpoint with its accepted sequence, phase instance, offered kinds and newly eliminated players. A kill followed by revival in that command does not create an elimination opportunity. New decisions, changed predicate facts or a phase advance expire the old opportunity; harmless bookkeeping can retain it. Undo and redo restore the recorded position without creating a fresh checkpoint.

The finish dialog reviews each offered kind separately, shows computed winners and submits the exact current checkpoint ID only after confirmation. A replaced window requires a fresh review. A changed game revision, checkpoint, game, session or enabled state conceals the old calculation before effects run; aborted requests cannot replace a later response. Manual result commands retain their prior shape. Nonmanual finish requires an exact rule-based outcome and current proof. Checkpoint details and reasons remain private.

Builder adds the capability after an explicit nonmanual timing choice and offers an explicit repair for an imported draft missing that declaration. Loading a draft does not silently rewrite it. No database, storage key, encryption AAD, stable identifier or Backup outer default was renamed.

## Local verification

On Node 24.23.0, the full Vitest run passed 1051 tests in 83 files. This is 66 more tests than the preceding ability-transfer checkpoint. Coverage includes final-state transitions, sequential protection and revival, configured voting, deferred entry effects, correction, retention/expiry, replay forgery, pause, terminal clearing, undo/redo, exact outcomes, private projections and legacy output compatibility. Two storage integration cases cover competing writers, idempotent receipts, encrypted compressed restore/reopen/full replay, and rejection of a checksummed forged window without partial restoration.

Typecheck and production build passed. Build `21f806fef1ab1e69b389` contains 45 essential local files totaling 4,154,903 bytes, including the approved project MIT license and copyright scope. All 45 asset hashes and all 300 theme-token contrast checks passed. The existing large-chunk warning remains a performance item, not a failed build or a mobile performance pass.

## In-session browser run

The browser initially loaded an older complete cache. Its Settings page reported a new bundle waiting. Closing all app tabs and reopening activated the new build; the DOM entry script was `index-CBOSG9OK.js` and Settings reported 45 prepared files.

An encrypted gzip version-2 fixture was checked with a wrong phrase, which was rejected with the existing-data-preserved message. The valid file staged one game and four events, then restored into a fresh encrypted workspace. Both checkpoint review choices appeared. A separate public view still showed all players in play while the phase result was privately reviewed. Confirming the rule result finished the game and published Team A and the current statuses. The public DOM contained none of the checkpoint ID, private rule reason or synthetic role markers.

The browser-exported plain version-1 file `mafia-game-TEST_ONLY_WIN_CHECKPOINT_BROWSER (1).json` was 26,133 bytes with SHA-256 `280244db079bd0bc73d8c9c2a9486bf63cf4f0209f06c70f78a45811692f07ce`. Parsing with application validators and complete replay reproduced the stored state. Its fifth event contains `checkpoint: after-phase` and `checkpointId: win-checkpoint:4`; the terminal position has no open checkpoint. The artifact remains outside Git.

The controlled app/public tabs were closed and the owned preview server stopped. An independent HTTP request confirmed the origin was unavailable. A new in-session tab loaded the cached game route, required unlocking the encrypted workspace, showed the finished result and verified the five-event replay without the server. During the later mode review, a delayed public display window from this test was found still open. This earlier result therefore proves a fresh-tab offline reopen, not closure of every app client or browser process. The [mode review](usage-modes-2026-12-01.md) records a separate later run with an empty tab inventory. Neither run establishes device restart, cache eviction, iOS or Android behavior.

## Remaining release work

The real-device and moderator procedure is [device-acceptance-protocol.md](device-acceptance-protocol.md). Device/tester availability has been confirmed by the owner; those runs are still pending. Guided usage modes, mixed-scenario composition, exact scenario commitments and complete reviewed guides remain separate work. No acceptance row or release gate was marked passed by this checkpoint. GitHub CI stays disabled and public publication remains conditional on the required release checks.
