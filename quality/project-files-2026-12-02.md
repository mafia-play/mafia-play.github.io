# Project folder consolidation

Date: 2026-12-02. Starting main commit: `c90e90fa7907b0422cc3a51b5c9b6bb4256eb436`. The owner requested that all project files stay inside the project folder. This checkpoint changes local organization and development paths, with no deployment or change to scenario rules, browser storage or release acceptance.

## Current layout

The project root is `C:/Users/imanm/Downloads/GitHub/mafia-play`. The existing checkout moved from `Codes/mafia-platform/` into that root, including its original `.git`, dependencies and build output. `package.json` and `.git` are now together. HEAD and main were preserved, with one worktree and the same existing GitHub remote. No repository initialization, branch creation or history rewrite occurred. The empty old `Codes/` directory was removed.

Private project material now stays under ignored `.local-work/`:

| Earlier location                                                             | Current location relative to the project root                 |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Project-level `review-probes/`                                               | `.local-work/review-probes/`                                  |
| Project-level `research-tmp/` and private research directories               | Corresponding `.local-work/` directories                      |
| Loose research inputs and local voting evidence                              | `.local-work/research-inputs/`                                |
| Loose research and fixture helper scripts                                    | `.local-work/legacy-tools/`                                   |
| Twenty project backups and exports in Downloads                              | `.local-work/downloads/`                                      |
| Fresh Looney PDF and its browser asset manifest in browser temporary storage | `.local-work/sources/browser-assets/looney-fresh-2026-12-02/` |
| `Codes/reference-originals/` and archive `PACKAGE_MANIFEST.json`             | `.local-work/archive-inputs/`                                 |
| Temporary test fixtures                                                      | `.local-work/tmp/`                                            |

The relocation recorded 35 moves and verified all 2,216 original artifact files, totaling 198,973,267 bytes, against SHA-256 hashes. No recorded old source remains. The three owned source-check junctions now point to the root's `node_modules/`. The known external visualization folder contained no project files. Shared Node/npm installations, tool caches and unrelated user files were left in place.

Twenty-four local helper scripts now use the consolidated paths. Their original bytes are retained in `.local-work/archive-inputs/helper-originals/`, so every relocated original still has a matching hash after those path repairs. Frozen source snapshots, source PDFs, original archive manifests and provenance records retain their content. Historical evidence paths remain historical; current source locations are recorded separately in the Looney source memo and here.

The private `.local-work/relocation-manifest.json` records original/destination paths, sizes and hashes. `.local-work/helper-relocation.json` records helper revisions and preserved originals. `.local-work/project-files-check.json` records the completed verification. These contain local evidence and are excluded from Git. No private project file is tracked or added to the published site.

## Verification

All checks ran locally with Node 24.23.0 from the consolidated project root. Logs and JSON test output are under `.local-work/review-probes/project-files-*`.

| Check                           | Actual result                                                                                                                                              |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original artifact verification  | 2,216 files checked; repaired helpers also checked against their preserved originals                                                                       |
| Old locations and Git exclusion | All 35 old sources absent; no `.local-work/` file tracked                                                                                                  |
| Local helper paths              | No former nested checkout, external Downloads input/output or former parent-directory pattern in the active top-level helpers; Python syntax checks passed |
| Temporary directory selection   | After removing inherited temporary-directory variables in a fresh Node process, loading the Vitest config selected `.local-work/tmp/`                      |
| Full test suite                 | 1,350 passed in 104 files, zero failed or pending                                                                                                          |
| Production build                | Research synchronization, notices, TypeScript and Vite/offline build passed                                                                                |
| Local assets                    | 46 asset hashes passed; no external HTML/CSS asset references                                                                                              |
| Artifact integrity              | All 49 rebuilt site files match the reviewed deployment manifest exactly                                                                                   |
| Pages and CI                    | Pages uses workflow publishing with HTTPS; Actions disabled; existing workflow accepts manual dispatch only                                                |

Build `7da84c9c13fd2cdb37ae` still has 46 essential files/4,432,918 bytes and 49 complete site files/4,450,849 bytes. The deployed artifact remains unchanged. No browser, device, offline-session, accessibility or moderator acceptance test was performed for this organization change. Existing release findings and unresolved scenario research remain open.

For future work, keep QA output, raw sources, exports, backups and scratch tools inside `.local-work/`. Set other local tools' `TMPDIR`, `TEMP` and `TMP` to `.local-work/tmp/` before invoking them. Move any browser-produced project download to `.local-work/downloads/` immediately if the browser cannot choose an internal destination. Vitest creates and selects the project temporary directory itself. These are development paths, not changes to the application's portable backup format or browser data location.
