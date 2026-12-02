# Deferred effects, 2026-12-01

This checkpoint on main records the custom `phase-deferred.v1` contract, its UI and evidence from an actual restore. No researched scenario's support badge changed.

## Implemented behavior

- Elimination, revival, team change or private observation with an explicit due time of 1 to 100 successful phase advances; target and actor identity are captured at that ability's resolution point, after redirection and earlier effects.
- Independent actor and target conditions at the due time; cancellation on actor-condition failure, an invalid result on target-condition failure, and a recorded no-op for an unchanged effect. Successful usage is consumed on scheduling; execution or cancellation neither consumes again nor refunds it.
- Ordered execution before decisions in the destination phase, including a manual or voting destination. Destination protection, blocking and redirection do not apply to incoming effects. Transferring ability ownership does not move the queue.
- Private batch cancellation with a reason in an active or paused game; reason retention after a failed save, protection against accidentally cancelling a subset after the queue changes, and distinct display of ability, effect index, destination and conditions.
- At most 256 queued entries and 768 current results; a shared budget for transition conditions and incoming resolution, atomic failure, undo/redo and full replay. Observation identifiers use the accepted event sequence so a new branch after undo does not reuse an old identity.
- Builder support for every policy, retention of incomplete drafts, valid export, Library explanations and messages in both languages. Phase-advance UI no longer requires an optional announcement; the version's actual requirement still applies.

## Local tests

Node 24.23.0: the final full suite passed 868 tests in 70 files, TypeScript, build, 43 hashed local assets and 300 contrast checks. A further 38 independent checks found the shared-budget and observation-identity bugs before final acceptance, then passed after fixes. The chunk-size warning remains.

Storage tests covered a two-writer race with one CAS winner, an encrypted gzip backup of a pending queue, restore into a fresh encrypted vault, database close/reopen, execution of the restored queue, a frozen scenario version and full replay. Legacy fixtures remained byte-identical.

Final build: `0cf6bc223c65ecea66ba`, 43 essential files and 3,992,943 bytes. A build alone is not offline evidence.

## In-session browser

In-app Chromium used entirely synthetic data. Once the cache was ready, all app tabs were closed and the new bundle activated. The local host was stopped and a direct HTTP request failed. In that same prepared process, a fresh tab opened settings and restore.

A version 1 file with one game, five events and three pending effects was validated and restored into a fresh encrypted vault. One elimination was cancelled with a reason; the two-entry queue survived refresh and reopening the encrypted vault. On entering day, team change ran before observation and the observation returned the new team. Ability usage stayed at one. Observation was initially hidden behind the private reveal button; explicit reveal recorded the history barrier. UI replay accepted all eight events. The public projection contained only phase and players, with no queue, policy, role, reason or observation answer.

This check found a UI bug: in a phase without a required announcement, the advance button stayed hidden until a public announcement. It was fixed; four independent tests cover required, optional, already-announced and paused behavior. After activating the corrected bundle, advancement without a public announcement worked with the host stopped.

The actual game export was validated again in Node and reconstructed exactly from the complete history:

- File outside Git: `mafia-game-TEST_ONLY_DEFERRED_BROWSER_GAME.json`, 44,723 bytes.
- SHA-256: `5408407466a89eefc2024d4360d5bdc49ac97c8ea9aa76e6900095351c168ec8`.
- Eight events, entry sequence 7, empty queue, usage one and an answer belonging to the original actor.

This check does not establish a cold process, interrupted installation, eviction, real quota exhaustion, Safari or physical-device behavior. Tabs and host were closed afterward. Synthetic passphrases stayed outside Git; prior collections were neither deleted nor overwritten.

## Publication status

Before the push, Pages used the workflow source, the workflow directory was empty and GitHub Actions were disabled at repository level. `check:release` correctly failed; the committed catalog and required gates were not ready. The final destination is the root `https://mafia-play.github.io/`; nothing was published at this checkpoint. Item and ability transfers, simultaneous resolution, complex triggers, specialized voting and device/human acceptance remained open.
