# One Night publisher starter guide

Review date: 2026-12-02. Candidate: `onuw-bezier-english-base-rulebook-3ed5be0765f5`. Existing research scenario ID: `onuw_base_2015`. New product data: [one-night-guide.ts](../../src/data/one-night-guide.ts). This is an original bilingual guide for the publisher's three starter decks, not an executable scenario, an official translation or a change to the release commitment.

## Source access and exact scope

The [publisher product page](https://beziergames.com/products/one-night-ultimate-werewolf) was reopened in the available web tool. It still exposes the base rulebook, Getting Started Guide and narration links. The PDF viewer recognized the linked documents, but the image-only rulebook and Getting Started files supplied no extracted body text. The reviewer instead rendered and visually reread the already downloaded, pinned local PDFs. All four Getting Started pages and all six rolebook pages were inspected in this pass. The three narration pages were read through their extracted text. No new video, audio passage or transcript was reviewed, and no paid transcript request was made.

The cached files remain outside Git. A fresh SHA-256 calculation matched all three existing release-catalog pins. This establishes the identity of the locally reread bytes, not that a newly downloaded remote file has the same hash. The source URLs remain references, not bundled publisher assets.

| Source ID  | Primary file and relevant locations                                                                                                                                                                                                                                                                | SHA-256                                                            |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `ONUW-S02` | [Base role rulebook](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_rules-updated_for_BGG.pdf?337=), p2 role selection and copied-role boundary; p3 Werewolf and Lone Wolf; p4 Seer, Robber and Troublemaker; p5 Villager and excluded-role exceptions; p6 wake order and designer credits | `3ed5be0765f50779139a4cec7dd765ded77a1d68cc6473c919375b9a067986a4` |
| `ONUW-S03` | [Getting Started Guide](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_Getting_Started_for_BGG.pdf?v=1687188092), p2 first-game setup and night; p3 day, voting and game end; p4 announcer and discussion tips                                                                             | `16b053afb9243aa15b2f1c59078acb6522983300f426648b11e982e63c7895ed` |
| `ONUW-S04` | [Narration](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_Online_Narration.pdf?v=1665571388), p1 basic five-player sequence; p2 optional Lone Wolf and Seer; p3 Robber and Troublemaker                                                                                                   | `0f6f1037aba67581cb9d30afead6d6423e744c3e98b585109b017c78bbbd381b` |

The rulebook footer identifies Ted Alspach and Akihisa Okui as designers and Bezier Games as publisher. Its printed copyright is not an exact revision date. The narration's 2023 copyright does not establish a 2023 outcome-rule edition. No printing number is invented from filenames, URL query values, metadata or the old `2015` research ID.

## Starter rules established by the reread

Getting Started p2 recommends starting with 3-5 players and specifies these exact decks:

| Players | Werewolf | Seer | Robber | Troublemaker | Villager | Total cards | Center cards |
| ------- | -------- | ---- | ------ | ------------ | -------- | ----------- | ------------ |
| 3       | 2        | 1    | 1      | 1            | 1        | 6           | 3            |
| 4       | 2        | 1    | 1      | 1            | 2        | 7           | 3            |
| 5       | 2        | 1    | 1      | 1            | 3        | 8           | 3            |

Shuffle the chosen deck, deal one card to each player and put the other three face down in the center. Each player privately inspects the starting card. The selected role inventory is public. A player may announce the night while participating; an outside moderator or online narration is not a rule requirement. Inactive players keep eyes closed and do not signal. Sources: Getting Started p2 and narration p1.

The reduced wake order is Werewolves, Seer, Robber, Troublemaker, then everyone. Werewolves recognize each other; they make no night kill. The optional lone-Wolf peek permits one center-card inspection only when one Werewolf wakes. Seer may inspect one other player card or two center cards without moving them. Robber may exchange their own card with one other player and then inspect the new card; the new role does not grant its action. Troublemaker may exchange two other players' cards without inspecting either. These inspections and swaps are optional. Sources: rolebook pp3-4 and narration pp1-3.

The group discusses without revealing or checking cards. Final cards determine the roles, even when a player is unaware of a swap. Everyone votes simultaneously for one other player. All players tied at the highest total die if that total is at least two; if nobody has more than one vote, nobody dies. No revote, abstention or formal defense sequence is added. Discussion duration is a group setting, not a fixed publisher limit. Sources: Getting Started pp3-4.

Getting Started p3 gives two village-win conditions: at least one Werewolf dies, or no player is a Werewolf and nobody dies. A village member can die and still share the village win. The werewolf team wins only when a Werewolf is among the players and no Werewolf dies. It follows that a wolf-free starter table that kills a village member has no winning player. That last result is explicitly labeled as a combination of the published conditions; the publisher does not present that exact example on the inspected page. No Tanner or Minion exception applies to these decks.

## Product guide and coverage

The new data exports `oneNightStarterGuide`, its three sources and `oneNightStarterGuideEntry`. It uses the root's inert `ScenarioGuideV1` interface and contains 22 English/Persian sections. The wrapper keeps the existing research and candidate IDs, exact file pins, three preset inventories and the label `manual-guide`. It makes no executable or automatic-support claim.

The guide includes all decisions needed for these physical starter games. Choosing whether to use the publisher's optional Lone Wolf rule and selecting discussion time before the deal are explicit table setup decisions. Requiring that agreement before dealing is project guidance to avoid changing an option after private information is known, not a quotation of a publisher timing restriction.

| Existing dossier field          | Coverage in this scoped guide                                                                                                           |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Names                         | Original bilingual title; exact English game name and starter scope.                                                                    |
| 2 Creator and publisher         | Designer and publisher attribution in the edition section.                                                                              |
| 3 Sources and dates             | Three primary sources, actual reread date, page locators and inherited byte pins.                                                       |
| 4 Version differences           | English base files only; no expansion, official printing number or implied narration-rule revision.                                     |
| 5 Player counts and composition | Exact 3/4/5 decks and three separate center positions.                                                                                  |
| 6 Roles, teams and abilities    | All five starter role types, team membership and each legal action.                                                                     |
| 7 Copies and dependencies       | Exact deck inventories; no advanced role is silently added.                                                                             |
| 8 Setup and introduction        | Shuffle, one card per player, three center cards, private initial inspection and announcing.                                            |
| 9 Wake order                    | Four starter calls in source order, including roles whose cards are in the center.                                                      |
| 10 Effect order                 | Seer observation before Robber swap before Troublemaker swap; no extra action from a received card.                                     |
| 11 Discussion and voting        | Bluffing, no card disclosure, group discussion time and simultaneous vote for another player.                                           |
| 12 Thresholds and ties          | Highest total, minimum two, all highest ties die and all-one-vote no-death case.                                                        |
| 13 Action limits and targets    | Optional actions; Seer either/or; Robber self plus one other; Troublemaker two others; no center swaps in these decks.                  |
| 14 Interactions                 | Ordered double-swap practice case separates old observations from final cards.                                                          |
| 15 Outcomes                     | Final team membership, dead village winners, absent Werewolves and possible no-winner result.                                           |
| 16 Exceptions                   | Advanced-role exceptions explicitly outside the starter decks.                                                                          |
| 17 Conflicts and decisions      | No advanced ruling chosen; optional Lone Wolf and discussion choices recorded before play.                                              |
| 18 Complexity                   | Small starter scope and original practice cases; no invented balance or numerical difficulty claim.                                     |
| 19 Engine support               | Physical manual play and a readable offline guide; no fake executable definition or center-card players.                                |
| 20 Practical examples           | Three original cases: two swaps, wolf-free vote, and tied Wolf/Villager deaths. These are teaching cases, not independent Golden Tests. |

This table concerns guide completeness within the three declared decks. It does not complete every combination of all base-box roles or certify the wider candidate.

## Existing questions and preserved boundaries

The original questionnaire and frozen review bundles are unchanged. Q29 remains an advanced outcome-priority issue; it does not occur in these starter decks. Q31 still requires a real card-state model for automation. Q34 is not closed by public source access: this addition contains original paraphrases and teaching examples, not publisher PDF bytes, images or a narration transcript. No redistribution permission is asserted.

| Local issue and original number | Current evidence boundary, unchanged by this guide                                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `O01`, Q158, `EN-ONUW-O01`      | The directly read 2021 verified publisher-account shared Tanner/Minion outcome conflicts with the inherited 2013 designer answer. Remains version-dependent; neither is assigned universal precedence. |
| `O02`, Q159, `EN-ONUW-O02`      | The 2021 adjacent Minion survival condition supplies partial evidence, not a dedicated simultaneous-death example.                                                                                     |
| `O03`, Q160, `EN-ONUW-O03`      | Two effective Minions through Doppelganger remain unresolved; Squire is not substituted for Doppelganger-Minion.                                                                                       |
| `O04`, Q161, `EN-ONUW-O04`      | The 2013 designer clarified an uncopied starting-center Doppelganger taken by Drunk as a plain Villager. The current scoped verified answer is retained, without claiming every printing states it.    |
| `O05`, Q162, `EN-ONUW-O05`      | The existing profile-scoped rule-composition answer is retained. This guide adds no two-Tanner oracle or automated test.                                                                               |
| `O06`, Q163, `EN-ONUW-O06`      | The existing profile-scoped Hunter rule-composition answer is retained. No death-chain runtime or independent Golden oracle is added.                                                                  |
| `O07`, Q164, `EN-ONUW-O07`      | The files are byte-pinned; an exact official printing or revision date remains unproven.                                                                                                               |

The [third-pass primary memo](one-night-primary-followup-2026-12-01.md) records the 2021 publisher account and 2013 designer readings. That evidence supersedes some old access limitations in the historical dossier, but this addition does not rewrite that dossier or its historical issue states. All seven issues are either outside the starter deck or represented by the explicit edition boundary. Their absence from the starter deck is not their resolution.

## Why this is a guide rather than a runtime definition

The current engine records initial/current player roles and time-bound observations, but it has no `CardState` or three-slot center-card allocation in `GamePosition`. `ObservationFact` describes a player's role, team or status; it does not identify an independently moving card or a center slot. A team change, item transfer or ability grant cannot stand in for the physical swap and private inspection rules. Center positions must never be added as dummy players: doing so changes player count, voting and winners.

A future automatic starter profile needs a versioned card identity/location model; an allocation conserving exactly players plus three cards; separate initial-role action entitlement and final-role affiliation; ordered atomic exchanges; private observations pinned to the inspected card, slot and moment; and replay/public projections that do not leak hidden cards. These are specific representational requirements, not requests to invent unspecified game rules. Existing voting already has highest-qualified selection, select-all ties and a minimum-vote threshold; this memo does not falsely list those generic operations as missing.

Until that exact model is agreed, physical cards handle the night and the final reveal. The standalone guide creates no app game and does not pretend to manage those secrets. No engine-contract, catalog-support, question-status or release-gate change is made here.

## Local checks

One outside-repository Vitest case passed on Node 24.23.0. It checked all 22 sections, unique and bounded IDs, nonempty bounded text in both languages, source-reference closure, all three deck totals, exact source URLs and existing release pins, and fresh hashes of the three cached primary files. It also attached the guide to a synthetic manual fixture: the real scenario validator accepted it and rejected duplicate section IDs and a dangling source reference. The source fields use the actual recorded full ISO source-check timestamp `2026-12-02T18:22:56.000Z`.

The whole-project TypeScript check passed. Prettier, scoped diff checks, LF checks and scans for credentials, third-party contact patterns, disallowed prose and emoji passed. Local Markdown links resolved. A scoped Git diff confirmed that the dossier, release catalog, questionnaire map and all six frozen review bundles were unchanged. The validation fixture and rendered source pages stay outside the repository; no probe test was added to the normal suite.

These checks concern data integrity and the inert guide contract. They do not establish automatic gameplay, an independent Golden oracle, a physical-device result or a human playtest. The root integrator owns review, commit, push and product integration; this child made no commit or push.

An independent reviewer rehashed all three cached files and visually checked Getting Started pages 2, 3 and 4, rolebook pages 2 through 6, and narration page 1 with its extracted text. That review found no blocking deck, action, voting or outcome error. It did not claim to reread every narration page. The older Getting Started text assigns the end-of-night card-position adjustment to the announcer, while narration page 1 has players adjust their own cards. The guide uses an actor-neutral instruction to shift within the same positions, without exchanging cards, which fits both observed instructions. No broader outcome-edition ruling was merged through that detail.
