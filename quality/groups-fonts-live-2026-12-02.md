# Verified group setup and fonts on Pages

December 2, 2026 (Los Angeles). [Mafia Play](https://mafia-play.github.io/) now serves source `17fbd982da17c0e6c554d9405ac640fe708d4d10`, artifact `8906b8fad5c7495037719d1c45298e42d5d84944` and build `afe5199b6c6faef749d1`. Manual [Pages run 47011877676](https://github.com/mafia-play/mafia-play.github.io/actions/runs/47011877676) succeeded; its job completed at `2026-12-03T01:29:28Z`. Actions is disabled again. No install/build/test CI or spending change was introduced.

The [receipt](groups-fonts-live-2026-12-02.json) records actual local and HTTPS results. [Local verification](groups-fonts-2026-12-02.md) covers all 1,467 tests in 110 files on Node 24.23.0, TypeScript/build, 50 essential asset hashes, 300 contrast checks and static root/nested paths. The complete snapshot has 53 files and 4,557,040 bytes. Runtime source changes are `d1ee32a` and `4f8a5ab`; the later source checkpoint adds documentation/evidence only.

## Live observations

- Ordinary app-client closure/reopening activated `index-CgSO0qI3.js`, without clearing storage or forcing worker activation. Live index and offline-manifest bytes matched the reviewed files exactly.
- A nine-name list survived closing the editor and refreshing before addition. Bulk entry preserved the duplicate display names as separate people. Save and choose scenario opened the group's isolated setup draft and required an explicit scenario choice.
- Looney and Russian nine-player choices were marked as having a matching preset. Selecting Looney retained all nine names and its exact 6 Villager, 2 Werewolf, 1 Seer deck. Standard allowed the saved group; seven/eleven-player presets stayed disabled. Hash refresh retained the selection, and the created game replayed its two events at revision two.
- Both English and Persian rendered with the new font stack and local font requests. At 390 by 844, Persian document client/scroll widths both measured 375 pixels. This is viewport testing, not a physical-device pass.
- A separate public display showed Preparing, the nine-person roster and connection status. It exposed no per-seat roles or moderator controls.
- All eight earlier collection IDs remained listed. Encrypted compressed v2 restore added a ninth collection without overwriting one. It retained one finished Russian game, one saved record and 12 events. The saved guide had 14 sections. Worker `engine.worker-DPfOiQMn.js` verified revision 12 before and after hash refresh/unlock. The recorded side and two exits survived.
- An explicit readiness recheck reported all 50 essential files ready. Checked app warning/error logs were empty. The restored encrypted collection was closed, the viewport reset and the retained root tab shows ordinary Persian collection creation without a general test banner or synthetic name.

The synthetic file, passphrases and screenshots stay under ignored `.local-work/`. None is in source or the published artifact. Source pushes did not publish; only the reviewed manual Pages run did.

## Unperformed acceptance

This update does not finalize scenario commitments or close full-release acceptance. Pre-publication checks still refuse 45 findings and post-publication checks 46. The [full TODO list](../docs/TODO.md), [159-question register](../docs/open-questions-2026-12-02.md) and [acceptance matrix](../handoff/REMAINING_WORK.fa.md) retain all open work. Research states and identities did not change.

Physical Android/iOS, the other desktop browsers, actual browser-process/device termination, interrupted install/update, live network loss/PWA installation, quota/eviction, large mobile Backup/performance, manual accessibility/printing and moderator studies remain unperformed here. The local final build did reopen and restore encrypted data after all app clients closed and the owned preview host stopped; its browser process remained running. That scoped result is not complete cold-device acceptance. The historical missing-workspace cause is still unresolved.
