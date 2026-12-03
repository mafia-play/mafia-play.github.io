import { sameJson, validateJsonSafety } from '../../domain/safety';
import { validateScenario } from '../../domain/validation';
import type { ScenarioDefinition } from '../../domain/types';
import { assertJson } from '../../storage/json';
import type { LocalStore, StoredDocument, WorkspaceSession } from '../../storage/types';
import { validRecoveryCandidate, type SetupDraft } from './setupRecovery';
import {
  SetupBuilderError,
  validSetupBuilderId,
  validSetupBuilderRequest,
  type SetupBuilderRequest,
} from './setupBuilderRequest';
import { setupOriginDraftId, type SetupOrigin } from './setupBuilderRoutes';

export { SetupBuilderError } from './setupBuilderRequest';

export interface SetupBuilderReview {
  readonly value: SetupDraft;
  readonly revision: number;
}

type RequestDraft = SetupDraft & { readonly builderRequest?: SetupBuilderRequest };

function checkedDraft(input: unknown): asserts input is RequestDraft {
  try {
    if (!validateJsonSafety(input).valid || !validRecoveryCandidate(input))
      throw new SetupBuilderError('INVALID_REQUEST');
    assertJson(input);
  } catch {
    throw new SetupBuilderError('INVALID_REQUEST');
  }
}

function requestOf(value: RequestDraft, requestId?: string): SetupBuilderRequest {
  const request = value.builderRequest;
  if (!validSetupBuilderRequest(request) || (requestId !== undefined && request.id !== requestId))
    throw new SetupBuilderError('INVALID_REQUEST');
  return request;
}

function checkedReview(review: SetupBuilderReview, requestId?: string): SetupBuilderRequest {
  if (!review || !Number.isSafeInteger(review.revision) || review.revision < 1)
    throw new SetupBuilderError('INVALID_REQUEST');
  checkedDraft(review.value);
  return requestOf(review.value, requestId);
}

export function withSetupBuilderRequest(draft: SetupDraft, request: SetupBuilderRequest): SetupDraft {
  checkedDraft(draft);
  if (!validSetupBuilderRequest(request)) throw new SetupBuilderError('INVALID_REQUEST');
  if (draft.scenarioKey !== request.sourceScenarioKey) throw new SetupBuilderError('SOURCE_CHANGED');
  const next = { ...structuredClone(draft), builderRequest: structuredClone(request) };
  checkedDraft(next);
  return next;
}

export async function readSetupBuilderReview(
  store: LocalStore,
  session: WorkspaceSession,
  origin: SetupOrigin,
  requestId: string,
): Promise<SetupBuilderReview> {
  if (!validSetupBuilderId(requestId)) throw new SetupBuilderError('INVALID_REQUEST');
  const document = await store.read(session, 'settings', setupOriginDraftId(origin));
  if (!document) throw new SetupBuilderError('INVALID_REQUEST');
  const review = { value: document.value as SetupDraft, revision: document.revision };
  checkedReview(review, requestId);
  return structuredClone(review);
}

/** Keep setup inputs intact; the new identity requires explicit manual-choice review. */
export function applySetupBuilderVersion(
  review: SetupBuilderReview,
  scenario: ScenarioDefinition,
): SetupDraft {
  const request = checkedReview(review);
  if (review.value.scenarioKey !== request.sourceScenarioKey) throw new SetupBuilderError('SOURCE_CHANGED');
  if (!validateScenario(scenario).valid) throw new SetupBuilderError('SCENARIO_NOT_SAVED');
  const key = `${scenario.id}@${scenario.version}`;
  if (key === request.sourceScenarioKey) throw new SetupBuilderError('VERSION_NOT_INDEPENDENT');
  const { builderRequest: _request, ...retained } = review.value as RequestDraft;
  const next: SetupDraft = {
    ...structuredClone(retained),
    scenarioKey: key,
    mode: retained.mode === 'distributor' ? 'distributor' : 'custom',
    presetId: null,
    favoriteId: null,
    favoriteRevision: null,
    groupScenarioChosen: true,
  };
  checkedDraft(next);
  return next;
}

/** Source verification and destination CAS are separate document operations. */
export async function commitSetupBuilderVersion(
  store: LocalStore,
  session: WorkspaceSession,
  origin: SetupOrigin,
  requestId: string,
  review: SetupBuilderReview,
  scenario: ScenarioDefinition,
  current: () => boolean,
): Promise<StoredDocument<SetupDraft>> {
  const active = () => {
    if (!current()) throw new SetupBuilderError('STALE_CONTEXT');
  };
  active();
  if (!validSetupBuilderId(requestId)) throw new SetupBuilderError('INVALID_REQUEST');
  checkedReview(review, requestId);
  const captured = structuredClone(review);
  const next = applySetupBuilderVersion(captured, scenario);
  const savedScenario = structuredClone(scenario);
  const key = `${savedScenario.id}@${savedScenario.version}`;
  const id = setupOriginDraftId(origin);
  const saved = await store.read(session, 'scenarios', key);
  active();
  if (!saved || !sameJson(saved.value, savedScenario)) throw new SetupBuilderError('SCENARIO_NOT_SAVED');
  const target = await store.read(session, 'settings', id);
  active();
  if (!target || target.revision !== captured.revision || !sameJson(target.value, captured.value))
    throw new SetupBuilderError('SETUP_CHANGED');
  checkedReview({ value: target.value as SetupDraft, revision: target.revision }, requestId);
  if (
    (target.value as SetupDraft).scenarioKey !== requestOf(captured.value as RequestDraft).sourceScenarioKey
  )
    throw new SetupBuilderError('SOURCE_CHANGED');
  active();
  try {
    return await store.put(session, 'settings', id, next, { expectedRevision: captured.revision });
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'REVISION_CONFLICT')
      throw new SetupBuilderError('SETUP_CHANGED');
    throw error;
  }
}
