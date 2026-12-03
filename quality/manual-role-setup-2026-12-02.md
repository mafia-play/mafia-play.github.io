# Manual role setup verification

Recorded December 2, 2026 (Los Angeles). Runtime change `eea1249`; source review `4c97309`. This is local evidence. A separate receipt must verify the deployed HTTPS build.

## Completed behavior

New game now has four visible steps: Scenario, Roles and abilities, Players, and Assign and create. Quick shows one section at a time; Beginner and Expert retain direct access. The final step offers random, manual named-player or seat-order allocation. Creation saves the deal with cards covered and does not start play.

Manual choices use stable player IDs and the exact selected deck. Explicit remaining-card filling preserves existing choices. A changed scenario version, deck or roster membership retains the earlier draft for review and blocks its use until explicit restart. Names and seats can change without moving a role to another person. Standard counts remain exact. Favorites store the deck without the private player mapping.

Each role preview describes its abilities and limits. Executable ability previews include phase, total use cap, target count/status/team, self/repeat/uniqueness, check timing, consumption and manual instructions. Manual profiles refer to their role text and scenario guide. Missing translations fall back to the other language, and composed same-name roles retain source/version and effective definition identity. Learn includes the bilingual setup procedure offline.

The database, existing keys, encryption AAD, schema and Backup formats are unchanged. Manual choices extend the existing private settings draft. Public display projections remain allowlisted.

## Local checks

- Node `v24.23.0`: **1,598 tests in 114 files passed**, zero failed or pending. The JSON report SHA-256 is `b70faf8f30c67a425455bfd30c1ce876ada0fdd736ea9a7e13472752150d9c51`.
- TypeScript, scoped formatting and content scans passed. The build completed; its existing large-chunk warning remains. Asset/hash and root/subdirectory path checks passed. All 300 design-token contrast checks passed; this is not manual accessibility acceptance.
- Build `7b796e095fd631d729c9`: 50 essential files, 4,558,337 bytes; 53 complete site files, 4,577,530 bytes. Entry `index-CuAFoK3g.js`; the manifest includes `engine.worker-DPfOiQMn.js`.
- Controlled integration cases cover exact engine commands, initialized role abilities, public projection, source/deck/roster changes, stale recovered rows, oversized decks, pending saves, failures, remounts, missing translations and origin collisions. IndexedDB tests reopen and restore manual drafts through encrypted version 1 and compressed version 2 Backups while preserving older drafts.

## Browser observations

All interactions used the in-session browser. A partial manual deal survived refresh. The changed deck required explicit review, and an incomplete manual deal blocked creation while leaving valid favorite saving available. The final build activated through normal client closure/reopening. Persian mobile layout requested 390 by 844 CSS pixels; the document measured 375 pixels for both client and scroll width, with role selectors visible. Expert showed all four sections. Private screenshots and synthetic material remain under ignored `.local-work/`.

A compressed encrypted Backup contained one existing setup game, two saved records and two events, including a partial nine-player manual draft. Its 54,544-byte file has SHA-256 `b8c004d289095b0fa4fb5f73860641e55d88c61c46c8cf4c13d18fd5042c247b`. The browser initially downloaded it to its default folder; it was immediately moved into the project's private working folder.

All local preview clients closed and the verified port-5186 host stopped. No listener remained and HTTP was unavailable. A fresh cached tab reopened the final build. The Backup validated and restored into a new encrypted collection without replacing the original. The partial selected role survived. Explicit fill completed the deck, creation added a new nine-player setup game, and replay verified both events before and after hash refresh and unlock. Cards stayed covered and the game was unstarted. The new English and Persian setup lesson also opened with the host absent. Checked app warning/error logs were empty. The browser process stayed running.

## Remaining work

Full release remains blocked: the unchanged pre-publication gate exits 1 with 45 findings, and the exact release catalog is not finalized. Physical Android/iOS, a cold process/OS restart, installation/interrupted update, live network loss, manual accessibility/printing and experienced/new moderator sessions remain unperformed. Preserve those gates.

Next code work is explicit Builder return to the originating setup with a saved personal version. Continue exact-edition guides, definitions and the [159-question register](../docs/open-questions-2026-12-02.md). The independently reviewed [Classic readiness memo](../research/verification/classic10-profile-readiness-2026-12-02.md) narrows role mechanics but holds that complete profile until its remaining choices have evidence or explicit adaptation rules. The [TODO index](../docs/TODO.md) retains all other work.
