# Russian base profile: fresh site reading and explicit limits

Review date: 2026-12-02. This memo records a new bounded Russian-style Mafia source review. It does not rename an existing research scenario, rewrite original questions or claim that Russian Mafia has one universal rulebook. The proposed app profile is a manual adaptation of the two separately identified site passages below.

## Actual access and source identity

The coordinating reviewer used the in-session browser and read the complete Russian article and the complete general game-page snapshot. This child reviewer had no in-session browser access and relies on the coordinator's explicit source-body report for those fresh readings. Local checks covered the current handoff, research records, question map and available cached files. No new remote body, PDF, video, audio or transcript was obtained by this child.

| Source                                                                            | Displayed identity                                                                                                        | Actual relevant scope relayed by the coordinator                                                                                                    |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [TgMafia Russian article](https://tgmafia.com/mafia-game/mafia-scenario/russian/) | Title contains 2025; displayed date March 31, 2023; author AliFather. The inspected time element had no `datetime` value. | Complete article, including composition, recognition, discussion, two-stage voting, self-disclosure and the separate optional variants.             |
| [TgMafia general Mafia page](https://tgmafia.com/mafia-game/)                     | Displayed date November 20, 2025; author AliFather. The inspected time element had no `datetime` value.                   | Complete snapshot, with the selected victory clause under `قوانین پایه بازی مافیا (خلاصه و ساده برای تازه‌کارها)` and the separate Russian summary. |

These are site articles, not a byte-pinned publisher PDF or an identified historical Russian tournament rulebook. The title year and displayed date do not establish an edition or revision chronology. No source-byte hash or complete browser export was obtained. The page author label does not establish authorship of the original game or every rule described.

## Russian article facts

The following are original English summaries of the article body actually read by the coordinator:

- The base deck contains only plain Mafia and plain Town. Mafia make up one third of the players; the rest are Town.
- After dealing, an opening closed-eye recognition lets the Mafia identify their teammates. This is recognition, not a kill or ability phase.
- Day play uses discussion and challenges. Challenges are not assigned a fixed quota in the article.
- There are no powered roles or night shots in the scoped base. Players leave through the vote. Each departing player discloses their own role/side.
- The article describes a first threshold using half of the players and a second threshold using half of eligible voters. When exactly two people are defending, they cannot vote against one another.
- A nonplaying moderator is not required for the physical game. A participating facilitator can call the opening recognition and conduct voting without changing their player role.

The article does not establish the precise odd-number rounding, a complete tie procedure, all voting rights when more than two people defend or a formal victory clause. Its first and second denominators must not be treated as interchangeable. The two-defender exception is not a rule for every possible number of candidates. No unstated plurality, random elimination, compulsory elimination, runoff or universal self-vote permission is added here.

The optional night-shot and progressive teammate-recognition variants are outside this base scope. Their presence later in the same article does not add an attack or changing knowledge to the base. Likewise, an opening recognition step does not authorize repeated night recognition after every day.

## Separately selected victory clause

The Russian article did not itself print the formal victory condition required for a complete app profile. The coordinator therefore inspected the same site's general page and selected only its clearly identified basic-rule victory passage:

- Eliminating all Mafia gives the Town side a win.
- Equal numbers of Mafia and Town gives the Mafia side a win.

The general page's Russian summary also reiterates the absence of night shots and day-vote-only exits. Other general-page rules, including generic shots or moderator requirements, are not imported with the selected victory clause.

This is an explicit app-profile choice between two source passages, not a claim that the Russian article contains that clause or that every Russian variant uses it. Equality is not silently changed into greater-than-or-equal. The passage supplies no independent personal-survivor condition, unusual overrun outcome, zero-survivor resolution or exact intermediate checkpoint. The app profile should keep outcome recording manual rather than manufacture those missing cases. A moderator must not turn an unspecified result into a sourced answer merely because the engine offers a generic finish control.

## Application mapping

The approved implementation direction is `mafia-persian-russian-base@1.0.0`, family `mafia-persian-russian`. This version identifies the app adaptation, not an official source edition. The definition owner reserved exports `mafiaPersianRussianBase`, `mafiaPersianRussianGuide` and `mafiaPersianRussianSources` at `src/data/scenarios/mafia-persian-russian.ts`. The selected general-site victory clause remains visible in its guide. It has no automatic action, configured ballot or automatic win rule. Manual source-linked guidance must preserve the unresolved voting procedures above and label any later table convention as a separate choice.

The three approved arithmetic example decks are:

| App preset               | Plain Mafia | Plain Town | Source relationship                              |
| ------------------------ | ----------: | ---------: | ------------------------------------------------ |
| `russian-6`, 6 players   |           2 |          4 | Exact one-third arithmetic, not a source preset. |
| `russian-9`, 9 players   |           3 |          6 | Exact one-third arithmetic, not a source preset. |
| `russian-12`, 12 players |           4 |          8 | Exact one-third arithmetic, not a source preset. |

These examples are not publisher balance tables, a source minimum/maximum or permission to round an unsupported player count. The module's Mafia 2-4 and Town 4-8 bounds constrain app data but do not mathematically enforce one-third Mafia for arbitrary Custom counts. The guide must explicitly warn that such Custom deviations are outside the three Standard example decks and require their own table agreement. No powered role from Healer-Killer, Classic, Plotkin or another Mafia edition belongs in this deck merely because the site also describes it.

The source identifiers reserved by the definition owner are `MPR-01` for Russian composition/opening, `MPR-02` for voting, `MPR-03` for speech/reveal/physical facilitator, `MPR-04` for the separately selected general-site victory clause and `MPR-05` for this app mapping. `MPR-05` has no publisher URL; it points to this section as a local adaptation decision.

The physical source allows a participating facilitator. The app's private host controls can expose the entire dealt roster, so its nonplaying private recorder is an explicit software-workflow restriction. That recorder is not an extra dealt player. A participating facilitator must not open those host controls while still playing. The guide must explain this difference rather than describe the app as a secret-preserving player-facilitator tool.

Physical Mafia recognition, private initial cards, day discussion, manual vote recording, each exit and its separate disclosure remain distinct actions. A manual ruling is not automatically public disclosure. No role-name reveal should be inferred from a private status update alone. Source knowledge and the app's wider host knowledge must not be conflated.

## Original questions and local research queue

The unchanged 178-question map contains no dedicated Russian or Healer-Killer scenario/question row. Neither receives an invented original ID or an automatic status upgrade. The older Classic ten-player record explicitly distinguishes Healer-Killer; that distinction is not a source for this Russian profile. The fresh [Classic source memo](mafia-persian-classic10-primary-2026-12-02.md) likewise keeps the separate scenario-index entry from completing Classic's omissions.

The local source inventory contains no cached Russian or Healer-Killer primary rule document. The Russian facts above come from the coordinator's fresh article reading, not from a previously unread pinned PDF. The independent next target for Healer-Killer is its own linked section or full rules source in the [site scenario index](https://tgmafia.com/mafia-game/mafia-scenario/), rather than importing the Classic comparison.

At the initial local inventory, Rofagha Capo's productive unread lead was the [channel file post 629](https://t.me/Rofagha_Kanal/629), previously seen in [public context 640](https://t.me/s/Rofagha_Kanal/640). Historical `CAPO-PDF` evidence recorded attachment metadata only, approximately 1.6 MB. During this continuation the coordinator followed its linked video to a public Drive file and obtained the actual twelve-page PDF. The new reading is assigned to the separate memo `research/verification/rofagha-capo-rulebook-2026-12-02.md`; it is not treated as Russian evidence or backdated into the historical metadata record. Its original questions are Q42-Q49, `CORE-Q025` through `CORE-Q032`. Rofagha remains distinct from the 2024 Don lesson and 2025 program narration documented in the [Capo primary follow-up](mythic-capo-primary-followup-2026-12-01.md).

## Evidence and implementation boundary

This memo preserves the coordinator's actual fresh reading scope, the missing Russian-article victory clause and the explicit choice used to supply a bounded app profile. It does not change the baseline, historical review bundles, questionnaire, release catalog or release manifest. No original source text beyond the locator heading, card art, credentials or full transcript is bundled. A source-backed manual adaptation is not an official translation, publisher approval, complete universal Russian ruleset or automatic engine certification.

No physical-device or human playtest result is asserted. Product integration, tests, commit, push and any verified site update belong to the root integrator. This child made no commit, push or deployment.
