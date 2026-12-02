# One Night base roles: source review and bounded guide

Review date: 2026-12-02. PDF source-check recording time: `2026-12-02T21:12:52.000Z`. Existing research scenario: `onuw_base_2015`. Existing candidate: `onuw-bezier-english-base-rulebook-3ed5be0765f5`. Product addition: [additional base-role guide](../../src/data/guides/one-night-base-guide.ts). The starter guide and original questionnaire remain separate and unchanged.

## What was actually read

This PDF review visually reread all six pages of the pinned base rolebook, all four Getting Started pages and all three narration pages. Each PDF was rendered locally and every page was displayed for inspection. A new SHA-256 calculation matched all three existing pins. These are previously cached publisher bytes, not a fresh remote download or a claim about the current remote file. This reviewer opened no new forum page, video, audio or transcript. The coordinator's subsequent fresh forum readings are recorded separately below.

The current cached files are in `.local-work/research-tmp/verification-091-178/`. New private renders are in `.local-work/research-tmp/one-night-base-roles-2026-12-02/`, with `rolebook-small-1.png` through `rolebook-small-6.png`, `getting-started-1.png` through `getting-started-4.png` and `narration-1.png` through `narration-3.png`. Larger rolebook renders are retained in that private directory. No publisher PDF, page image, art or narration transcript is added to Git.

| Pinned primary source                                                                                              |     Bytes | SHA-256                                                            | Pages actually read in this pass                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------ | --------: | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Base rolebook](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_rules-updated_for_BGG.pdf?337=)             | 2,438,191 | `3ed5be0765f50779139a4cec7dd765ded77a1d68cc6473c919375b9a067986a4` | All six. P1 contents; p2 selection and Doppelganger; p3 copied-role script, Werewolf and Minion; p4 Minion script, Masons and starter actions; p5 Drunk, Insomniac, Tanner and Hunter; p6 complete base order and credits. |
| [Getting Started](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_Getting_Started_for_BGG.pdf?v=1687188092) | 1,679,792 | `16b053afb9243aa15b2f1c59078acb6522983300f426648b11e982e63c7895ed` | All four. P1 introduction; p2 counts, setup and night; p3 day, vote and game end; p4 announcer and discussion advice.                                                                                                      |
| [Narration](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_Online_Narration.pdf?v=1665571388)              |    39,174 | `0f6f1037aba67581cb9d30afead6d6423e744c3e98b585109b017c78bbbd381b` | All three. P1 starter sequence and early Doppelganger; p2 copied Insomniac, Werewolf, Minion, Masons and Seer; p3 Robber, Troublemaker, Drunk, Insomniac and copyright notice.                                             |

The coordinator separately inspected the same six rolebook page images and later reread Getting Started pp2-3. No coordinator reread of Getting Started pp1/4 or narration is claimed. The guide author also reports their own rolebook and Getting Started visual review. This memo's PDF facts rely on the page inspections above, not on those reports alone.

The rolebook p6 prints a 2015 copyright. Narration p3 prints a 2023 copyright. Neither supplies an exact printing or outcome-rule revision number. The existing `2015` research identifier, filenames and URL query strings are not evidence of a separate official edition. The designers credited on p6 are Ted Alspach and Akihisa Okui; Bezier Games is the publisher. No endorsement or official translation is claimed.

## Inventory and table constraints

Rolebook p1 establishes **16 cards and 12 named role types**, not 13 types. The separate late Doppelganger-Insomniac call does not add a card or role type.

| Role         | Physical cards |
| ------------ | -------------: |
| Doppelganger |              1 |
| Werewolf     |              2 |
| Minion       |              1 |
| Mason        |              2 |
| Seer         |              1 |
| Robber       |              1 |
| Troublemaker |              1 |
| Drunk        |              1 |
| Insomniac    |              1 |
| Hunter       |              1 |
| Tanner       |              1 |
| Villager     |              3 |

