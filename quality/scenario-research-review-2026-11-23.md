# Scenario-rule and icon review

Date: 2026-11-23. Starting baseline: commit `bdaaafbf05e2c812cf992f93232b98b3b0412ca6`.

## Actual output of this stage

The standalone Panahban entry was removed as the user explicitly requested, while its documented reference to Dadestan remained. All nine Dadestan roles, including the citizen Panahban role, were preserved. The release plan's unidentified-entry queue was corrected. This decision only clarifies the user's intended identity; it does not verify rules or publisher attribution.

Fresh research into Persian and English families was connected to current data with edition boundaries. Specific evidence or questions were recorded for Classic, Zodiac, Negotiation, Capo, Godfather, Bazpors, Namayandeh, Takavar, Dadestan, Mythic, Shahnameh, Hannibal, Mafia Nights, Secret Army, Octopus, Masked and other entries. Publisher rules in the Plotkin, One Night and Looney dossiers were connected to catalog gaps. Not every complete source or video's audio was read or heard; each source's access status was recorded separately.

The second pass populated 255 empty role fields: 113 with explicit rules, 28 not applicable to the role, and 114 with partial information and an open limitation. These counts are neither independent rules nor proof of complete scenarios. Three role rows were added: Looney Werewolf and Villager, and the Capo Detective within that account's evidence scope. No generic Detective rule was transferred into Capo.

| Metric at this checkpoint            | Value |
| ------------------------------------ | ----: |
| Scenario dossiers                    |    30 |
| Role/edition records                 |   202 |
| Source records                       |   199 |
| Specific questions                   |   177 |
| Recorded answers within source scope |     8 |
| Open questions                       |   127 |
| Source conflicts                     |    23 |
| Requiring edition selection          |    19 |
| Total unresolved questions           |   169 |
| Empty data-audit fields              |   616 |
| Partial or ambiguous fields          |   221 |
| Search-ledger entries                |    24 |

The 199 source records are references, not 199 independent publishers. The audit of 837 fields lists missing and ambiguous values; it does not replace full semantic review or independent rules. All 232 scenario and role records remained research-only. Dadestan's Destroyer conflict, some ability-use limits and edition differences were deliberately left open rather than assigned invented answers.

## UI and icons

The Rules questions section has an overview and scenario filter. Each question displays status, current answer, required evidence and sources. Closed details initially avoid rendering long content. Full and single-scenario exports are local. A single-scenario export retains only relevant historical names and their required sources. The `mafia-research-review` format cannot be imported as an executable scenario.

25 of the 128 custom icon designs were refined. Dadestan uses a sealed file and pen, Panahban a shelter within a shield, Destroyer two split identity cards and Trickster contrasting cards. Doctor, guard, interrogation and several Werewolf identities were also clarified. The edition mark moved to the lower border. 29 scenario entries use relevant symbols from the set. Every asset is local SVG; no publisher artwork was copied.

UI text and the rendered data view contain no U+2014 character. Frozen evidence files were deliberately not rewritten. No real player/game data was created or deleted in this stage. Browser test preferences were returned to Persian and dark mode.

## Final automated evidence

- `quality/test-runs/research-vitest.json`: 446 tests in 43 files, all passed, zero failures or pending tests.
- `quality/test-runs/research-build.log`: TypeScript and build passed; build `b2bba6f4ecc6439df51f`, 40 essential files and 2,726,510 bytes.
- `quality/test-runs/research-assets.log`: hashes and local origin verified for forty assets; no external HTML/CSS asset reference found.
- `quality/test-runs/research-themes.log`: 300 token pairs passed, minimum text ratio 5.041 to 1.
- New tests cover merging without changing the baseline, source references, entry removal without orphaning roles, prevention of support promotion, question status, lazy rendering and scenario-scoped export. They are not Golden Tests of Mafia rules.

Main and catalog chunk-size warnings remained. Engine, storage and executable schema did not change in this stage. No dependency was added.

## Actual browser check

Chromium was checked in the managed preview at `http://127.0.0.1:4173/`. This address is not a public GitHub Pages release.

1. The browser showed 30 scenarios and 202 roles, no standalone Panahban option and all nine Dadestan roles.
2. Dadestan icons in light/dark themes, scenario symbols, sources and question statuses were inspected.
3. In a 390-pixel outer-width iframe, content width and scrollWidth were both 375. Question-dialog width and scrollWidth were both 320. Persian and English had no horizontal overflow. This used build `30796af8efa74d022f66`; the only later app change corrected source and historical-name filtering in export.
4. In the final build, after cache readiness and activation of entry `index-BinK95KP.js`, the server was stopped with `sites-preview stop`. Refresh, opening rules and roles, and downloading a single-scenario export succeeded.
5. The actual Zodiac file contained one scenario, eleven roles, eight questions, six sources and no unrelated aliases. The actual Dadestan file contained one scenario, nine roles, twenty-one questions including the identity answer, five sources and the documented Panahban alias. Downloaded JSON files were read and their references checked.
6. On the earlier build with the same research data, full download also succeeded with the host stopped: 177 questions, 837 fields, 30 scenarios, 202 roles, 167 used sources and 24 search entries. 199 is the total source-record count in the catalog; export retains used sources.
7. Escape closed the dialog and returned focus to its trigger. The prohibited character was absent from DOM text.
8. The host was restarted. The visible tab remained on Dadestan roles. The temporary narrow-view file was removed from static output.

This observation checks a prepared cache in the same desktop profile with the origin host unavailable. Full network shutdown, a cold browser process, cache deletion, physical devices, every app route and full WCAG evaluation were not tested. An iframe does not replace Android or iPhone testing.

## Open work and publication condition

`research/scenario-questions.generated.md` contains the full current question ledger, ambiguous fields, sources and recorded searches. User-answer priorities are in `docs/open-issues.md`. Edition choice, Dadestan outcomes and effect precedence, source conflicts and the Coolly identity remained open.

Support level, committed release-scenario counts and public gates were not promoted. `publicReleaseAllowed` and `catalogCommitmentFinalized` remained false. Nothing was published. Complex-engine mechanics, versioned voting, complete usage modes, very large Backup files, human acceptance, device matrix and the actual GitHub Pages address remained open under the prior ledger.
