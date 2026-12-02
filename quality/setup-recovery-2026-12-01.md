# Reviewed setup recovery, 2026-12-01

Normal, copied-game and favorite setup drafts now use distinct typed keys. Older `draft.setup.*` records remain read-only recovery candidates, never an automatic fallback. The Distributor task keeps its existing key. This fixes real aliases between copied game `new` and new setup, and copied game `favorite.foo` and favorite `foo`. Database identity, encryption AAD, stored draft shape and Backup formats are unchanged.

The [recovery contract](../docs/setup-draft-recovery.md) requires a preview of both the older revision and current destination, explicit copying, exact reviewed contents and a destination revision check. The queue persists before adoption, preserves newer input, and distinguishes saved data from current-form adoption. Source and destination are separate records; copying the reviewed source does not promise an atomic migration of the latest source. Invalid or unavailable older data does not block current setup. Unknown role counts have a bounded explicit repair action, with no silent deletion from the reviewed copy or original record.

## Local verification

The plain verification source copy was `a63add01c9c3b84b0ab0d81dd61d124c770d3a51` plus exactly 12 frozen paths: `app/setup.ts`, `app/draftQueue.ts`, `app/useDraft.ts`, `features/SetupPage.tsx`, the two new setup recovery modules, the recovery contract, `draft-replacement` and `setup-allocation` app tests, and `setup-recovery-storage`, `setup-recovery-ui` and `usage-mode-flows` integration tests. Concurrent role-origin changes were excluded. Working files matched the recorded overlay hashes after verification.

On Node 24.23.0, all 1,192 tests in 95 files passed. TypeScript, production build, 44 essential asset checks and 300 theme contrast checks passed. Build ID: `fddf218adf0d8b0f187a`; essential bytes: 4,276,414. The initial focused draft/setup/note selection also passed, with independent review of queue ordering, source/destination checks and late context handling.

Permanent cases cover null destination, exact IDs and references, no implicit adoption, changed source contents/revision, two real storage connections competing for the destination, quota failure, explicit reload, queued newer input, concurrent replacement, first-render concealment and route/store/session/unmount changes. Plain and encrypted workspace round trips preserve both key families through encrypted gzip Backup and fresh restore.

Independent review found and reproduced two issues before acceptance. Recovery is now blocked during pending game creation or favorite saving, including the immediate in-flight interval before React renders. Allocation now validates all counts and their total before expanding any role-copy array. A 10,000-key fixture with 1,000 copies per key is rejected with zero card-array expansions. Incomplete recovered data stays available for deliberate repair.

## Actual in-session browser run

The frozen build was served at `http://127.0.0.1:5173/` and its new entry `index-nI59ir9m.js` was verified after the update's close-all-tabs activation. This used the in-app browser only.

1. Opened a synthetic workspace with a real older normal setup. New Setup started with a fresh ten-player form and offered recovery separately. Review showed older revision 17, its four players, exact custom scenario version, selected preset counts and ordered dealing; the current destination was absent.
2. Explicitly copied the reviewed revision. Setup adopted its four-player preset and roster. Changed only the current name to `TEST_ONLY Recovered setup check` and reloaded. The edited typed draft survived. A new review showed the original name and revision 17 alongside the independently saved destination revision 2.
3. Exported the whole synthetic workspace with encryption and version 2 compression. A wrong phrase failed before restore. The correct phrase validated one workspace, five games, 15 records and 20 events. Restored into a new encrypted workspace, unlocked it and reopened Setup. Both the edited current draft and older original remained available separately.
4. Closed all app tabs and verified an empty tab inventory. Stopped the preview server and confirmed HTTP failed. A fresh tab opened the prepared app offline, unlocked the restored encrypted workspace and displayed the edited four-player form. Its recovery comparison still showed both revisions and their distinct names. Closed the final tab afterward.

The downloaded encrypted compressed file was 18,572 bytes with SHA-256 `2a77046dd09a4d8bdb2602c93361b71bc2b7e23335b8e87c2f018949a39d4042`. Independent local parsing confirmed both `draft.setup.new` and `draft.setup-v2.new`, exact matching draft values except the deliberate name edit, unchanged player IDs, and exact replay of all five stored games from their 20 events. No browser backup or passphrase was added to Git or the site artifact.

This run verifies closure of every listed app tab within the current browser process, not operating-system process termination. Real devices, interrupted updates, device quota/eviction, large-file memory and human sessions remain pending. No release gate or researched scenario is promoted by this checkpoint. Actions remains disabled; the approved free Pages deployment exception applies only after release conditions pass.
