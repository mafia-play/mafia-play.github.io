# One Night Tanner outcome coverage

Review date: 2026-12-02, America/Los_Angeles. This change completes a missing result branch in the existing physical-card base guide and adds original teaching examples. It does not add an executable One Night scenario, resolve an excluded Minion combination or change the original questionnaire.

## Problem and scope

The previous 23-section guide explained Tanner's personal condition and dying-Tanner cases, but its ordinary group-result paragraph excluded every final Tanner. It therefore left the village result unstated when a Tanner survived. A personal Tanner loss cannot establish the other players' result.

The concrete counterexample has final players A Tanner, B Seer and C Robber, with both Werewolves and a Villager in the center. Robber passes. A circular ballot produces no deaths: B and C win with the village, while A loses. If B alone instead dies while A survives, nobody wins. These are different results even though Tanner loses in both.

The guide now states the complete no-final-player-Minion branch. Its previously selected single-Minion profile remains unchanged. Minion/Tanner and Minion/Doppelganger remain excluded at deck selection, even if one might be dealt to the center. The [interaction follow-up](one-night-interactions-followup-2026-12-02.md) preserves the community retraction, publisher overview limits and remaining primary-source gap.

## Primary sources actually used

| Inherited primary artifact                                                                                                                                                                                      | Exact locator                                                      | Clause used                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Base rolebook](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_rules-updated_for_BGG.pdf?337=), SHA-256 `3ed5be0765f50779139a4cec7dd765ded77a1d68cc6473c919375b9a067986a4`, 2,438,191 bytes             | P2, Doppelganger introduction and Villager/Tanner/Hunter paragraph | Copying takes the role and team; copying Tanner adds no further night action.                                                                                                                                                                  |
| Same rolebook                                                                                                                                                                                                   | P5, Tanner, upper right                                            | Tanner needs their own death and belongs to neither main team. Tanner death prevents a Werewolf win; a simultaneous Werewolf death permits village co-victory. A Tanner death with all Werewolves in the center does not make the village win. |
| Same rolebook                                                                                                                                                                                                   | P5, Hunter, middle right                                           | A dead Hunter's pointed player also dies regardless of that target's vote count; Hunter is on the village team.                                                                                                                                |
| [Getting Started](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_Getting_Started_for_BGG.pdf?v=1687188092), SHA-256 `16b053afb9243aa15b2f1c59078acb6522983300f426648b11e982e63c7895ed`, 1,679,792 bytes | P3, DAY and GAME END                                               | A highest total above one kills all tied leaders. Ordinary village and Werewolf results depend on final player roles and deaths; village membership does not require survival. Tanner's exception is expressly delegated to its role text.     |

The sources and their hashes were already pinned. The cached visual pages were reviewed during this follow-up; the coordinator independently reread rolebook pp2/5 and Getting Started p3. This is cached primary-page reading, not a fresh download, new publication, printing identification or audio review. The existing inventory and optional Robber-pass facts continue to use the previously reviewed rolebook pp1/4 through `ONUW-B01`.

Current private artifact paths are `.local-work/research-tmp/verification-091-178/ONUW_rules-updated_for_BGG.pdf` and `ONUW_Getting_Started_for_BGG.pdf`. The reviewed page renders are under `.local-work/research-tmp/one-night-base-roles-2026-12-02/`. No publisher pages, art or full source text are added to Git.

## Explicit result branches

After all vote and Hunter deaths, assume no final player Minion and retain the guide's deck exclusions:

| Final situation                                                             | Group result                                                                                                                                    |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| At least one Tanner dies and a Werewolf dies                                | Each dead Tanner and all final village members win. Every surviving Tanner and the Werewolf team lose.                                          |
| At least one Tanner dies and no Werewolf dies                               | Only each dead Tanner wins. The Werewolf team and village lose; every surviving Tanner loses. This includes the case with no player Werewolves. |
| Every final Tanner survives; a Werewolf is among players and one dies       | The village wins; every Tanner and the Werewolf team lose.                                                                                      |
| Every final Tanner survives; a Werewolf is among players and none dies      | The Werewolf team wins; the village and every Tanner lose.                                                                                      |
| Every final Tanner survives; no player Werewolves and nobody dies           | The village wins; every Tanner loses.                                                                                                           |
| Every final Tanner survives; no player Werewolves and a village player dies | Nobody wins.                                                                                                                                    |

