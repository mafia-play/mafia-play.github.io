# Composition editor checks, 2026-12-01

The Builder now opens a recoverable manual composition editor. It retains exact source snapshots in a separate workspace draft, starts every card count at zero, requires explicit phase and team mappings, and previews omissions before use. A missing or changed catalog version requires review of the retained source. Using a result replaces the reviewed Builder draft through a revision check; saving creates a new scenario version. Neither operation overwrites a source version or an existing game.

## Local verification

The frozen source was commit `69ee640053d38e203f96adb6115969ed75b9f869` plus these six editor paths: `BuilderPage.tsx`, `catalog/CompositionEditor.tsx`, `catalog/catalog.css`, and the three `composition-builder`, `composition-editor` and `composition-storage` integration test files. Pending setup recovery and queue changes were excluded from this snapshot.

Node 24.23.0 passed 1,141 tests in 90 files, with no pending tests. The production build, TypeScript check, 44 essential asset checks and 300 theme contrast checks passed. Build ID: `92bb511c46758ec44084`; essential bytes: 4,261,300. The later Pages preflight tests are outside this snapshot's base and count.

Tests cover explicit preview/use, unchanged source versions, source drift and removal, stale Builder/workspace completions, destination conflicts, failed persistence, recovery, package admission, exact replay and compressed encrypted Backup/Restore. A real browser finding added a regression: draft reload temporarily unmounts the child editor. Builder now owns closing the dialog after verifying the reloaded value. Successful persistence followed by failed reload is reported as saved data with an unavailable view.

## In-session browser results

The corrected build was loaded at `http://127.0.0.1:5173/` with entry script `index-BVvJt6bA.js`. This used the in-app browser, not a desktop browser.

1. Pinned `custom-manual@1.0.0` and the local synthetic `Seat order verification@1.0.1`. Mapped both donor phases explicitly and joined its Town team to the selected Town destination. Selected two base Citizens, one base Mafia member and one donor Citizen. Preview showed four cards, six definitions and five teams, with omitted wins and ordered resolution disclosed.
2. Closed and reopened the editor and reloaded the page. Pins, counts, names and mappings survived. Generated the preview again and used it. The corrected dialog closed, Builder showed the generated draft, and saving added version `1.0.0` without changing either source version.
3. Selected that saved version in Setup. Its embedded preset selected exactly four cards and locked their counts. Created `TEST_ONLY Composition browser check`; the role reveal started covered. Revealed one synthetic player's Citizen card, hid it and explicitly started the manual game.
4. Opened its separate public view. It showed Day, four synthetic player names and public statuses. No source pins, role cards or private controls appeared.
5. Exported the definition and game Backup. File validation reported one game and four events. Restored into a new workspace, which contained zero personal library scenarios, and opened the active four-player game successfully.
6. Closed both public and private test tabs and verified an empty in-app tab inventory. Stopped the preview process and confirmed an HTTP request failed. A fresh tab reopened the restored game with its four players and Day phase using the cached bundle. Closed that tab afterward. This checks client closure and server unavailability in the current browser process; it is not an operating-system process termination or physical-device test.

The browser game ID was `game-9c912b67-fccb-4b24-add7-4ee1a237d6a3`. Its downloaded Backup was 60,650 bytes with SHA-256 `54c75183addffb11e39129c7bfba9d57001cf1d58d2ef17a682a595c7d89dd7e`. Independent local parsing and domain replay reproduced the stored state exactly from all four events. The embedded scenario matched the exported definition exactly and required no catalog records. Its two source pins and manual execution survived; its automatic win list stayed empty.

## Remaining acceptance work

The browser exposed ambiguous same-name role labels after composition. Setup counts and private role cards need source/version captions and distinct accessible control names. Internal IDs, selected counts and exported data remain separate. That display fix is a separate reviewed change; this record does not accept F04 as a finished release feature.

Physical Android/iOS tests, cold process recovery, device quota/eviction, manual accessibility and moderator/novice studies remain pending. These local results do not verify a named research scenario or permit publication. CI remains disabled.
