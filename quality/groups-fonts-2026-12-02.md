# Group setup and font verification

December 2, 2026 (Los Angeles). Runtime source `4f8a5ab`, including font commit `d1ee32a`; final build `afe5199b6c6faef749d1`, entry `index-CgSO0qI3.js`. The [machine-readable receipt](groups-fonts-2026-12-02.json) records exact counts and the private test-report hash. This is scoped local verification, not full-release acceptance.

## Changes and regression coverage

Groups now accept a bounded one-name-per-line list, including mixed scripts and duplicate names with separate IDs. Invalid input adds no partial roster. Unadded text is retained in the workspace draft through close/reopen and refresh; oversized pastes are rejected whole. Saving waits until the names are added. An unfinished list prevents a clean editor from silently following a later source revision.

Save and choose scenario waits for durable group saving, the following editor draft and the closed-selection draft. Cards also have Set up game. Each group route has its own typed setup draft, with existing new/copy/favorite/distributor keys unchanged. Captured rosters survive later source changes/deletion. A scenario choice is explicit; selecting only a saved roster cannot skip that choice. Same-size groups work in Standard. Group-backed presets/favorites of another size cannot discard names. Cards show a reason where role copy limits cannot fit the roster.

Operation checks cover failures, CAS conflicts, workspace/route changes, unmount and a newer same-workspace group choice. A controlled regression reproduced the last case before its selection-intent fix. These hook/controller tests are not a substitute for browser or moderator acceptance.

The font stack uses bundled Nunito Sans and Vazirmatn, with nine local WOFF2 files across three normal weights. Both 5.3.0 packages retain original OFL notices and inventory hashes. The [provenance record](../docs/asset-provenance.md) links the sources checked in the in-session browser. Saved preferences, database names, encryption identifiers and Backup formats are unchanged.

## Actual checks

Node 24.23.0 clean lockfile installation passed. All **1,467 tests in 110 files** passed, with zero failures or pending tests. TypeScript/build, all **50 local asset hashes**, **300 contrast checks** and static root/nested Pages paths passed. The existing large catalog chunk warning remains; there is no build failure.

The in-session browser activated the final build by ordinary app-client closure/reopening, without storage reset or forced worker activation. It retained earlier local data, restored an unadded name list after close and refresh, bulk-created a six-person group, selected Russian Standard, switched same-size saved rosters, retained an edited setup through hash refresh and created a game whose two events replayed at revision two. Both languages rendered; Persian at a 390 by 844 viewport had equal document client/scroll widths of 375 pixels. The computed stack and observed local font requests used the new families. This viewport is not a physical phone.

After all preview-origin clients closed, the verified owned port-5185 preview process stopped. The port had no listener and HTTP failed independently. A fresh cached tab still opened the app. With the host absent, an existing encrypted gzip v2 file validated and restored one game, one saved record and 12 events into a new encrypted workspace. Its saved 14-section Russian guide and result survived. Worker `engine.worker-DPfOiQMn.js` verified revision 12 before and after refresh/unlock. Local fonts and lazy game/guide routes loaded; checked app warning/error logs were empty. The browser process stayed running. Synthetic files, phrases and screenshots remain in ignored `.local-work/`; the preview host and tabs are closed.

## Remaining work

The complete [TODO index](../docs/TODO.md) and [159-question register](../docs/open-questions-2026-12-02.md) distinguish research, product work and all 30 acceptance rows. No rule disposition was changed by this UX work. Physical devices, other browsers, actual process/device termination, interrupted install/update, quota/eviction, large mobile Backup/performance, manual accessibility/printing and novice/experienced moderator sessions remain unperformed here. Source commitments and other complete editions/guides remain open. The historical missing-workspace cause is unresolved. Full-release pre-check still refuses 45 findings; no gate was waived.
