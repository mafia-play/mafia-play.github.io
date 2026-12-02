# Setup draft recovery

Older setup keys do not identify a unique origin. Copying game `new` used the same key as a fresh setup, and copying game `favorite.foo` used the same key as favorite `foo`. Existing records cannot establish which route originally wrote them.

## Typed keys

New normal, copied and favorite setups use `draft.setup-v2.new`, `draft.setup-v2.copy.<game ID>` and `draft.setup-v2.favorite.<favorite ID>`. Their prefix is disjoint from every older `draft.setup.*` key. The Distributor task keeps `draft.task.setup.distributor`. Route keys remain typed and participate in asynchronous context guards.

The stored setup value, database version, encryption AAD and Backup formats do not change. Old records stay in place. No startup action renames, deletes or adopts them.

An incomplete recovered composition stays editable. Allocation validates every count and its total against the roster before expanding a deck. A bounded imported record cannot cause a mismatched large sum to allocate millions of cards, and copying a draft does not certify that its rules or composition are playable.

When the exact selected rules are available, Setup offers a separate repair action for unrecognized role counts. It shows their aggregate size and at most five IDs. Only an explicit action removes those counts from the current form; known counts, player IDs and all older records remain unchanged. Missing rules are not replaced by another profile to classify or remove role IDs.

## Reviewed copying

An older candidate is a separate read-only recovery option. Discovery never replaces the current form. The preview identifies its recorded revision and shows its rules reference, roster, composition, mode and dealing method alongside the current destination. It explains that another setup route may have shared the older key. Missing or invalid candidates do not block the current setup.

Copying requires explicit confirmation. Pending current writes are drained without creating a baseline record. The destination may still be absent, with expected revision `null`. Before replacement, the workflow checks the current form, destination revision, source revision and exact reviewed contents. Changed input or source data requires another review. A source change after the last source read cannot be atomically excluded by a separate destination transaction. This operation copies the reviewed source revision; it does not claim to migrate the latest source atomically.

Recovery cannot replace or reload the form while a game creation or another parent save is using it. An immediate operation guard complements disabled controls, including callbacks captured before the busy state renders. Recovery also disables ordinary setup mutations while its own copy is pending.

The draft queue owns replacement. It writes the candidate with its exact known destination revision before changing the visible value. A stale target, quota error or other storage failure preserves current input and the older record. The existing explicit reload policy applies after a failed CAS; there is no automatic rebase or resubmission.

If a newer local edit arrives during replacement, that input stays visible. The queue carries the accepted replacement revision into already queued full-value writes, without merging content. The result distinguishes a saved replacement from one adopted by the current form. A late completion never adopts data or reports success in a different route, store or workspace session. An accepted write already in progress may complete only in its captured original context, subject to storage lock and epoch checks.

## Verification

Tests cover key aliases and bounds, explicit preview and confirmation, preserved IDs and rules references, pending edits, concurrent replacements, source changes, destination CAS failures, storage errors, explicit reload, late context completions, and ordinary draft/note consumers. Plain and encrypted Backup/Restore preserve both older and typed records. These checks do not certify device eviction, cold offline recovery or human understanding of the screen.
