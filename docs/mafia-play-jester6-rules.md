# Mafia Play Jester for six

These are two explicit owner-selected table profiles, recorded on December 2, 2026. They use the six-player RoundGangs Jester deck and selected source mechanics, with the table choices below. They are not presented as an official RoundGangs erratum, a rule for every game called Jester or a measured balance claim. Both use manual moderation in Mafia Play.

## Two pinned variants

Choose the variant before dealing, then retain that exact scenario for the whole game. Both definitions have family `mafia-play-jester6` and application version `1.0.0`.

| Scenario ID                   | Jester solo victory                                               | Jester night turn                                                                         |
| ----------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `mafia-play-jester6-night`    | A valid exit vote on the day immediately after a night activation | Two secret smile activations in the game, never on consecutive nights; passing is allowed |
| `mafia-play-jester6-any-vote` | Any valid day-vote exit, including blind day one                  | None; no activation, quota, expiry or wake call                                           |

Both Jesters are always immune to the night shot. This immunity does not need activation and does not itself create a win. Entering defense, a tied vote, an insufficient vote total or a manual removal outside the valid exit ballot is not a qualifying vote exit.

In the night variant, a night-one activation applies only to day two. If Jester does not leave by that day's valid vote, the activation expires, with no carry into day three. Night two cannot activate again. The earliest second and final activation is night three, applying only to day four. A day-one Jester vote exit is ordinary in this variant because no night has occurred.

The any-vote variant deliberately removes the source's activation requirement. Its role card, guide, scenario ID and night wake order differ from the night variant. It is not a preset toggle that can silently change a saved game's rule.

## Source boundary

