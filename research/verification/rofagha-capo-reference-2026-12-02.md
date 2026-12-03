# Rofagha Capo standalone reference boundary

Review date: 2026-12-02, America/Los_Angeles. This checkpoint adds an original bilingual role reference and bounded worked examples, not a playable or executable Capo definition. Existing scenario `fa_capo`, original questions 42-49 (`CORE-Q025` through `CORE-Q032`), their states and every historical review remain unchanged.

The owned product module is `src/data/guides/rofagha-capo-reference.ts`. It exports `rofaghaCapoReferenceGuide`, `rofaghaCapoReferenceSources` and `rofaghaCapoReferenceEntry`. The entry ID is `rofagha-capo-role-reference`, its support is `source-reference`, and its version is `pdf-1dab1815f052-reference-1`. This is a reference version, not a publisher edition. It has no `ScenarioDefinition`, presets, phases, automatic effects, win rules or start-game route.

## Instructions and existing evidence read first

The current `AGENTS.md`, [approved decisions](../../docs/approved-decisions.md), [implementation plan](../../docs/implementation-plan.md), latest handoff, [Rofagha rulebook memo](rofagha-capo-rulebook-2026-12-02.md), [structured fifth pass](rofagha-capo-rulebook-2026-12-02.json), [Don follow-up](persian-guide-followup-2026-12-02.md) and [fourth-pass narration memo](mythic-capo-primary-followup-2026-12-01.md) were read. ADR-004's manual fallback does not supply missing publisher rules. This standalone reference must not appear as a complete game profile or a completed release commitment.

## Actual source reading in this checkpoint

All twelve cached PDF page images were displayed and visually reread, including the cover, channel introduction, role pages, day-one title and final procedure. The file's byte hash was recalculated and matches the earlier pin:

- File: `.local-work/sources/rofagha-capo-2026-12-02/Rofagha-Capo-2024-10-13.pdf`
- Size: 1,633,096 bytes
- SHA-256: `1dab1815f0523574ef219e5edf3a8127244dc30d7c3da4222d940f3d98330b10`
- Cached visual-reading record: `2026-12-03T06:10:59.000Z`, from the current UTC clock after the page reread. This is not a fresh network download or a publisher revision date.

