# Dealt-role correction UI and recovery

Reviewed December 14, 2026 (Los Angeles). The domain change is `511d993`; the separate private-print fix is `edac917`. This receipt records the correction adapter and the actual local browser review. Publication and full-release acceptance are separate.

## Behavior

After a private card is disclosed, the setup table offers Correct dealt roles. The moderator selects two different role cards, reviews their before/after assignments, writes a private reason and acknowledges that the earlier cards cannot be unseen. Saving sends one complete `correct-allocation` command. Names, seats, card counts and pinned rules stay fixed. Affected players need fresh private reveals. Ordinary allocation/undo remains locked.

The form binds its review to the store, session, game ID and opening revision. A changed game replaces the private proposal with a neutral explanation. Edits immediately invalidate retained ready handlers and reset acknowledgment. Double clicks submit once; rejected saves retain the proposal without claiming success. Unmount or a changed session cannot close another workspace's dialog through a delayed completion.

The learning guide explains this recovery path. Engine errors and the history event have Persian and English labels. No Builder, database, encryption AAD, Backup contract, storage key or stable game identity changes.

## Actual checks

- All 20 correction-form cases pass. Three independently failing retained-proposal probes now pass; the independent reviewer passed all 19 probes after the synchronous form-generation guard.
- All 20 usage-mode flow cases and seven existing private-card revision cases pass. Quick, Beginner and Expert expose the same correction command only after a setup role disclosure.
- The root's combined run passes 115 cases in seven files, including the 36 domain cases, two statistics/Backup integration cases and 30 print/origin cases. TypeScript and production build pass.
- Production candidate `948554ecbba79046a320` has 58 essential files totaling 4,852,978 bytes. In the in-session Chromium browser on `http://127.0.0.1:5203`, an ordered synthetic Classic deal revealed Don, then a reviewed Don/Doctor swap saved without automatic disclosure. A fresh reveal showed Doctor. A second-tab correction concealed that displayed card. Another save replaced an open correction form with the neutral stale-state message.
- Narrow English and 375-pixel Persian reviews had equal document client/scroll widths and equal dialog client/scroll widths. The Persian before/after table remained readable with mixed-script names. Tab reached the acknowledgment and scrolled it into view. Escape closed the dialog and restored focus to its correction trigger.
- After all local clients closed and the owned preview listener stopped, a fresh cached tab loaded. The browser process stayed running. Welcome Restore validated the browser-exported encrypted Backup v1 with eight events, created a separate encrypted workspace and left the original listed. The restored collection stayed locked until explicitly opened.
- Offline replay verified revision eight with the final Detective/Don/Doctor assignments. Reconstructing revision three retained the original Don/Doctor/Detective positions, while revision five retained the intervening Doctor/Don/Detective positions. No replay changed the live game. The browser captured no console errors during this run.

Private evidence stays in `.local-work/review-probes/correction-*-2026-12-14.*`, `.local-work/backups/recovery-2026-12-14/` and `.local-work/screenshots/recovery-2026-12-14/`. Only synthetic players and phrases were used. Downloads were immediately moved inside the project. The server was stopped and temporary tabs closed; the user's live tab was untouched.

## Remaining checks

The later final build must include the integrated research update and pass the full suite/artifact checks before a manual deployment. These local checks do not certify a cold browser/process restart, interrupted update, eviction, large phone history, physical Android/iPhone use, paper/PDF output, screen readers or moderator sessions. Scenario source gaps and final catalog commitments remain open. The generic correction command grants no new scenario automation.
