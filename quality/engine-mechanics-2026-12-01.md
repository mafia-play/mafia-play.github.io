# Engine mechanics checks, 2026-12-01

## Explicit phase redirection

Capability `phase-redirect.v1` adds a mapping between an actor or a declared target position and another such binding. The selected position must exist in the ability's minimum target count. The definition explicitly selects ability scope, one-intent/all-intents capacity and single-hop/follow behavior. The first matching installed mapping wins. Actor-only effects and redirect installers are exempt; selected recipients of other intents can change. Destinations must satisfy the original ability's restrictions. Repeat history retains declared choices.

A one-intent mapping covers the frozen target vector of that intent, including repeated slots. It is spent on a routing attempt even if the resulting vector is invalid. Blocks, exhausted actors, passes and originally invalid targets do not spend it. Source death does not remove an installed mapping. Protection evaluates the final recipient. Cycles, more than 16 hops per slot, more than 2,000 total routing steps or existing budget exhaustion require a ruling and commit no partial phase result.

The Builder has explicit endpoint, capacity, scope and chaining controls. The moderator sees target positions, can reorder selected targets and sees both routing endpoints in private preview/results. The public projection contains no routing map or proof. Draft-only shape checks preserve incomplete position/scope edits exactly; strict scenario/package validation still rejects those values.

Independent root probes found three accepted forged snapshots: removing the routing proof while claiming the actor could not act, was exhausted or had an invalid self target. The validator now reconstructs known pre-intent facts and checks these reasons instead of trusting their labels. Regressions also preserve valid later revival and resource corrections. Historical facts overwritten by later reasoned rulings remain subject to full-journal replay; no unknown original fact is fabricated.

On Node 24.23.0, the complete local suite passed 710 tests in 59 files. The domain/storage selection passed 367 tests in 24 files, including the 57-case redirect suite and a new application-validator/storage test with two concurrent resolution writers, one CAS winner, compressed encrypted Backup/Restore and complete replay. Original P0 fixture bytes and large-history digests remained unchanged. The three independent root probes passed after correction and were removed from the test tree after their cases were retained in the domain suite.

TypeScript and production build passed. Build `2831bdabefb1e14134db` contains 42 essential files totaling 3,195,344 bytes. The catalog chunk warning remains. These checks do not certify a named scenario or device/browser acceptance of every new form. The existing database names, record AAD, backup default and PWA identifiers were retained.

GitHub Actions remains disabled for the repository. No workflow or public deployment is part of this change. Release gates and final scenario commitments remain incomplete.

## Actors sharing an ability

Capability `phase-actor-order.v1` adds the optional phase field `actorOrder`, with numeric seat order ascending or descending. The existing ability effect order remains the outer order. Each acting intent then resolves at its own point, with its own actor eligibility, resources, original target validation and frozen routing vector. Earlier eliminations, revival, blocks and installed guards affect later actors. Pass traces retain their previous state-free ID order.

An absent field preserves the existing refusal when multiple actors use one ability. There is no inferred seat, submission, player-ID or intent-ID order. Missing capabilities, conflicting voting policy and nonsequential modes require a ruling. Imported definitions remain readable, and the Builder preserves conflicting data until an explicit edit repairs it. Clearing the last ordered phase removes only this capability; other declarations stay intact.

The Builder and Library show the selected numeric direction. The catalog admission check now requires the protection, block, redirect and actor-order capabilities only where those mechanics occur in the inspected phase. It does not certify rule authority or a whole scenario. The Library uses a distinct versioned voting policy label rather than the sequential-effect label for a ballot phase.

The new domain suite contains 32 independent actor-order cases. They cover both directions, earlier death/revival/blocking, target rechecks, per-actor usage/history, submission/attempt/success consumption, pass order, competing redirects, one-intent reservation, 100 role copies, missing capability and forged trace order or omission. An independent reviewer ran 13 further engine/UI probes. The reviewer found that an imported sequential voting phase with actor order showed a ready preview although the command refused it. Preview and command now both require a ruling and retain the unchanged input; a permanent regression covers that case.

The storage integration runs two concurrent resolution writers and accepts one CAS winner. It preserves both actors' usage, exports compressed encrypted Backup, restores into a new encrypted workspace, closes/reopens the database and replays the entire journal exactly. The final Node 24.23.0 suite passed 752 tests in 61 files. TypeScript, production build, all 42 local asset hashes and 300 theme contrast checks passed. Build `30e6cba7db5e20d61ed1` contains 3,829,263 essential bytes. The catalog chunk warning remains.

## In-session Chromium verification

The prepared update activated after all app tabs were closed. The new tab's script URL matched `index-D_CJuq0w.js`. A descending actor-order draft survived refresh. Changing the phase to manual preserved its order, warned about the conflict and left a working clear option. Clearing it re-enabled ballot creation. The final local version selected ascending order explicitly.

A redirect definition was created through the real form. Choosing a specific ability scope with no entries disabled version export but retained the unfinished draft through refresh. Changing it back to all abilities, choosing all-intents/follow and completing the effect/collection orders allowed saving version 1.0.0. The downloaded scenario package retained both capability declarations, the ascending field and the exact redirect settings. This is a synthetic custom definition, not a verified external scenario.

After stopping the preview server, a direct HTTP request failed as expected. A fresh app tab opened from its prepared cache, loaded the Library and exported the second-pass research review. The rendered Hannibal answers showed pass 2, precise source ranges, remaining issues and working search disclosures. No horizontal overflow was observed at the session viewport. The download retained all 178 current and 356 historical records, exact original question identity/text and complete referenced-source closure. It contained no supplied transcript credential. This proves a new tab in the prepared browser process, not a cold process or physical-device acceptance.

Downloaded QA files remain outside the repository:

| Artifact                            |     Bytes | SHA-256                                                            |
| ----------------------------------- | --------: | ------------------------------------------------------------------ |
| Custom scenario package             |     6,489 | `18ad3f5a2d45839753ed06c4086ca78a6415dc06410b25cc43022071cf94fe5c` |
| Second-pass offline research review | 2,750,633 | `8a9e00ccbef4741212c575e420cfee8d9771132f76578b3ef7959ef0c1d856f3` |

The session browser tabs were closed and the owned preview server was stopped after verification. Database names, backup defaults, record encryption contracts and stable PWA identifiers are unchanged. Deferred effects, item/ability transfer, simultaneous resolution, weighted/multitarget voting, source-profile commitments and device/human release gates remain open. CI is disabled and the public site remains unpublished.
