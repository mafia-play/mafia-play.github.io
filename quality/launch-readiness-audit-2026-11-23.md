# Release-readiness audit, 2026-11-23

User timezone: America/Los_Angeles. This audit used the checkout after commit `d571d68e7a8740b748c25a33a7c6d0aa78f6f052`. Concurrent UI-copy and icon work needs its own final evidence appended to the report; this audit does not claim that unfinished work passed.

## Result

Removing experimental labels and demonstration content from the UI was an authorized, feasible user request. The product had not yet met the complete-release definition in `docs/approved-decisions.md`, ADR-007 or the criteria in `docs/implementation-plan.md`. Some evidence was old, but the main blockers were more than naming or stale release-file status.

This audit ran `npm run check:release`, which returned exit code 1 and `PUBLIC RELEASE BLOCKED (pre-publish)`. The catalog was not final, all thirty capabilities had not passed release acceptance, and device/human/publication-path checks remained open. No gate, contract, scenario or publication status changed in this audit, and nothing was published.

## Actual blockers with code evidence

| Area                                     | Demonstrable state                                                                                                                                                                                                                                                                                                                          | Work needed to close                                                                                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Committed edition catalog                | `research/release-catalog.json` had eight conditional candidates; `finalized=false` and both count commitments were `null`. No external candidate had an accepted executable definition and independent Golden test.                                                                                                                        | Pin editions and actual commitment levels, complete their rules and guides, resolve material ambiguities and independently test the automated scope.                           |
| Night and role interactions, F07/F09/F13 | `EffectDefinition` in `src/domain/types.ts` contained only manual, eliminate, revive, change-team and observe. `src/domain/resolver.ts` explicitly rejected simultaneous resolution. Protection, blocking, redirection, cover, deferred effects, item/ability transfers and death triggers were not executable operations in that contract. | Contract and implementation for required mechanics, source-backed effect ordering and independent tests. Keep the existing manual route correct and explicit.                  |
| Day and voting, F08                      | Single-target votes and public tallies existed; the current DSL lacked scenario-specific thresholds, denominators, ties and multiple defense/voting stages. Generic phases alone did not implement those rules.                                                                                                                             | Versioned voting models and flows, acceptance criteria and corresponding Golden tests. Evidence: `src/domain/types.ts`, `src/domain/engine.ts`, `quality/feature-evidence.md`. |
| Rosters and usage modes, F04/F21         | Custom rosters and roles, package import and moderator flows existed. Direct mixing of versioned roles from multiple scenarios and complete Quick/Beginner/Expert modes were not yet complete in the matrix.                                                                                                                                | Complete approved flows on the same engine and data, with behavioral flow tests.                                                                                               |
| Large backups, F15                       | `docs/open-issues.md`, P1-BACKUP-LARGE, and `tests/storage/backup-budget.test.ts` recorded the valid version 1 file limit. A large export stopped with an explicit error; a single large journal had no splitting/compression route.                                                                                                        | A bounded, versioned large-data format or another solution within approved scope; actual UI round trips and corruption/cancellation/low-space tests.                           |
| Final-result corrections, F10            | Phase corrections and compensating events existed; the workflow for correcting a recorded final result remained open as P1-FINAL-CORRECTION.                                                                                                                                                                                                | Preserve the prior result and correction reason, and reflect the change correctly in statistics, public display and replay.                                                    |
| Actual acceptance, F06/F19/F26/F27/F30   | Chrome evidence and automated tests existed; the Android/iOS/browser matrix, full accessibility evaluation and moderator/beginner sessions were incomplete.                                                                                                                                                                                 | Record actual results. An iframe or Node test does not replace a physical device or human study.                                                                               |

## Evidence newer than the manifest

`quality/release-manifest.json` still referenced build ID `8ddf0fea28f196f6b3dd` and the initial `quality/test-runs/vitest.json` report. Later evidence was recorded in `quality/identity-evidence.json` and `quality/visual-performance-review-2026-11-23.md`:

- 409 passing tests in 39 files; report `quality/test-runs/identity-vitest.json`.
- Previous build `b5b1f94c4f2ef12be59e`, forty essential local assets and 2,237,035 bytes.
- Chrome checks at four CSS widths, language/theme changes, role selection and private cards.
- With the host stopped in a prepared profile, the game, Pause save, lazy public route, catalog and English font opened. This is offline evidence for that profile, not certification of a cold process, eviction, physical device or the complete update cycle.
- 300 theme-token pairs passed contrast checks. This numerical check is not full WCAG certification.

Two examples of partially stale matrix text: F28 was written before the 24-symbol set; F18 still mentioned a count mismatch after choosing a favorite, although `SetupPage.tsx` now synchronized the player count. However, `GroupsPage.tsx` still only navigated to `/new` and independent favorite editing was incomplete. References could be updated; these two fixes did not justify passing the entire capability.

## Test content and local data

Direct searches in `src/`, `public/`, `scripts/` and `dist/` found none of the known QA names: “آزمایش داخلی”, “جلسه آزمایشی”, “گروه آزمایشی”, “بازیکن آزمون”, `Test Player`, “آزمون رابط” and “آزمون انتخاب”. These names were therefore not seed data shipped with the site. Games and groups seen in earlier checks had been created in the local browser profile.

Cleaning those records requires inspecting that browser's records; matching the word “آزمایش” in an arbitrary user name is not grounds for a global deletion rule. `LocalStore.delete()` in `src/storage/store.ts` removes document content and game event/commit records. A tombstone retains only the deletion revision; it is neither a recycle bin nor deletion Undo. An independent Backup file taken before deletion is the available recovery route.

The moderator workshop is an authored teaching scenario in `src/data/workshop-scenario.ts`; renaming it an official classic without sourced rules would be incorrect. It can be hidden from normal game creation and the public catalog while retaining compatibility code for existing games and test fixtures. Removing engineering tests, actual support limits, source information or data-protection guidance is not required to clean up presentation.

## GitHub Pages

The output was configured for static hosting: `vite.config.ts` used `base: './'`, the app used hash routing, manifest start/scope were relative and `public/.nojekyll` existed. These prepare for deployment but are not evidence of passing at a project path or actual URL.

At this audit's baseline, `git remote -v` had no output, no deployment workflow directory existed and no repository/Pages address was configured in the checkout. No repository creation or publication occurred. The `github-pages-path` gate is evaluated before publication and `github-pages-url` after the first authorized publication; `src/release/gates.ts` separates them and does not demand a real site URL before a site exists.

## Actions authorized for this pass

1. Remove experimental display copy and entries while preserving compatibility with saved data.
2. Complete custom icon mapping and check private cards, print mode and the absence of role clues in public views.
3. Clean only identified browser QA data, preserving the Backup recovery option; add no universal automatic Reset.
4. Create a fresh output, run the relevant offline/asset/privacy checks and record evidence under its new build identifier.
5. Keep public publication blocked until approved criteria are met. A request to move toward launch is not evidence that unfinished rules or tests are complete.
