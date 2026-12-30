# Engine Worker contract

Transport protocol version: `1`. This contract is independent of a scenario name or particular history profile; inputs use the stable domain exports.

## Application API

`src/app/engineClient.ts` exports `EngineClient` and operation/payload/result types.

```ts
const engine = new EngineClient({ maxPending: 8, timeoutMs: 30_000 });
engine.setContext(session); // opaque object identity, main thread only

const result = await engine.run('executeCommand', { state, envelope }, { signal });
// Recheck the current session, then commit the accepted command with storage CAS.

engine.setContext(null); // terminates work and rejects old requests immediately
engine.dispose(); // permanent shutdown
```

| Operation      | Payload                                                | Result            |
| -------------- | ------------------------------------------------------ | ----------------- |
| createGame     | CreateGameInput                                        | EngineResult      |
| executeCommand | `{state:GameState,envelope:CommandEnvelope}`           | EngineResult      |
| resolvePhase   | `{state:GameState}`                                    | ResolutionPreview |
| evaluateWin    | `{state:GameState,checkpoint?:WinCheckpoint}`          | WinEvaluation     |
| replay         | `{base:GameState \| null,events:readonly GameEvent[]}` | ReplayResult      |

`resolvePhase` calls only `resolvePhasePreview`. Saving the result requires a separate executeCommand with `resolve-phase`, followed by commitGame. The UI must not describe a successful computation as a durable save. Versioned historyPolicy passes through the domain input without reinterpretation or mutation; the Worker never inserts it into an old game.

`run` is generic, with its output inferred from the operation literal. `pendingCount` reports active plus queued work; it is not reactive React state, so the UI keeps its own busy state.

## Context isolation, queue and cancellation

- A token is a main-thread object reference, such as the opaque WorkspaceSession. Its value, fields and workspace ID are never sent to the Worker.
- Changing token identity, even to another workspace with the same gameId, advances generation, terminates the Worker and rejects every old-context Promise with ENGINE_CONTEXT_CHANGED.
- setContext(null) does the same. New work without a context rejects with ENGINE_NO_CONTEXT. Reusing the same object does not reset the queue.
- Every request has a unique numeric requestId and an opaque numeric generation. Responses must match requestId, generation, operation, protocol version and the current Worker instance. A retained callback from an expired Worker cannot apply a result.
- The FIFO queue defaults to eight active/pending jobs, configurable from 1 to 64. Full queues return ENGINE_QUEUE_FULL without cloning or enqueuing the new input.
- Cancelling queued work removes only that job. Cancelling active work, timeout or transport failure actually terminates the Worker. Pending jobs in the current context continue on a new Worker; the active job is never silently retried.
- The default deadline is 30 seconds per job after it starts, configurable from 1 to 300,000 milliseconds. This is an operational guard, not a benchmark or scenario runtime guarantee.
- dispose permanently rejects all work with ENGINE_CLOSED. A new lifecycle needs a new instance.

No executable engine function runs on the main thread. Missing Worker support, construction failure or CSP denial returns ENGINE_UNAVAILABLE, without synchronous fallback. The UI must expose the error or an explicit retry.

## Protocol and data boundary

Requests have only these keys:

```ts
{
  version: (1, requestId, generation, operation, payload);
}
```

A successful response has that metadata plus `status:'success',value`. Worker errors add only `status:'error',code`, where code is ENGINE_INVALID_REQUEST or ENGINE_FAILED. Imported property names/function paths are never executed. The allowlist contains five fixed operations.

The main thread checks inert bounded JSON before enqueue and takes a detached clone; later caller mutations cannot alter queued input. The Worker rechecks envelope, operation payload and JSON safety. The same domain validates rule semantics. createGame/executeCommand can legitimately return rejected or needs-ruling; those are domain results, not transport failures.

The main receiver checks envelope, JSON safety and a cheap output shape. Full state validation before storage and CAS still apply. Returned data is detached and frozen. Original errors, stacks, passphrases, tokens and private payloads never become public error messages. `EngineClientError.code` and message use fixed values:

`ENGINE_UNAVAILABLE`, `ENGINE_NO_CONTEXT`, `ENGINE_CONTEXT_CHANGED`, `ENGINE_CANCELLED`, `ENGINE_CLOSED`, `ENGINE_QUEUE_FULL`, `ENGINE_INVALID_REQUEST`, `ENGINE_INVALID_RESPONSE`, `ENGINE_FAILED`, `ENGINE_TIMEOUT`.

The message budget is separate from per-record limits: an aggregate envelope/payload permits at most 4,194,304 nodes; each state, create input, command and event retains its own 500,000-node ceiling. Replay permits at most 100,000 events. Safety traversal limits UTF-8 text to 64 MiB, one string to 1 MiB and depth to 32. Cycles, accessors and forbidden prototype keys reject before clone/freeze. This profile is compatible with Backup, which also limits the exact serialized total to 64 MiB. Structured clone is not a JSON file format; these counts do not promise runtime or resident-memory size.

