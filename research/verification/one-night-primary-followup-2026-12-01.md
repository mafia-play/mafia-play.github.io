# One Night primary outcome clarifications

Access date: 2026-12-01. This additive third pass updates original questions 158, 159 and 161 only. The [structured companion](one-night-primary-followup-2026-12-01.json) preserves their exact original numbers, IDs, Persian wording and scenario ID `onuw_base_2015`. The two original review bundles and two verification bundles remain frozen. This is source evidence for bounded answers, not a scenario-support upgrade or a finalized release profile.

## Actual access and authority

The coordinating reviewer read the named BoardGameGeek posts in the in-app browser. A security-verification page completed without interaction before the six-post 2021 thread loaded. No CAPTCHA was solved or bypassed. The 2013 Drunk thread first returned an unavailable view; a focused Google search recovered its `doppelganger-in-middle-taken-by-drunk` slug, and the four-post thread loaded after its initial application skeleton.

The evidence below concerns the named passages actually read. Loading a whole thread is not treated as reviewing every linked discussion. No desktop browsing or paid transcript-service API was used. No raw thread copy, browser identifier, credential or third-party contact was added to the repository.

## Q158: the 2021 publisher ruling is now directly evidenced

Original ID: `EN-ONUW-O01`. New primary source: [post 36959809](https://boardgamegeek.com/thread/2598353/article/36959809), dated 2021-02-09, by the account Bezier Games, `@Bezier_Games`, with a Verified Publisher badge observed in the browser. This account is not attributed to Ted Alspach by name.

The post explicitly awards both the Tanner and Minion a win when the Werewolves are in the center and the Tanner dies. This verifies the 2021 side that earlier reviews could only attribute through a secondary FAQ. The inherited [2013 designer answer](https://boardgamegeek.com/thread/1069779/minion-effect-with-no-werewolves), dated 2013-11-12, rejects that shared outcome. Its prior search-index reading is preserved as inherited evidence; it was not freshly reopened during this pass.

Classification remains `version-dependent`. Neither post is silently given universal precedence, and their dates do not identify a rulebook printing. Choosing an edition or local profile remains necessary. The current 2023 narration copyright does not establish a revised outcome-rule edition.

## Q159: a survival condition, with a contextual inference limit

Original ID: `EN-ONUW-O02`. Primary source: [post 36959943](https://boardgamegeek.com/thread/2598353/article/36959943), dated 2021-02-09, by the same verified publisher account.

In the wolfless Squire/Minion discussion, the publisher states each role's individual requirement that another player die while that role's player survives. Applying the Minion survival condition means a dead Minion does not win under that stated profile, including the question's proposed joint death. This is an inference from the condition in adjacent context, not a dedicated published example of simultaneous Minion and Villager deaths. It does not determine every other player's result.

Classification changes from `unresolved` to `partial`. Q160, `EN-ONUW-O03`, remains `unresolved`: Squire is not equated with Doppelganger-Minion. Separate Traitor treatment in the thread is excluded. Post 36959972 defers to Jorgen; it is not used as a separate rule or as evidence for a second Minion.

## Q161: direct clarification for an uncopied center Doppelganger

Original ID: `EN-ONUW-O04`. Primary sources in [Doppelganger in middle taken by Drunk](https://boardgamegeek.com/thread/1067944/doppelganger-in-middle-taken-by-drunk):

- [Post 13938954](https://boardgamegeek.com/thread/1067944/article/13938954), dated 2013-11-08, by Ted Alspach, `@toulouse`. The account showed Verified Designer/Publisher. It directly answers the case in which an uncopied Doppelganger starts in the center and the Drunk receives it: the final role is a plain Villager.
- [Edited post 14008258](https://boardgamegeek.com/thread/1067944/article/14008258), dated 2013-11-15, by the same account. It acknowledges the need to clarify the team and promises a later edition. That promise does not prove that a later PDF actually changed or identify its printing.

Classification changes from `partial` to `verified` only for profile `onuw-designer-2013-11-08-uncopied-center-doppelganger`. The plain Villager is on the village side. This does not extend to a Doppelganger that already copied another role or claim that every printing contains the clarification.

## Integration and preserved boundaries

| Original number | Stable ID     | Prior state         | Third-pass state    | Evidence boundary                                                                              |
| --------------- | ------------- | ------------------- | ------------------- | ---------------------------------------------------------------------------------------------- |
| 158             | `EN-ONUW-O01` | `version-dependent` | `version-dependent` | Directly read 2021 publisher answer conflicts with inherited 2013 designer answer.             |
| 159             | `EN-ONUW-O02` | `unresolved`        | `partial`           | Explicit survival condition in adjacent context; no dedicated simultaneous-death example read. |
| 161             | `EN-ONUW-O04` | `partial`           | `verified`          | Direct 2013 designer clarification for the starting-center, uncopied card only.                |

The registry adds pass 3 after both previous passes on the same date. It retains 178 current questions and 359 historical review records. Unrelated questions retain their previous pass, identity, wording and classification. Each source belongs to its review namespace; the old blocked-access records remain historical rather than being rewritten. No source record for the 2021 publisher account is relabeled as Ted Alspach.

The structured file records SHA-256 values for all four frozen input bundles. The new JSON, registry and tests do not change the baseline, dossier issues, release catalog, executable scenario definitions or support badges. Q162, Q163 and Q164 receive no new classification in this pass. Source reading does not establish an independently tested runtime or settle a final catalog commitment.

## Separate video-access result

The coordinator also opened the existing Capo event `LhuB7gyFAaI` in the in-app browser. Native transcript export first reported an advertisement; after the visible Skip control, it reported that no transcript was available. No new caption or audio passage was read. This access result does not invalidate the older scoped caption evidence and supplies no new Capo rule. No paid transcript request was made.

## Local verification

On Node 24, all 18 tests in `tests/catalog/question-reviews.test.ts` passed, and the whole-project TypeScript check passed. Tests cover same-date precedence for exactly three questions, preservation of both earlier passes, original identity/wording, account attribution, inference limits, untouched Q160, source closure, scoped portable exports and visible Persian/English evidence. This is application-data/rendering coverage, not an automated rule oracle.

SHA-256 checks confirmed all four frozen input bundles unchanged. The new files use LF line endings, and formatting and diff checks passed. The original source-reading scope above is separate from application-test evidence; no fresh physical-device, full-product or release certification is claimed.
