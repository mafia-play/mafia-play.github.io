# Approved decisions and implementation authority

Approval date: 2026-11-23, America/Los_Angeles.

The user approved all seven decisions in the baseline report and authorized completion of the executable specifications followed by real implementation. Research, engine design and infrastructure work should proceed in parallel where possible. Routine technical choices consistent with this contract need no repeated approval.

| ID      | Approved decision                                                           | Implementation consequence                                                                                  |
| ------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| ADR-001 | Complete in-person platform with a local, offline core                      | No essential feature depends on multiple connected devices or an online service.                            |
| ADR-002 | Long-term independence from the developer's operation and project server    | A portable static output, with host, browser and future security limits stated explicitly.                  |
| ADR-003 | Versioned, traceable rules                                                  | Automatic support claims apply only to the exact version and tests passed; incomplete rules remain unknown. |
| ADR-004 | Independent TypeScript engine and a bounded rule language                   | React UI and Vite build; unsupported engine behavior has an explicit manual path.                           |
| ADR-005 | IndexedDB, independent Backup, multiple-tab control and optional encryption | Sensitive data stays out of the repository and static output; a plain workspace is not account security.    |
| ADR-006 | Mobile first, Persian and English, original SVG artwork and WCAG 2.2 AA     | Theme and use mode are separate concepts; game logic is shared.                                             |
| ADR-007 | Complete release after quality gates pass                                   | A public MVP with essential features postponed is not authorized.                                           |

## Scope of authority

Contract drafting, code, tests, fixes, checkpoints and documentation are authorized. Changes to scope, cost, primary architecture or final commitments need renewed approval. Public publication is allowed only after all essential capabilities are complete, committed scenario versions reach their declared support levels, and the required tests pass.

Later user instructions require main only, commits using only the user's identity, no coauthor line, and local verification with GitHub CI disabled. Engineering and handoff documentation is written in English. These execution constraints do not waive the publication gates.

On 2026-12-01, the user approved MIT for their own code and original artwork; third-party material retains its existing terms. The user also confirmed access to the required Android/iOS devices and experienced/novice testers. Availability does not establish a test result.

The user then clarified the hosting exception: "Allow only free Pages deployment after all gates pass; keep build/test CI off". Until the release conditions pass, repository Actions stays disabled. Afterward, only a free Pages deployment of the locally verified static artifact may run. This does not authorize build/test CI, paid runners, spending changes, another host or an early public preview. See the [Pages release procedure](github-pages-release.md).

Later on 2026-12-01, after the internal packet was prepared, the user explicitly requested launching on github.io to share with friends. This is a new [public-test exception](public-test-release.md) before the unfinished acceptance matrix passes. Only a manual free Pages deployment is allowed; builds/tests remain local. Full-release gates and incomplete scenario/device/human evidence stay open. The prior no-early-preview restriction is superseded for this public test, not silently treated as completed acceptance.

On 2026-12-02, the user requested practical language for real use instead of a test appearance, and asked to continue source verification, guides and definitions with subagents. The general test banner is removed. Scenario-specific manual/physical-card support and actual data limits remain clear. Updates to the same live site remain authorized after verification, through the existing free manual Pages path with build/test CI off. Historical test evidence and unperformed full-release acceptance are preserved.

On December 29, 2026, the owner replaced the large response-batch approach with source-first work using agents. Research transcripts, rulebooks, creator clarifications and relevant played examples before asking the owner another question. This changes execution order, not product scope, cost, accepted rules or release commitments. A genuine unresolved table/edition choice still needs an answer; a source gap is not permission to invent one.

The owner's final ten-player Negotiation answer assigns recruitment-recipient choice to Negotiator after Boss exits, including when ordinary Mafia remains. Surviving-Mafia agreement still applies separately to the ordinary team shot. Both pinned armor variants may now be completed and registered as manual scenarios. The [exact additive answer](../research/decisions/negotiation10-authority-2026-12-29.json) preserves the earlier three-card packet and closes the last owner-table alias; this does not certify another publisher edition or waive verification before publishing.

## Recovered baseline

The earlier 30-page report and six-sheet version-zero workbook were recovered. Stable identifiers, sizes and SHA-256 values are recorded in `research/baseline/provenance.json`. The sheet JSON files are readable extractions of those same records, without a claim that the rules are complete.

Baseline scope: 30 dossiers, 190 role/version rows, 132 records with partial mechanics, 58 identity records, 34 open questions and 77 source identifiers. No product execution or Golden Test was performed in that research baseline.

## Technical choices consistent with approval

`idb` was proposed for IndexedDB because the core needs keyed access and small transactions; the storage contract records that choice. Dexie does not require a cloud service, but its extra query/reactivity layer is not currently required by the core. Exact dependencies are pinned in `package-lock.json`. Node and build tools are for development and building; visitors do not need them.

GitHub Pages is the final hosting destination. During internal development, no hosted Site service, application account, cloud database or public deployment is created. The local repository and source package are development checkpoints.