When there is no final Tanner, the ordinary no-Minion team conditions still apply. Each copied Tanner's personal result combines the printed copy rule with Tanner's personal condition. The no-winner row combines the ordinary village condition, the absence of any player Werewolf and Tanner's failed personal condition. Neither is presented as a newly read dedicated publisher example or an automatic rule oracle.

## Literal teaching cases and arithmetic

The three-player case uses six cards: two Werewolves, Tanner, Seer, Robber and Villager. It respects the base inventory and exactly three center positions.

| Separate case                       | Ballot                 | Vote totals | Result                                          |
| ----------------------------------- | ---------------------- | ----------- | ----------------------------------------------- |
| Surviving Tanner, no deaths         | A to B, B to C, C to A | A1, B1, C1  | No vote death; village B/C win, Tanner A loses. |
| Surviving Tanner, one village death | A to B, B to C, C to B | B2, C1      | Only B dies; no player wins.                    |

The new `example-two-tanners` section uses ten cards for seven players: two Werewolves, Hunter, Tanner, Doppelganger, three Villagers, Seer and Robber. A is Hunter, B Tanner, C Doppelganger, D Werewolf and E/F/G Villagers; center Werewolf/Seer/Robber. C copies B and no cards move, leaving C as Doppelganger-Tanner. There is no Minion, Drunk or expansion role.

| Separate case                 | Ballot                                                 | Vote totals            | Hunter consequence and result                                                                                                                  |
| ----------------------------- | ------------------------------------------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Only the original Tanner dies | A to B, B to A, C to D, D to A, E to C, F to E, G to F | A2, B1, C1, D1, E1, F1 | A dies and kills one-vote B. Deaths A/B; only B wins. Copied Tanner C survives and loses. Werewolf D and village A/E/F/G lose.                 |
| Both effective Tanners die    | A to C, B to A, C to B, D to A, E to B, F to D, G to F | A2, B2, C1, D1, F1     | A/B die by the tied highest total; A kills one-vote C. Deaths A/B/C; B and C each win by their own death. Werewolf D and village A/E/F/G lose. |

These are alternative ballots for separate practice cases, not successive ballots in one game. Independent tally arithmetic checked every voter, other-player target, count and Hunter pointer. No gameplay engine was used to generate the expectations. The scenarios are original teaching constructions from the listed conditions, not publisher presets, balance evidence or named-scenario Golden Tests.

## Implementation and verification

The `tanner` and `outcomes` sections now include the surviving-Tanner branch and its three-player comparison. The single new `example-two-tanners` section brings the guide to 24 sections, within the existing bound. All 23 earlier section IDs, all 15 source records, inventory, source pins, profiles and excluded combinations remain. Existing `ONUW-B01` was added to the Tanner section's references for the optional Robber pass; no new source identity or authority was invented.

Both Persian and English state the same personal and group results. The dedicated guide checks include literal three-player and seven-player vote totals, original/copied Tanner distinctions, source references, inert guide bounds and the existing package/game pinning path. These are content, arithmetic and storage-shape checks, not a runtime implementation of center cards or a physical play session.

The 25 dedicated guide tests pass on the existing Node 24 runtime, as does the whole-project TypeScript check. An independent reviewer reread the revised Persian and English branches, counted both seven-player ballots, checked the Hunter consequences and inventory, and independently reran all 25 tests. That review found no source, translation or arithmetic error. The two pinned PDF hashes and byte lengths were also rechecked locally and match the table above.

Original Q158 `EN-ONUW-O01` remains version-dependent and Q160 `EN-ONUW-O03` remains unresolved. Q162 `EN-ONUW-O05` and Q163 `EN-ONUW-O06` retain their existing scoped answers. No baseline, review bundle, questionnaire, release-catalog commitment or support classification changes. Historical 23-section evidence remains historical; it is not rewritten as evidence for this addition. Root owns the integration, broader verification, commit, push and publication.
