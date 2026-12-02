# Reviewed victory checkpoints

This additive contract is for capability `win-checkpoints.v1`. It closes the gap between rules authored for `after-phase` or `after-elimination` and the explicit final-result workflow. It does not automatically publish or finish a game.

## Opening a checkpoint

Compare the private positions before and after one accepted command. A player becoming eliminated means a final status change from another status to `eliminated`. A phase completes only when the same phase definition, instance and number change from unresolved to resolved. A kill followed by revival within that one command does not leave an elimination checkpoint. This capability does not check victory between individual primitives.

If the capability is declared, either transition creates a private `winCheckpoint`:

```ts
{
  id: 'win-checkpoint:<accepted sequence>',
  sequence: number,
  at: Timestamp,
  phaseInstanceId: string,
  checkpoints: readonly ('after-elimination' | 'after-phase')[],
  eliminatedPlayerIds: readonly PlayerId[]
}
```

Checkpoint kinds are distinct and in the canonical order shown above. The eliminated list contains exactly the newly eliminated players, in stored player order; it is empty for a phase-only checkpoint. Resolution, configured vote closure, deferred entry effects and explicit moderator changes use the same accepted-position comparison. Rejected commands cannot create or replace a window. No field is inserted into legacy data or into a scenario without this capability.

## Keeping or replacing a window

A new eligible transition replaces the prior window. Setup, finished and archived positions have no window. A phase advance expires the old window, although an elimination on entry can create a new one for the destination phase.

Otherwise retain a window only while its phase definition/instance/number/resolved state, player IDs/current role/team/status/rights, intents, votes, voting state and regular phase resolution remain unchanged. Notes, timers, pause/resume, names/categories, disclosure or ownership bookkeeping do not expire a window when these facts remain unchanged. Announcement and correction flags alone are not rule predicates. New decisions or changed player facts invalidate the old window instead of silently giving it a new ID.

Undo and redo restore the complete stored position, including its original window, without manufacturing a new checkpoint. A restored window may therefore reference an earlier accepted sequence. Snapshot validation checks bounds, deterministic ID, phase and time consistency, canonical kinds and current eliminated statuses. Complete journal replay proves the originating transition and subsequent retention or expiry; a standalone snapshot cannot prove that earlier command history existed.

## Reviewing and finishing

`finish-game` gains optional `checkpoint: WinCheckpoint` and `checkpointId: string`. With both absent, its existing manual-checkpoint behavior and output bytes remain unchanged. Explicit `manual` cannot carry a checkpoint ID. Nonmanual choices require a rule-based outcome, the declared capability, the exact current window ID and a kind offered by that window. The engine evaluates the selected rule checkpoint against the current state and compares the full supplied outcome before accepting it.

When both kinds are available, they are separate review contexts. The moderator chooses the context explicitly. This contract defines no priority between different checkpoint kinds and no automatic winner publication. Ambiguous or conflicting rules still require a ruling. An expired or replaced window cannot finalize a previously displayed preview.

Successful finish uses the existing disclosure barrier and public winner allowlist. The checkpoint ID, eliminated list, predicates, private reason and source references remain private. The accepted command and complete journal retain attribution. Existing storage CAS, receipts, encryption, Backup/Restore and replay apply without changing their names, AAD, keys or outer file formats.

## Verification

Cover real phase completion and elimination transitions, final-state no-op/revival, combined kinds, deferred and voting entry, stale or forged IDs, expiration and harmless retention, pause/resume, terminal clearing, undo/redo, manual compatibility, exact rule outcomes, recipient privacy, concurrent finish and encrypted compressed Backup/Restore with complete replay. A generic checkpoint test is not a Golden Test for an unverified named scenario.
