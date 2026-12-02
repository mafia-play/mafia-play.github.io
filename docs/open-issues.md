# Open implementation issues

This records unresolved defects and limits. Code and passing tests for part of a capability do not establish its complete release acceptance. Conversely, the manifest's pending status for all 30 capabilities is not a finding that 30 implementations are missing. The [owner-approved public test](public-test-release.md) is now live from source checkpoint `048cbf5`; [its evidence](../quality/public-test-release-2026-12-02.md) leaves full-release conditions open.

## Current release blockers and implementation queue

Generic protection/blocking/redirection, actor order, staged voting, individual winners, deferred entry effects, private item inventory, ability grants/transfers and compressed Backup are implemented and tested within explicit contracts. Simultaneous resolution, weighted/multiple-target voting, item powers and reactive transfers block automatic support only for an actual committed profile that requires them. ADR-004 permits an explicit honest manual fallback; do not invent every possible mechanic as a universal precondition for release.

F21 use-mode flows and F04 pinned manual cross-scenario composition are now implemented, including reviewed legacy setup recovery and distinct source labels. Their device/human acceptance remains pending. Complete source-backed catalog definitions/guides and exact release commitments are still missing. The nonmanual win-checkpoint commit gap is closed by the optional contract and scoped evidence in quality/win-checkpoints-2026-12-01.md. Catalog commitments, source review and actual device/human/cold-offline evidence remain pending. The user confirmed required device/tester availability, which is not a test result. MIT is approved for the user's code/art only; third-party and research-source permissions retain their own scope.

| Priority / ID         | Open work                                                        | Closure criterion and existing evidence                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0-RULES              | Effect precedence, wins and exceptions in researched editions    | Source-backed rulings for the exact edition, complete guide and independent expectations; dependent outcomes remain manual or unsupported until then. The second pass searched every one of the 161 previously incomplete questions. Current 178-question classification: 19 profile-scoped documented, 109 partial, 25 unresolved and 25 version-dependent. Earlier reviews and baseline data remain historical. |
| P1-ENGINE             | Required profile interactions and remaining supported behavior   | Generic guards, redirection, actor order, individual winners, deferred effects, item ledger and grant transfer now have tests and scoped evidence. Do not list these as absent. Reactive transfers, item powers, simultaneous semantics and triggers need implementation only for committed profiles requiring automatic support. F07/F09 acceptance and real-edition checks are not complete.                    |
| P1-VOTING             | Profile-specific voting, defense flow and source acceptance      | Staged single-target voting has explicit eligibility, denominator, threshold, bounded ties, optional final elimination and Builder support. Its custom contract does not replace source-backed Golden Tests or action/voting interaction rules for each committed edition.                                                                                                                                        |
| P1-PRESETS            | Target-device acceptance after Chromium multiple-tab checks      | Favorite application, preserved stale drafts, refused overwrite and explicit revision recovery passed in two tabs and after refresh. Scope and the fixed defect are in quality/continuation-2026-12-01.md.                                                                                                                                                                                                        |
| P1-FINAL-CORRECTION   | Final acceptance after Chromium, replay and statistics           | Earlier outcome remains in journal; private reason is stored and omitted publicly. File restore, replay and statistics retain the corrected outcome. Device and human studies remain separate gates.                                                                                                                                                                                                              |
| P1-RESTORE-UI         | Device matrix after Chromium v1/v2 checks                        | Wrong passphrase, retry, stage, cancellation on leaving and fresh-workspace restore passed. Offline export of three workspaces/four games with 34 events restored, including voting replay. Large-file RAM, actual quota and Safari remain open.                                                                                                                                                                  |
| P1-OFFLINE-MATRIX     | Interrupted installation, cold process, eviction and path checks | Successful update, closing all tabs, opening a new tab with host stopped, main lazy paths, replay, v1/v2 files and research export passed. This does not establish interrupted installation, a fully closed browser/system or physical-device behavior.                                                                                                                                                           |
| P1-RELEASE-EXPERIENCE | Source guides, devices and people                                | Close the actual F04/F06/F13/F21/F23/F27/F28/F30 gaps against the matrix, without inventing new scope.                                                                                                                                                                                                                                                                                                            |
| P2-LOCALIZED-NOTICE   | Fixed and tested                                                 | Current notices, storage errors and connection callbacks use the selected language. Language changes do not recreate the database connection/session.                                                                                                                                                                                                                                                             |

None of these rows closes full-release acceptance. The separate owner instruction authorized the labeled public test. Routine work is covered by existing authority; scope, cost, primary architecture or final commitment changes follow the approval agreement.

The [item evidence](../quality/item-transfers-2026-12-01.md) covers reasoned creation, whole-remainder transfer, consumption and revocation in a private moderator ledger. It does not implement executable item powers or item disclosure cards and does not certify a researched scenario. The [ability evidence](../quality/ability-transfers-2026-12-01.md) covers intake transfer/revocation with preserved uses/history, distinct retained resources and original-source deferred jobs. It does not claim within-phase reaction transfer or real-edition acceptance.

## P1-BACKUP-LARGE: large encrypted files and one game's history

**Status:** Optional compressed v2, v1 import and small offline Chromium UI round trips passed. A roughly 55 MB history passed local tests; target-device RAM/performance remain unmeasured. F15 and the Backup release gate are not fully accepted.

**Evidence and cause:** The internal history profile bounds repeated checkpoints, while journal retains every command. A synthetic 100-note case with 10,000 characters per note can produce about 54.7 MB of journal before envelope/encryption/base64. AES-GCM tag and base64 can push it past v1's 64 MiB file ceiling. The 54.7 MB value is one performance sample, not a maximum for all games.