Getting Started p2 states 3-10 players. Rolebook p2 permits replacing selected cards and always requires three more cards than players. Counting all 16 physical cards is not permission for 13 players. Use only the chosen deck, shuffle it, deal one face-down card per player and retain three separate face-down center positions. The selected inventory is public. Center cards are not players and never vote.

Masons require both physical Mason cards in the selected deck (rolebook p4). Insomniac is included only with Robber and/or Troublemaker (p5). These dependencies concern the selected deck, even if the relevant cards happen to be dealt to the center. Getting Started pp2 and 4 allow a participating announcer; an outside moderator is not required. Announcing must leave enough time for each action and must not disclose private information.

## Action and information boundaries

The following are original summaries of mechanics, not copied narration. Locators refer to the pinned rolebook unless stated otherwise.

| Role or interaction | Source-bound fact and locator                                                                                                                                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Werewolf            | P3: identify the other waking Werewolves; there is no night kill. The explicitly optional Lone Wolf rule permits a single waking Werewolf to inspect one center card.                                                                                                                                         |
| Minion              | P3 and p4 top-left: wakes after Werewolves and sees their raised thumbs while they keep their eyes closed. Werewolves do not learn Minion's identity through that signal. Thumbs go down and Minion closes their eyes before the next role. Minion belongs to the werewolf team but is not itself a Werewolf. |
| Masons              | P4: wake together and recognize one another, without card inspection or exchange. A single waking Mason learns the other physical Mason card is in the center. Masons are village members. A copied Mason also joins this call.                                                                               |
| Seer                | P4: may inspect one other player's card or two center cards, without moving them. The options are alternatives. Village member.                                                                                                                                                                               |
| Robber              | P4: may exchange their card with one other player, then inspect the newly received card. The new card supplies role/team but no new night action. Passing leaves Robber unchanged.                                                                                                                            |
| Troublemaker        | P4: may exchange two other players' cards without inspection. Neither self nor center is a legal endpoint. Recipients acquire their new roles/teams without learning those changes during this action.                                                                                                        |
| Drunk               | P5: must exchange their current card with one center card, without inspecting the new card. This is not Robber's optional exchange. Their resulting role/team follows the received card.                                                                                                                      |
| Insomniac           | P5: wakes late and inspects only their own current card. This check does not exchange cards or give a newly received role another action.                                                                                                                                                                     |
| Villager            | P5: no night action; village member.                                                                                                                                                                                                                                                                          |
| Tanner              | P5: no night action and neither main team. Their own death is their personal win condition. If Tanner dies and no Werewolf dies, Werewolves do not win. If Tanner and a Werewolf die, the village wins too. If all Werewolves are in the center and Tanner dies, the village loses.                           |
| Hunter              | P5: no night action; village member. If the final Hunter dies, their existing vote target dies too, irrespective of that target's vote count. Hunter does not choose a new target after the vote.                                                                                                             |

Getting Started p3 makes final cards determine identity even when players do not know a swap occurred. Private observations concern the inspected card at that moment; later movement does not refresh that knowledge. Receiving a new card does not supply another night turn. The starting role and a Doppelganger's copy decision determine which calls a player answers. A final Hunter effect or Tanner condition follows final identity instead.

## Doppelganger timing and transferred identity

Rolebook pp2-3 and narration pp1-2 establish these distinctions:

- Doppelganger first inspects one other player's card, not a center card, without exchanging with that player. The copied role/team applies to the Doppelganger card.
- Villager, Tanner and Hunter grant no night action. A copied Werewolf or Mason joins that role's ordinary call.
- Copied Seer, Robber, Troublemaker or Drunk acts immediately in the Doppelganger slot and does not act again at the ordinary role call. Drunk's copied exchange remains mandatory and blind.
- Copied Minion has a special early Werewolf-thumb signal. Describing that printed signal does not settle the result when two effective Minions exist.
- Copied Insomniac checks their current card only after ordinary Insomniac has closed their eyes, in the separate late slot 9a.
- When a copied Doppelganger card moves, its copied identity moves with it. The recipient does not repeat its night action. If the copier used Robber or Drunk to exchange away their own card, their new card determines their subsequent identity. This differs from an uncopied Doppelganger that started in the center.

