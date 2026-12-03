import type { GameMode, PlayerInput } from '../../domain/types';
import { sameJson, validateJsonSafety } from '../../domain/safety';
import type { LocalStore, WorkspaceSession } from '../../storage/types';
import type { DraftReplacementResult } from '../../app/draftQueue';
import { validManualAssignmentDraft, type ManualAssignmentDraft } from './manualAssignmentDraft';
import { validSetupBuilderRequest, type SetupBuilderRequest } from './setupBuilderRequest';

export interface SetupDraft {
  name: string;
  scenarioKey: string;
  mode: GameMode;
  presetId: string | null;
  players: PlayerInput[];
  counts: Record<string, number>;
  method: 'random' | 'ordered' | 'manual';
  manualAssignment?: ManualAssignmentDraft;
  builderRequest?: SetupBuilderRequest;
  favoriteId?: string | null;
  favoriteRevision?: number | null;
  groupId?: string | null;
  groupName?: string | null;
  groupScenarioChosen?: boolean;
}
export function validSetupDraft(value: unknown): value is SetupDraft {
  const d = value as SetupDraft;
  return (
    !!d &&
    typeof d.name === 'string' &&
    typeof d.scenarioKey === 'string' &&
    ['standard', 'custom', 'distributor'].includes(d.mode) &&
    Array.isArray(d.players) &&
    d.players.length <= 1000 &&
    d.players.every((p) => typeof p.id === 'string' && typeof p.name === 'string') &&
    !!d.counts &&
    Object.values(d.counts).every((v) => Number.isSafeInteger(v) && v >= 0 && v <= 1000) &&
    ['random', 'ordered', 'manual'].includes(d.method) &&
    (d.manualAssignment === undefined || validManualAssignmentDraft(d.manualAssignment)) &&
    (d.builderRequest === undefined || validSetupBuilderRequest(d.builderRequest)) &&
    (d.favoriteId === undefined || d.favoriteId === null || typeof d.favoriteId === 'string') &&
    (d.favoriteRevision === undefined ||
      d.favoriteRevision === null ||
      (Number.isSafeInteger(d.favoriteRevision) && d.favoriteRevision > 0)) &&
    (d.groupId === undefined || d.groupId === null || typeof d.groupId === 'string') &&
    (d.groupName === undefined || d.groupName === null || typeof d.groupName === 'string') &&
    (d.groupScenarioChosen === undefined || typeof d.groupScenarioChosen === 'boolean')
  );
}
export interface SetupRecoveryContext {
  readonly store: LocalStore;
  readonly session: WorkspaceSession;
  readonly originKey: string;
  readonly draftId: string;
  readonly legacyId: string;
}
export interface SetupRecoveryDraft {
  readonly value: SetupDraft;
  readonly ready: boolean;
  readonly pending: boolean;
  readonly conflict: boolean;
  flush(): Promise<boolean>;
  reload(): Promise<unknown>;
  replaceReviewed(
    next: SetupDraft,
    review: { value: SetupDraft; revision: number | null },
  ): Promise<DraftReplacementResult>;
}
export interface SetupRecoveryReview {
  readonly context: SetupRecoveryContext;
  readonly source: { readonly value: SetupDraft; readonly revision: number };
  readonly destination: { readonly value: SetupDraft; readonly revision: number | null };
}
export class SetupRecoveryError extends Error {
  constructor(
    readonly code:
      | 'stale'
      | 'invalid-source'
      | 'missing-source'
      | 'source-changed'
      | 'target-changed'
      | 'draft-blocked',
  ) {
    super(code);
    this.name = 'SetupRecoveryError';
  }
}
export function validRecoveryCandidate(value: unknown): value is SetupDraft {
  try {
    return validateJsonSafety(value).valid && validSetupDraft(value);
  } catch {
    return false;
  }
}
function currentDraft(current: () => SetupRecoveryDraft | null, value?: SetupDraft): SetupRecoveryDraft {
  const draft = current();
  if (!draft || (value && !sameJson(draft.value, value))) throw new SetupRecoveryError('stale');
  if (!draft.ready || draft.conflict) throw new SetupRecoveryError('draft-blocked');
  return draft;
}

/** Read both versions for review. No baseline record or migration is written. */
export async function prepareSetupRecovery(
  context: SetupRecoveryContext,
  current: () => SetupRecoveryDraft | null,
): Promise<SetupRecoveryReview> {
  const draft = currentDraft(current);
  const value = structuredClone(draft.value);
  if (draft.pending && !(await draft.flush())) throw new SetupRecoveryError('draft-blocked');
  currentDraft(current, value);
  const [source, destination] = await Promise.all([
    context.store.read<unknown>(context.session, 'settings', context.legacyId),
    context.store.read<SetupDraft>(context.session, 'settings', context.draftId),
  ]);
  currentDraft(current, value);
  if (!source) throw new SetupRecoveryError('missing-source');
  if (!validRecoveryCandidate(source.value)) throw new SetupRecoveryError('invalid-source');
  if (destination && !sameJson(destination.value, value)) throw new SetupRecoveryError('target-changed');
  return {
    context,
    source: { value: structuredClone(source.value), revision: source.revision },
    destination: { value, revision: destination?.revision ?? null },
  };
}

/** Copy this reviewed source revision. The destination CAS is not a cross-document transaction. */
export async function copyReviewedSetup(
  context: SetupRecoveryContext,
  review: SetupRecoveryReview,
  current: () => SetupRecoveryDraft | null,
): Promise<DraftReplacementResult> {
  if (review.context !== context) throw new SetupRecoveryError('stale');
  const draft = currentDraft(current, review.destination.value);
  if (draft.pending && !(await draft.flush())) throw new SetupRecoveryError('draft-blocked');
  currentDraft(current, review.destination.value);
  const [source, destination] = await Promise.all([
    context.store.read<unknown>(context.session, 'settings', context.legacyId),
    context.store.read<SetupDraft>(context.session, 'settings', context.draftId),
  ]);
  const latest = currentDraft(current, review.destination.value);
  if (!source || source.revision !== review.source.revision || !sameJson(source.value, review.source.value))
    throw new SetupRecoveryError('source-changed');
  if (
    (destination?.revision ?? null) !== review.destination.revision ||
    (destination && !sameJson(destination.value, review.destination.value))
  )
    throw new SetupRecoveryError('target-changed');
  return latest.replaceReviewed(structuredClone(review.source.value), {
    value: structuredClone(review.destination.value),
    revision: review.destination.revision,
  });
}
