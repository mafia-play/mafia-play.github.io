import type { RoleId, RoleOrigin, ScenarioDefinition } from './types';

/** Recorded ancestry only. Missing or ambiguous claims never choose a source. */
export function roleOrigin(scenario: ScenarioDefinition, roleId: RoleId): RoleOrigin | null {
  if (!scenario.composition || !scenario.roles.some((role) => role.id === roleId)) return null;
  const matches = scenario.composition.derivations.filter(
    (entry) => entry.kind === 'role' && entry.outputId === roleId,
  );
  const pins =
    matches.length === 1
      ? scenario.composition.sources.filter((source) => source.sha256 === matches[0].sourceHash)
      : [];
  if (matches.length === 1 && pins.length === 1) {
    const pin = pins[0];
    return {
      kind: 'derived',
      name: { fa: pin.name.fa, en: pin.name.en },
      scenarioId: pin.scenarioId,
      version: pin.version,
      roleId: matches[0].sourceId,
    };
  }
  return {
    kind: 'custom',
    name: { fa: scenario.name.fa, en: scenario.name.en },
    scenarioId: scenario.id,
    version: scenario.version,
    roleId,
  };
}
