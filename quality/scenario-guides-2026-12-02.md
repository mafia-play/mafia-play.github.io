# Sourced guides and manual Werewolf verification

The owner requested continued source verification and usable guides/definitions, with practical product language and a verified live update. The general test banner was removed in `185fb7e`; `68cf33e` adds optional inert guides pinned into saved rules. This record covers the following source/profile/UI integration before deployment.

## Delivered scope

Plotkin base Werewolf has a manual app definition with two Werewolves, one Seer and remaining Villagers. Its 6/8/10 dealt-player presets require a separate moderator. The guide has 13 bilingual sections and 12 references to one primary page or explicitly identified application guidance. It preserves joint victim choice, Seer-before-dawn timing, immediate majority day elimination, card revelation, dead-player silence and the stated equality win condition. Unspecified self-vote, abstention and deadlock procedures remain explicit; questions 156/157 stay partial. There is no automatic ballot, per-Wolf attack form or rule-based outcome in this definition.

One Night has a separate 22-section bilingual guide for the publisher's exact 3/4/5-player starter decks. Physical cards supply the three center positions, inspections and swaps. It is not offered as an executable app scenario, and center cards are not fake players. The guide covers optional actions, starting-role night turns, final-card teams, simultaneous nonself voting, minimum two votes, all-highest ties and the absent-Wolf cases. Its original practice cases are not advertised as automatic Golden Tests.

The [Plotkin source memo](../research/verification/plotkin-base-2026-12-02.md) records the actual in-session rendered-page read and root's complete guide comparison. The [One Night memo](../research/verification/one-night-starter-2026-12-02.md) records fresh visual/text reading of pinned primary PDFs and a second independent page review. The three PDF hashes match their existing pins. No publisher PDF, artwork, narration or copied rule text enters the artifact. Source uncertainty, original question IDs and historical review bundles remain intact. Release-catalog metadata records the new scoped availability without finalizing commitments or raising the wider profiles to automatic support.

Learn offers both guides offline. Setup offers the named manual profile; Scenarios/Role Library use accurate built-in/source labels. The new Builder editor lets a personal copy change guide titles, sections, bodies and source references without rewriting the source. It bounds section counts, keeps stable section IDs, exposes dangling references and requires explicit repair. Removing an optional guide removes its field rather than storing undefined data. Existing games keep their own guide in the scenario snapshot and Backup.

## Local checks

All 1,302 tests in 102 files passed on Node 24.23.0, with zero failed/pending tests. New meaningful checks include source composition/lifecycle expectations, private/public projection, exact journal replay, two-connection CAS, encrypted gzip restore/reopen, guide admission limits, source closure, inert rendering, copied-guide editing and fresh Setup propagation. Storage tests use fake-indexeddb; they do not establish a physical-device or actual-browser-storage pass by themselves.

TypeScript and the production build passed. Build `3e099824443e6935d3d8` contains 46 essential files totaling 4,391,954 bytes. All 46 asset hashes, root/nested static path preflight and 300 computed contrast checks passed. Large-chunk warnings remain; no target-device memory/performance pass is claimed.

## Actual in-session browser checks

The frozen build ran at `http://127.0.0.1:5180/` in the in-session Chromium browser. The welcome screen and app shell had no general test banner. Both named guides loaded, and selection remained correct across Persian/English changes. At a 390 by 844 viewport, document client/scroll widths were both 375 pixels in both languages; the temporary viewport was reset.

Setup selected the Plotkin preset for six dealt players, excluded the moderator and created a standard-deck game whose results remain manual. Starting entered night. The saved-rules dialog displayed the complete attached guide and source scope. A synthetic manual dawn eliminated the selected Seer only after the simulated private inquiry step. The moderator saw five survivors while the separate player display still showed all six in play. A distinct announcement published the intended status/text, without the private reason or role. The manual transition then entered day. Worker replay verified all six events at revision six.

In Scenarios, a personal copy of the built-in rules opened the guide editor. Its English title/body were edited and saved to a separate local definition. The original game still displayed its original guide, with none of the personal wording. The source file and built-in definition stayed unchanged.

An encrypted v1 game Backup downloaded as 184,191 bytes, SHA-256 `aabac3a163a8725ee81e625df6dccc328a5f785ccd7cf1be03c3f3e2d6857d59`. It contains synthetic QA data and remains outside Git/site output. Every preview-origin app client closed. The owned Vite process was stopped; a follow-up check confirmed no listener on port 5180. A fresh tab reopened the cached game, replayed six events and opened the One Night outcome guide with the host absent. The encrypted file then validated offline as one game/six events, restored into a new encrypted workspace, unlocked, opened and replayed exactly. Its pinned Plotkin guide was present without importing the personal library copy. The original workspace remained intact. Checked warning/error diagnostics were empty. The restored workspace was locked, the final preview tab closed and the host remained stopped.

The browser process was not terminated. These are same-process local offline observations, not Android/iOS, cold-process restart, live-origin network-loss, installation or human-session passes. The older nested-path run keeps its original source/build rather than being relabeled as this one.

## Remaining work and publication

Research remains 178 questions: 19 documented within a profile, 109 partial, 25 unresolved and 25 version-dependent. Wider One Night roles/outcome-edition questions and its runtime card/location model remain separate work. Other researched candidates still need complete edition-specific guides/definitions and independent expectations.

Physical devices, actual cold-process/device restart, interrupted update, quota/eviction, large-history/100-player performance, manual accessibility/print and moderator/novice studies remain pending. The incomplete full-release manifest and release commitments are not changed by this work. Live publication must use the exact verified artifact through the manual Pages-only workflow, with build/test CI off and Actions disabled again afterward. Deployment/run/source receipts and actual HTTPS observations will be recorded after that separate step.
