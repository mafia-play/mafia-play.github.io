# Interface redesign verification

Reviewed December 12, 2026 (Los Angeles). Source `7668144fa94f2d6a27fb08ae91151e84af2cc633`, build `b5d4ab537a99dbca0a1a`, entry `assets/index-D00ZM7Se.js`. The [machine receipt](interface-redesign-local-2026-12-12.json) records this update. Earlier [welcome return](welcome-return-local-2026-12-12.md) and [broader UX](ux-recovery-local-2026-12-12.md) receipts keep their original builds and scopes.

## What changed

The game room uses original decorative table artwork, a paper/charcoal palette, clearer game actions and a summary ledger. Existing games appear as rows. Welcome has an accessible main heading and separated start/restore actions. Scenario definitions have illustrated edition jackets, complete summaries, preset sizes and a distinct setup action. The shorter heading/filter area brings the first edition further into view. Research retains its support limits and separate discovery path.

The existing local fonts, six appearance modes, four accents and four style choices remain. Style-specific control radii are deliberate; obsolete artwork and the cinematic gradient were removed. The new layout rules are screen-scoped, with existing print privacy guards preserved. No game rules, schema, encryption contract, Backup format, stable key, assignment or restore ownership changed. No dependency, remote font or media service was added.

## Local checks

All 1,923 tests in 139 files passed on Node 24.23.0, with zero failures or pending tests. The dashboard workflow test checks the new scenario action in each use mode. TypeScript/build, formatting, essential hashes and root/subdirectory paths passed. All 300 token contrast checks passed, minimum text ratio 5.041:1. Build/test CI did not run.

An independent read-only review found no concrete issue in the final cascade, keyboard semantics, RTL edges or privacy guards. It separately checked 560 token pairs across 80 resolved theme/accent/style combinations: minimum text ratio 5.146:1 and tested control-border ratio 3.006:1. Actual in-session game-room UI choices covered all 24 style/theme-mode choices using Garnet; System resolved to dark. Each retained the transparent hero and correct theme colors. This does not certify manual accessibility.

A private iframe preview measured real child viewports of 320 and 375 pixels. Scenario selection, setup and the game room with one saved game fit at 130% text in Persian RTL and English LTR, without page-wide horizontal overflow. Twelve enlarged cases and four standard-text Persian cases are recorded. These are embedded rendering checks, with no touch, narrow-screen keyboard or physical-device acceptance claim.

## Production browser checks

A fresh origin at `http://127.0.0.1:5201/` created a collection without a password. Keyboard activation opened Scenarios, then the exact Classic10 setup with ten cards. From a locked earlier setup link, welcome restored an encrypted gzip version-2 Backup into a new encrypted collection and preserved the first. Success cleared the old route to `/` while keeping the restored collection locked until explicit opening.

The imported Dadsetan game replayed both events and reopened its saved 22-section guide. Its separate player display showed names/status without private roles or moderator controls. All 57 essential files reported ready; the document entry matched the expected production asset.

Every preview-origin client then closed. The verified owned preview process stopped, with zero listeners and direct HTTP refusal recorded. A new cached tab opened with the host absent. Welcome restored the same encrypted Backup again, preserving both earlier collections and adding a third. It stayed locked until explicitly opened. Replay verified two events, the 22-section guide reopened and the previously unopened deferred panel loaded all 177 active questions offline. Checked warning/error logs were empty. The browser process stayed running. All owned development, preview and layout helpers stopped after review.

Only synthetic QA data was used. The private input is 69,912 bytes, SHA-256 `313ff9ce0ae0e268ec62dbe2bba09b2b48496f7635a0208acb1aa4d0fc0692fe`. Inputs, screenshots and scratch helpers remain inside ignored `.local-work/`, outside the public artifact.

## Artifact and remaining work

The snapshot has exactly 60 files and 4,838,692 bytes; 57 essential files account for 4,817,371 bytes. Relative to the preceding `cf48abce084f3913380a` build, the initial static JavaScript closure is 54,141 bytes smaller and the essential package is 13,613 bytes larger. AST/hash inspection confirms local imports, complete precaching and deferred question history. No measured phone performance or smaller total offline download is claimed.

Scanning all 63 deployment/workflow files found no credentials or private contacts outside byte-verified upstream license notices. All 22 inherited source/vendor literal contexts match their earlier reviewed publication. Full-release checks still refuse 45 pre-publication and 46 post-publication conditions.

Physical Android/iOS runs, cold browser/device restart, interruption, quota/eviction, large Backup memory, manual accessibility/printing, moderator studies and unresolved edition rules remain open. This update adds no scenario verification or acceptance result. The owner requested no questions while unavailable; silence does not approve a rule or release commitment. HTTPS publication is recorded separately after observation.
