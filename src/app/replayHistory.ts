import type { GameEvent, GameState, ReplayResult } from '../domain/types';
import { AGGREGATE_JSON_OPTIONS, assertJson, freezeJson, LIMITS } from '../storage/json';
import { EngineClientError } from './engineClient';

export interface ReplayHistoryPayload {
  readonly base: GameState | null;
  readonly events: readonly GameEvent[];
}
export type ReplayHistoryRunner = (
  payload: ReplayHistoryPayload,
  options: { readonly signal?: AbortSignal },
) => Promise<ReplayResult>;

const MAX_CHUNK_EVENTS = 16;
const MAX_CHUNK_EVENT_NODES = 250_000;
const checkAbort = (signal?: AbortSignal) => {
  if (signal?.aborted) throw new EngineClientError('ENGINE_CANCELLED');
};

/** JSON has already passed the same inert-data safety check as EngineClient. */
function nodes(value: unknown): number {
  let count = 0;
  const pending = [value];
  while (pending.length) {
    const current = pending.pop();
    count++;
    if (current !== null && typeof current === 'object')
      for (const entry of Object.values(current)) pending.push(entry);
  }
  return count;
}

/** Only the Worker evaluates rules. Intermediate verified bases stay private. */
export async function replayHistory(
  run: ReplayHistoryRunner,
  rawEvents: readonly GameEvent[],
  options: { readonly signal?: AbortSignal } = {},
): Promise<ReplayResult> {
  const { signal } = options;
  checkAbort(signal);
  let events: readonly GameEvent[];
  try {
    // Chunking must not grant a larger whole-journal input budget.
    assertJson(
      {
        version: 1,
        requestId: 1,
        generation: 1,
        operation: 'replay',
        payload: { base: null, events: rawEvents },
      },
      AGGREGATE_JSON_OPTIONS,
    );
    if (!Array.isArray(rawEvents) || rawEvents.length > LIMITS.events) throw new Error();
    for (const event of rawEvents) assertJson(event);
    events = freezeJson(structuredClone(rawEvents));
  } catch {
    throw new EngineClientError('ENGINE_INVALID_REQUEST');
  }
  checkAbort(signal);
  const commandIds = new Set<string>();
  const costs: number[] = [];
  for (const event of events) {
    // Domain shape, identity, sequence and recorded results remain Worker checks.
    if (event && typeof event === 'object' && typeof event.commandId === 'string') {
      if (commandIds.has(event.commandId))
        return freezeJson({
          valid: false,
          issues: [
            {
              code: 'DUPLICATE_REPLAY_COMMAND',
              severity: 'error',
              messageKey: 'engine.duplicate_replay_command',
            },
          ],
        });
      commandIds.add(event.commandId);
    }
    costs.push(nodes(event));
  }
  let base: GameState | null = null;
  let offset = 0;
  do {
    checkAbort(signal);
    let end = offset;
    let eventNodes = 0;
    while (end < events.length && end - offset < MAX_CHUNK_EVENTS) {
      if (end > offset && eventNodes + costs[end] > MAX_CHUNK_EVENT_NODES) break;
      eventNodes += costs[end++];
    }
    // An individually valid large event remains indivisible. EngineClient still
    // checks its complete base-plus-events message and every record separately.
    const result = await run({ base, events: events.slice(offset, end) }, { signal });
    checkAbort(signal);
    if (!result.valid) return result;
    base = result.state;
    offset = end;
  } while (offset < events.length);
  return freezeJson({ valid: true, state: base! });
}
