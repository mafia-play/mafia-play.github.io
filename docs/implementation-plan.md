# Implementation Plan

## Goal and definition of completion

Build a complete free, independent product for in-person play, with Persian/English interfaces and offline use after initial preparation. This is the full-product implementation plan. The owner's later [publication exception and product-copy instruction](public-test-release.md) authorize the live site, practical session wording without a general test banner and verified updates at mafia-play.github.io. They do not complete P9 or waive full-release acceptance.

Every capability has an ID, dependencies, acceptance checks and evidence. Status in `quality/release-manifest.json` is the publication record; missing evidence is not a pass. Actual execution and failures belong in `docs/progress.md`. A pending capability is not necessarily missing implementation. Generic mechanics can satisfy a supported custom profile; unsupported mechanics block automatic execution only for a committed profile that requires them. The explicit manual fallback in ADR-004 remains valid.

Current published runtime checkpoint: reviewed source `a969574`, artifact `84dc4fa`, build `b2e7caea8be6faf9ba69`, manual Pages run `52660009204`. [Live evidence](../quality/negotiation-launch-live-2026-12-29.md) records all 62 HTTPS hashes, eighteen retained collection IDs/labels and a new isolated two-game encrypted restore with eighteen-event replay before/after reload. Both ten-player Negotiation armor variants are registered manual 1.0.0 definitions; nine manual profiles and fifteen Learn choices are available. The source-specific Bazpors/Hannibal references and additive Q38/Q73/Q74/Q108 answers retain edition limits and original states. [Local verification](../quality/negotiation-launch-local-2026-12-29.md) records 2,133 passing tests, 59 essential files and actual host-absent export/restore/replay. [Source-first continuation](source-first-rule-review-2026-12-29.md) replaces the large owner reply batch. All 33 selected Negotiation owner-table aliases are closed; other exact editions, final catalog commitments and physical/human acceptance remain work. All original phase acceptance below stays in force.

## Phases and dependencies

| Phase                             | Dependency                   | Output                                                                  | Acceptance criteria                                                                                                       |
| --------------------------------- | ---------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| P0 Recovery and approval          | Existing report/workbook     | Hashed baseline, approved decisions and issue queue                     | Preserve original sources, reconcile record counts and establish authority.                                               |
| P1 Executable contracts           | P0                           | Game/Scenario model, Command/Event, effect order, Schema and Backup     | Versioned JSON-safe data; explicit manual/disclosure/failure boundaries; positive and negative fixtures can be specified. |
| P2 Local infrastructure           | P1 storage contract          | Workspace, repository, CAS, history and atomic storage                  | Visible stale-revision/rollback/quota failures; no unrelated game changes.                                                |
| P3 Game core                      | P1 engine contract           | Setup, allocation, phases, actions, votes, wins, correction and replay  | Deterministic, without hidden clock/RNG; public allowlist; unknown rules are not automatically resolved.                  |
| P4 Moderator experience           | P2 and P3                    | Game creation, seating, private card, night/day, timer and report       | A full session can run, pause, resume and be corrected; refresh does not redeal roles.                                    |
| P5 Catalog and Builder            | P1, with parallel research   | Role/version registry, Builder, package import, diff and pinning        | No arbitrary executable imports; newer versions cannot change live games; support labels are accurate.                    |
| P6 Protection and transfer        | P2 and Schema                | Optional encryption, export, stage, restore and recovery                | Wrong passphrase, tampering, unknown versions and incomplete files preserve existing data.                                |
| P7 Product experience             | P4 and P5                    | Themes, RTL/LTR, accessibility, learning, statistics, sound and assets  | Essential paths work on mobile and keyboard; preferences do not change game progress.                                     |
| P8 Offline independence           | Stable build and P7          | Manifest, SW, precache, readiness and installation guide                | Cold offline essential routes pass; incomplete downloads are not called ready; no required external file.                 |
| P9 Release verification           | All earlier phases           | Golden Tests, security, performance, real devices and moderator studies | Essential features and committed editions pass, with no known critical defect or fabricated evidence.                     |
| P10 Publication and stabilization | P9 and conditional authority | Pages artifact, release version and live-URL checks                     | Base path, deep link and cache work at the actual destination; retain export/rehosting guidance.                          |

Scenario research proceeds in parallel from P0 through P9. An unknown source identity blocks claims about that content, not unrelated work. Resolve generic state/effect ambiguity before implementing its mechanic.

## Essential capabilities and acceptance

