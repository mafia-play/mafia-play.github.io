# Ability ownership transfers, 2026-12-01

This checkpoint records the optional `ability-ownership.v1` contract, the transfer and revocation UI, and preservation of usage and history. This general contract does not verify any researched scenario's transfer rules.

## Behavior

The scenario version must explicitly include `abilityOwnership: { version: 1, initial: role-abilities }` and the capability. The capability alone does not change behavior tied to the previous role. A complete setup allocation creates an ownership record and a fresh resource for each role ability, using the allocation event sequence in the identifier; a permitted new allocation receives a new identifier. The limit of 1000 ownership records is checked before constructing the array. After the game starts, role identity, team, status and rights are separate from ability ownership.

A transfer names the current owner, recipient and private reason, and moves the same ownership record and resource. Usage and the complete target history are preserved. The recipient must not have another active ownership record for the same ability definition; exhausting its uses does not end active ownership. Revocation retains the ownership record and resource with the last owner. Creating, copying or reactivating ownership during play was not added.

Transfer and revocation are allowed only in an active or paused game, in an unresolved phase, before any decision and without an open vote. An incoming deferred result alone does not close this window. Changing a role neither creates a new ability nor removes prior ownership. Every decision, pass, resource, usage correction and deferred effect references the exact ownership identifier. A deferred effect retains its original actor and recorded conditions; transferring or revoking ownership does not move it.

Builder, Library, moderator cards and usage corrections display this model. A revoked resource and an active replacement for the same player/ability have separate choices. The transfer dialog requires review after concurrent changes to owner, usage or target history, and retains the reason. A private card shows only that player's active abilities alongside the current role identity. The public view receives no ownership identifier, usage, history or reason.

A private-card bug was fixed: a stored reveal response must not display an old ability after a newer game revision. A render guard hides the stale card before the effect runs; a late stale response is rejected. Recording that card's disclosure at the same or a later revision does not hide it without cause. Four tests inspect every render and Promise/effect ordering; these are controlled React tests, not evidence from two real tabs for this specific behavior.

## Tests

Node 24.23.0: the final suite passed 985 tests in 78 files, TypeScript, build, 43 assets and 300 contrast checks. A further 37 independent checks covered the first private render, the 1000/1001 boundary, preservation of resources and history, the historical adjudication owner, allocation identity, the deferred queue, CAS, replay receipts and recovery. The chunk-size warning remains.

Storage tests passed a transfer/revocation race with one CAS winner, a revoked resource and replacement sharing a definition, a frozen scenario version against a newer catalog, an encrypted gzip backup, restore into a fresh encrypted vault, database close/reopen, queue execution and full replay. Staging rejected a forged owner with a valid checksum without changing the prior collection. Legacy fixtures and the large-history digest retained their previous behavior.

New validation requires ownership creation before deferred scheduling; forged allocation sequences or times are rejected even with apparently consistent references. This check does not replace historical replay.

Final build: `b37ba8b47897a4cf2cc6`, 43 essential files, 4,129,129 bytes. The browser build in the chain below was `744d6985724bb743696e`; only the ownership-before-deferred check and pass-message translation were added afterward. The full suite and actual-file replay passed again with the final code. The final build alone is not fresh evidence for a cold process or device.

## In-session browser

In-app Chromium used synthetic data with the local host stopped; direct HTTP failure was checked. A seven-event file containing two ownership records, usage values of 1 and zero, one previous target and one deferred effect was restored into a fresh encrypted vault.

The first player's ownership, with 1 of 3 uses consumed, was transferred to the third player, whose role had no ability. Entering night three executed the first player's old effect against its previous target. The abilities panel showed the new owner with usage preserved. The second owner passed and the new owner selected a fresh target. The result was a future effect from the third actor and usage of 2 of 3, with two previous targets.

On day four, the third player's ownership was revoked with a reason. Entering night five executed that player's scheduled effect despite revocation; the queue emptied and the revoked resource retained usage of 2 and both targets. UI replay passed all 17 events. Node validation and full replay of the actual export matched the snapshot with the final code:

- File outside Git: `mafia-game-TEST_ONLY_ABILITY_BROWSER_GAME.json`, 187,249 bytes.
- SHA-256: `ed909cbce33dcc8a6a3d5800ed429a940c0695a3358175d2d66fc38d626f4e88`.
- Ownership `ability:2:0`, last owner the third player, revoked, usage 2, previous targets the fourth and first players; empty queue.

This evidence concerns the same process with a prepared cache. Interrupted installation, a cold process, eviction, real quota exhaustion, Safari, physical devices and human acceptance remain open. No prior collection was deleted or overwritten. The synthetic passphrase stayed outside Git; the tab and host were closed.

## Publication and remaining work

Before the push, Pages used the workflow source, no workflow existed and repository Actions were disabled. `check:release` still failed; no gate or scenario badge was promoted and no publication occurred. Item-dependent powers, reactive transfers within a phase, simultaneous resolution, complex triggers, specialized voting, winner checks at other checkpoints, catalog commitments and device/human acceptance remain. The final destination is still the root `https://mafia-play.github.io/`.
