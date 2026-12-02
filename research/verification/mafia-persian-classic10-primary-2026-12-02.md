# Mafia Persian ten-player Classic: primary-source follow-up

Review date: 2026-12-02. Candidate: `mafia-persian-classic10-source-observed-2026-11-23`. Research scenario ID: `fa_classic_mp10`. This memo records a fresh, bounded primary reading and the remaining guide requirements. It does not add an executable definition, a complete practical guide, a support upgrade or a release commitment.

## Existing evidence inspected first

The current record is assembled from [the release catalog](../release-catalog.json), the scenario and role rows in `src/data/research.generated.json`, and [the core rules update](../updates/core-rules-2026-11-23.json). There is no separate Classic dossier JSON in `research/dossiers/`. The generated record is an existing research dossier, not an executable scenario.

The original [question map](../user-questionnaire-map-2026-11-23.json) retains questions 21-25, stable IDs `CORE-Q001` through `CORE-Q005`. Baseline Q01 concerns the same voting and effect gaps; baseline Q34 concerns content permissions. Existing `CORE-Q006` already documents the second positive investigation of the Don. It is not reopened as a new unanswered question.

The [first review](../reviews/questions-001-090-2026-12-01.json) and [second review](questions-001-090-2026-12-01.json) were read before the new source check. Their answers and classifications remain unchanged. The release candidate's existing source reference `P01` points to the official channel root. It does not contain a file hash, printing number or complete rulebook pin. The more precise existing post source is `CORE-MP-CLASSIC`, also called `CLASSIC-POST` in the review bundles.

## Actual browser access and source identity