| ID  | Capability                     | Observable acceptance criterion                                                                                                       |
| --- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| F01 | Game and Workspace management  | Create, rename, categorize, archive and confirm deletion; multiple sessions resume without changing others.                           |
| F02 | Storage and recovery           | Each accepted command commits events and revision; interruption reopens a consistent state.                                           |
| F03 | Multiple-tab conflicts         | Two writers at one revision cannot both commit; stale tabs get a visible warning.                                                     |
| F04 | Flexible composition           | Custom/independent teams, allowed repeated roles, flexible counts, dependency checks and error reasons.                               |
| F05 | Allocation and seating         | Unbiased random, manual and ordered allocation, with pre-start rearrangement; refresh never rerolls.                                  |
| F06 | Private card and printing      | Only the current card in DOM; neutral on blur/back/restore; keyboard controls and deliberate printing.                                |
| F07 | Night                          | Wake guide, valid choices, consumption, block/protection/observation/conversion, preview/reasons and explicit ruling outside support. |
| F08 | Day and voting                 | Speaking, challenges, defense, candidates, staged voting, thresholds, ties and edition-specific day powers.                           |
| F09 | Complex state                  | Explicit current role/team, revival, item/ability transfer, repeat-target rules, deferred effects and independent wins.               |
| F10 | Correction, replay and outcome | Undo before disclosure, compensating events afterward, reasoned overrides and traceable replay/report.                                |
| F11 | Role Registry                  | Search/filter, separate definitions for same-name rules, source references and actual execution level.                                |
| F12 | Scenario Catalog               | Exact edition, 20 research fields, offline guide, Standard/Custom distinction and honest support labels.                              |
| F13 | Role/Scenario Builder          | Teams, roles, targets, limits, phases, votes, wins, interactions, order and versioning without imported code.                         |
| F14 | Packages and versions          | One/multiple-scenario imports, duplicate detection, prior versions, diff and game pinning.                                            |
| F15 | Backup and Restore             | Game/all/composition/statistics export; stage and fresh-workspace restore; rollback for bad files.                                    |
| F16 | Local encryption               | Optional passphrase, encrypted sensitive payloads, RAM keys, multiple-tab lock and clear errors.                                      |
| F17 | Space management               | Estimate/persistence as status, visible failures, confirmed Reset and Backup path.                                                    |
| F18 | Groups and favorites           | Save/edit groups and presets, copy configuration, stable IDs and deduplication without guessing identity.                             |
| F19 | Persian and English            | Essential flows translated, correct RTL/LTR and mixed names, selectable number/time formatting.                                       |
| F20 | Theme and Display              | Light/dark/black/high contrast/System, density, font size, valid accents and reduced motion.                                          |
| F21 | Use modes                      | Quick/Beginner/Expert/Distributor/Builder/Public/Learning share one model and core.                                                   |
| F22 | Public display                 | Allowlisted projection only; no private roles/notes in DOM, URL, public print or broadcast.                                           |
| F23 | Offline learning               | Startup, roles, moderation, voting examples and glossary without a network.                                                           |
| F24 | Local statistics               | Counts/duration/phases/wins, Custom/Override distinction and export; balance stays unknown without enough data.                       |
| F25 | Sound and timer                | Valid deadlines, pause/resume, optional local sound and text; silence does not block play.                                            |
| F26 | PWA and independence           | Local required assets, complete precache, measurable readiness, optional installation and cold offline pass.                          |
| F27 | Responsive and accessibility   | Touch, Safe Area, rotation, keyboard, screen reader, focus and contrast targeting WCAG 2.2 AA.                                        |
| F28 | Graphics and roles             | Original SVG role/team symbols with text, small/card/print variants and asset licenses.                                               |
| F29 | Import security                | Size/depth/count bounds, dangerous-key rejection, no eval/remote refs/scripts/active SVG, atomic errors.                              |
| F30 | Performance and compatibility  | 4/7/10/13/15/20/30/50/100-player cases, real browsers/devices, migration and old Backup compatibility.                                |

## Ambiguity priority

- P0: Outcome, privacy, corruption, win conditions, Command/Event meaning or effect precedence. Do not automatically run a dependent mechanic until resolved or explicitly manual.
- P1: Edition/composition/use counts, votes/ties/introduction night or an incomplete scenario guide. Continue independent infrastructure work.
- P2: English name, unknown publication date, creator attribution, extra examples and graphics. Missing metadata never authorizes an officialness claim.

## Release catalog commitment

Earlier candidate lists are research priorities, not a final count commitment. After evidence review, `research/release-catalog.json` records each exact ID/version, source and target support level. More records do not earn automatic certification. Imported user claims such as official/tested are not trusted labels.

## Evidence before publication

Record code paths and tests/reviews for every capability. Each automatic edition needs expectations independent of the reducer and exact source locators. An emulated viewport is not a physical device, and automated tests do not replace experienced-moderator or novice studies. Unperformed checks remain pending and must make `check:release` fail.

## Two publication gates

Before publication, `check:release` requires every F01 through F30 capability and required check ID. Empty lists, removed gates, empty evidence, paths outside the project or missing verification dates are not passes. Every pre-publication gate must pass and the catalog commitment must be finalized.

`github-pages-path` runs before publication against the static artifact and required paths. `github-pages-url` depends on the real hosted address and runs after the first authorized publication; `check:release --post-publish` requires it. Neither command publishes. This separation avoids requiring an unpublished URL before its creation and does not permit an incomplete release.
