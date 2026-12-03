import { validateScenario } from '../../domain/validation';
import { validateJsonSafety } from '../../domain/safety';
import type { ScenarioDefinition } from '../../domain/types';

export interface SetupBuilderRequest {
  readonly version: 1;
  readonly id: string;
  readonly sourceScenarioKey: string;
  readonly sourceScenario: ScenarioDefinition;
  readonly copyScenarioId: string;
}

export type SetupBuilderErrorCode =
  | 'STALE_CONTEXT'
  | 'INVALID_REQUEST'
  | 'SETUP_CHANGED'
  | 'SOURCE_CHANGED'
  | 'SCENARIO_NOT_SAVED'
  | 'VERSION_NOT_INDEPENDENT';

export class SetupBuilderError extends Error {
  readonly name = 'SetupBuilderError';
  constructor(readonly code: SetupBuilderErrorCode) {
    super(code);
  }
}

const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/u;

export function validSetupBuilderId(value: unknown, maximum = 64): value is string {
  return typeof value === 'string' && value.length <= maximum && identifier.test(value);
}

export function validSetupBuilderRequest(input: unknown): input is SetupBuilderRequest {
  if (!validateJsonSafety(input).valid || !input || typeof input !== 'object' || Array.isArray(input))
    return false;
  const value = input as Partial<SetupBuilderRequest>;
  const keys = ['version', 'id', 'sourceScenarioKey', 'sourceScenario', 'copyScenarioId'];
  return (
    Object.keys(input).length === keys.length &&
    keys.every((key) => Object.hasOwn(input, key)) &&
    value.version === 1 &&
    validSetupBuilderId(value.id) &&
    validSetupBuilderId(value.copyScenarioId, 128) &&
    validateScenario(value.sourceScenario).valid &&
    value.sourceScenarioKey === `${value.sourceScenario!.id}@${value.sourceScenario!.version}` &&
    value.copyScenarioId !== value.sourceScenario!.id
  );
}

/** Capture the selected definition as inert data, without consulting a catalog. */
export function createSetupBuilderRequest(
  source: ScenarioDefinition,
  id: string,
  copyScenarioId: string,
): SetupBuilderRequest {
  if (
    !validateScenario(source).valid ||
    !validSetupBuilderId(id) ||
    !validSetupBuilderId(copyScenarioId, 128)
  )
    throw new SetupBuilderError('INVALID_REQUEST');
  const request = {
    version: 1 as const,
    id,
    sourceScenarioKey: `${source.id}@${source.version}`,
    sourceScenario: source,
    copyScenarioId,
  };
  if (!validSetupBuilderRequest(request)) throw new SetupBuilderError('INVALID_REQUEST');
  return structuredClone(request);
}
