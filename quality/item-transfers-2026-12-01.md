# Item ownership and transfers, 2026-12-01

This checkpoint adds the `item-ownership.v1` contract, item-type definitions in the scenario version and private moderator inventory. Possessing an item alone grants no power. Automatic setup grants, private item cards, reactions, automatic transfer on death and unspecified scenario rules were not added.

## Behavior and tests

The optional `items: { version: 1, definitions }` field defines item types. A capability alone creates neither definitions nor inventory. Each inventory record has its own accepted-event-based identity, initial quantity, remaining quantity, owner and recorded times. Four commands with private reasons grant, transfer the whole remainder, consume a specified quantity and revoke. The current owner must be named exactly in the command. Consumed or revoked records retain the same identifier and last owner and cannot be reused. The 1000-record limit includes inactive records; initial quantity is capped at 10000.

Builder and Library display the versioned definitions. The game panel shows remaining and initial quantities and distinguishes records. The transfer or consumption dialog retains its selected state; a concurrent owner or quantity change blocks submission and preserves the reason. Commands are allowed only in active or paused games. They do not change role, team, rights, ability resources or the deferred queue. Neither public projection nor role card receives inventory or reasons.

Node 24.23.0, final full suite: 928 tests passed in 73 files. TypeScript, build, 43 local assets and 300 contrast checks passed. A further 40 independent checks covered ownership, no quantity increase during transfer, the inactive-record limit, new branch identity after undo, history, CAS and restore. The chunk-size warning remains.

Storage tests passed a race for the last unit with one CAS winner, a frozen scenario version, encrypted gzip backup, restore into a fresh encrypted vault, database close/reopen and full replay. A second test used full replay at staging to reject a forged remainder consistent with its checksum and snapshot/event/checkpoint; prior data stayed intact. Normal game saves use a valid engine result under the existing contract; full-history replay runs during export/stage/restore.

Tested build: `c3fc7be777cbfb6ef85b`, 43 essential files, 4,066,098 bytes.

## Actual in-session browser

In-app Chromium used synthetic data; the new bundle activated after all tabs were closed. The host was stopped and direct HTTP failure confirmed. A version 1 file with one game, seven events, one inventory record with 3 of 5 units left and three deferred effects was restored into a fresh encrypted vault.

Transferring that record to the second player preserved 3 of 5 units. One unit was consumed and the remaining two revoked; the record retained its creation sequence and second owner and offered no transfer/consumption controls. A separate one-unit record was granted to the third player and fully consumed. The next phase advance executed two deferred effects and left the third for the following phase; item ownership did not change the queue's actor. UI replay passed all 13 events. Visual checks showed the remaining quantity and consumed/revoked labels.

Node validation and full replay of the actual export matched the snapshot:

- File outside Git: `mafia-game-TEST_ONLY_ITEM_BROWSER_GAME.json`, 188,140 bytes.
- SHA-256: `b63d10d2923d3c6e62706f14021c718cc0cbaa5148b9072d152f17de712dd1b3`.
- Final records: `item:6:0`, second owner, initial quantity 5, remainder 2, revoked; `item:11:0`, third owner, initial quantity 1, remainder zero, consumed.

This browser check used the same process with a prepared cache; it does not establish a cold process, physical-device behavior, interrupted installation, eviction, quota handling or Safari. The prior vault was neither deleted nor overwritten; the synthetic passphrase stayed outside Git. Tab and host were closed afterward.

## Publication and remaining work

Pages used the workflow source, the workflow directory was empty and repository Actions were disabled. The release gate still failed and the site was not published. Ability transfers preserving usage and history, item-dependent powers, simultaneous resolution, complex triggers, specialized voting, the committed catalog and device/human acceptance remained open. No scenario support badge or research-question status changed.
