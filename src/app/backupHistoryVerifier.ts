import type { GameEvent } from '../domain/types';
import type { OpenLocalStoreOptions } from '../storage/types';
import { EngineClient, EngineClientError, type EngineClientOptions } from './engineClient';
import { sameJsonValue } from './history';
import { replayHistory } from './replayHistory';

/** Backup validation has its own lifecycle, without opening a game collection. */
export class BackupHistoryVerifier {
  #client: EngineClient | null = null;
  #idle: ReturnType<typeof setTimeout> | null = null;
  #active = 0;
  #closed = false;

  constructor(private readonly options: EngineClientOptions = {}) {}

  readonly validate: NonNullable<OpenLocalStoreOptions['validateGameHistory']> = async (
    snapshot,
    events,
    context,
  ) => {
    if (this.#closed) throw new EngineClientError('ENGINE_CLOSED');
    if (context.signal?.aborted) throw new EngineClientError('ENGINE_CANCELLED');
    if (this.#idle !== null) {
      clearTimeout(this.#idle);
      this.#idle = null;
    }
    if (!this.#client) {
      this.#client = new EngineClient(this.options);
      this.#client.setContext(Object.freeze({}));
    }
    const client = this.#client;
    this.#active++;
    try {
      const result = await replayHistory(
        (payload, options) => client.run('replay', payload, options),
        events as GameEvent[],
        { signal: context.signal },
      );
      if (this.#closed) throw new EngineClientError('ENGINE_CLOSED');
      if (context.signal?.aborted) throw new EngineClientError('ENGINE_CANCELLED');
      if (!result.valid || !sameJsonValue(result.state, snapshot))
        throw new Error('HISTORY_SNAPSHOT_MISMATCH');
    } finally {
      this.#active--;
      if (!this.#closed && this.#active === 0) {
        this.#idle = setTimeout(() => {
          this.#idle = null;
          this.#client?.dispose();
          this.#client = null;
        }, 0);
      }
    }
  };

  dispose(): void {
    if (this.#closed) return;
    this.#closed = true;
    if (this.#idle !== null) clearTimeout(this.#idle);
    this.#idle = null;
    this.#client?.dispose();
    this.#client = null;
  }
}
