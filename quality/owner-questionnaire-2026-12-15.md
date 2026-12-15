# Owner questionnaire coverage and source access

Recorded December 15, 2026, America/Los_Angeles. Audited source: `21cbb6b9cd8bb74d07b36241a8b0517ceb5f9ee0`. This is a documentation and research checkpoint. It does not certify a new app scenario or a full release.

## Actual register check

The private Vitest probe imports the real `questionReviews` and `questionReviewHistory` exports and compares the [new questionnaire](../research/owner-rule-questionnaire-2026-12-15.json) with the immutable original number-to-ID map. All three checks pass on the supported Node 24 runtime:

- All 178 current questions and 383 historical reviews are accounted for. All 158 active incomplete originals appear exactly once with the same question text, ID array, scenario, state and registered review reference.
- Exactly 28 accepted owner-table mappings have no repeat prompts, 102 mappings cover remaining table rules, 27 cover source/edition work and one covers the historical incident. All 19 documented questions and retired Q150 stay excluded from new rule asks.
- Negotiation has exactly three packages of 8, 10 and 15 unanswered questions, 33 unique aliases and 25 resolving cross-references. All ten accepted-choice statements match the preparation record. Shared Q170 through Q176 have seven fields and 19 profile addenda. Q159 remains incomplete and is consolidated under `Q158-159`.

The probe, configuration and result remain inside `.local-work/questionnaire-2026-12-15/`. Command:

```powershell
& $nodePath node_modules/vitest/vitest.mjs run --config .local-work/questionnaire-2026-12-15/coverage.vitest.config.mjs
```

`$nodePath` is the existing supported Node installation, not an installation added for this change. Temporary paths remain under `.local-work/tmp/`.

Three subagents independently covered original questions 1 through 90, 91 through 178, and Negotiation. Their review corrected a Capo question that called the already known Detective an added role, a stale Q177 source boundary, the Minion/Tanner outcome ambiguity, and the missing El Clasico Escobar bonus-duration question. No accepted owner answer or recorded verification state was changed.

Targeted formatting and `git diff --check` pass. The full staged content scan covers all thirteen changed files for credentials, bearer/JWT strings, private keys, credential URLs, password-like assignments, email addresses and phone-like values. The numeric candidates are 32 occurrences of existing GitHub deployment-run IDs, individually distinguished from contacts. No credential or third-party contact was found. Added prose passes the owner's wording constraints, all 44 added relative links resolve within the project, and runtime/package/workflow/deployment files, original maps/review bundles and release commitments are unchanged.

## Bounded fresh Cafe source check

The in-session browser opened [Cafe post 4136](https://t.me/s/cafe_mafia_channel/4136). The visible tile names `Cafe Mafia_Classic_Advanced_v2.0.pdf`, shows 923.9 KB and sits beside a November 14, 2021 heading. This is observed metadata, not a verified PDF publication date or byte identity.

The native browser `downloadMedia` attempt on that tile timed out after 20 seconds and returned neither a file path nor PDF bytes. No PDF reading is claimed. The adjacent [roster post 4137](https://t.me/cafe_mafia_channel/4137) was read in full: nineteen cards, six Mafia, twelve Town and one independent. This confirms the already known roster, not the rolebook's timing, targets, ballots or endings.

One in-session filename search returned an organic Telegram channel result without locating a direct PDF mirror in that query. No search snippet or generated search answer was used as rule evidence. Both research tabs closed afterward; no desktop browser or raw-network research fallback was used.

Private access records remain inside the project:

| Artifact                                                          | Bytes | SHA-256                                                            |
| ----------------------------------------------------------------- | ----: | ------------------------------------------------------------------ |
| `.local-work/sources/cafe-mafia-2026-12-15/post-4136-visible.txt` |   112 | `d6117961f6c971d51953706675d7b4f66d2b4b868cd0aefffefd591ba6243c63` |
| `.local-work/sources/cafe-mafia-2026-12-15/post-4137-visible.txt` |   666 | `a8b7376b6005bfd584c91658628cb3bbd6f5cd44d14fbccd76a38eec3ee77b66` |
| `.local-work/sources/cafe-mafia-2026-12-15/access-receipt.json`   |   911 | `c8c7d29523218ee3cc3affdbf17c2103a0227949774c146b169181dfd9da4b45` |

Subagents also rechecked bounded actual Don and Hannibal transcript clauses already captured in the project. Hannibal's complete 264-row source retains SHA-256 `9f0cc39bcd10d46deac5ddfc5a70619e564744eb4e6fc4c329ccf54724f48a33`. This supports narrowing repeat questions; it is not a new full audio or publisher-edition verification.

## Runtime and publication boundary

The current live source remains `764754c`, artifact `7e20cea`, build `1d81abfa8ec6934f37e1`. Its previous 2,029-test result and 61 HTTPS hashes keep their December 14 scope. The runtime suite is not reported as rerun for a questionnaire-only change. No new app definition, support badge, source-review state, catalog commitment or acceptance pass is introduced.

The actual remote inspection confirms main at the audited source, Actions disabled, Pages source `workflow`, the existing `https://mafia-play.github.io/` destination and enforced HTTPS. The sole approved deployment workflow must remain manual and deployment-only. Run the main-push preflight again before pushing this change. No Pages dispatch or live update is needed for this documentation checkpoint.

After owner answers, the next dependent change is the independently reviewed ten-player Negotiation definition and bilingual guide. Source retrieval and unrelated technical work can continue in parallel. Physical devices, cold restart/interruption, accessibility/printing, large histories and experienced/novice moderator acceptance remain unperformed. The historical Q178 cause remains unproven.
