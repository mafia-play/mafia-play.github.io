# Manual cross-scenario composition v1

This is a custom definition compiler for F04 under ADR-004. It does not certify a source, infer an interaction, merge automatic rules or change an existing game. The output uses the existing ScenarioDefinition, setup, allocation, private-card, journal and Backup paths.

## Inputs and pins

A recoverable workspace draft stores detached, validated source snapshots with their exact scenario ID, rule version and SHA-256 of canonical JSON. The user explicitly chooses the source versions, phase-graph source, role counts, source-team destinations and donor-phase destinations. Names and phase kinds never establish equivalence. The built-in custom manual scenario is an available source, not an assumed base graph.

Every role definition from a selected source is retained. Counts start at zero, including companions; adding a source never adds cards. Native minimum/maximum copies, required roles and exclusions remain enforced. The selected deck must contain between 1 and 1,000 cards. A source restriction can be changed later through an explicit Builder edit; this composer has no restriction override editor.

The compiler accepts at most 25 direct sources. Aggregate draft data must fit the existing 4 MiB package JSON, depth and node limits. Definition limits remain 100 teams, 500 roles, 100 phases, 100 abilities per role, 500 phase-order entries and 1,000 item definitions. Work is bounded to 100,000 steps and counts are checked before any allocation expansion. Failure returns no generated definition.

Canonical JSON sorts object keys using raw string comparison and preserves array order. A pin is recomputed before preview and use. A changed pin, conflicting content for the same ID/version, unsafe input, unavailable digest API or budget failure is visible. A local catalog update never replaces a captured source snapshot. A missing or changed catalog source requires explicit review of the retained snapshot before use. Workspace changes and stale asynchronous completions cannot replace another Builder draft.

## Identity and references

Output entity IDs use a full source digest, an entity-kind tag and an ordinal derived from all original IDs in that namespace sorted by raw string comparison. An example is `c:<64 hexadecimal characters>:r:0`. Original IDs are never truncated. Same-name entities from different editions remain separate. Multiple copies use one role definition and separate player allocations, not cloned definition IDs.

A fixed typed walker rewrites role/team/ability/phase/source/item references, including dependency and exclusion lists, target-team filters, primitive/deferred change-team effects, deferred target filters, block/redirect ability scopes, phase orders, transition predicates and rule references. Free text, source URLs and locators, local artwork IDs, selected-target indexes and player IDs are not rewritten. A player-bound predicate in the chosen phase graph is refused because source data cannot identify a new game's players. Unknown reference-bearing variants are refused.

Every source team initially has its own destination. The user may explicitly select another source team or create a custom team, including several independent teams. A team alias changes all typed references to that source team. Labels never cause an alias. Literal null selectors remain wildcards over the combined population. The preview lists this context change rather than silently narrowing a filter.

## Manual contract

Exactly one source supplies the phase graph and initial phase. All its transitions and guards are copied with typed references rewritten. Donor phase memberships require explicit destination bindings. Multiple donor phases may map to one output phase; duplicate ability memberships are removed deterministically. Source wake/collection/effect orders are retained only as descriptive order among retained entries; no donor precedence is inferred.

Every generated phase has `resolution: 'manual'`. Generated output has `execution: 'manual'`, `winRules: []` and no staged voting policies or actor-order policy. Source wins, voting stages, automatic effect orders and other global policy differences are listed in the preview. The user must acknowledge their omission before using the result. Native descriptions, target restrictions, use policies and effect definitions remain visible for moderation. Manual vote recording, reasoned rulings and an explicit manual outcome use existing engine paths.

The selected phase-graph source alone supplies the optional ability-ownership mode. Different donor ownership policies are disclosed as omitted contracts. Item registries are namespaced as definitions only; no inventory or grants are copied from another game and no items are implicitly distributed. Required capabilities are retained conservatively. Unknown capabilities remain visible manual-support limits, never automatic claims.

Manual execution alone does not disable the engine's win evaluator. Empty generated win rules therefore establish the actual manual-ending boundary. Later automation requires a deliberate new Builder edit/version with complete explicit phase, voting, effect, ownership and win contracts. A source's support level never transfers to the composed version.

## Derivation and persistence

An optional inert `composition` field records version 1, exact source pin summaries, the selected contract source, typed entity derivations and acknowledgment of the manual contract. Derivations describe initial ancestry, not equality after subsequent Builder edits. Imported origin claims are untrusted data. They do not grant an official, tested or balanced badge. Earlier composition ancestry is retained in a bounded flat ledger with at most 100 source summaries, 5,000 derivations and 16 inherited origins per derivation; recursive snapshots are not embedded in games. Multiple earlier aliases retain the union of their original origins rather than choosing one parent.

The compiler creates one new user/custom ScenarioDefinition and one embedded preset for the entered counts. It never overwrites a source version. Using a preview replaces the current Builder draft only after explicit action, successful pin recheck and current-workspace/revision checks. Composer inputs remain in a separate recoverable workspace draft. Save uses the existing Builder new-version operation with expected revision null. A failed preview/use/save preserves the previous Builder value and source data.

The result is self-contained. Setup, favorites, allocation, private cards, replay and scenario packages require no source lookup or network. Whole-workspace Backup also retains the composer draft and its captured sources. A preset-only Backup retains the existing requirement for its exact scenario version; it is not a complete composition export by itself.

## Verification boundary

Tests must use independent expected mappings and outcomes, reused IDs across versions, long IDs, every typed nested reference, unchanged text/art/player references, invalid counts/dependencies, unknown variants, pin tampering and source immutability. They must cover explicit preview/use, stale source/workspace/draft behavior, bounded hostile imports, package round-trip, ordinary create/allocation/private/public/replay, CAS and encrypted compressed Backup/restore. A passing custom compiler test does not certify a researched scenario or a physical-device session.

## Visible role identity

Composed roles keep their own names. Setup and Library add a plain-text origin caption with the recorded source name, scenario ID, version and original role ID. Setup count controls, Builder references/preset fields and Library actions also include the effective role ID in their accessible labels. An imported local definition can copy a source's name, ID and version, so origin text alone is not a unique control identity. Source text participates in search. Two roles with the same label remain independently selectable. A caption says "Derived from", which describes recorded ancestry rather than unchanged rules, publisher authority or test certification.

`roleOrigin(scenario, roleId)` reads only the exact current role's direct derivation and its matching source summary. It does not search by display name, query the catalog or select an arbitrary first claim. Exactly one coherent mapping produces a derived summary. A composed role with missing or ambiguous origin metadata instead receives a local custom-definition identity using its effective scenario ID, version and role ID. Noncomposed roles and unknown role IDs return no origin.

The private role projection gains optional `role.origin` only for composed roles. It contains that one role's derived or local identity, with no `sourceHash`/`sha256` fields, lineage, other roles, counts, ownership history or complete manifest. Original IDs remain opaque text, including an already namespaced ID from a previously composed source. Private reveal shows the caption only while its accepted card is visible; hiding, moving to another player, blur and stale-revision concealment remove it with the card. Private print includes it only after deliberate printing. Public projection gains no origin fields. Legacy private views preserve their previous field order and omit the optional field entirely. This is a view change, with no persisted schema, event or engine-rule change.