Each document/event has a 500,000-node ceiling; the aggregate bundle/envelope has 4,194,304. Separating them fixed rejection of multiple valid records, documented in `tests/performance/backup-budget-probe.json` and `tests/performance/backup-budget-after.json`. That fix alone did not solve encrypted-file size.

**Visible safe behavior:** If the final output cannot be reimported within its format limits, export raises `BACKUP_TOO_LARGE` before Blob/download. Encrypted export checks minimum base64 size before KDF and exact envelope size before Blob. Encryption is not silently disabled and no partial file is delivered. `tests/storage/backup-budget.test.ts` rejects a synthetic roughly 50 MiB payload for this reason and verifies no Blob/KDF call.

Selecting smaller workspaces/collections/games can reduce a multi-game export. A single over-limit v1 game cannot split its own history across files; advice to make several exports does not solve that case. No history is silently discarded.

V2 locally gzips before encryption. Algorithm and compressed/expanded lengths are bound to checksum or AAD. File and total expanded limits remain 64 MiB, ratio 2048 and deadline 30 seconds; cancellation and unavailable native APIs have visible errors. The roughly 55 MB journal that cannot fit encrypted v1 round-tripped through plain/encrypted v2 without lost history. Incompressible output can still exceed the limit.

The encoder produces one gzip stream. Native decoder behavior determines whether concatenated streams are accepted; accepted input still obeys aggregate size and exact JSON/length checks. This contract does not promise identical rejection across browsers and does not change the format emitted by the application.

### Considered options

| Option                                 | Benefit                                                             | Required obligations and risks                                                                                                                                                               |
| -------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local compression before AES-GCM in v2 | Repeated journal text may shrink while retaining one portable file. | Version and authenticate algorithm/metadata in AAD; test expansion size/ratio/CPU/cancellation, corruption and offline decoder availability. Incompressible input can remain large.          |
| Multipart with versioned manifest      | Bound each file while permitting larger totals.                     | Bind every part to set identity and hash/authentication, reject missing/duplicate/reordered parts, and restore only after complete-set/budget validation. Multipart UX/encryption adds work. |
| Raise only the file ceiling            | Smaller code change.                                                | More RAM, text/base64 copies and mobile main-thread blocking; not accepted without benchmarks and clear limits.                                                                              |

### Closure criterion

V2 and its UX are defined. Local plain/encrypted tests cover history beyond the previous limit, corruption, cancellation, quota, reset and an independent v1 fixture. Small-file and multi-game offline Chromium round trips also passed. Closing this issue requires large-history RAM/performance on target devices and actual quota/Safari failure handling. Until then, retain the limit in product guidance and release reporting.

## Additional research: Dadsetan / CLUB LAHIJAN

The user requested this catalog addition on 2026-11-23. Current question details/priorities are `CLD-O01` through `CLD-O20` in `research/scenario-questions.generated.md`; `research/dossiers/dadestan-club-lahijan.json` preserves the transcription and primary-source boundary.

- **Before an executable definition:** Resolve win condition, voting threshold/tie, night effect order, Destroyer's NATO interaction with team shot, departure timing, and protection/death effects.
- **Before a complete guide:** Clarify safe-conduct effects on ordinary defense entry, cancellation of Prosecutor's action, uses after day one, target privacy, refuge consumption after refusal and target restrictions.
- **Provenance:** Original images/link/publication date, edition and creator attribution remain unverified. The user clarified that Panahban referred to Dadsetan. The separate entry was removed and the identity question closed; the Panah-ban role remains. This does not establish rule edition or publisher attribution.

Research display and manual reference remain available; no certified Standard/automatic scenario is offered. This status does not change generic engine scope or earlier scenario commitments.

## Historical scenario-question ledger, 2026-11-23

At that review, rules from 30 dossiers and 202 role/version records with 199 source records were merged. The ledger had 177 specific questions: eight answered within source scope, 127 open, 23 source conflicts and 19 edition choices. Details, required evidence and links remain in `research/scenario-questions.generated.md` and the application's rule-question section. Later 178-question classifications above supersede this historical count without rewriting its evidence.

The ambiguity audit also identified 837 data slots: 616 blank and 221 partial/ambiguous. This is not a count of independent rules or new questions. A slot can contain several known/unknown clauses; absence of an ambiguity marker does not establish semantic completeness.

Priority for an edition owner or reference moderator:

1. Dadsetan wins/timing, Destroyer and target departure, NATO/team-shot relationship, protection and night order: `CLD-O01` through `CLD-O05` and `CLD-O08` through `CLD-O10`.
2. Dadsetan safe-conduct scope, Prosecutor cancellation, refuge after refusal, action after day one and voting: remaining questions in the dossier.
3. Select editions for generic Advanced Classic, Mafia Nights, Citizen and Mafia, and Persian Werewolf before merging rules.
4. Primary sources for Hannibal Architect use/timing, Octopus Judge and One Night Werewolf win exceptions.
5. Attributable identity/link for the possible Coolly Teacher source. Unsuccessful search does not prove absence.

A chosen user answer is not silently attributed to a publisher. A local table decision needs its own version/source and separation from publisher rules. Research is not promoted to automatic execution before contracts and independent tests support it.

## Open loading observation, 2026-11-23

An old review-browser tab showed `DATABASE_CLOSED`; after loading the new build, the earlier workspace was missing. Cause remains unknown. No automatic cleanup path was found in startup/build/SW or Node tests, and no speculative storage reset/Schema change was made. A fresh empty workspace survived refresh. See `quality/loading-recovery-review-2026-11-23.md` and diagnostic question 178. Explain, reproduce and fix this observation before claiming final data-persistence acceptance; absence of a found deletion path is not proof that all earlier data survived.
