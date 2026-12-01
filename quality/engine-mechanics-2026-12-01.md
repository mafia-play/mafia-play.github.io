# Engine mechanics checks, 2026-12-01

## Explicit phase redirection

Capability `phase-redirect.v1` adds a mapping between an actor or a declared target position and another such binding. The selected position must exist in the ability's minimum target count. The definition explicitly selects ability scope, one-intent/all-intents capacity and single-hop/follow behavior. The first matching installed mapping wins. Actor-only effects and redirect installers are exempt; selected recipients of other intents can change. Destinations must satisfy the original ability's restrictions. Repeat history retains declared choices.

A one-intent mapping covers the frozen target vector of that intent, including repeated slots. It is spent on a routing attempt even if the resulting vector is invalid. Blocks, exhausted actors, passes and originally invalid targets do not spend it. Source death does not remove an installed mapping. Protection evaluates the final recipient. Cycles, more than 16 hops per slot, more than 2,000 total routing steps or existing budget exhaustion require a ruling and commit no partial phase result.

The Builder has explicit endpoint, capacity, scope and chaining controls. The moderator sees target positions, can reorder selected targets and sees both routing endpoints in private preview/results. The public projection contains no routing map or proof. Draft-only shape checks preserve incomplete position/scope edits exactly; strict scenario/package validation still rejects those values.

Independent root probes found three accepted forged snapshots: removing the routing proof while claiming the actor could not act, was exhausted or had an invalid self target. The validator now reconstructs known pre-intent facts and checks these reasons instead of trusting their labels. Regressions also preserve valid later revival and resource corrections. Historical facts overwritten by later reasoned rulings remain subject to full-journal replay; no unknown original fact is fabricated.

On Node 24.23.0, the complete local suite passed 710 tests in 59 files. The domain/storage selection passed 367 tests in 24 files, including the 57-case redirect suite and a new application-validator/storage test with two concurrent resolution writers, one CAS winner, compressed encrypted Backup/Restore and complete replay. Original P0 fixture bytes and large-history digests remained unchanged. The three independent root probes passed after correction and were removed from the test tree after their cases were retained in the domain suite.

TypeScript and production build passed. Build `2831bdabefb1e14134db` contains 42 essential files totaling 3,195,344 bytes. The catalog chunk warning remains. These checks do not certify a named scenario or device/browser acceptance of every new form. The existing database names, record AAD, backup default and PWA identifiers were retained.

GitHub Actions remains disabled for the repository. No workflow or public deployment is part of this change. Release gates and final scenario commitments remain incomplete.