The [RoundGangs scenario](https://roundgangs.com/fa/games/mafia/scenarios/jester/) supplies a fixed deck, blind opening day, two ordinary speaking rounds without challenges, defense-entry counts and role reveal after each day or night exit. It names target and cover without explaining their procedure, and describes its night list as approximate.

The [Jester role](https://roundgangs.com/fa/games/mafia/roles/jester/) supplies the two nonconsecutive smiles, immediate next-day vote-only solo victory and night immunity. It also says a living Jester blocks parity. This last clause is replaced by the owner's explicit `M = T + J` rule below in both app profiles. The any-vote profile additionally replaces the smile requirement.

The [general Doctor page](https://roundgangs.com/fa/games/mafia/roles/doctor/) describes one protected target against the Mafia shot and expressly varies additional permissions by scenario. It does not establish this profile's two-self-save quota. That quota and the complete target/pass rules below are owner choices.

These three bodies were read in the earlier source review; their cached text was reread on December 2. This implementation adds no fresh browser, video or audio claim. The original unresolved RoundGangs questions 127 through 129 keep their historical identities and source states. Explicit app choices answer how these two table profiles play; they do not manufacture missing publisher text.

## Approved table rules

1. Deal exactly six cards: one Don, one Doctor, three ordinary Town and one Jester. Don alone is Mafia; Doctor and ordinary Town are Town; Jester is independent. A seventh person moderates without a player card or vote. Additional or repeated special roles require a separate rules review.
2. Start with blind day. No night action precedes it. There are two complete ordinary speaking rounds each day, without challenges. Agree on seat order and turn durations before seeing roles.
3. Entry voting counts each candidate separately. Every living player may endorse several different candidates, never themself or the same candidate twice. Entry requires three endorsements with six living players and two with five or fewer. Every qualifying person defends. With no defender, there is no exit and then night, subject to the ending check.
4. Each defender may independently omit either the target speech or support speech. They may choose neither, only one or both. Selected speakers must be living other players; if both slots are filled, use two distinct people. Other defenders may be selected and a person may repeat across different defenses. The order is target criticism, support, then the defender's own speech. Skip a declined or omitted slot. Selection changes no voting right, defender status or immunity. Use pre-agreed durations.
5. After all defenses, every living player, including each defender, makes one simultaneous choice: another defender or abstention. Self-voting is forbidden. The denominator includes all living players, including abstainers and defenders. An exit requires `ceil(N / 2)`: three of six, three of five, two of four or two of three. Only a unique highest total meeting that threshold exits. A tied highest total or no qualifying total means no exit and then night, without a same-day revote.
6. Night calls in the activation variant are Don, Jester, Doctor. In the any-vote variant they are Don, Doctor. Only roles alive at the start of night act. Collect every choice before applying any death; being shot does not cancel a living actor's choice that night. Previously eliminated players do not act.
7. Don may shoot at most one living player, including self, or pass. Doctor may save at most one living player, including Don, Jester or self, or pass. Dead targets are invalid. Repeated other-target saves are allowed. Doctor has two self-saves for the entire game; a self-choice spends one even if Don passes or shoots somebody else. Doctor passing spends none. Uses never reset on refresh or a new round.
8. Resolve the shot at dawn after all choices. A matching Doctor save or Jester's permanent night immunity prevents the exit. A passed Don shot causes no victim. An unprotected self-shot eliminates Don. A day or night exit reveals that player's full role, not just alignment, while living roles and the private ledger remain hidden.
9. Check the selected Jester victory first after a valid exit vote. If it qualifies, Jester is the only winner and the game stops. Otherwise, zero living Mafia gives Town victory even with Jester alive. If Mafia remains and no Town remains, Mafia wins. Otherwise Mafia wins only at exact equality `M = T + J`, where `M` is living Mafia, `T` living Town and `J` living Jester. This is not a general greater-than-or-equal rule. A night result can establish a team ending but cannot create Jester's vote victory.

| Living Mafia | Living Town | Living Jester | Result when no qualifying Jester vote victory has occurred |
| -----------: | ----------: | ------------: | ---------------------------------------------------------- |
|            1 |           1 |             1 | Continue: one is not equal to two                          |
|            1 |           0 |             1 | Mafia wins: one equals one, with no Town remaining         |
|            1 |           1 |             0 | Mafia wins: one equals one                                 |
|            1 |           0 |             0 | Mafia wins under the separately selected no-Town branch    |
|            0 |           3 |             1 | Town wins even though Jester survives                      |

The Standard deck has only one Mafia member. Do not extrapolate this table into new multi-Mafia or multi-Jester compositions. A Custom edit requires explicit review of those new states and remains a separate table choice.

## Worked round

This is an authored teaching sequence, not a publisher preset or a physical test result. A is Don, B Doctor, C/D/E ordinary Town and F Jester.

On day one, A and B enter defense. The exit votes are A to B, B to A, C to A, D to B, E to A and F to B. Totals are A3 and B3. Both reach the six-player threshold of three, but the top tie means no exit.

Night one: A shoots D and B chooses self-protection. B spends one self-save, leaving one, even though the shot targets D. In the night-activation variant F also activates, spending one smile and leaving one; in the any-vote variant F has no night turn. At dawn D exits with the full Ordinary Town role revealed. The remaining counts are one Mafia, three Town and one Jester, so play continues.

On day two B and F defend. Votes are A to F, B to F, C to F, E to B and F to B. Totals are F3 and B2. With five living players, three votes are required, so F exits. F wins alone in the activation variant because the immediately preceding night was activated; F wins alone in the any-vote variant without any activation requirement.

In a separate activation-variant run with no night-one smile, those same day-two votes give an ordinary F exit. One Mafia and three Town remain, so play continues. Do not rewrite the earlier activation after seeing the vote. A separate blind-day ballot of A/B/C/D to F and E/F to B gives F4 and B2: it produces an immediate F solo win only in the any-vote variant, while the activation variant has no previous-night activation.

## Manual application

The exported definitions are `mafiaPlayJester6Night` and `mafiaPlayJester6AnyVote` in `src/data/scenarios/mafia-play-jester6.ts`. They contain separate bilingual guides, exact fixed presets and role-card instructions. Both request manual execution, have no configured automatic abilities, ballot policy or win rules, and start with day before alternating night and day.

The moderator keeps the Doctor use count and, only in the activation variant, smile uses and last activation night in private notes. Store the selected variant before revealing roles. The simple app vote record stores one target per voter and cannot represent all multiple entry endorsements by itself; retain that entry ledger privately. Manual vote totals are counting aids, not automatic validation of these table rules.

After conducting a real phase, save a reasoned manual ruling for the exits or explicit no-exit result, resolve the phase, then separately announce its public result. Announce the full role of an exiting player consciously, without exposing the living roster or private choices. Advance only when no ending condition holds. Record the winning team for a team result; for Jester solo victory select the independent team and Jester player only. Confirm the finish instead of advancing again.

The game snapshot retains the exact scenario ID, guide and decisions. A package import, later library edit or Backup restore must not switch variants, refill uses or replace the saved guide. A disclosed error needs a reasoned correction; hidden history rewriting is not part of play.

## Verification scope

The dedicated tests use literal vote totals, source/owner text distinctions, exact Standard decks, mode-specific guide and role instructions, manual phase and outcome commands, replay, private/public separation, package pinning and encrypted compressed Backup restoration. These checks do not claim automatic adjudication, a physical moderator session, measured balance or full-release acceptance. The owner authorizes these explicit table rules; third-party source records and questionnaire history remain separate.