The coordinating reviewer used the in-app browser to read the complete bodies of posts 976 and 974 in [the public channel view before post 993](https://t.me/s/mafia_persian_ch?before=993). This child reviewed the existing records and incorporated the coordinator's scoped source-reading report. It does not claim to have opened those pages in its own browser: no child browser tool was available. No desktop browser, terminal network scraping, transcript service or paid API was used.

| Source                                                                    | Exact publication timestamp observed in the DOM | Scope actually read                                                                                    |
| ------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [Official bot channel, post 976](https://t.me/mafia_persian_ch/976)       | `2025-07-29T06:35:05+00:00`                     | Entire Classic introduction, listed cards, differences from Healer Killer and outgoing links.          |
| [Official bot channel, post 974](https://t.me/mafia_persian_ch/974)       | `2025-07-17T08:43:53+00:00`                     | Entire timing-configuration announcement.                                                              |
| [Official scenario index](https://tgmafia.com/mafia-game/mafia-scenario/) | Visible page publication date: 2023-03-29       | Current index body and its scenario entries, including the distinct Healer Killer section numbered 15. |

The channel presents itself as the official Mafia Persian bot channel, consistent with the existing source attribution. It is a primary implementation-publisher source for that bot's version. This does not establish authorship of every game called Classic or make it a universal Classic rulebook.

The channel UI displayed July 28 for post 976 in the reviewer's local time. The explicit DOM timestamp above is recorded in UTC to avoid silently assigning the local calendar date to the source. Neither the index's 2023 publication label nor this fresh access date proves when each current paragraph was revised.

## Clauses actually established for post 976

The following are short independent paraphrases, located by the corresponding paragraph topic in the post rather than invented line numbers:

| Locator in post 976                | Bounded rule statement                                                                                                                                                           |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ten-card role list                 | Exactly ten players: one Don and two simple Mafia; one Doctor, one Detective and five simple Citizens. These are five role types and ten cards. No Shooter appears in this deck. |
| Difference concerning introduction | This version has no introduction day. The post does not explicitly specify whether the first night is active or define all initial calls.                                        |
| Voting paragraph                   | Both ballots are conducted person by person. The second ballot is optional on the first day and mandatory from the second day. No numeric entry or exit threshold is supplied.   |
| Don investigation paragraph        | The second investigation of the Don is positive. This does not by itself establish how many investigations occur per night, all repeat-target rules or effect ordering.          |
| Status paragraph                   | Players do not request a status inquiry; the moderator announces the red state. No numerical red-state definition is given.                                                      |
| Night victim paragraph             | A night victim has a will. The duration and exact disclosure procedure are not stated.                                                                                           |

The comparison is explicitly with Healer Killer. Rules from that other scenario cannot fill this version's omissions merely because the post explains their differences. A similar Don, Doctor or Detective label in another game also does not establish matching targeting, survival or timing rules.

Post 976 contains no outgoing tutorial or rulebook URL. The observed remaining links are channel attribution and unrelated group-owner contact prose; no contact information is reproduced here. The post promises website explanations later. That statement is evidence of a promise made in the announcement, not proof that a full guide was published or that none exists now.

Post 974 describes configurable timing percentages. It does not define fixed Classic discussion, defense, challenge or will durations. Bot configuration controls are not silently converted into mandatory tabletop rules.

## Focused follow-up and access limits

The reviewer read the official scenario index's current body. Healer Killer appears as a separate section, numbered 15. No exact new Classic ten-player section or rulebook link was identified in that reading. The general index is not a source for unspoken rules of post 976.

One focused Google search was then performed in the same in-app browser:

`site:tgmafia.com "کلاسیک" "نفر به نفر"`

The search reported no exact results and offered broader general index, role and older scenario pages. It did not surface an attributable, exact Classic ten-player rule or tutorial candidate. Those broader pages were not merged into this profile. This is the result of that bounded search, not proof that the publisher has never issued more instructions. No YouTube transcript, video instruction or source audio was read in this follow-up.

## Exact question impact, with classifications preserved

| Original number and stable ID | Existing state retained | What this reading confirms                                                        | What still prevents a complete answer                                                                                                                                                                                            |
| ----------------------------- | ----------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 21, `CORE-Q001`               | `partial`               | Person-by-person ballots; day-one and later second-ballot distinction.            | Defense entry and exit thresholds for each living count; denominator; self-vote; number of candidates each voter may support; ties; zero or one qualified candidate; exact second-ballot procedure.                              |
| 22, `CORE-Q002`               | `partial`               | This exact deck has no Shooter.                                                   | Doctor action if killed the same night; protection scope and consumption; multiple incoming attacks if introduced; order of the Mafia kill, protection and Detective result. A Shooter must not be added to answer the question. |
| 23, `CORE-Q003`               | `partial`               | The second Don investigation is positive.                                         | Doctor self-save allowance, repeat saves, legal targets; Detective per-night allowance, repeat queries and legal targets; exact meaning and timing of the repeated Don investigation.                                            |
| 24, `CORE-Q004`               | `unresolved`            | The moderator announces a red state instead of players requesting a status query. | Numeric red-state condition, team victory definitions, evaluation checkpoints, priority over pending night/day actions and the zero-survivor outcome. Red state is not assumed to mean a parity win.                             |
| 25, `CORE-Q005`               | `partial`               | No introduction day; night wills; separate configurable timer announcement.       | Initial phase and whether its actions are active; wake order; speaking/challenge/defense sequence; timer defaults versus optional settings; will timing, duration and disclosure.                                                |

The five original question numbers, IDs, Persian wordings, review history and classifications are unchanged. This memo adds source dates, a fresh confirmation of the bounded body text, link checks and a precise negative search result. It does not treat those additions as answers to the missing rules.

## Guide and definition decision

The sources support an edition-specific identification note, a ten-card composition and the six bounded special-rule statements above. They do not support a complete practical guide yet, even if all outcomes are entered manually. A moderator would still have to invent who can enter defense, who exits, what Doctor and Detective actions are legal, and when a team wins. Calling that invention manual execution would not make it the publisher's documented version.

Before a complete guide or definition can honestly carry this candidate's identity, obtain primary clauses for:

1. The first phase, night calls, action availability and the repeating day/night sequence.
2. Complete Doctor, Detective, Don and Mafia-team action rules, including targets, limits, repeated actions and authority to select the team kill.
3. Source-death behavior, protection coverage and the order or simultaneity of night effects and information.
4. Both voting stages, thresholds, denominator, eligible voters/candidates, self-voting, multiple votes, ties and empty/single-candidate cases.
5. Discussion, challenges, defense, wills and public role/alignment disclosure, distinguishing fixed rules from configurable time.
6. The red-state formula, team-win conditions, evaluation checkpoints and exceptional final states.

A separate custom tabletop profile could choose and label local answers to those issues under the existing manual fallback. This memo neither chooses those answers nor labels such a profile as official Mafia Persian Classic. No new guide data, scenario definition, generated research data, frozen ledger, support badge or release-catalog entry is written.

Public access also supplies no permission to copy a full publisher rulebook, channel archive, card art or narration. This memo uses original paraphrases and public source locators, with no raw page dump or third-party contact details. Baseline Q34 remains outside the rule-completeness conclusion.

## Local verification

Prettier and UTF-8/LF, trailing-whitespace, authored-prose, credential, contact-pattern and emoji checks passed. All nine Markdown links were checked for a permitted public source URL or an existing local file; the two UTC timestamps and all six referenced `CORE-Q` identifiers were checked. A scoped Git diff confirmed no changes to the release catalog, original question map, core rules update, generated research data or six frozen review bundles.

No gameplay, physical-device or release test is claimed by this source-reading memo. No product code changed. The root integrator owns source review, commit and push; this child made no commit or push.
