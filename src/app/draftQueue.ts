import { sameJson } from '../domain/safety';

/** One controller owns exactly one document/session context. It never switches
 * keys while work is queued; React creates a new controller for a new context. */
export interface DraftSnapshot<T> {
  readonly value: T;
  readonly ready: boolean;
  readonly pending: boolean;
  readonly conflict: boolean;
}

export interface DraftPersistence<T> {
  read(): Promise<{ readonly revision: number; readonly value: T } | null>;
  write(value: T, expectedRevision: number | null): Promise<{ readonly revision: number }>;
}

export interface DraftQueueOptions<T> {
  readonly initial: T;
  readonly valid: (input: unknown) => input is T;
  readonly persistence: DraftPersistence<T>;
  readonly onChange: (snapshot: DraftSnapshot<T>) => void;
  readonly onError: (error: unknown) => void;
}

export type DraftReplacementResult =
  | { readonly status: 'saved'; readonly adopted: boolean; readonly revision: number }
  | { readonly status: 'stale' | 'busy' | 'failed' };
export interface DraftReplacementReview<T> {
  readonly value: T;
  readonly revision: number | null;
}

export class DraftQueue<T> {
  readonly #options: DraftQueueOptions<T>;
  #value: T;
  #revision: number | null = null;
  #ready = false;
  #blocked = false;
  #active = true;
  #pending = 0;
  #version = 0;
  #savedVersion = 0;
  #loading: Promise<void> | null = null;
  #tail: Promise<void> = Promise.resolve();
  #replacementPending = false;

  constructor(options: DraftQueueOptions<T>) {
    this.#options = options;
    this.#value = structuredClone(options.initial);
  }

  get snapshot(): DraftSnapshot<T> {
    return { value: this.#value, ready: this.#ready, pending: this.#pending > 0, conflict: this.#blocked };
  }

  #publish(): void {
    if (this.#active) this.#options.onChange(this.snapshot);
  }

  #fail(error: unknown): void {
    this.#blocked = true;
    this.#publish();
    if (this.#active) this.#options.onError(error);
  }

  load(): Promise<void> {
    if (this.#loading) return this.#loading;
    if (!this.#active) return Promise.resolve();
    this.#loading = (async () => {
      try {
        const document = await this.#options.persistence.read();
        if (!this.#active) return;
        if (document) {
          if (!this.#options.valid(document.value)) throw new Error('INVALID_DRAFT');
          this.#value = structuredClone(document.value);
          this.#revision = document.revision;
        }
        this.#ready = true;
        this.#publish();
      } catch (error) {
        if (this.#active) this.#fail(error);
      }
    })();
    return this.#loading;
  }

  update(next: T): boolean {
    if (!this.#active || !this.#ready) return false;
    try {
      if (!this.#options.valid(next)) throw new Error('INVALID_DRAFT');
      this.#value = structuredClone(next);
    } catch (error) {
      this.#fail(error);
      return false;
    }
    this.#version++;
    if (this.#blocked) {
      this.#publish();
      return false;
    }
    this.#pending++;
    this.#publish();
    this.#tail = this.#tail
      .then(async () => {
        if (this.#blocked || this.#savedVersion === this.#version) return;
        // Coalesce changes that arrived before this job started. Later edits have
        // a separate version and remain pending when this write finishes.
        const version = this.#version;
        const value = structuredClone(this.#value);
        const saved = await this.#options.persistence.write(value, this.#revision);
        this.#revision = saved.revision;
        this.#savedVersion = version;
      })
      .catch((error) => this.#fail(error))
      .finally(() => {
        this.#pending--;
        this.#publish();
      });
    return true;
  }

  async flush(): Promise<boolean> {
    if (!this.#active) return false;
    await this.load();
    if (!this.#active || !this.#ready || this.#blocked) return false;
    for (;;) {
      const observed = this.#tail;
      await observed;
      if (!this.#active || this.#blocked) return false;
      // A new edit can append a job while flush is awaiting an earlier tail.
      if (observed === this.#tail && this.#pending === 0) return true;
    }
  }

  /** Write an explicitly reviewed whole value before adopting it in this queue. */
  async replaceReviewed(next: T, review: DraftReplacementReview<T>): Promise<DraftReplacementResult> {
    if (this.#replacementPending) return { status: 'busy' };
    if (!this.#active || this.#blocked) return { status: 'failed' };
    this.#replacementPending = true;
    try {
      const captured = structuredClone(review);
      const candidate = structuredClone(next);
      if (!(await this.flush())) return { status: 'failed' };
      if (!this.#active || this.#revision !== captured.revision || !sameJson(this.#value, captured.value))
        return { status: 'stale' };
      let replacement: T;
      try {
        if (!this.#options.valid(candidate)) throw new Error('INVALID_DRAFT');
        replacement = candidate;
      } catch (error) {
        this.#fail(error);
        return { status: 'failed' };
      }
      const version = this.#version;
      let result: DraftReplacementResult = { status: 'stale' };
      this.#pending++;
      this.#publish();
      const task = this.#tail
        .then(async () => {
          if (
            !this.#active ||
            this.#blocked ||
            this.#version !== version ||
            this.#revision !== captured.revision ||
            !sameJson(this.#value, captured.value)
          )
            return;
          const adoptedValue = structuredClone(replacement);
          const saved = await this.#options.persistence.write(replacement, this.#revision);
          this.#revision = saved.revision;
          const adopted = this.#active && this.#version === version;
          if (adopted) {
            this.#value = adoptedValue;
            this.#version++;
            this.#savedVersion = this.#version;
          }
          result = { status: 'saved', adopted, revision: saved.revision };
        })
        .catch((error) => {
          this.#fail(error);
          result = { status: 'failed' };
        })
        .finally(() => {
          this.#pending--;
          this.#publish();
        });
      this.#tail = task;
      await task;
      return result;
    } catch (error) {
      this.#fail(error);
      return { status: 'failed' };
    } finally {
      this.#replacementPending = false;
    }
  }

  /** Already requested writes may finish against their original adapter. The
   * old context cannot publish UI state, report an error or accept new edits. */
  dispose(): void {
    this.#active = false;
  }
}