The public [Drive file](https://drive.google.com/file/d/1STX_BsQ13P-Fbr2qS0K0n8pqNdGDepDm/view) is linked by the description of [Rofagha's video](https://www.youtube.com/watch?v=ZutG6ku6qqU), reached through [Telegram post 629](https://t.me/Rofagha_Kanal/629). The cover credits preparation for Rofagha and design to Don Club. No independent endorsement, numbered printing or redistribution permission follows. The Telegram attachment's bytes were not obtained and were not compared to Drive. A matching advertised filename does not establish byte identity.

The ten-card roster and correct-role-guess outline use only the previously read Rofagha introduction at 00:25-03:20, as recorded in the fifth-pass memo. The root reviewer read those automatic Persian captions in the in-session browser. This child did not newly browse or watch the video, and no new full transcript, video hash or audio verification is claimed. Source `RCR-02` therefore has `accessedAt: null` rather than an invented fresh timestamp.

No child in-session browser tool is available. No desktop browser, shell fetch or paid transcript API was used in this checkpoint. The fresh Instagram material being investigated separately by root is outside this reference.

## Keep the Don lesson separate

The existing cached Don Complex automatic-caption JSON was found at `.local-work/research-first-private/video-LhuB7gyFAaI.json`. Its 221,834 bytes and SHA-256 `0bc85013b757dcf01b4a6372e7c1aebf6983bbc3ba1a635f9fa8f962f6fe478e` match first-pass source `CAPO-EVENT`. The file contains 1,627 segments; storing that full artifact never meant that the full match had been read.

The role passage at 07:57-14:18 and gun passage at 34:20-35:41 were reread locally here. This was cached text, not a fresh download, new native-caption access or audio verification. These passages are used to prevent accidental mixing, not as rules in the new reference:

| Topic                           | Rofagha PDF                                                                                                           | Separate Don 2024 lesson, excluded from this reference                                                                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Poison voters                   | Page 10 excludes only the poisoned recipient.                                                                         | At 13:38-13:54 both Apothecary and recipient are excluded.                                                                                                                          |
| Present Apothecary after voting | Page 10 explicitly gives a final choice after favorable approval; negative/below-threshold branch remains incomplete. | At 12:21-13:54 both favorable and unfavorable recommendations precede Apothecary's final decision.                                                                                  |
| Antidote transfer               | Page 4 says Don exits on day one; it does not itself say gun-only.                                                    | At 08:37-08:54 the transfer specifically follows a day-one Capo-gun exit.                                                                                                           |
| Gun victim's will               | Page 12 states alignment followed by night and does not prescribe a will.                                             | At 35:04-35:18 a will precedes alignment.                                                                                                                                           |
| No-exit gun example             | Page 12 has obligatory plural shots and an unresolved live-first remainder branch.                                    | At 35:20-35:41 either shot may be fired into the air, including a live second shot after a blank first shot, producing no exit. It does not establish permission for two air shots. |

The 2025 [NetFilma narration](https://www.youtube.com/watch?v=96U_uQMmnMQ), its Mafia-shot immunity wording and larger White Show decks are also excluded. Similar names or one matching clause do not make the sources interchangeable.

## Section and source map

All 20 sections have original Persian and English prose. No PDF page, publisher card illustration, full transcript or publisher narration enters Git. Source records `RCR-01` through `RCR-11` have exact locators and form a closed reference set.

| Section ID              | Product topic                                                 | Source locator and boundary                                                                                |
| ----------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `scope`                 | Standalone reference, not full play                           | All 12 PDF pages and the explicitly authored reference boundary.                                           |
| `roster`                | Ten-card Rofagha introduction                                 | Previously read Rofagha captions 00:25-03:20; three Mafia, seven Town, with two plain Citizens.            |
| `private-recording`     | Private moderator notes and separate announcements            | Project advice only; no new ability or disclosure rule.                                                    |
| `don`                   | Team authority, inquiry result, antidote and gun order        | PDF p. 3; recruitment details and succession not filled.                                                   |
| `witch`                 | Town action redirected onto its owner                         | PDF p. 4; day-one antidote transfer wording retained without a gun-only amendment.                         |
| `executioner`           | Rank and one NATO night                                       | PDF p. 5 plus the scoped Rofagha introduction's correct-guess outline; no complete NATO contract imported. |
| `detective-and-suspect` | One inquiry, Don/Suspect exceptions and plain Town            | PDF pp. 6/9; Witch-hit inquiry returns Town; no conversion-time or target-permission table invented.       |
| `blacksmith`            | One save and ordinary self-save exception                     | PDF p. 7; forced self-save does not spend the ordinary allowance.                                          |
| `heir`                  | One anchor and inherited remaining uses                       | PDF p. 8; unqualified immortality is not turned into an all-cause or Mafia-shot-only rule.                 |
| `apothecary`            | One poison, one antidote and self-use                         | PDF p. 10; no protection or effect-priority table inferred.                                                |
| `poison-disclosure`     | Two conditional announcements                                 | PDF p. 10; both recipient-presence checks preserved.                                                       |
| `antidote-vote`         | Target-only exclusion and favorable branch                    | PDF p. 10; literal half plus one, unknown odd rounding and negative/live branch visible.                   |
| `trust-vote`            | Speaking-order trust, highest total, no self-trust            | PDF p. 12; no invented tie-break or majority threshold.                                                    |
| `defenders-and-order`   | Two defenders and midday shot order                           | PDF pp. 3/12; private note is project advice.                                                              |
| `shots-and-exit`        | One live, one blank, at most one air shot, no repeated target | PDF p. 12; no imported will or settled live-first remainder.                                               |
| `day-one-example`       | Non-tied trust and blank-first exercise                       | Project example constrained by p. 12, stopped at entry into night.                                         |
| `antidote-example`      | Even-denominator favorable vote                               | Project example constrained by p. 10; only the explicit favorable branch.                                  |
| `resource-examples`     | Forced self-save and inherited spent use                      | Separate project examples from pp. 7/8, not a simultaneous-effect priority rule.                           |
| `before-full-play`      | Missing complete-table clauses                                | Negative finding from all 12 PDF pages, not an assertion that no further source exists.                    |
| `source-boundary`       | Attribution and separate versions                             | PDF cover and the existing edition-specific evidence.                                                      |

## Authored examples and app boundary

The worked trust example has ten abstract seats, A-J. Its votes are A/B/D/E to C, C/F to D, G to E, H to F, I to G and J to H. This gives C four, D two and four single votes. All ten voters choose another seat; no tie exists. It deliberately illustrates highest total rather than inventing a six-vote threshold. The two defenders are A/B, the specified order is blank then live, and different defenders receive the two shots. B is a plain Citizen in this example. Alignment is announced and the exercise stops at night entry. It asserts neither a team winner nor a rule for the live-first branch.

The antidote example starts with nine people in play, including a present Apothecary distinct from the poisoned recipient. Excluding only that recipient leaves eight voters. Five favorable votes are exactly half plus one. Apothecary still makes the explicit final grant/withhold choice. The example intentionally does not answer the odd-denominator, below-threshold/live-source or shot-collision cases.

The two resource examples are separate positions. A Witch-forced Blacksmith self-save leaves an unused ordinary allowance available; it is not a second save in that night. A Heir inheriting an already-spent Blacksmith self-save receives no new ordinary charge. No simultaneous inheritance/death precedence is introduced.

Structured example data in the reference entry is inert teaching data. The UI must show the entry as a source reference and offer no Start game action from it. It must not add it to `projectScenarios`, execute the examples as a scenario, or grant automatic/source-complete support. A user can consult it alongside separately completed table rules; importing or editing guide text does not make missing rules true.

## What remains before a complete Rofagha game

The ordinary ballot needs its actual eligible voters/candidates, thresholds, denominator/rounding, self/multiple votes, tie and no-candidate rules. Night needs a complete wake and effect order, target legality, failed actions, source/target death and collision behavior. Recruitment needs its complete cost, failure, arrival and lone-Don cases. Team wins need actual conditions, checkpoints and exceptional terminal states. Day-one trust ties, holder departure, live-first remaining shot and no-exit endings remain incomplete. The negative/below-threshold poison vote with Apothecary present, odd denominator and relevant actor-state cases remain incomplete too.

Original Q42 remains version-dependent and Q43-Q49 remain partial. This reference does not close them, rewrite their Persian wording, change the 178-question selection, alter a release catalog or claim full-release acceptance. A fully specified separate table adaptation is still distinct work.

## Strongest next primary evidence requests

The following are requests for actual content, not assertions that the content exists there:

1. [Original Don teaching video](https://www.youtube.com/watch?v=LhuB7gyFAaI): root can inspect its current description, pinned publisher comments and chapters for a direct rule document or explicit ordinary-ballot/victory explanation. The known role and gun windows are already read. The observed rounds at 58:40-1:03:36 and 1:16:59-1:21:05 are not universal threshold or ending declarations. The next useful item is an explicit moderator rule, not another counted hand.
2. [Rofagha video](https://www.youtube.com/watch?v=ZutG6ku6qqU): inspect beyond the already read 00:25-03:20 introduction for a formal later-day ballot, recruitment or victory explanation and its exact caption/audio scope. Its description supplies the currently pinned PDF; obtaining the same file again would not fill absent pages.
3. [Rofagha post 629](https://t.me/Rofagha_Kanal/629) and visible follow-up links: look for a distinct correction, extended rulebook or publisher reply about the missing branches. Do not assume a newer date is an amendment or that Telegram bytes equal Drive bytes.

If browser access remains unavailable to this child, root should save only the newly read source body, exact URL, visible date and precise caption range under `.local-work/` and relay what was actually read. No private contacts, credentials or paid API request is needed.

## Verification and review status

The owned tests check the non-executable boundary, exact source closure and limits, independent role-rule expectations, arithmetic of the authored examples, bilingual sections, schema admission as inert guide data, package preservation and public projection privacy. These are application/data checks, not a physical game or complete publisher-rule oracle.

On Node 24, all 16 new reference tests passed. The scoped Rofagha, Plotkin, Looney and additional One Night guide selection passed 83 tests in four files. The whole-project TypeScript check passed after correcting a readonly assignment in the new test fixture. Prettier, UTF-8/LF, trailing whitespace, authored wording, credential/contact patterns, local links and the PDF byte pin passed. No browser or physical gameplay acceptance is inferred from these checks.

The independent reviewer then viewed all twelve actual pinned PDF pages, verified the same file hash/size, compared all 20 Persian/English sections and 11 source records, and reran the 16 reference tests successfully on Node 24. No actionable source, translation, attribution, arithmetic or scope drift was found. This is bounded source-reference acceptance, not complete Capo certification. The introductory caption roster remains inherited evidence; no independent audio or fresh video read is claimed for that review.

All three owned files are frozen. No production integration, shared ledger, generated research data, release manifest, Git commit, push or deployment is changed by this reviewer.
