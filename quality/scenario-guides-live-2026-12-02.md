# Verified live guide update

The owner requested continued scenario research, complete scoped guides/definitions, practical language for real sessions and a verified update of [mafia-play.github.io](https://mafia-play.github.io/). The general test banner is removed from startup and the app shell. Source-specific manual/physical-card support remains clear. Internal receipt channel names and historical evidence retain their original meaning; full-release acceptance remains incomplete.

## Source and local verification

Runtime source `da48d5071650fd1799bc97c893a1421f83fdac7d` includes optional inert guides pinned into game rules and Backup, a bilingual Builder guide editor, the manual Plotkin base definition and the separate One Night starter-deck physical-card guide. Three agents worked on implementation, primary-source reading and independent review. [Local evidence](scenario-guides-2026-12-02.md), the [Plotkin memo](../research/verification/plotkin-base-2026-12-02.md) and [One Night memo](../research/verification/one-night-starter-2026-12-02.md) record the actual source and execution boundaries.

All 1,302 tests in 102 files passed locally on Node 24.23.0, with no failed/pending cases. TypeScript, production build, all 46 asset hashes, 300 contrast checks and root/nested static path preflight passed. Build `3e099824443e6935d3d8` has 4,391,954 essential bytes. The exact deployed site contains 49 files and 4,409,885 bytes. Artifact commit `e49e41f` preserves all receipt hashes, with no extra old chunks. License notices remain unchanged. Runtime source has not changed since that build.

The identical local build passed saved-guide editing/pinning, a manual dawn and separate public announcement, six-event Worker replay, encrypted v1 export, same-process reopening after all app tabs closed and the preview host stopped, and offline restore into a fresh encrypted workspace. Those are local observations, not live network-loss or physical-device results.

## Manual deployment and recovery

The first manual attempt [46944229708](https://github.com/mafia-play/mafia-play.github.io/actions/runs/46944229708) uploaded successfully, then the deploy action reported no matching artifact. It created no Pages deployment; the previous site remained available and Actions was disabled. [The recovery record](pages-artifact-readiness-2026-12-02.md) preserves the exact same-run metadata evidence and its uncertainty.

Workflow commit `f89abd48d166adf19f5008ff5b8e011c6e434a9d` adds a bounded check of the exact uploader artifact ID/current run/current head, followed by a short settlement delay and the existing main-tip/deploy checks. Twenty-three new readiness tests and 47 existing artifact tests passed locally, 70 in that selection. This selection is separate from the frozen source's 1,302-test full run. A second agent reviewed the actual helper, policy, YAML/order and Bash syntax and found no blocker.

Fresh manual [Pages run 46946107183](https://github.com/mafia-play/mafia-play.github.io/actions/runs/46946107183) succeeded. Its job ran from 19:00:02 to 19:00:46 UTC on December 2, 2026, using a standard Ubuntu 24.04 runner. Upload, artifact readiness, both main checks and same-run deployment passed. The uploaded archive ID is `15642665384`, with one-day retention. Its ZIP digest identifies that archive, not a substitute for the independent site-file receipt. No dependency installation, build or tests ran in Actions. Only the pinned Pages actions were allowed. Actions was disabled again immediately after success. Pages reports built/workflow publishing and enforced HTTPS; workflow defaults remain read-only and the Pages environment permits main only.

## Actual HTTPS browser observations

All browser work used the in-session Chromium browser. The old open app initially served its prior completed cache. After closing those app clients and reopening, the new welcome screen appeared without the banner; earlier encrypted collections were still listed. No storage clearing or forced worker activation was used. This is an ordinary completed update observation, not an interrupted-update matrix pass.

Persian and English startup and the app shell used the updated practical copy. Actual page assets included `index-BBN8qjy6.js`. Learn displayed all 13 Plotkin sections and all 22 One Night sections. Manual Plotkin setup guidance kept the moderator outside the roster. The One Night panel explicitly required physical player cards and three center cards; selection remained on that guide after the language change. The manual and physical-card profiles were not represented as automatic scenario execution.

The encrypted v1 game file from the local run validated as one game, one saved record and six events. Its 184,191 bytes have SHA-256 `aabac3a163a8725ee81e625df6dccc328a5f785ccd7cf1be03c3f3e2d6857d59`. It contains synthetic QA data and stays outside Git/site output, along with its passphrases. Restore created a new encrypted collection without replacing the earlier ones. The restored dashboard showed one game and zero personal scenarios. The game opened on day with five of six players in play, reconstructed all six events at revision six and displayed the complete saved Plotkin guide with version 1.0.0. Refresh required selecting/unlocking the encrypted collection; the same hash game route reopened and replay verified again. The observed replay asset was `engine.worker-DPfOiQMn.js`.

A separate player display showed the intended dawn announcement and public alive/eliminated status, without role text, private ruling reason or moderator controls. That tab then closed. Storage/offline settings reported all 46 essential files ready after an explicit recheck. Checked warning/error logs were empty. The restored workspace was locked at the end; the remaining deliverable tab shows the Persian startup at the live root. A screenshot of that visible outcome was captured in-session.

## Remaining acceptance

The live origin was not disconnected from the network, the PWA was not installed and the browser process/device was not terminated. Physical Android/iOS, cold-process recovery, interrupted installation/update, quota/eviction, large-history and 100-player memory/performance, manual accessibility/print and experienced/novice moderation studies remain pending. Prior root/nested and earlier live reports keep their original builds and cannot be relabeled as this update.

Research still classifies 178 original questions as 19 documented within a profile, 109 partial, 25 unresolved and 25 version-dependent, with 368 historical reviews. Plotkin's unspecified self-vote/abstention/deadlock procedures remain explicit and questions 156/157 remain partial. The wider One Night roles/outcome editions and runtime center-card model remain separate work. The complete release catalog has not been finalized and its commitments remain null. No source reading or usable manual guide is relabeled as automatic Golden certification.

The full-release manifest is unchanged and `check:release` still refuses 45 pre-publication findings. The approved live update and removal of a general test banner do not turn these into passes. [The structured receipt](scenario-guides-live-2026-12-02.json) records this deployment separately from the [earlier live checkpoint](public-test-release-2026-12-02.md).
