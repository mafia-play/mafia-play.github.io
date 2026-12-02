# Looney Labs base Werewolf guide and source review

Review date: 2026-12-02. Original research ID: `ayaw_looney`. Candidate: `ayaw-looney-english-pdf-8bcdfcfd56f8`. This work adds an original FA/EN practical guide for an explicitly bounded manual app adaptation. It changes no original questionnaire text or status, shared review bundle, release commitment or publisher-support claim.

## Fresh primary access

The root integrator opened the [official rules page](https://www.looneylabs.com/lit/rules/are-you-werewolf-rules) in the in-session browser, tab 77. The page explicitly linked the [English rule sheet](https://www.looneylabs.com/sites/default/files/literature/AYAW-Rules.pdf). The supported page-asset download produced a fresh local PDF outside the repository:

`C:/Users/imanm/AppData/Local/Temp/browser-use/assets/1ee0f7e9-52bb-4937-a269-d1382c7c6bd7/58d2f85574806ffb.pdf`

The project-folder consolidation later on 2026-12-02 moved that same file to `.local-work/sources/browser-assets/looney-fresh-2026-12-02/58d2f85574806ffb.pdf`, the cached copy to `.local-work/research-tmp/verification-091-178/AYAW-Rules.pdf` and the rendered images to `.local-work/review-probes/looney-source-review/`. The original paths below record where the source was read, not current external storage. Relocation verified the source bytes against their existing hashes; PDFs and renders remain ignored inside the project folder. See the [folder record](../../quality/project-files-2026-12-02.md).

The guide author independently hashed the fresh file, compared it byte for byte with the cached primary and rendered both pages with Poppler. Both complete fresh pages were visually read, including all columns, the moderator script, recommendations, play-style descriptions and colophon. The root integrator then independently read both complete fresh rendered pages before approving this guide scope. No desktop browser was used. The child in-session browser inventory had no available browsers; page and FAQ observations were relayed by the root reader, while PDF bytes and images were read directly by the guide author.

| Property                         | Observed result                                                             |
| -------------------------------- | --------------------------------------------------------------------------- |
| Fresh and cached SHA-256         | `8bcdfcfd56f84b05ede81b21625a9350682c55f75128b8187083f61d6e4e6d26`          |
| Size                             | 1,468,491 bytes                                                             |
| Pages                            | 2                                                                           |
| Existing cached file             | `research-tmp/verification-091-178/AYAW-Rules.pdf`, outside the Git project |
| Text extraction from cached file | Zero characters on each page; no OCR claim                                  |
| Source-check recording time      | Actual UTC clock reading `2026-12-02T19:18:05.000Z`                         |
| Printed copyright                | 2001 to 2012, not an official rules-revision date                           |
| Official numbered edition        | Not printed on the inspected pages                                          |

The outside rendered images are `review-probes/looney-source-review/ayaw-fresh-1.png` and `ayaw-fresh-2.png`. A separate 6000-pixel-scale page-two footer crop, `fresh-footer-large.png` in the same outside directory, was visually checked and clearly reads the 2001 to 2012 copyright span. That copyright year is omitted from the product guide because it does not establish a rules edition. Earlier cached renders are separate; the fresh-file identity was checked rather than assumed. PDF bytes and source artwork are not added to Git or the runtime bundle.

Root also read the complete current body of [FAQ 1048](https://faq.looneylabs.com/question/1048) in the in-session browser. It supports a Seer's freedom to speak about identity/information and the rule that a Seer who died cannot be among the winners. The current body has no separate doomed-Seer timing clause or visible publication/revision date. The timing conclusion below is attributed to the PDF script sequence, not to that FAQ. No fresh product-page count value, translation, advanced Werewolf page, video or audio was reviewed in this pass.

## Exact rule and source mapping

`LWB-01` through `LWB-12` are locator records, not twelve independent primary sources. The primary rule content comes from the two-page rule sheet and current FAQ; the official landing page establishes the download chain. `LWB-12` is explicitly project-authored scope and application guidance.

| Ref    | Exact location                                                          | Established fact or limit                                                                                                                                                                                                   |
| ------ | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LWB-01 | Official rules landing page; PDF p2 colophon                            | Publisher link, artifact identity and attribution. No numbered rules edition follows from copyright, filename or metadata.                                                                                                  |
| LWB-02 | PDF p1, introduction, Number of Players and Setup; p2, Three Werewolves | Two Werewolves, one Seer and remaining Villagers; separate moderator duty. Printed range is 7 to 16. The third-Werewolf recommendation uses a group above fourteen. Neither passage explicitly resolves moderator counting. |
| LWB-03 | PDF p1, Setup and first Summary bullet                                  | Random secret allocation, spoken claims and keeping cards hidden until death.                                                                                                                                               |
| LWB-04 | PDF p1, night Summary bullet and opening Moderator's Script             | Werewolves silently agree on one Village victim, signal that player and receive silent moderator confirmation.                                                                                                              |
| LWB-05 | PDF p1, night Summary and middle Moderator's Script                     | Seer investigates another player after the Werewolves. Thumbs up means Werewolf; thumbs down means otherwise. The Seer then closes their eyes.                                                                              |
| LWB-06 | PDF p1, end of Moderator's Script                                       | Dawn follows the Seer inquiry. The victim is indicated, reveals the card and becomes silent. A targeted Seer therefore receives the inquiry before dawn death under this script sequence.                                   |
| LWB-07 | PDF p1, How to Play, Day and Summary                                    | Majority agreement eliminates one player, who reveals the card and stays silent. No total input/counting protocol or exact denominator is printed.                                                                          |
| LWB-08 | PDF p1, Day, Nothing Means Nothing and final script paragraph           | Eliminated players stay silent for the remainder of play; the text asks those unable to do so to leave the room.                                                                                                            |
| LWB-09 | PDF p1, Summary ending clauses and How to Play, Game Over               | Village ending at zero Werewolves; Werewolf ending at equality with other survivors; open overrun kills remaining Villagers; surviving players win.                                                                         |
| LWB-10 | PDF p2, Recommendations and Types of Hunters                            | First-night-no-kill, covering noise, third Werewolf, odd headcount, blank cards, timed days and a recommendation against combining copies. Detective/Avenger are player styles, not added role cards.                       |
| LWB-11 | Current FAQ 1048 body, read by root in-session                          | Seer may speak freely but must survive to be a winner. This page does not independently state the doomed-Seer timing claim.                                                                                                 |
| LWB-12 | Application mapping below                                               | Local 7 through 13 dealt-player scope, arithmetic examples and manual app recording. These are not publisher preset tables or an automatic rules contract.                                                                  |

The night script is a sequence, not a generic immediate-elimination engine graph. In particular, applying a Werewolf kill before the Seer wake would change this source's practical flow. One collective choice must not become one attack per Werewolf.

## Bounded app profile and count proof

Root approved `looney-werewolf-base@1.0.0`, family `looney-werewolf`, as an application version of a deliberately restricted manual adaptation. The definition owner maintains `src/data/looney-werewolf.ts`; the guide lives in `src/data/guides/looney-werewolf-guide.ts`, exported as `looneyWerewolfGuide` with `looneyWerewolfSources`.

Exactly 7 through 13 players receive cards, with one moderator outside the roster. Each deck has two Werewolves, one Seer and `dealt players - 3` ordinary Villagers. Thus there are 4 through 10 ordinary Villagers. This is a chosen safe subset, not the source's asserted complete minimum/maximum.

If the printed range excludes the moderator, all selected dealt counts 7 through 13 are inside 7 through 16. If it includes the moderator, all selected total counts 8 through 14 are also inside 7 through 16. The maximum is never above fourteen under either reading, so the third-Werewolf recommendation is not triggered. This arithmetic does not resolve the original count ambiguity.

The app example presets for 7, 9 and 11 dealt players contain 4, 6 and 8 ordinary Villagers and require 8, 10 and 12 people including the moderator. They are authored examples, not a publisher table, an interpretation of the ambiguous odd-count recommendation or a balance claim. All seven integer counts in the selected 7 through 13 range are covered; there are not thirteen distinct admitted counts.

The definition has manual night and day, no per-Werewolf abilities, no automatic Seer observation, no configured ballot and no automatic victory predicate. First-night-no-kill, timed days, third Werewolf, blank-card roles and external advanced variants remain excluded. User-created variants must be separately identified; this work does not silently select them.

## Application mapping

The moderator is chosen separately before app allocation and receives no player card. The PDF's alternative moderator-card distribution remains a physical setup method, not a dummy player or extra app role.

At night the moderator privately records one shared victim, answers the Seer physically with the printed hand signal, then records the dawn elimination and phase resolution through a manual ruling. The selected victim is not marked dead before the Seer inquiry. Public announcement and any explicit revelation of that one eliminated role follow separately. This profile creates no automatic observation or implicit public role leak.

During day the moderator follows actual majority agreement, records one elimination and resolves the phase. No precise denominator, self-vote rule, abstention option, nomination stage or ordinary deadlock result is fabricated. Any needed procedure must be openly recorded as a local convention. The separate timed-day recommendation does provide a no-elimination night transition after an alarm, but that option is not active in this bounded definition.

At zero Werewolves, record Village as the winning side and explicitly select only surviving Village players as individual winners. The existing statistics contract keeps winning-team membership and explicit personal wins separate. A dead Seer or dead Villager is excluded from the personal list even though the Village side won.

At Werewolf equality, record the triggering counts before changing the terminal position. The source explicitly describes an open overrun that kills the remaining Villagers. Before announcement, a second reasoned manual ruling records those remaining Human eliminations; if already announced, use the documented correction path. Then record the Werewolf side and only its surviving members as individual winners. A dead Werewolf remains excluded. This is a manual recording of the printed ending, not a new automatic mass-elimination power.

The distinction matters: leaving living Humans in the terminal state while declaring all survivors winners would contradict the overrun sequence. Conversely, naming the winning team without the explicit survivor list would not record this edition's personal eligibility. Manual team and individual fields preserve both facts without a new schema or guessed rule.

## Independent examples and expected facts

These are original examples derived from the observed rules. They are not copied publisher scenarios, reducer-generated oracles, executed human sessions or completed Golden certification.

1. **Count scope:** for seven dealt players, the deck is two Werewolves, one Seer and four Villagers, plus the moderator. Six dealt players and fourteen dealt players are outside this app adaptation; that is not an assertion that the publisher forbids those groups.
2. **Night timing:** if the Werewolves select the Seer, give that night's inquiry before the dawn death. The FAQ is not the evidence for this timing; the PDF script order is.
3. **Village finish:** seven dealt players A/B Werewolves, C Seer, D/E/F/G Villagers. Night kills C; day majority eliminates A; next night kills D; next day majority eliminates B. Final survivors E/F/G are individual winners; C/D are not. Village is the winning side.
4. **Werewolf overrun:** with the same start, night kills C, day eliminates D, next night kills E. Living counts are now two Werewolves and two Villagers. F/G are killed openly in the terminal overrun; only A/B are survivors and individual winners. Do not start another day.
5. **One-Werewolf equality:** with one Werewolf and one Human remaining after an ordinary elimination, the ending is triggered at equality. The final Human is overrun; only the living Werewolf is a personal winner. A previously dead partner is excluded.
6. **No guessed voting result:** manual vote records, a plurality or a tie cannot independently close the phase in this profile. The source's incomplete ballot details remain explicit.
7. **Compatibility obligations:** guide and source records must survive ordinary export/import, snapshot pinning, replay and plain/encrypted Backup. Public projection must not gain private notes, the night target or Seer information. Actual test results belong to separate implementation evidence after execution.

## Preserved question identities and edition limits

The existing questionnaire map remains authoritative. No status or wording is changed here:

| Original number | Stable ID   | Existing review state and present boundary                                                                                                                                                                      |
| --------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 165             | EN-AYAW-O01 | Partial. Moderator counting in 7 to 16 and the above-fourteen threshold remains unspecified; the bounded subset avoids the ambiguity rather than closing it.                                                    |
| 166             | EN-AYAW-O02 | Partial. Majority is printed; denominator, self-vote, abstention, nomination and ordinary deadlock procedure remain incomplete. Timed-day advice applies only to its separate option.                           |
| 167             | EN-AYAW-O03 | Partial. One Village victim is jointly chosen. No full pass, non-agreement or unusual-target procedure is added.                                                                                                |
| 168             | EN-AYAW-O04 | Existing verified profile-scoped answer retained. PDF sequence supports inquiry before dawn; PDF/FAQ support surviving winners. Simultaneous last-member eliminations are outside the ordinary one-victim flow. |
| 169             | EN-AYAW-O05 | Existing verified artifact-scoped answer retained. The file is pinned and its copyright is visible; official printing/revision number and date are not supplied.                                                |

The old dossier `research/dossiers/ayaw-looney-base.json` remains historical. Its older source-state and timing uncertainty are not silently rewritten. In the current fresh FAQ, survivor eligibility is directly supported, while the inquiry timing is a separate script-derived conclusion. Plotkin, translated rule sheets, One Night and the advanced linked group rules are not substituted for this source.

No new update JSON is needed merely to repeat the same question dispositions. The new practical guide and bounded manual definition are the usable change. Shared ledgers, generated catalog and release commitments are left to root integration without a support promotion inferred from source access.

## Rights and verification boundary

The guide and its two complete worked sequences are original English/Persian writing about mechanics, with source locators. It embeds no publisher artwork, PDF pages or full narration script. Public source access is not a republication license for those assets or prose. The visible copyright and attribution are evidence of identity, not an official translation or publisher endorsement.

Root independently read both complete fresh PDF pages and the current FAQ body. The guide author independently ran all 24 scoped tests in `tests/catalog/looney-werewolf.test.ts` on Node 24.23.0, and the whole-project TypeScript check passed. The definition owner separately reported the same 24 tests and the combined 52 Plotkin/Looney/guide tests passing. Those checks cover the chosen composition, manual lifecycle, survivor-only personal outcomes, terminal overrun, statistics, package transfer, replay and encrypted compressed Backup within their declared test scope. No test result is substituted for the primary-source reading.

Prettier and the two owned files' credential/contact, prohibited-prose and Unicode long-dash scans passed. The product guide has 17 bilingual sections with 12 source references; no shared question ledger or generated research file was edited by this author. Root and a separate reviewer completed the guide/definition/source comparison and found no actionable source drift. The reviewer independently read both fresh pages, verified the hash and examples, and reran all 24 profile tests. [Implementation and browser evidence](../../quality/looney-guide-2026-12-02.md) records the full 1,350-test run, final build, manual overrun and offline encrypted restore with exact scope. Package/schema checks do not establish automatic execution, observed moderator usability, physical-device acceptance or completion of full-release gates. No such pass is asserted here.
