# Initial UX deployment verification

Recorded December 12, 2026 (Los Angeles). Manual [Pages run 49016804027](https://github.com/mafia-play/mafia-play.github.io/actions/runs/49016804027) published reviewed source `768d4e1faab8e65e3527038435765bb0a54e3387`, artifact `cbc1ea6f366554635f5d0f44b58c48793ef2f831` and build `eb19cd0b5a895668eb92` to [mafia-play.github.io](https://mafia-play.github.io/). Actions was disabled again. No build/test CI ran. The [machine receipt](ux-recovery-live-2026-12-12.json) contains all 60 successful HTTP sizes and SHA-256 hashes; [local evidence](ux-recovery-local-2026-12-12.md) records the 1,919-test and host-absent scope.

The old page remained on its earlier build until normal closure of every Pages client. A new tab activated `assets/index-CJi1tpPk.js`, without Reset or forced Worker activation. The previously selected collection still contained its two games and one group. Its existing three-event Looney game replayed at revision three before and after hash refresh, with its pinned 17-section guide.

After closing that collection, direct welcome restore validated the local encrypted, compressed version-2 file. It restored a separate encrypted collection without unlocking the earlier collections. All eleven earlier collection IDs remained and the new twelfth ID was selected. Explicit opening retained the imported two-event game and its 22-section Dadsetan guide; replay verified.

That cross-collection check exposed a return-flow issue: restoring while locked on an earlier game URL retained the earlier route after opening the new collection. Back to games recovered without data loss. The bounded correction has separate [local welcome return evidence](welcome-return-local-2026-12-12.md); the [final deployment](welcome-return-live-2026-12-12.md) verifies its live behavior. This receipt preserves what this first deployment actually did.

This is an in-session Chromium observation on HTTPS. It does not prove physical-device, browser/device termination, interrupted update, accessibility, performance or moderator/novice acceptance. The full-release record remains incomplete.