Rolebook p6 gives this relative order: Doppelganger, Werewolves, Minion, Masons, Seer, Robber, Troublemaker, Drunk, Insomniac, then Doppelganger-Insomniac. Only selected roles are called. Villager, Tanner and Hunter have no ordinary night call. An announcer must not skip a selected role merely because its card might be in the center. The late copied-Insomniac prompt is conditional on the copy, not a new role-card type.

## Vote and outcome facts needed for the extra roles

Getting Started p3 allows bluffing but prohibits card inspection or display during discussion. Everyone votes simultaneously for one other player. All players tied at the highest vote total die if that total is at least two. If no player receives more than one vote, nobody dies by vote. There is no published revote or new Hunter target in that sequence.

Establish all vote deaths, then apply each dead final Hunter's existing target before evaluating results. With two effective Hunters, adding a death can activate the other Hunter. Treating already dead targets as no additional death gives a finite closure; this is a rule-composition inference, not a separately read publisher example of a death cycle or permission for expansion protections.

Getting Started p3 gives village victory if a Werewolf dies, or if no player is a Werewolf and nobody dies. Dead village members share the village win. The ordinary werewolf-team condition requires a player Werewolf and no Werewolf death. Rolebook p5 adds the Tanner exceptions above. A copied Tanner has the copied personal death condition; this is a composition of the copied-role and Tanner rules, not a new team condition or a dedicated two-Tanner ruling.

Rolebook p3 separately says Minion can win with the Werewolves even when Minion dies, and describes the wolfless case through another player's death. The printed wolfless sentence does not explicitly require Minion's survival. The selected 2021 clarification below must not be silently inserted into all printings or extended to the case where a final player is a Werewolf.

## Inherited rulings and preserved question identities

The [prior primary follow-up](one-night-primary-followup-2026-12-01.md) records the actual 2026-12-01 browser readings and account badges. The initial PDF comparison inherited those records. The coordinator then freshly reopened the 2021 discussion and directly read the exact 2013 answer described in the next section. This child reviewer did not reopen either thread. Exact post access times are not invented; the locator distinguishes the inherited Dec 1 evidence from the coordinator's Dec 2 readings.

