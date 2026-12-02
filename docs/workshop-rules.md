# Moderator Workshop

**ID:** `moderator-workshop` · **Version:** `1.0.0` · **Authored:** 2026-11-23.

These are original project teaching rules, not Classic, a third-party creator's edition or a researched publisher scenario. They teach vote recording, explicit passes, ordered effects, privacy and result review. Compositions make no balance, tournament or statistical-quality claim. Changing a rule creates a new custom version/composition.

## Execution boundary

Only resolution of submitted **night actions** is automatic. The moderator chooses/collects targets and decisions, adjudicates the day ballot, records day elimination and confirms the final result. A win evaluation after complete phase resolution is a proposal, not automatic finish/publication. The correct label is **Project teaching scenario; sequential night resolution, manual day**. `execution: assisted` conveys no officialness, research certification, balance or support for every scenario.

<a id="mw-01"></a>

## MW-01: Setup and initial knowledge

Each player has one seat and one secret role, and starts alive. Show only that player's own role/team. There is no collective Mafia introduction or introductory night; knowing one's Mafia role does not identify teammates. Begin with day and alternate day/night while continuation is legal. The moderator is not a voting player.

This version requires exactly one Attacker and one Investigator. Citizen and idle Mafia Member may have repeated or zero copies. These are exercise-specific composition restrictions, not a universal engine maximum. Other custom sizes must retain the two singleton active roles. There are no center cards, independent roles or reserve cards.

<a id="mw-02"></a>

## MW-02: Roles and teams

| ID             | Name         | Team       | Special action                                 |
| -------------- | ------------ | ---------- | ---------------------------------------------- |
| `attacker`     | Attacker     | `mafia`    | One attack choice or pass each night           |
| `mafia`        | Mafia Member | `mafia`    | No night action; day speaking/voting           |
| `investigator` | Investigator | `citizens` | One team observation choice or pass each night |
| `citizen`      | Citizen      | `citizens` | No night action; day speaking/voting           |

Mafia Member never inherits the eliminated Attacker's ability. Investigation reports the target's actual team, not role. There is no investigation camouflage, protection, block, revival, conversion, item or inherited action. Elimination does not change role/team. Eliminated players no longer speak, vote or act. The engine's rights flags are separate; living status is also required for voting/action.

<a id="mw-03"></a>

## MW-03: Manual day and ballot

Living players speak once in seat-number order, at most 45 seconds each, and may pass. There are no challenges, separate defenses or out-of-turn speeches. The moderator manages turns/time. Role claims and lies are allowed; showing private cards/screens is not.

After speeches, the moderator freezes the living-player count for that ballot. Every living voter has exactly one final choice: another living player or abstention (`targetId: null`). Choices are simultaneous even if entered sequentially. Self-votes and votes for eliminated players must be corrected before acceptance. An absent vote record is not an abstention. The moderator may fix an input mistake before final acceptance.

Eliminate only with an **absolute majority of all players alive when the ballot opens**, more than half, `floor(living / 2) + 1`. Abstentions stay in the denominator. Without that threshold, including a tied top count, nobody is eliminated; there is no second ballot. Two players cannot tie with absolute majorities when each voter has only one vote.

The moderator records the count/result and reason in a manual ruling: one `set-status: eliminated` for a majority, otherwise an empty effect list. The ruling must set `resolvesPhase: true`. Vote records alone eliminate nobody. The engine's basic `record-vote` does not adjudicate every rule in this section. Review and announce the day result before advancing to night.

<a id="mw-04"></a>

## MW-04: Night actions

`mafia-kill`: a living Attacker selects one other living player or explicitly passes. A valid attack eliminates that player. **Friendly fire is allowed** by these teaching rules. Self-targeting is forbidden.

`observe-team`: a living Investigator selects one other living player or explicitly passes. A valid choice creates a private observation of that target's team at that exact moment. Self-investigation is forbidden; the observation does not report a role.

<a id="mw-05"></a>

## MW-05: Order and actor eligibility

Wake/collection guidance is Attacker, then Investigator. The explicit effect order is also attack, then investigation. Submission order, seat and player ID do not change this precedence. Collect every required decision before one night-resolution command; do not disclose intermediate results.

Immediately before each action, recheck actor life, action rights and ability ownership. An Investigator killed by the preceding attack cannot investigate, even with an earlier accepted choice. This exercise has no simultaneous posthumous shot/observation. Prior choice and entitlement at execution are distinct.

<a id="mw-06"></a>

## MW-06: Targets, repetition and use accounting

An act decision has exactly one unique, existing, non-self target. Check target life and targeting rights at submission and immediately before that action (`recheck: both`). If an earlier attack eliminated the investigation target, invalidate the whole investigation without retargeting or an observation. The earlier valid attack remains in the complete night result; a known invalid action is not a technical failure of the entire transaction.

Repeated targets on later nights are allowed if still alive/eligible. Each holder has one decision per night. There is no lifetime cap (`maxUses: null`). Increment uses only for a successful effect (`consumeOn: success`), an actual elimination or created observation. Blocked/invalid actions do not consume success. Target history records accepted choices, not proof of success.

