# Classic ten-player manual-profile readiness

Review date: 2026-12-02, America/Los_Angeles. Existing candidate: `mafia-persian-classic10-source-observed-2026-11-23`; research scenario: `fa_classic_mp10`. Original questions 21-25 retain IDs `CORE-Q001` through `CORE-Q005` and their existing classifications.

**Decision:** the new evidence supplies useful basic Doctor, Detective and Mafia functions for a separately named manual app adaptation. It still does not define the exact Classic bot edition completely. Keep that candidate unpromoted. A proposed adaptation can proceed under ADR-004 only after its explicit table-choice card is complete and independently reviewed. Do not ship an apparently complete Doctor/Detective game whose quota, targets, votes or resolution policy are left to an unstated assumption.

## Existing evidence, not a new reading

The [earlier primary memo](mafia-persian-classic10-primary-2026-12-02.md), [release candidate](../release-catalog.json), generated scenario/role records, [original question map](../user-questionnaire-map-2026-11-23.json) and current reviews were read first. There is no separate Classic dossier JSON. The five existing role rows still have many explicit gaps; their names alone were not used to supply powers.

The earlier actual reading of [publisher post 976](https://t.me/mafia_persian_ch/976), published `2025-07-29T06:35:05+00:00`, already established:

- Ten cards: one Don, two plain Mafia, one Doctor, one Detective and five plain Town. This deck has no Shooter.
- No introduction day; both ballots person by person; a second ballot optional on day one and mandatory on later days.
- A second inquiry of Don is positive; this is already documented separately as `CORE-Q006`.
- Night victims have a will. The moderator announces an undefined red state instead of players requesting status inquiries.

Those facts are inherited, not counted as fresh progress here. Post 974's configurable-timing announcement does not prescribe fixed Classic speech, defense or will durations. The earlier source gap concerning victory is not filled by equating red state with parity.

## Fresh access and supplied material

The coordinating reviewer used the in-session browser. This child had no compatible in-session browser tool and did not use a desktop browser, terminal page fetch, transcript service or remote-debug connection. The coordinator supplied the observed DOM text and link list; this reviewer independently read those supplied texts.

Capture metadata records `2026-12-03T02:17:09.336Z`, corresponding to the local review date above. Both detail articles visibly show AliFather and November 23, 2025. These are displayed publication labels, not proven rule-edition or paragraph-revision dates. The role index visibly shows April 10, 2022 and covers many scenarios.

| Primary URL                                                               | Fresh scope actually reviewed here                                                                                                                                             |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Role index](https://tgmafia.com/mafia-game/mafia-roles/)                 | Header and the Boss, plain Mafia, Detective, Doctor and plain Town sections, plus the observed link list. No full reading of all other indexed roles is claimed by this child. |
| [Doctor detail](https://tgmafia.com/mafia-game/mafia-roles/doctor/)       | Entire supplied article body, including both quota models, self-save strategy and the Mafia-rescue question.                                                                   |
| [Detective detail](https://tgmafia.com/mafia-game/mafia-roles/detective/) | Entire supplied article body and FAQ, including inquiry count, results, generic Don exception, strategy and role-talk restrictions.                                            |

The legacy `/how-play-doctor/` link returned not found. The coordinator followed the visible role-index link and then the actual current detail links. The legacy Detective URL was not separately established as a fresh failure. Cached old links were discovery evidence, not proof of current article contents.

The files remain in `.local-work/sources/classic10-2026-12-02/`. Their hashes identify saved DOM/link snapshots, not remote HTML bytes or an immutable publisher edition:

| Local snapshot           | SHA-256                                                            |
| ------------------------ | ------------------------------------------------------------------ |
| `roles-index-dom.txt`    | `ee8e8f61aed79d10e44571db264aa1842157075d1cc85309edb7afc41a4834c3` |
| `roles-index-links.json` | `fb7d411017f01ea53a96144975f127630b0c8ca5b70473e26bfa521094d20a50` |
| `doctor-dom.txt`         | `bf03d83a54f4f03ea1f6f6bc7d57f04b0e7e035a36959e3018b342589c39ab2b` |
| `detective-dom.txt`      | `4bca8ea80e3cf8738fb468787f8d2b30ab3fafe9871d3da37e48fe7c51f69f09` |
| `observations.json`      | `60624cfa40e62533050e24c8216dc6136ba1f837b1cc648445d8c2ff629ccf49` |

No audio or video was read in this pass. No raw article, publisher art, full transcript, credential or third-party contact is added to Git.

## What the fresh sources actually narrow

### Doctor

The role index's Doctor section defines a night rescue: if Mafia chooses a protected player, that player is saved. Its quota depends on the living count, without giving one complete formula there. The detail article expressly offers two models: a living-count model, illustrated by Salamat with two saves at eight through ten players and one at seven or fewer; and an advanced-game shot-count model, illustrated as three shots plus two producing five choices.

Neither example selects the quota for post 976's Classic. Adopting the Salamat example would be an explicit app/table selection, not a newly discovered Classic rule. The self-save section gives strategic situations, including a usual first-two-night pattern in Salamat. It does not establish a universal one-use or two-use self-save cap. Advice to avoid a day-one exit vote is expressly not a general rule and must not become a voting prohibition.

The Mafia-rescue question permits Doctor to save Mafia from a Town shooter in that described setting. It does not add a Shooter, friendly-fire policy or extra attack to the ten-card deck. The warning about several attacks does not define one universal number of shots a save absorbs. Source-death priority, complete target restrictions and Classic-specific self/repeat limits remain absent.

Locators: Doctor article's opening role description; quota-model paragraphs (saved lines 22-30); self-save strategy (lines 50-55); Mafia-rescue question and answer (lines 56-58). The line numbers refer only to the identified saved DOM snapshot.

### Detective

The opening mechanic and FAQ specify one queried player per night, with no total inquiry cap. Mafia normally produces a positive sign and Town a negative sign. The generic article says the Mafia Boss always returns negative. That conflicts with the specific Classic post's second-positive Don clause; the generic exception cannot silently replace it.

A composite manual adaptation could expressly select the ordinary result and one-per-night clauses while retaining Classic's specific second-positive Don exception. The exact repeated-Don counter and results beyond the second query still require a declared interpretation. The source does not provide every self-target, repeat-target, source-death or same-night target-death rule.

The article also discusses inquiry inversion by other roles and forbids naming a living player's role in its general table style. Lawyer/Joker/Charlatan are not in this ten-card deck. Neither those powers nor the article's disciplinary rule is inherited merely by selecting the Detective mechanic. Its strategy paragraphs are not additional legal-action limits.

Locators: opening mechanic (saved line 18); role-talk paragraph (line 50); FAQ on inquiry count (lines 65-67). The article describes the moderator giving Detective a sign, not instructing a public result announcement. The proposed app adaptation should record that answer privately, without claiming an app-generated observation.

### Mafia and plain Town

The role index gives Boss final authority over one nightly shot. Plain Mafia wakes with the group and proposes a target; the final choice remains Boss's. Plain Town has no night or defensive power. These clauses are materially stronger than role names alone, but do not supply Boss-death succession, every legal shot target, optional passing or a complete resolution order.

Locators: role-index Boss section (saved lines 19-27), plain Mafia (401-409), Detective/Doctor (412-430) and plain Town (928-936). This is a multi-scenario index, not an assertion that every one of its rules belongs to post 976.

## Proposed bounded profile

The defensible implementation proposal is an explicitly named **Mafia Play Classic ten-player manual adaptation**, distinct from a complete or official Mafia Persian bot edition. Its app version would identify the chosen adaptation, not a publisher printing. Keep the existing candidate and original question IDs intact.

Fixed sourced scope would be the ten-card deck, no added Shooter or special roles, the six inherited post-976 clauses, and explicitly selected generic role-mechanic paragraphs above. Selecting those supplementary clauses must be visible in the guide and pinned rule snapshot. It must not imply that the publisher declared all three sources equivalent.

The proposed app mapping is manual day/night moderation. Physical/private choices, Doctor rescue and Detective's answer are handled deliberately by a nonplaying recorder. No generic role-name lookup executes a power. The guide would not imply automated inquiry, automatic protection, an automatic second-Don counter or automatic victory. Moderator notes and reasoned rulings can record the agreed choices/results, with private state and public announcements kept separate. Existing manual fallback supplies that workflow; it does not supply unknown game rules.

There is enough evidence to draft this adaptation's teaching material. There is not yet a complete fixed rule set to ship. The choice card below is required work, not hidden defaults or a request to ask the owner all of these questions before other development. Further primary research may fill cells. Root may instead approve a concrete local table profile and label it as such.

## Required pre-deal choice card

Every selected value must be written before cards are dealt. This timing is moderation advice to avoid choosing after private information, not a publisher timing quotation. No value in this table is silently selected by this memo.

| Required choice                                   | Source constraint and what must be fixed                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First phase and introduction                      | Post 976 removes introduction day but does not define whether the first night is active. Specify Mafia recognition, whether Doctor/Detective act immediately, and the repeated day/night sequence.                                                                                                                                                                                                                                                                            |
| Night calls and resolution                        | Choose the exact call order and whether actions are collected before any death. Define Doctor/Detective action if killed that night and inquiry about a target killed that night. Printed role order is not an effect-priority rule.                                                                                                                                                                                                                                          |
| Mafia decision and targets                        | Boss has the selected generic final shot authority. Fix succession after Boss leaves, legal targets, whether passing is allowed and any disagreement procedure. Do not add extra shots.                                                                                                                                                                                                                                                                                       |
| Doctor quota                                      | Select a published supplementary model explicitly or state a distinct local model. Fix the living-count measurement point, exact number of distinct choices and optional unused choices. The article does not choose a Classic formula.                                                                                                                                                                                                                                       |
| Doctor target/use limits                          | Fix self-save allowance, repeat saves, living-target rules, Mafia targets and whether passing spends anything. Do not turn strategy about two opening nights into a two-use cap.                                                                                                                                                                                                                                                                                              |
| Detective target/count rules                      | The selected generic limit is one player per night with no total cap. Fix self/repeat/dead-target permissions and the exact Don inquiry counter, including any third or later query. Preserve the source's second-positive exception rather than the generic always-negative rule.                                                                                                                                                                                            |
| First ballot                                      | Preserve person-by-person conduct, but define eligible voters/candidates, candidate order, number of endorsements per voter, self-votes, denominator and exact defense threshold/rounding.                                                                                                                                                                                                                                                                                    |
| Defense and second ballot                         | Define speeches, defender voting rights, one/zero/multiple qualifying candidates, exit threshold, ties, abstention and no-elimination flow. Decide the optional first-day second ballot in advance; later days retain the source's mandatory second-ballot requirement.                                                                                                                                                                                                       |
| Speech and disclosure                             | Fix challenge, defense and will durations; living-role claims/ascriptions; dead-player speech; and what role or alignment becomes public at each exit. A night will is sourced, but its exact time and disclosure are not.                                                                                                                                                                                                                                                    |
| Red state                                         | Obtain a numeric source definition or explicitly state a local adaptation's treatment. Do not equate the undefined bot label with a published parity win.                                                                                                                                                                                                                                                                                                                     |
| Team wins and checkpoint                          | Select exact conditions and checkpoints, including pending night decisions, stalled play and exceptional terminal states. The general site's previously read all-Mafia-out/Town and equality/Mafia clause could be separately selected, as in the [Russian adaptation memo](russian-base-2026-12-02.md); it was not freshly read here and is not printed in post 976. Do not silently substitute greater-than-or-equal for equality or invent personal survivor requirements. |
| Departures, correction and unsupported variations | Fix handling of voluntary departure or unresolved exceptional events. New powers, conversion, revival, role transfer or multiple attackers are outside this ten-card profile unless separately specified. App correction controls do not make those variations sourced rules.                                                                                                                                                                                                 |

Routine preferences such as visual theme are not game-rule choices. Generic engine features already implemented are not listed as missing. This card concerns only the selected profile's semantics and operational boundaries.

## Proposed practical guide sequence

A completed guide would follow these steps, with each choice above linked to a fixed selected value or an explicit table record:

1. Identify the manual adaptation, source paragraphs and local choices. Explain that it is not a complete reproduction of the bot edition.
2. Confirm ten participants plus a separate private recorder, then read the completed choice card. The recorder can see the full role roster and must not participate as an uninformed player.
3. Deal exactly one Don, two plain Mafia, Doctor, Detective and five plain Town privately. Preserve roles on resume; do not redeal after a refresh.
4. Run the chosen opening and Mafia recognition. State which actions are active on the first night instead of deriving that from no introduction day.
5. Collect the one agreed Mafia target, Doctor choices under the selected quota and one Detective inquiry. Keep the inquiry result and history private. Apply the declared Don exception/counter.
6. Resolve that night's rescue/shot and information using the chosen source-death/timing policy. Record only the resulting accepted ruling, without claiming the app calculated the powers.
7. At dawn, announce only the allowed public result and give a night victim the agreed will. Apply the selected red-state/disclosure rules separately.
8. Conduct discussion, challenges, first ballot, defense and the appropriate second-ballot branch. Handle ties/empty/single-candidate cases by the written table policy, not improvised plurality or forced exit.
9. Record any exit and its separate public announcement. Check the selected team-win rule at the agreed checkpoint after all required effects, not in the middle of an unspecified chain.
10. Pause an unprovided case for a reasoned ruling or a separate variation; do not rewrite source attribution. Preserve the finished result, replay and Backup using the app's existing workflow.

These are guide requirements, not an already integrated guide or a report of a play session. A blank choice card is not a usable complete ruleset for a novice moderator.

## Original-question impact

| Question        | Current state retained | What is narrowed, and what is not                                                                                                                                                           |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 21, `CORE-Q001` | `partial`              | Fresh role pages do not add Classic defense/exit thresholds, self/multiple voting, ties or all candidate cases.                                                                             |
| 22, `CORE-Q002` | `partial`              | Generic Doctor rescue now has a concrete description; exact Classic source-death/priority and multi-attack behavior are still not supplied. This deck still has no Shooter.                 |
| 23, `CORE-Q003` | `partial`              | Generic Detective is one per night with no total cap. Doctor's two models and self-save strategy are not a Classic quota/cap; exact targeting and repeated-Don semantics remain incomplete. |
| 24, `CORE-Q004` | `unresolved`           | No new red-state formula, complete Classic win/checkpoint rule or zero-survivor answer was obtained.                                                                                        |
| 25, `CORE-Q005` | `partial`              | No fresh Classic opening, complete night order, fixed speech limits or full will/disclosure sequence was obtained.                                                                          |

No question text, original ID, classification, historical answer, source ledger, generated catalog or release commitment is changed. The known `CORE-Q006` exception is not reopened as a newly unanswered question.

## Shipping and validation boundary

Hold the complete publisher-identified Classic profile until its missing clauses have direct evidence. A distinct manual adaptation may be reviewed for release only after its supplementary-source selection and every necessary local choice are concrete, internally consistent and visible. It must retain its adaptation label and must not earn an automatic-support badge from a successful build.

Independent worked expectations should then cover at least: a shot Doctor dying while saving another player; a saved inquiry target; Don's first/second/later inquiries; Doctor quota across an eight-to-seven transition; Boss-death shot succession; first-day optional versus later mandatory second ballots; all candidate/tie/denominator branches; a night will and public role boundary; exact parity and final-Mafia exits; and stale/refresh/restore behavior without redealing or leaking private choices.

These cases are proposed checks, not tests performed here. No physical-device, human moderation, full-game, independent-audio or release acceptance is claimed. The new evidence justifies a more concrete adaptation proposal, not treating all old gaps as resolved. Root owns any definition, guide, schema, tests, commit, push and publication decision; this child writes only this new engineering memo.