| Original question | Stable ID     | Existing state and boundary retained                                                                                                                                                                                                                                                                                                                                 |
| ----------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 158               | `EN-ONUW-O01` | `version-dependent`: [2021 publisher post 36959809](https://boardgamegeek.com/thread/2598353/article/36959809) awards a Tanner/Minion shared result without player Werewolves; the now directly read [2013 designer answer, second question](https://boardgamegeek.com/thread/1069779/article/13969777) rejects it. No universal precedence or printing is inferred. |
| 159               | `EN-ONUW-O02` | `partial`: [2021 publisher post 36959943](https://boardgamegeek.com/thread/2598353/article/36959943) states a Minion survival condition in adjacent Squire/Minion discussion. Applying that condition to simultaneous Minion/other-player death is a contextual inference, not a dedicated published example or a full result for every player.                      |
| 160               | `EN-ONUW-O03` | `unresolved`: two effective Minions through Doppelganger remain unsettled. Squire and Traitor are not substituted for Doppelganger-Minion.                                                                                                                                                                                                                           |
| 161               | `EN-ONUW-O04` | Scoped `verified`: [2013 designer post 13938954](https://boardgamegeek.com/thread/1067944/article/13938954) makes the uncopied starting-center Doppelganger received by Drunk a plain Villager. This does not describe an already copied card or prove a later PDF revision.                                                                                         |
| 162               | `EN-ONUW-O05` | Prior profile-scoped rule-composition answer retained. A copied Tanner's personal condition is explained, without claiming a newly read two-Tanner oracle.                                                                                                                                                                                                           |
| 163               | `EN-ONUW-O06` | Prior profile-scoped rule-composition answer retained. A finite Hunter-chain teaching case is not an independent publisher Golden oracle.                                                                                                                                                                                                                            |
| 164               | `EN-ONUW-O07` | Exact printing/revision date remains unproven despite the matching file hashes.                                                                                                                                                                                                                                                                                      |

The 2021 source is the verified publisher account Bezier Games, not attributed to Ted Alspach by name. The 2013 uncopied-card clarification is attributed to his observed designer/publisher account. No date silently resolves an authority or edition conflict. This pass creates no JSON update and changes no original question text, state, ID or source history.

## Follow-up: the missing single-Minion group result

The first guide comparison checked individual role statements and examples but did not detect an incomplete group-outcome table. A further independent review supplied the concrete missing case: final Minion, Seer and Robber; center cards are both Werewolves and Villager; Robber passes; only Minion dies by vote. The selected 2021 condition explains why Minion loses, but the earlier guide excluded Minion from its ordinary Village-result paragraph and therefore supplied no result for the other two players. A personal loss cannot be used to infer an opposing team's win.

On 2026-12-02 the coordinator freshly read the primary 2021 thread targeting [post 36959943](https://boardgamegeek.com/thread/2598353/article/36959943), with six posts visible. The observed verified publisher context reaffirms the individual survival condition. It does not add a dedicated general group-outcome table. This is a coordinator browser reading, not a new PDF or child-browser reading; no source-byte hash is claimed.

The coordinator then freshly read [Ted Alspach's post 13969777](https://boardgamegeek.com/thread/1069779/article/13969777) in `Minion effect with no Werewolves`. The public account `toulouse` displayed Verified Designer/Publisher. The post displayed Nov 12, 2013 and an edited marker. Its first numbered question explicitly has both Werewolves in the center and only Minion killed; the designer says no player wins. Its second question rejects Minion/Tanner joint victory. The second answer still conflicts with the 2021 publisher answer and remains excluded from the guide's playable Minion deck. A post timestamp is not a rulebook edition number.

The resulting app profile is an explicit selection of the pinned book and Getting Started rules, this exact 2013 group answer and the 2021 single-Minion survival condition. It is not represented as one official printing or a universal reconciliation of the two threads. After all Hunter consequences, the four wolfless cases below assume exactly one final Minion, no final Tanner and no Doppelganger:

| Final deaths                                       | Selected-profile result               | Evidence boundary                                                                                                                                                                                                                   |
| -------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nobody                                             | Village members win; Minion does not. | Getting Started p3's no-Werewolf/no-death Village condition and the chosen personal Minion condition.                                                                                                                               |
| Minion alone                                       | Nobody wins.                          | Directly answered by 2013 post 13969777, first numbered question.                                                                                                                                                                   |
| One or more village members, while Minion survives | Minion wins; village members do not.  | Printed Minion condition plus the selected 2021 survival condition; Getting Started p3 does not give Village a win after such a death.                                                                                              |
| Minion and one or more village members             | Nobody wins.                          | Explicit derivation: Minion fails the selected 2021 survival condition; Village fails Getting Started p3's wolfless no-death condition; no final player is a Werewolf. This is not a directly published simultaneous-death example. |

When the selected Minion card is instead in the center at the end, no player has its personal condition; use the ordinary final-role Village/Werewolf conditions. With a final player Werewolf, use the printed Werewolf-team and Village conditions, including Minion's printed ability to share a Werewolf win despite its own death. The selected no-Werewolf survival condition is not extended to that branch. Minion plus Tanner and Minion plus Doppelganger remain excluded at deck selection, regardless of where the cards might be dealt.

This addition strengthens one exact primary locator and repairs practical profile coverage. Q158 remains version-dependent, Q159 remains partial, Q160 remains unresolved, and Q161-164 retain their earlier classifications and scope. The joint-death group result remains a declared derivation. No original questionnaire wording or shared review bundle is changed.

## Useful supported physical scope

The guide describes all seven additional role types while keeping these table boundaries visible:

1. A simple practice deck can omit Minion, Tanner and Doppelganger: for seven players use two Werewolves, two Masons, Seer, Robber, Troublemaker, Drunk, Insomniac and Hunter. Its ten cards supply seven player cards and three center cards. Both dependencies are satisfied. This is an app-authored arithmetic example, not a publisher preset or balance claim.
2. Minion is kept separate from Tanner and Doppelganger in the selected deck. Randomly hoping an excluded role stays in the center cannot make an unsupported selected deck safe. Single-Minion play explicitly selects the composite group-outcome profile above before dealing; without that choice, use a deck without Minion. The 2013 direct answer, 2021 contextual survival condition and derived joint-death result remain distinct.
3. Drunk plus Doppelganger requires explicitly selecting the narrow 2013 uncopied-center clarification before dealing. Without that agreement, omit that pair. Copied-card identity continues to follow the printed rule independently of that clarification.
4. Hunter/Tanner shared outcomes and copied Hunter/Tanner cases are taught as scoped consequences of the printed conditions. They do not close the original questions or supply an automatic card-state model. Expansion roles and protection chains are outside this guide.

Requiring the group to make these choices before private cards are dealt is project moderation advice, not a claimed publisher timing quotation. The same applies to agreeing on discussion duration and the optional Lone Wolf peek.

Two source differences also remain visible in this review. Narration p2 ends its Minion block with a line naming Werewolves rather than Minion; rolebook p4 clearly lowers thumbs and closes Minion's eyes. The guide follows that clear rolebook procedure and does not call it a publisher erratum. Getting Started p2 assigns final blind position masking to the announcer, while narration p1 assigns each player their own card. Both preserve card positions and neither permits a new exchange. The guide does not reproduce either narration script or claim that this actor difference revises outcomes.

## Guide comparison and practical limit

The independently reviewed new module contains 23 bilingual sections. Its inventory, base order, seven added roles, single-Minion profile choice, uncopied-center choice and excluded combinations match the source scope above. Its copied-Seer/Robber/Troublemaker/Insomniac worked sequence preserves initial action entitlement, old knowledge and final copied-card identity. Its Hunter/Tanner vote example has two tied vote deaths followed by Hunter's additional target; the resulting Tanner/village co-win follows the printed conditions. Its two-Hunter example labels finite closure as inference. These are original teaching examples, not newly read publisher cases or an automatic engine oracle.

The initial comparison found no misstatement in those source-derived facts, but the further review exposed the missing single-Minion group result described above. English number/word spacing and product-facing release-status wording were returned to the author and corrected. The author also made explicit that seeing a Doppelganger card does not by itself reveal its copied identity to the observing Insomniac. The original guide's 18 tests passed on Node 24.23.0 before the Minion coverage repair; that result did not prove a complete group-outcome table. Root owns final product integration and broader local checks. This memo records source fidelity, data checks and internal arithmetic; it does not claim a physical play session, device acceptance or complete base-box automation.

After the repair, the final 23-section guide and its 15 source records were compared again. Both languages now state all four final-single-Minion wolfless outcomes, distinguish the direct 2013 sole-death answer from the joint-death derivation, cover the final-center fallback and preserve ordinary with-Werewolf results. The exact new 2013 locator and fresh coordinator access scope are separate from inherited uncopied-Doppelganger evidence. The final scoped guide test file was rerun independently on Node 24.23.0: all 19 tests passed. No remaining actionable source or group-result coverage issue was found within these explicitly chosen profiles and deck exclusions. The independent second reviewer also reports 19 passing cases and no remaining finding; that report is supplementary to the actual rerun recorded here.

Physical cards remain responsible for identities, three center locations, private observations and exchanges. Current generic team changes, item transfers and ability grants are not substitutes. A future executable version still needs an explicit conserving card-location model, initial-role action entitlement separate from final affiliation, private moment-bound knowledge, exact historical-profile choices and independent replay/privacy tests. No engine contract, release catalog, support badge or release-manifest gate is changed by this evidence memo.