<a id="mw-07"></a>

## MW-07: Explicit passes and missing decisions

Every living eligible night actor must explicitly act or pass. A pass has no targets, use charge or target history. A missing decision is not a pass and prevents automatic resolution. Idle roles and eliminated holders need no night decision. Before resolution, correct a pending choice by removing it and recording a new one. One player/ability cannot have two decisions in the same night.

<a id="mw-08"></a>

## MW-08: Atomic resolution and privacy

Preview does not mutate game state. Full night resolution is one atomic domain command. Missing decisions, unsupported abilities, ambiguous order or processing failure cannot commit partial elimination, observations or consumption. The app must atomically persist an accepted result; engine acceptance alone is not durable-save evidence.

After saving, the moderator reviews the result. Show an observation only to its recipient after a separate saved disclosure. Public announcements contain allowed life statuses and appropriate text, without automatic role/team/observation disclosure. Day/night elimination does not reveal a role. A correction after disclosure preserves the audit trail and the fact that the earlier information was delivered.

<a id="mw-09"></a>

## MW-09: Victory and finishing

Request win evaluation explicitly at checkpoint `manual`, **only after the current phase is fully resolved**. Every predicate includes `phase-resolved: true`. There is no after-elimination or automatic mid-night win check in this exercise. A provisional elimination during an unfinished phase does not authorize a rule-based finish.

1. Citizens win if at least one Citizen-team player is alive and no Mafia player is alive; priority **100**.
2. Mafia wins if at least one Mafia player is alive and living Mafia count is at least living Citizen count; priority **50**.
3. Otherwise continue, except the abnormal all-dead case: neither team wins and the moderator records a reasoned manual `no-winner` finish.

Team victory includes eliminated teammates. Record team IDs without inventing a separate individual-winner list. Do not advance after a win or the all-dead terminal case. Evaluation alone does not change lifecycle; explicit finish confirms and publishes the result.

<a id="mw-10"></a>

## MW-10: Priority and conflicts

The two fixed team conditions are mutually exclusive. If a custom revision overlaps rules, consider only the highest numeric priority. Incompatible wins at that same priority require a reasoned ruling, never silent first-rule selection. `allowShared: false`; shared victory is not defined. A custom condition/priority change does not inherit version 1.0.0's tests.

<a id="mw-11"></a>

## MW-11: Exercise compositions

|   Exercise | Attacker | Mafia Member | Investigator | Citizen |
| ---------: | -------: | -----------: | -----------: | ------: |
|  4 players |        1 |            0 |            1 |       2 |
|  7 players |        1 |            1 |            1 |       4 |
| 10 players |        1 |            2 |            1 |       6 |

These are three interface/rule exercise sizes, not balance recommendations. To practice night, the group may openly rehearse a first-day ballot without a majority; never secretly change real votes. Other personal sizes retain singleton Attacker/Investigator restrictions.

<a id="mw-12"></a>

## MW-12: Independent acceptance examples

These expectations were specified from the rules before scenario/test data. Do not obtain expected output from the reducer or evaluate the same predicate as the test oracle.

| ID  | Situation and choices                                           | Independent expectation                                                                         |
| --- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| T01 | Investigation submitted before an attack targeting its actor    | Attack runs first; Investigator eliminated; zero observations and successful investigation uses |
| T02 | Attack and investigation share one living target                | Target eliminated; investigation invalid; no team fact created                                  |
| T03 | Attack targets Citizen; investigation targets idle Mafia Member | Citizen eliminated; private Mafia-team observation; input order changes nothing                 |
| T04 | Both actors pass                                                | No elimination/observation/use; night resolved                                                  |
| T05 | Only Attacker has a decision                                    | Resolution refused; no partial effects or new revision                                          |
| T06 | Self, unknown, eliminated or multiple target selection          | Submission refused; state/resources unchanged                                                   |
| T07 | Winning counts while phase unfinished                           | No rule win; basis:rule finish refused or unresolved                                            |
| T08 | Resolved phase, no Mafia and at least one living Citizen        | Citizen win proposal, no automatic finish                                                       |
| T09 | Resolved phase, equal positive living team counts               | Mafia win proposal; after-elimination still has no result                                       |
| T10 | Majority vote records without a ruling                          | Votes remain data; no automatic elimination                                                     |
| T11 | Valid recorded events replayed in order                         | Exact state, observations and final outcome reconstructed                                       |
| T12 | Stored observation or event result tampered                     | Replay rejects mismatch                                                                         |

Success supports this authored exercise and these cases. It certifies no published Mafia/Werewolf scenario, balance, mobile usability or storage durability.

<a id="mw-13"></a>

## MW-13: Version pinning, replay and references

Saved games embed this exact definition/version. Catalog updates cannot change live rules. Replay uses recorded commands/events and the pinned scenario, rejecting inconsistent results; it never guesses roles/results/observations from a newer catalog. Every `ruleRefs` entry points to `MW-01` through `MW-13` here. Provenance is `project-reference`, with no external URL or invented external authority.