Replay node counts include all events, but no event/state may use the whole aggregate allowance. Accepted and successful-replay results also enforce individual state/event bounds. A history with several hundred thousand nodes spread across small records is therefore not wrongly rejected by a single-record limit.

The Worker has no programmed access to IndexedDB, localStorage, WebCrypto keys, network, external APIs, UI or storage. Computation is pure; time, random allocation and command IDs are explicit inputs. Termination does not promise physical memory erasure or protection from a compromised device/extension.

Queue and message counts are bounded. Initial clone/validation and structured-clone transfer still cost main-thread time. The Worker moves expensive rules/replay work, not all serialization/rendering. Real-browser performance and offline Worker caching have separate gates.

## Storage connection

After await, the app must verify that the session is still the same reference, then submit only an accepted result to storage with the snapshot's expectedRevision. The Worker does not own commits. Context invalidation must accompany UI clearing, lock, reset or session changes.

For Backup, the trusted asynchronous history callback awaits replay from base=null and compares its result exactly with the snapshot. Staging tokens issue only after all validation completes. Worker/crypto awaits stay outside transactions; the final transaction awaits only IDB requests. The storage contract records that path.

### Bounded complete-history replay

`src/app/replayHistory.ts` coordinates complete journals through the existing `replay` operation. Before any job, it enforces the original null-base message's aggregate JSON limits, the 100,000-event ceiling and every event's independent 500,000-node ceiling. It then takes one detached, frozen event snapshot. Dividing work does not admit a larger journal, change a saved history policy or skip a validator.

The adapter retains a command-ID set for the entire supplied journal. A repeated command ID returns the existing `DUPLICATE_REPLAY_COMMAND` failure even when its first use is in an earlier job and has already left the snapshot's bounded undo stack. This is necessary because the domain's per-call replay set cannot see events from previous calls. Full domain event validation remains in the Worker.

Each job contains at most 16 events and targets at most 250,000 event value nodes. One individually valid larger event is indivisible and runs alone. These two sizes are scheduling choices, not additional import allowances or scenario rules. EngineClient and the Worker still enforce the complete base-plus-chunk envelope, each state and each event under the unchanged limits. A single expensive event may still time out; it is never divided into partial effects.

The first job always has `base:null`. A later base is exactly the immediately preceding successful Worker result, never a caller-supplied snapshot, unverified checkpoint or cached catalogue version. The domain therefore continues to check creation requirements, contiguous sequences/revisions, the supported single-event command batches and exact recorded results across job boundaries. An invalid result stops the whole operation. No verified prefix is persisted, returned as a successful complete journal or shown as a completed replay.

Every job keeps EngineClient's 30-second default deadline, queue rules and actual Worker termination on abort, timeout or context change. The adapter captures the submitted signal reference once and checks that same live signal before and after every await; replacing the caller's options cannot redirect cancellation. It stops on the first failure and does not retry a timed-out job. Backup uses its existing separate client lifecycle and still compares the final state exactly with the expected snapshot before export, stage or restore can finish. GameHistory calls through the provider's session-checked computation function; changing the store, workspace, game or journal head aborts its current replay and clears its old result. Its requested cursor selects a complete prefix beginning at creation, which is verified from null in the same manner.

The adapter performs bounded JSON safety, cloning and command-ID bookkeeping on the main thread. It executes no domain rule, replay reducer or state validator there. Those preparatory costs and per-job transfer costs remain separate from responsive-browser and physical-device acceptance. Node timings in the performance receipt do not establish a browser timeout or phone performance result.

Storage passes `{signal}` to the callback; the adapter forwards it to `run('replay', ..., {signal})`. A rejected Promise blocks export/stage/restore. reset/close/release cancel dependent work. Restore also checks durable resetEpoch in its transaction, so even a missing BroadcastChannel message cannot write an expired stage after Reset. The Worker owns none of those writes or database epochs.

Backup validation uses a separate EngineClient with an opaque lifecycle token created by the store-opening effect. This permits validated restore from the locked welcome screen without opening an existing collection or changing the gameplay context. Consecutive history checks share the client until an idle turn; close and effect cleanup dispose it. Each effect setup creates a new verifier, including React StrictMode setup after cleanup. This token grants no storage access, and restore still requires the storage import token, abort checks and fresh destination IDs.

## Tests and evidence limits

`tests/app/engineClient.test.ts` uses a mock port with terminate, retained callbacks, actual protocol requests and controlled timers. It covers FIFO, detached inputs, queue bounds, queued/active abort, context change/null, late expired-instance responses, wrong IDs/generations, timeout, dispose, Worker errors, messageerror, incompatible envelopes and no fallback.

The Worker dispatcher also runs the five real domain functions: creation, rename, preview, a win needing a ruling, and event-chain replay. These tests certify no published scenario. They do not replace actual DedicatedWorker, CSP, offline-cache or target-browser checks.

A transport test with two safe JSON records totaling more than 500,000 nodes verifies aggregate transfer followed by semantic validation. These synthetic records intentionally are not domain events, so replay is invalid. The separate actual large-bundle probe in `tests/performance/backup-budget-after.json` proves storage structural validation only; that probe alone does not prove browser Worker execution.
