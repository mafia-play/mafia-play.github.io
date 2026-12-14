# Explicit setup allocation correction

Reviewed December 14, 2026 (Los Angeles), continuing checkpoint `6aa1b0c`. This records the domain/schema slice of the agreed [section 29 contract](../docs/engine-contract.md#29-reasoned-setup-allocation-correction-after-disclosure). The root integrator owns UI, integration, statistics and publication checks.

`correct-allocation` provides an explicit recovery path after a private card was shown but before play begins. It requires a complete manually supplied mapping and private reason. Standard, Custom and Distributor modes retain the exact already dealt deck. It refuses stale, partial, duplicate, illegal or unchanged assignments and setup state with spent resources or altered ownership. The ordinary disclosure locks remain in force.

The resulting starting roles/teams reflect the corrected assignment. Original deal and reveal values stay in their original journal positions. The new moderator-only event freezes the preceding allocation/method, has no new disclosure and clears ordinary undo/redo. A corrected card requires a separately persisted role-disclosure command; no automatic reveal occurs. Explicit ownership mode initializes fresh grants/resources at the accepted correction sequence. No snapshot field, data version, storage name, AAD or Backup format changes.

## Actual checks

- All 36 focused tests in [allocation-corrections.test.ts](../tests/domain/allocation-corrections.test.ts) pass. Expected roles, teams, resource/grant identities, previous maps and event sequences are specified independently.
- Accepted cases cover all three setup modes with legacy and explicit owned abilities. They preserve input data and public projection, retain earlier disclosures and replay from creation to the exact resulting snapshot.
- Multiple corrections and new reveals retain the distinct shown-role values `observer`, `opponent`, then `ordinary` in their respective event positions. Each new reveal advances its own disclosure sequence; earlier records remain unchanged.
- Rejections cover missing deal/disclosure/reason, stale revision, wrong lifecycle, partial/duplicate/unknown inputs, changed deck, semantic no-op, resource usage/history and altered setup ownership. A valid Custom deck with repeated roles is conserved rather than replaced by a Standard preset.
- Proof tests reject missing/foreign/duplicate values, an invalid previous method, event/command mismatch, automatic disclosure and new proof fields on an ordinary event. Structurally plausible false prior mappings/methods are rejected by replay against the real preceding state.
- The complete domain suite passes 584 tests in 24 files, including frozen P0 snapshot/event and legacy history compatibility.
- Both captured Chromium encrypted Backup v1 artifact tests pass, including wrong-passphrase preservation, fresh encrypted restore and replay. TypeScript passes.
- The root's two [record integration tests](../tests/integration/allocation-correction-records.test.ts) pass. Real accepted commands preserve the deck's composition key, count one finished result and phase with 1,000 ms of play, and use the corrected starting affiliations. Encrypted gzip Backup v2 survives validation, fresh encrypted restore, reopen and exact replay while the original workspace remains unchanged.

Fixed schema definitions were kept equal across all six files and regenerated through `node schemas/generate-validators.mjs`. Runtime still uses local precompiled validators. Private test logs/results are in `.local-work/review-probes/allocation-correction-*-2026-12-14.*`; only synthetic data was used. No Git or deployment action was performed by this reviewer.

## Limits

These are deterministic domain and Node 24.23.0 checks, not private-card DOM, storage-conflict UI, physical printing, Android/iOS, accessibility or moderator studies. A pure projection does not itself authorize showing a card; the presentation adapter must persist a fresh disclosure and conceal old content on revision changes. Full application/build/HTTPS and human acceptance remain separate. No named scenario or unresolved source rule gains support through this recovery command.
