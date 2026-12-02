# Plotkin base Werewolf source review, 2026-12-02

This review supplies an original practical guide and a manual application profile. It makes no full-release commitment, publisher endorsement, balance claim, human-study pass or automatic-execution claim. The older research identity `ww_plotkin`, candidate `plotkin-werewolf-web-observed-2026-11-23` and questionnaire identities are unchanged.

## Primary access and edition boundary

Primary source: Andrew Plotkin, [Werewolf](https://eblong.com/zarf/werewolf.html), observed on 2026-12-02. Root recorded the source check at `2026-12-02T18:22:56.000Z` using the actual UTC clock; the attached source records use that timestamp rather than invented midnight. The visible footer reports February 14, 2010 as the last update. The page gives no numbered edition. App profile `plotkin-werewolf-base@1.0.0` uses an application version, not a claimed publisher edition.

The root integrator actually read the complete rendered base text in the in-session browser, tab 70. The read began at the setup instructions and ended immediately before Possible Variations. It included the base anchors `#setup`, `#daynight`, `#winning`, `#clarification` and `#technotes`. The guide author received the source observations through that primary reader and checked them against the existing dossier and question records. The guide will receive a second comparison by the primary reader before integration.

The guide author's own in-session browser was unavailable: creating an `iab` tab returned an unavailable-browser result and the supported inventory had no browser entries. No desktop browser, HTTP downloader or alternative browser automation was used. No raw HTML, rendered-text export, source-byte hash or complete-video viewing claim is made. This is evidence of a rendered-page reading, not a frozen copy of the remote document.

Possible Variations and subsequent historical material are outside this rules profile. The suggested third Werewolf at a larger group size, first night without a victim, an alpha or rules from another publisher must not enter the base definition. Prior readings of those separate variations remain historical evidence, not additional base rules.

## Rule specification and exact locators

All twelve `PLB-*` records are locators or implementation references, not twelve independent sources. `PLB-01` through `PLB-11` refer to the one page or to the limits of this scoped reading. `PLB-12` is explicitly project-authored application guidance.

| Reference | Locator                                                                                                   | Scoped rule or boundary                                                                                                                                                                                                                     |
| --------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PLB-01    | Base text through Technical Notes, before `#variations`; visible footer                                   | Base web rules only; last update 2010-02-14, no numbered edition.                                                                                                                                                                           |
| PLB-02    | `#setup`, group and cards; `#technotes`, odd group count                                                  | The total includes a nonplaying moderator. Minimum seven people means six dealt players. Exactly two Werewolves, one Seer and remaining Villagers. Nine or eleven total people are recommendations.                                         |
| PLB-03    | `#setup`, secret deal; `#daynight`, first Werewolf wake; `#clarification`, living cards and spoken claims | Hidden own cards; Werewolves recognize each other at night; a living player may make a spoken claim but cannot prove it by exposing a card.                                                                                                 |
| PLB-04    | `#daynight`, Werewolf wake before Seer                                                                    | One shared silent victim choice, including a lone surviving Werewolf on later nights. No separate kill for each Werewolf.                                                                                                                   |
| PLB-05    | `#daynight`, Seer wake between Werewolf choice and dawn                                                   | Seer selects another player and receives a private Werewolf yes/no signal. A chosen Seer still receives that night's inquiry because death occurs at dawn. A dead Seer has no later wake.                                                   |
| PLB-06    | `#daynight`, dawn victim; `#clarification`, revealed card                                                 | Victim is announced and eliminated at dawn, then the card is revealed. Selection does not mean immediate death before the Seer wake.                                                                                                        |
| PLB-07    | `#daynight`, living discussion and majority                                                               | Eliminate immediately when a majority supports one person, then reveal the card. The denominator is the living participants; a plurality is insufficient. Four of six and three of five are arithmetic consequences.                        |
| PLB-08    | `#daynight`, death silence; `#clarification`; `#technotes`, dead comments                                 | No last speech or further talk, voting, night decisions or correcting false statements after elimination.                                                                                                                                   |
| PLB-09    | `#winning`                                                                                                | Humans win when both Werewolves are dead. Werewolves win at equality of living Werewolves and Humans, illustrated by two versus two or one versus one. No unsupported greater-than-or-equal predicate or individual survivor rule is added. |
| PLB-10    | Scoped inspection of all base sections above                                                              | Self-vote, formal abstention, bounded revotes, deadlock termination and Werewolf non-agreement have no explicit procedure in the reviewed base text. This is an evidence limit, not an author ruling that they are permitted or prohibited. |
| PLB-11    | `#technotes`                                                                                              | Covering noise, consistent role-first prompts, facing the center, neutral moderator conduct and silence from eliminated players.                                                                                                            |
| PLB-12    | Application mapping below                                                                                 | Manual app operations preserve the source order without pretending the engine automatically resolves unsupported ballot or joint-actor procedures.                                                                                          |

## Definition and guide admission

The new manual definition is owned separately in `src/data/plotkin-werewolf.ts`. Its agreed ID is `plotkin-werewolf-base`, family `plotkin-werewolf`, application version `1.0.0`. It starts with night, alternates night/day and carries no action-intent abilities, configured ballot or automatic win rule. This prevents duplicate per-Werewolf kills, premature Seer death, fabricated passing and a guessed equality policy.

The original FA/EN guide is `src/data/guides/plotkin-base-guide.ts`, exported as `plotkinBaseGuide`. Its source records are `plotkinBaseSources`. The guide uses the optional versioned `ScenarioGuideV1` contract with plain localized text and valid source references. It is attached to the exact scenario snapshot rather than fetched from a mutable catalog during play. It has thirteen sections, including a complete worked sequence and explicit source gaps.

The six, eight and ten dealt-player presets contain two Werewolves, one Seer and three, five or seven ordinary Villagers. Their total human group sizes are seven, nine and eleven with the moderator. These presets preserve the source composition and do not certify fairness or measured balance. Other base compositions require at least six dealt players with the same two Werewolves and one Seer; platform safety ceilings are not source rules.

A practical guide can faithfully explain the complete reviewed base text while identifying its undefined inputs. That does not make the original text a total algorithm for every ballot, missing decision or manually corrected state. The manual profile is the deliberate supported boundary. It must not acquire an automatic badge through schema success or tests of generic primitives.

## Application mapping

The moderator is not entered as a dealt player. The app deals only player cards; the source's alternative card-selected moderator is a physical setup option rather than an extra in-app player. Private reveal remains one card at a time.

Night has one joint Werewolf choice, followed by the Seer inquiry and only then dawn. The moderator may keep the chosen victim in a private note, physically answer the Seer with the source's silent signal and record one manual elimination ruling at dawn. The night remains unresolved until that sequence finishes. No automatic per-Werewolf intent or Seer observation is created by this profile. A selected Seer acts before being marked eliminated.

The public board does not automatically copy hidden roles. The moderator reveals the eliminated card physically or explicitly announces its role. The host must not publish a living role, the unrevealed victim choice or the Seer's answer. A general public announcement is a separate conscious disclosure, not permission to expose the full role allocation.

During day, the moderator observes the actual majority and records the resulting elimination and phase resolution. Basic vote records do not adjudicate this profile. No configured opening/closing ballot, self-vote rule, abstention policy, runoff limit or day-ending no-selection result is invented. Without the required consensus, the source result is not established. An explicit local convention must remain distinguishable from the base profile.

Victory is a reasoned manual team outcome using the source's exact conditions. Phase resolution and public announcement remain separate from final confirmation. An unusual state outside ordinary single eliminations requires an explicit ruling, not a newly attributed base rule. Backup and origin-migration advice is project guidance, not content attributed to Plotkin.

## Independent expected facts for the definition owner

These expectations derive from the source observations and arithmetic, not from the reducer's output. They are test inputs for the separate definition owner, not claims that tests have already passed.

1. A six-player preset has exactly two Werewolves, one Seer and three Villagers, plus a moderator outside the roster. Eight and ten players add only ordinary Villagers.
2. Starting play enters night. The wake guide orders Werewolves before Seer. It does not give each Werewolf a separate attack form.
3. A selected Seer receives the current inquiry before the dawn elimination. A Seer killed on an earlier day is skipped on the next night.
4. With six living players, three matching votes do not form a majority; four do. With five living players, three form a majority. No vote count automatically eliminates in the manual definition.
5. A declared death reveals that one card and ends that player's speech/participation immediately. A living Seer may verbally claim the role without showing the card.
6. Two living Werewolves against two Humans, or one against one, meet the stated Werewolf win condition. Zero Werewolves meets the stated Human condition. No rule-based engine outcome is fabricated because this definition has no automatic win rules.
7. In the worked eight-player sequence, after one ordinary Human dies, then one Werewolf, then the Seer: seven, six and five players remain, with counts two/five, one/five and one/four. A final three-vote majority for the last Werewolf produces the Human end condition.
8. Package export/import, saved snapshot replay, guide source references, plain/encrypted Backup and the public allowlist must preserve this manual scope and the exact attached bilingual guide. Their actual results belong in integration evidence after execution.

## Stable question disposition

Question 156, `EN-PLOTKIN-Q01`, remains partial. A living-player majority is supported; self-voting, formal abstention and a terminal procedure for no-majority/deadlock remain unspecified. No random elimination, plurality win or imported runoff rule closes the question.

Question 157, `EN-PLOTKIN-Q02`, remains partial. A joint victim choice and another-player Seer query are supported. The base text still does not define voluntary attack omission, a no-consensus outcome or optional Seer passing. An alpha from a separately described written variation does not answer the base question.

The older catalog blockers `Q28` and `Q34` remain historical candidate references. This work preserves the current exact questionnaire mapping to numbers 156/157 instead of renumbering it. No shared ledger or generated catalog is overwritten, and no new research-update JSON is needed to repeat an unchanged partial status.

## Rights and pending review

The guide restates mechanics in original English and Persian wording. It embeds no publisher artwork or copied rulebook text. Source attribution and links remain available. Public accessibility of the page is not treated as a redistribution license for its prose or images.

Root compared the full bilingual guide with the actually observed base text, including the eliminated-player and exact-equality passages, and accepted its source fidelity and explicit manual boundary. The definition owner passed 18 scoped tests, including exact compositions, manual lifecycle, private/public projections, journal replay, two-connection CAS and encrypted gzip restore/reopen with the guide and no scenario-library record. Root's five-file integration run passed 62 tests, including fresh Setup selection and guide propagation. Browser and final combined results belong in the integration record. Real moderator/device studies and full-release gates remain pending; these checks do not mark them passed.
