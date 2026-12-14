import {
  checkCommand,
  checkCreate,
  checkEvent,
  checkGame,
  checkScenario,
  checkSetup,
} from './generated/validators.js';
import { cloneJson, issue, LIMITS, sameJson, validateJsonSafety, validTimestamp } from './safety';
import { historyCost, HISTORY_BUDGET_V1 } from './history';
import { votingPositionIssues } from './voting';
import { bindPlayer, redirectGuard, routeSelectedTargets, type RedirectGuard } from './routing';
import { deferredPositionIssues } from './deferred';
import { itemPositionIssues } from './items';
import { winCheckpointPositionIssues } from './win-checkpoints';
import {
  abilityOwnershipPositionIssues,
  abilityResourceKey,
  findPlayerAbility,
  usesAbilityOwnership,
} from './abilities';
import type {
  AbilityDefinition,
  AllocationEntry,
  CommandEnvelope,
  CreateGameInput,
  EffectDefinition,
  EngineIssue,
  GameEvent,
  GameOutcome,
  GamePosition,
  GameState,
  Predicate,
  PhaseResolution,
  PlayerStatus,
  ScenarioDefinition,
  ScenarioValidationResult,
  SetupInput,
  ValidationResult,
} from './types';

/** Actual interpreter primitives, never a source/officialness badge. */
export const SUPPORTED_CAPABILITIES = Object.freeze([
  'setup.v1',
  'allocation.v1',
  'phase-graph.v1',
  'manual-ruling.v1',
  'target-validation.v1',
  'predicate.v1',
  'win-evaluation.v1',
  'vote-record.v1',
  'sequential-resolution.v1',
  'eliminate.v1',
  'revive.v1',
  'change-team.v1',
  'observe.v1',
  'explicit-pass.v1',
  'phase-resolved.v1',
  'phase-protection.v1',
  'phase-block.v1',
  'phase-voting.v1',
  'phase-redirect.v1',
  'phase-actor-order.v1',
  'individual-winners.v1',
  'phase-deferred.v1',
  'item-ownership.v1',
  'ability-ownership.v1',
  'win-checkpoints.v1',
]);

type FixedCheck = typeof checkScenario;
const ok = (): ValidationResult => ({ valid: true, issues: [] });
const done = (issues: EngineIssue[]): ValidationResult => ({
  valid: !issues.some((entry) => entry.severity === 'error'),
  issues,
});

export function fixedValidation(
  input: unknown,
  check: FixedCheck,
  stringLimit = LIMITS.jsonStringUnits,
): ValidationResult {
  const safety = validateJsonSafety(input, stringLimit);
  if (!safety.valid) return safety;
  if (check(input)) return ok();
  const error = check.errors?.[0];
  const path =
    error?.instancePath
      .split('/')
      .slice(1)
      .map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~')) ?? [];
  return {
    valid: false,
    issues: [{ ...issue('SCHEMA_INVALID', path), params: { keyword: error?.keyword ?? 'unknown' } }],
  };
}

function duplicates(values: readonly (string | number)[]): boolean {
  return new Set(values).size !== values.length;
}
function checkUnique(
  values: readonly (string | number)[],
  path: readonly (string | number)[],
  issues: EngineIssue[],
): void {
  if (duplicates(values)) issues.push(issue('DUPLICATE_ID', path));
}
function reference(
  value: string,
  ids: ReadonlySet<string>,
  path: readonly (string | number)[],
  issues: EngineIssue[],
): void {
  if (!ids.has(value)) issues.push(issue('UNKNOWN_REFERENCE', path));
}

function validatePredicate(
  predicate: Predicate,
  teams: ReadonlySet<string>,
  players: ReadonlySet<string> | null,
  path: readonly (string | number)[],
  issues: EngineIssue[],
): void {
  let nodes = 0;
  const walk = (node: Predicate, depth: number): void => {
    nodes += 1;
    if (depth > LIMITS.predicateDepth || nodes > LIMITS.predicateNodes) {
      if (nodes <= LIMITS.predicateNodes + 1) issues.push(issue('PREDICATE_LIMIT', path));
      return;
    }
    switch (node.op) {
      case 'literal':
      case 'phase-resolved':
        break;
      case 'all':
      case 'any':
        node.args.forEach((child) => walk(child, depth + 1));
        break;
      case 'not':
        walk(node.arg, depth + 1);
        break;
      case 'count-players':
        if (node.teamId !== null) reference(node.teamId, teams, path, issues);
        break;
      case 'compare-team-counts':
        reference(node.leftTeamId, teams, path, issues);
        reference(node.rightTeamId, teams, path, issues);
        break;
      case 'player-team':
        reference(node.teamId, teams, path, issues);
        if (players) reference(node.playerId, players, path, issues);
        break;
      case 'player-status':
        if (players) reference(node.playerId, players, path, issues);
        break;
    }
  };
  walk(predicate, 0);
}

function validateComposition(
  scenario: ScenarioDefinition,
  counts: ReadonlyMap<string, number>,
  path: readonly (string | number)[],
  issues: EngineIssue[],
): void {
  for (const role of scenario.roles) {
    const count = counts.get(role.id) ?? 0;
    if (count < role.minCopies || (role.maxCopies !== null && count > role.maxCopies))
      issues.push(issue('ROLE_COPY_LIMIT', [...path, role.id]));
    if (count > 0) {
      if (role.requiresRoleIds.some((id) => (counts.get(id) ?? 0) === 0))
        issues.push(issue('ROLE_DEPENDENCY', [...path, role.id]));
      if (role.excludesRoleIds.some((id) => (counts.get(id) ?? 0) > 0))
        issues.push(issue('ROLE_CONFLICT', [...path, role.id]));
    }
  }
}

export function validateScenario(input: unknown): ScenarioValidationResult {
  const shape = fixedValidation(input, checkScenario, LIMITS.scenarioStringUnits);
  if (!shape.valid)
    return { ...shape, executable: false, supportedCapabilities: [], unsupportedCapabilities: [] };
  const scenario = input as ScenarioDefinition;
  const issues: EngineIssue[] = [];
  if (scenario.composition) {
    const composition = scenario.composition;
    const hashes = new Set(composition.sources.map((source) => source.sha256));
    checkUnique(
      composition.sources.map((source) => source.sha256),
      ['composition', 'sources'],
      issues,
    );
    checkUnique(
      composition.sources.map((source) => JSON.stringify([source.scenarioId, source.version])),
      ['composition', 'sources'],
      issues,
    );
    reference(composition.contractSourceHash, hashes, ['composition', 'contractSourceHash'], issues);
    checkUnique(
      composition.derivations.map((entry) => JSON.stringify([entry.kind, entry.sourceHash, entry.sourceId])),
      ['composition', 'derivations'],
      issues,
    );
    for (const [index, entry] of composition.derivations.entries()) {
      const path = ['composition', 'derivations', index];
      reference(entry.sourceHash, hashes, path, issues);
      const ancestors = [entry, ...entry.lineage];
      checkUnique(
        ancestors.map((origin) => JSON.stringify([origin.sourceHash, origin.sourceId])),
        [...path, 'lineage'],
        issues,
      );
      for (const ancestor of entry.lineage) reference(ancestor.sourceHash, hashes, path, issues);
    }
  }
  const teams = new Set(scenario.teams.map((team) => team.id));
  const roles = new Set(scenario.roles.map((role) => role.id));
  const phases = new Set(scenario.phases.map((phase) => phase.id));
  const abilities = scenario.roles.flatMap((role) => role.abilities);
  const abilityIds = new Set(abilities.map((ability) => ability.id));
  checkUnique([...scenario.teams.map((team) => team.id)], ['teams'], issues);
  checkUnique(
    scenario.roles.map((role) => role.id),
    ['roles'],
    issues,
  );
  checkUnique(
    scenario.phases.map((phase) => phase.id),
    ['phases'],
    issues,
  );
  checkUnique(
    abilities.map((ability) => ability.id),
    ['abilities'],
    issues,
  );
  checkUnique(
    scenario.presets.map((preset) => preset.id),
    ['presets'],
    issues,
  );
  checkUnique(
    scenario.winRules.map((rule) => rule.id),
    ['winRules'],
    issues,
  );
  checkUnique(
    scenario.provenance.sources.map((source) => source.id),
    ['provenance', 'sources'],
    issues,
  );
  if (scenario.guide) {
    const sourceIds = new Set(scenario.provenance.sources.map((source) => source.id));
    checkUnique(
      scenario.guide.sections.map((section) => section.id),
      ['guide', 'sections'],
      issues,
    );
    for (const [index, section] of scenario.guide.sections.entries())
      for (const [refIndex, ref] of section.ruleRefs.entries())
        reference(ref, sourceIds, ['guide', 'sections', index, 'ruleRefs', refIndex], issues);
  }
  reference(scenario.initialPhaseId, phases, ['initialPhaseId'], issues);
  if (scenario.items)
    checkUnique(
      scenario.items.definitions.map((definition) => definition.id),
      ['items', 'definitions'],
      issues,
    );
  for (const [index, role] of scenario.roles.entries()) {
    const path = ['roles', index];
    reference(role.teamId, teams, [...path, 'teamId'], issues);
    if (role.maxCopies !== null && role.minCopies > role.maxCopies)
      issues.push(issue('ROLE_COPY_RANGE', path));
    checkUnique(role.requiresRoleIds, [...path, 'requiresRoleIds'], issues);
    checkUnique(role.excludesRoleIds, [...path, 'excludesRoleIds'], issues);
    for (const id of [...role.requiresRoleIds, ...role.excludesRoleIds]) reference(id, roles, path, issues);
    if (
      role.excludesRoleIds.includes(role.id) ||
      role.requiresRoleIds.some((id) => role.excludesRoleIds.includes(id))
    )
      issues.push(issue('CONTRADICTORY_ROLE_REQUIREMENTS', path));
    for (const [abilityIndex, ability] of role.abilities.entries()) {
      const abilityPath = [...path, 'abilities', abilityIndex];
      for (const id of ability.phaseIds) reference(id, phases, [...abilityPath, 'phaseIds'], issues);
      checkUnique(ability.phaseIds, [...abilityPath, 'phaseIds'], issues);
      checkUnique(ability.targets.statuses, [...abilityPath, 'targets', 'statuses'], issues);
      if (ability.targets.teams) {
        checkUnique(ability.targets.teams, [...abilityPath, 'targets', 'teams'], issues);
        for (const id of ability.targets.teams) reference(id, teams, abilityPath, issues);
      }
      if (
        ability.targets.min > ability.targets.max ||
        (ability.targets.self === 'only' && ability.targets.max > 1)
      )
        issues.push(issue('TARGET_RANGE', abilityPath));
      for (const [effectIndex, effect] of ability.effects.entries()) {
        if (effect.kind === 'change-team') reference(effect.teamId, teams, abilityPath, issues);
        if (effect.kind === 'defer') {
          if (effect.effect.kind === 'change-team')
            reference(
              effect.effect.teamId,
              teams,
              [...abilityPath, 'effects', effectIndex, 'effect'],
              issues,
            );
          for (const id of effect.targetPolicy.teamIds ?? [])
            reference(id, teams, [...abilityPath, 'effects', effectIndex, 'targetPolicy'], issues);
        }
        if ((effect.kind === 'block' || effect.kind === 'redirect') && effect.abilityIds)
          for (const id of effect.abilityIds) reference(id, abilityIds, abilityPath, issues);
        if (effect.kind === 'redirect')
          for (const binding of [effect.from, effect.to])
            if (binding.kind === 'selected' && binding.index >= ability.targets.min)
              issues.push(issue('REDIRECT_BINDING_RANGE', [...abilityPath, 'effects', effectIndex]));
      }
    }
  }
  for (const [index, phase] of scenario.phases.entries()) {
    const path = ['phases', index];
    for (const roleId of phase.wakeOrder) reference(roleId, roles, [...path, 'wakeOrder'], issues);
    for (const abilityId of [...phase.collectionOrder, ...phase.effectOrder])
      reference(abilityId, abilityIds, path, issues);
    for (const abilityId of [...phase.collectionOrder, ...phase.effectOrder]) {
      const ability = abilities.find((entry) => entry.id === abilityId);
      if (ability && !ability.phaseIds.includes(phase.id))
        issues.push(issue('ABILITY_ORDER_PHASE_MISMATCH', path, 'warning'));
    }
    checkUnique(phase.wakeOrder, [...path, 'wakeOrder'], issues);
    checkUnique(phase.collectionOrder, [...path, 'collectionOrder'], issues);
    checkUnique(phase.effectOrder, [...path, 'effectOrder'], issues);
    if (phase.actorOrder !== undefined) {
      if (!scenario.requiredCapabilities.includes('phase-actor-order.v1'))
        issues.push({
          ...issue('MECHANIC_CAPABILITY_REQUIRED', [...path, 'actorOrder'], 'warning'),
          params: { capability: 'phase-actor-order.v1' },
        });
      if (phase.resolution !== 'sequential' || phase.voting)
        issues.push(issue('ACTOR_ORDER_REQUIRES_SEQUENTIAL', [...path, 'actorOrder'], 'warning'));
    }
    for (const transition of phase.transitions) {
      reference(transition.to, phases, path, issues);
      validatePredicate(transition.when, teams, null, path, issues);
    }
    if (phase.voting) {
      checkUnique(
        phase.voting.stages.map((stage) => stage.id),
        [...path, 'voting', 'stages'],
        issues,
      );
      for (const [stageIndex, stage] of phase.voting.stages.entries()) {
        const stagePath = [...path, 'voting', 'stages', stageIndex];
        if (
          (stageIndex === 0 && stage.candidateSource !== 'explicit') ||
          (stageIndex < phase.voting.stages.length - 1 && stage.resultEffect !== 'none')
        )
          issues.push(issue('VOTE_STAGE_POLICY', stagePath));
        for (const selector of [stage.voters, stage.candidates]) {
          for (const id of selector.teamIds ?? []) reference(id, teams, stagePath, issues);
          for (const id of selector.roleIds ?? []) reference(id, roles, stagePath, issues);
        }
      }
      if (!scenario.requiredCapabilities.includes('phase-voting.v1'))
        issues.push({
          ...issue('MECHANIC_CAPABILITY_REQUIRED', [...path, 'voting'], 'warning'),
          params: { capability: 'phase-voting.v1' },
        });
    }
  }
  for (const [index, preset] of scenario.presets.entries()) {
    const path = ['presets', index];
    checkUnique(
      preset.roles.map((role) => role.roleId),
      path,
      issues,
    );
    for (const entry of preset.roles) reference(entry.roleId, roles, path, issues);
    if (preset.roles.reduce((total, entry) => total + entry.count, 0) !== preset.playerCount)
      issues.push(issue('PRESET_SIZE_MISMATCH', path));
    validateComposition(
      scenario,
      new Map(preset.roles.map((entry) => [entry.roleId, entry.count])),
      path,
      issues,
    );
  }
  for (const [index, rule] of scenario.winRules.entries()) {
    const path = ['winRules', index];
    for (const id of rule.winnerTeamIds) reference(id, teams, path, issues);
    checkUnique(rule.winnerTeamIds, [...path, 'winnerTeamIds'], issues);
    if (rule.winnerPlayers) {
      for (const id of rule.winnerPlayers.roleIds ?? [])
        reference(id, roles, [...path, 'winnerPlayers', 'roleIds'], issues);
      for (const id of rule.winnerPlayers.teamIds ?? [])
        reference(id, teams, [...path, 'winnerPlayers', 'teamIds'], issues);
    }
    validatePredicate(rule.when, teams, null, path, issues);
  }
  for (const [index, source] of scenario.provenance.sources.entries()) {
    if (source.accessedAt !== null && !validTimestamp(source.accessedAt))
      issues.push(issue('INVALID_TIMESTAMP', ['provenance', 'sources', index, 'accessedAt']));
  }
  const supported = scenario.requiredCapabilities.filter((capability) =>
    SUPPORTED_CAPABILITIES.includes(capability),
  );
  const unsupported = scenario.requiredCapabilities.filter(
    (capability) => !SUPPORTED_CAPABILITIES.includes(capability),
  );
  if (unsupported.length) issues.push(issue('UNSUPPORTED_CAPABILITY', ['requiredCapabilities'], 'warning'));
  if (scenario.provenance.unresolved.length)
    issues.push(issue('UNRESOLVED_RULES', ['provenance', 'unresolved'], 'warning'));
  const missingIndividualWinners =
    scenario.winRules.some((rule) => rule.winnerPlayers !== undefined) &&
    !scenario.requiredCapabilities.includes('individual-winners.v1');
  const missingWinCheckpoints =
    scenario.winRules.some((rule) => rule.checkpoint !== 'manual') &&
    !scenario.requiredCapabilities.includes('win-checkpoints.v1');
  if (missingWinCheckpoints)
    issues.push({
      ...issue('MECHANIC_CAPABILITY_REQUIRED', ['winRules'], 'warning'),
      params: { capability: 'win-checkpoints.v1' },
    });
  const missingItemCapability =
    scenario.items !== undefined && !scenario.requiredCapabilities.includes('item-ownership.v1');
  const missingAbilityOwnershipCapability =
    scenario.abilityOwnership !== undefined &&
    !scenario.requiredCapabilities.includes('ability-ownership.v1');
  if (missingAbilityOwnershipCapability)
    issues.push({
      ...issue('MECHANIC_CAPABILITY_REQUIRED', ['abilityOwnership'], 'warning'),
      params: { capability: 'ability-ownership.v1' },
    });
  if (missingItemCapability)
    issues.push({
      ...issue('MECHANIC_CAPABILITY_REQUIRED', ['items'], 'warning'),
      params: { capability: 'item-ownership.v1' },
    });
  if (missingIndividualWinners)
    issues.push({
      ...issue('MECHANIC_CAPABILITY_REQUIRED', ['winRules'], 'warning'),
      params: { capability: 'individual-winners.v1' },
    });
  const completeSequentialOrder = scenario.phases.every((phase) => {
    const expected = abilities
      .filter((ability) => ability.phaseIds.includes(phase.id))
      .map((ability) => ability.id)
      .sort();
    if (
      phase.actorOrder !== undefined &&
      (phase.resolution !== 'sequential' ||
        phase.voting ||
        !scenario.requiredCapabilities.includes('phase-actor-order.v1'))
    )
      return false;
    if (phase.voting)
      return (
        phase.resolution === 'manual' &&
        expected.length === 0 &&
        scenario.requiredCapabilities.includes('phase-voting.v1')
      );
    return phase.resolution === 'sequential' && sameJson(expected, [...phase.effectOrder].sort());
  });
  const supportedEffects = abilities.every(
    (ability) =>
      ability.consumeOn !== 'manual' && ability.effects.every((effect) => effect.kind !== 'manual'),
  );
  const missingGuardCapabilities = (
    [
      ['protect', 'phase-protection.v1'],
      ['block', 'phase-block.v1'],
      ['redirect', 'phase-redirect.v1'],
      ['defer', 'phase-deferred.v1'],
    ] as const
  ).filter(
    ([kind, capability]) =>
      abilities.some((ability) => ability.effects.some((effect) => effect.kind === kind)) &&
      !scenario.requiredCapabilities.includes(capability),
  );
  for (const [, capability] of missingGuardCapabilities)
    issues.push({
      ...issue('MECHANIC_CAPABILITY_REQUIRED', ['requiredCapabilities'], 'warning'),
      params: { capability },
    });
  const executable =
    scenario.execution !== 'manual' &&
    unsupported.length === 0 &&
    scenario.provenance.unresolved.length === 0 &&
    completeSequentialOrder &&
    supportedEffects &&
    missingGuardCapabilities.length === 0 &&
    !missingIndividualWinners &&
    !missingWinCheckpoints &&
    !missingItemCapability &&
    !missingAbilityOwnershipCapability;
  if (
    scenario.execution !== 'manual' &&
    !executable &&
    unsupported.length === 0 &&
    scenario.provenance.unresolved.length === 0
  )
    issues.push(issue('INCOMPLETE_AUTOMATION_CONTRACT', undefined, 'warning'));
  const result = done(issues);
  return {
    ...result,
    ...(result.valid ? { scenario: cloneJson(scenario) } : {}),
    // Interpreter capability only. No source validation or named-scenario test badge is granted here.
    executable: result.valid && executable,
    supportedCapabilities: supported,
    unsupportedCapabilities: [...new Set(unsupported)],
  };
}

export function validateSetup(scenario: ScenarioDefinition, input: unknown): ValidationResult {
  const shape = fixedValidation(input, checkSetup);
  if (!shape.valid) return shape;
  const setup = input as SetupInput;
  const issues: EngineIssue[] = [];
  const players = new Set(setup.players.map((player) => player.id));
  const roles = new Set(scenario.roles.map((role) => role.id));
  checkUnique(
    setup.players.map((player) => player.id),
    ['players'],
    issues,
  );
  checkUnique(
    setup.seats.map((seat) => seat.number),
    ['seats'],
    issues,
  );
  checkUnique(
    setup.seats.map((seat) => seat.playerId),
    ['seats'],
    issues,
  );
  for (const [index, player] of setup.players.entries())
    if (!player.name.trim()) issues.push(issue('EMPTY_NAME', ['players', index, 'name']));
  if (setup.seats.length !== setup.players.length) issues.push(issue('SEAT_COUNT', ['seats']));
  for (const seat of setup.seats) reference(seat.playerId, players, ['seats'], issues);
  const preset = scenario.presets.find((entry) => entry.id === setup.presetId);
  if (setup.presetId !== null && !preset) issues.push(issue('UNKNOWN_PRESET', ['presetId']));
  if (setup.mode === 'standard' && !preset) issues.push(issue('STANDARD_REQUIRES_PRESET', ['presetId']));
  if (setup.mode === 'standard' && preset && setup.players.length !== preset.playerCount)
    issues.push(issue('PRESET_SIZE_MISMATCH', ['players']));
  if (setup.allocation.length > 0) {
    checkUnique(
      setup.allocation.map((entry) => entry.playerId),
      ['allocation'],
      issues,
    );
    if (setup.allocation.length !== setup.players.length)
      issues.push(issue('ALLOCATION_SIZE', ['allocation']));
    const counts = new Map<string, number>();
    for (const entry of setup.allocation) {
      reference(entry.playerId, players, ['allocation'], issues);
      reference(entry.roleId, roles, ['allocation'], issues);
      counts.set(entry.roleId, (counts.get(entry.roleId) ?? 0) + 1);
    }
    validateComposition(scenario, counts, ['allocation'], issues);
    if (
      setup.mode === 'standard' &&
      preset &&
      !sameJson(
        [...counts].sort(),
        preset.roles
          .filter((entry) => entry.count > 0)
          .map((entry) => [entry.roleId, entry.count])
          .sort(),
      )
    )
      issues.push(issue('PRESET_COMPOSITION_MISMATCH', ['allocation']));
  }
  return done(issues);
}

export function validateOutcome(
  outcome: GameOutcome,
  playerIds: ReadonlySet<string>,
  teamIds: ReadonlySet<string>,
): ValidationResult {
  const issues: EngineIssue[] = [];
  for (const id of outcome.winnerTeamIds) reference(id, teamIds, ['outcome', 'winnerTeamIds'], issues);
  for (const id of outcome.winnerPlayerIds) reference(id, playerIds, ['outcome', 'winnerPlayerIds'], issues);
  checkUnique(outcome.winnerTeamIds, ['outcome', 'winnerTeamIds'], issues);
  checkUnique(outcome.winnerPlayerIds, ['outcome', 'winnerPlayerIds'], issues);
  if (!outcome.reason.trim()) issues.push(issue('REASON_REQUIRED', ['outcome', 'reason']));
  if (outcome.kind === 'winners' && outcome.winnerTeamIds.length + outcome.winnerPlayerIds.length === 0)
    issues.push(issue('WINNER_REQUIRED', ['outcome']));
  if (outcome.kind !== 'winners' && outcome.winnerTeamIds.length + outcome.winnerPlayerIds.length > 0)
    issues.push(issue('NONWINNER_OUTCOME', ['outcome']));
  return done(issues);
}

function guardTraceIssues(
  result: PhaseResolution,
  position: GamePosition,
  scenario: ScenarioDefinition,
): EngineIssue[] {
  const issues: EngineIssue[] = [];
  const abilities = new Map(
    scenario.roles.flatMap((role) => role.abilities).map((ability) => [ability.id, ability]),
  );
  const intents = new Map(position.intents.map((intent) => [intent.id, intent]));
  const intentsByAbility = new Map<string, GamePosition['intents'][number][]>();
  for (const intent of position.intents) {
    const group = intentsByAbility.get(intent.abilityId) ?? [];
    group.push(intent);
    intentsByAbility.set(intent.abilityId, group);
  }
  const blocks = new Map<string, Map<string, string>>();
  type Shield = { id: string; definition: Extract<EffectDefinition, { kind: 'protect' }>; spent: boolean };
  const protections = new Map<string, Shield[]>();
  const redirects = new Map<string, RedirectGuard[]>();
  const redirectsById = new Map<string, RedirectGuard>();
  const spentRedirects = new Set<string>();
  const startedIntents = new Set<string>();
  const fail = (code: string) => issues.push(issue(code, ['phaseResolution', 'effects']));
  const actualOrder: string[] = [];
  const recordsByIntent = new Map<string, PhaseResolution['effects'][number][]>();
  for (const effect of result.effects) {
    if (actualOrder.at(-1) !== effect.intentId) actualOrder.push(effect.intentId);
    const records = recordsByIntent.get(effect.intentId) ?? [];
    records.push(effect);
    recordsByIntent.set(effect.intentId, records);
  }
  const phase = scenario.phases.find((entry) => entry.id === position.phase?.phaseId);
  const seatByActor = new Map(position.seats.map((seat) => [seat.playerId, seat.number]));
  const expectedOrder: string[] = [];
  for (const abilityId of phase?.effectOrder ?? []) {
    const group = intentsByAbility.get(abilityId) ?? [];
    const passes = group
      .filter((intent) => intent.decision === 'pass')
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const actions = group.filter((intent) => intent.decision !== 'pass');
    if (phase?.actorOrder === undefined) {
      if (actions.length > 1) fail('RESOLUTION_EFFECT_ORDER');
    } else {
      if (actions.some((intent) => !seatByActor.has(intent.actorPlayerId))) fail('RESOLUTION_EFFECT_ORDER');
      else {
        const direction = phase.actorOrder === 'seat-ascending' ? 1 : -1;
        actions.sort(
          (left, right) =>
            direction * (seatByActor.get(left.actorPlayerId)! - seatByActor.get(right.actorPlayerId)!),
        );
      }
    }
    expectedOrder.push(...passes.map((intent) => intent.id), ...actions.map((intent) => intent.id));
  }
  if (expectedOrder.length !== position.intents.length || !sameJson(actualOrder, expectedOrder))
    fail('RESOLUTION_EFFECT_ORDER');
  let expectedEffectCount = 0;
  for (const intent of position.intents) {
    const allRecords = recordsByIntent.get(intent.id) ?? [];
    const routing = allRecords[0]?.effectKind === 'routing' ? allRecords[0] : undefined;
    if (allRecords.filter((effect) => effect.effectKind === 'routing').length !== (routing ? 1 : 0))
      fail('RESOLUTION_ROUTING_PROOF');
    const records = routing ? allRecords.slice(1) : allRecords;
    const effectiveTargets = routing?.effectiveTargets ?? intent.declaredTargets;
    const ability = abilities.get(intent.abilityId);
    if (intent.decision === 'pass') {
      if (
        records.length !== 1 ||
        records[0]!.effectKind !== 'intent' ||
        records[0]!.status !== 'no-op' ||
        records[0]!.explanationKey !== 'engine.explicit_pass'
      )
        fail('RESOLUTION_PASS_DECISION');
    } else if (records[0]?.effectKind === 'intent') {
      if (records.length !== 1 || records[0]!.explanationKey === 'engine.explicit_pass')
        fail('RESOLUTION_PASS_DECISION');
      if (
        records[0]!.status === 'no-op' &&
        (records[0]!.explanationKey !== 'engine.no_effect_targets' ||
          ability?.effects.some(
            (definition) =>
              definition.kind !== 'manual' &&
              (definition.kind === 'redirect' ||
                definition.target === 'actor' ||
                effectiveTargets.length > 0),
          ))
      )
        fail('RESOLUTION_INTENT_SHAPE');
    } else {
      const expected: [number, string][] = [];
      for (const [effectIndex, definition] of ability?.effects.entries() ?? []) {
        if (definition.kind === 'manual') continue;
        const recipients =
          definition.kind === 'redirect'
            ? [bindPlayer(intent, definition.from) ?? '']
            : definition.target === 'actor'
              ? [intent.actorPlayerId]
              : effectiveTargets;
        for (const targetId of recipients) {
          expectedEffectCount += 1;
          if (expectedEffectCount > LIMITS.resolvedEffects) {
            fail('RESOLUTION_EFFECT_ORDER');
            return issues;
          }
          expected.push([effectIndex, targetId]);
        }
      }
      if (
        !sameJson(
          records.map((effect) => [effect.effectIndex, effect.targetId]),
          expected,
        )
      )
        fail('RESOLUTION_EFFECT_ORDER');
    }
  }
  let steps = 0;
  let redirectStepCount = 0;
  let currentIntentId: string | undefined;
  type PlayerFacts = {
    status: PlayerStatus | undefined;
    teamId: string | null | undefined;
    roleId: string | null | undefined;
    mayAct: boolean | undefined;
    mayBeTargeted: boolean | undefined;
  };
  const facts = new Map<string, PlayerFacts>(
    position.players.map((player) => [
      player.id,
      {
        status: player.status,
        teamId: player.teamId,
        roleId: player.roleId,
        mayAct: player.rights.mayAct,
        mayBeTargeted: player.rights.mayBeTargeted,
      },
    ]),
  );
  const useFacts = new Map<string, number | undefined>(
    position.resources.map((resource) => [abilityResourceKey(resource), resource.uses]),
  );
  for (const ruling of position.rulings) {
    if (ruling.at < result.at) continue;
    for (const change of ruling.effects) {
      const player = facts.get(change.playerId);
      if (!player) continue;
      if (change.kind === 'set-status') player.status = undefined;
      if (change.kind === 'set-team') player.teamId = undefined;
      if (change.kind === 'set-role') player.roleId = undefined;
      if (change.kind === 'set-rights') {
        player.mayAct = undefined;
        player.mayBeTargeted = undefined;
      }
      if (change.kind === 'set-uses') useFacts.set(abilityResourceKey(change), undefined);
    }
  }
  for (let index = result.effects.length - 1; index >= 0; index -= 1) {
    const effect = result.effects[index]!;
    const player = effect.targetId === null ? undefined : facts.get(effect.targetId);
    if (!player || effect.status !== 'applied') continue;
    if (
      (effect.effectKind === 'eliminate' || effect.effectKind === 'revive') &&
      ['alive', 'eliminated', 'inactive'].includes(effect.beforeValue ?? '')
    )
      player.status = effect.beforeValue as PlayerStatus;
    if (effect.effectKind === 'change-team') player.teamId = effect.beforeValue;
  }
  for (const intent of position.intents) {
    if (intent.decision === 'pass') continue;
    const ability = abilities.get(intent.abilityId);
    if (!ability) continue;
    const body = (recordsByIntent.get(intent.id) ?? []).filter((effect) => effect.effectKind !== 'routing');
    const first = body[0];
    const key = abilityResourceKey({
      playerId: intent.actorPlayerId,
      abilityId: intent.abilityId,
      abilityGrantId: intent.abilityGrantId,
    });
    const uses = useFacts.get(key);
    if (uses === undefined) continue;
    const blocked = first?.effectKind === 'intent' && first.status === 'blocked';
    const charged =
      ability.consumeOn === 'attempt'
        ? !blocked
        : ability.consumeOn === 'success' &&
          body.some((effect) => effect.effectKind !== 'intent' && effect.status === 'applied');
    if (charged) useFacts.set(key, uses - 1);
  }
  const dynamicTargetMayFail = (id: string, ability: AbilityDefinition): boolean => {
    const player = facts.get(id);
    return (
      !player ||
      player.status === undefined ||
      player.mayBeTargeted === undefined ||
      !player.mayBeTargeted ||
      !ability.targets.statuses.includes(player.status) ||
      (ability.targets.teams !== null &&
        (player.teamId === undefined ||
          player.teamId === null ||
          !ability.targets.teams.includes(player.teamId)))
    );
  };
  const routedVectorMayFail = (
    intent: GamePosition['intents'][number],
    ability: AbilityDefinition,
    targets: readonly string[],
  ): boolean =>
    targets.length < ability.targets.min ||
    targets.length > ability.targets.max ||
    (ability.targets.unique && duplicates(targets)) ||
    targets.some(
      (id, index) =>
        (ability.targets.self === 'forbidden' && id === intent.actorPlayerId) ||
        (ability.targets.self === 'only' && id !== intent.actorPlayerId) ||
        ((id !== intent.declaredTargets[index] || ability.targets.recheck !== 'submission') &&
          dynamicTargetMayFail(id, ability)),
    );
  const supportedSkip = (
    intent: GamePosition['intents'][number],
    ability: AbilityDefinition,
    record: PhaseResolution['effects'][number],
    blocker: string | undefined,
  ): boolean => {
    const actor = facts.get(intent.actorPlayerId);
    if (record.explanationKey === 'engine.actor_cannot_act')
      return (
        record.status === 'blocked' &&
        (!actor ||
          actor.status === undefined ||
          actor.status !== 'alive' ||
          actor.mayAct === undefined ||
          !actor.mayAct ||
          (usesAbilityOwnership({ scenario })
            ? !findPlayerAbility(
                { ...position, scenario },
                intent.actorPlayerId,
                intent.abilityId,
                intent.abilityGrantId,
              )
            : actor.roleId === undefined ||
              !scenario.roles
                .find((role) => role.id === actor.roleId)
                ?.abilities.some((entry) => entry.id === ability.id)))
      );
    if (record.explanationKey === 'engine.ability_exhausted') {
      const uses = useFacts.get(
        abilityResourceKey({
          playerId: intent.actorPlayerId,
          abilityId: ability.id,
          abilityGrantId: intent.abilityGrantId,
        }),
      );
      return (
        record.status === 'blocked' &&
        ability.consumeOn !== 'submission' &&
        ability.maxUses !== null &&
        (uses === undefined || uses >= ability.maxUses)
      );
    }
    if (record.explanationKey === 'engine.intent_blocked')
      return record.status === 'blocked' && blocker !== undefined;
    if (record.explanationKey === 'engine.no_effect_targets')
      return (
        record.status === 'no-op' &&
        !ability.effects.some(
          (definition) =>
            definition.kind !== 'manual' &&
            (definition.kind === 'redirect' ||
              definition.target === 'actor' ||
              intent.declaredTargets.length > 0),
        )
      );
    if (record.status !== 'invalid') return false;
    if (record.explanationKey === 'engine.self_target_forbidden')
      return ability.targets.self === 'forbidden' && intent.declaredTargets.includes(intent.actorPlayerId);
    if (record.explanationKey === 'engine.self_target_required')
      return (
        ability.targets.self === 'only' && intent.declaredTargets.some((id) => id !== intent.actorPlayerId)
      );
    if (record.explanationKey === 'engine.target_count')
      return (
        intent.declaredTargets.length < ability.targets.min ||
        intent.declaredTargets.length > ability.targets.max
      );
    if (record.explanationKey === 'engine.duplicate_target')
      return ability.targets.unique && duplicates(intent.declaredTargets);
    if (record.explanationKey === 'engine.target_status')
      return (
        ability.targets.recheck !== 'submission' &&
        intent.declaredTargets.some((id) => {
          const target = facts.get(id);
          return (
            !target ||
            target.status === undefined ||
            target.mayBeTargeted === undefined ||
            !target.mayBeTargeted ||
            !ability.targets.statuses.includes(target.status)
          );
        })
      );
    if (record.explanationKey === 'engine.target_team')
      return (
        ability.targets.recheck !== 'submission' &&
        ability.targets.teams !== null &&
        intent.declaredTargets.some((id) => {
          const team = facts.get(id)?.teamId;
          return team === undefined || team === null || !ability.targets.teams!.includes(team);
        })
      );
    return false;
  };
  for (const effect of result.effects) {
    steps += 1;
    const intent = intents.get(effect.intentId);
    const ability = intent ? abilities.get(intent.abilityId) : undefined;
    const definition = effect.effectIndex === null ? undefined : ability?.effects[effect.effectIndex];
    const blocker = intent ? blocks.get(intent.actorPlayerId)?.get(intent.abilityId) : undefined;
    if (effect.intentId !== currentIntentId) {
      currentIntentId = effect.intentId;
      const group = recordsByIntent.get(effect.intentId) ?? [];
      const routing = group[0]?.effectKind === 'routing' ? group[0] : undefined;
      const firstBody = group[routing ? 1 : 0];
      if (
        scenario.requiredCapabilities.includes('phase-redirect.v1') &&
        intent &&
        ability &&
        intent.decision !== 'pass' &&
        firstBody?.effectKind === 'intent' &&
        firstBody.explanationKey !== 'engine.redirect_target_invalid' &&
        !supportedSkip(intent, ability, firstBody, blocker)
      )
        fail('RESOLUTION_ROUTING_PROOF');
      const skipped =
        intent?.decision === 'pass' ||
        blocker !== undefined ||
        (firstBody?.effectKind === 'intent' && firstBody.explanationKey !== 'engine.redirect_target_invalid');
      if (!skipped && intent && ability) {
        try {
          const expected = routeSelectedTargets(intent, ability, redirects, spentRedirects, () => {
            steps += 1;
            if (steps > LIMITS.evaluationSteps) throw new Error('RESOLUTION_GUARD_BUDGET');
          });
          redirectStepCount += expected.steps.length;
          if (redirectStepCount > LIMITS.redirectSteps) fail('RESOLUTION_ROUTING_PROOF');
          if (expected.steps.length) {
            if (
              !routing ||
              !sameJson(routing.effectiveTargets, expected.targets) ||
              !sameJson(routing.routingSteps, expected.steps)
            )
              fail('RESOLUTION_ROUTING_PROOF');
            for (const id of expected.usedGuardIds)
              if (redirectsById.get(id)!.definition.limit === 'one-intent') spentRedirects.add(id);
          } else if (routing) fail('RESOLUTION_ROUTING_PROOF');
        } catch {
          fail('RESOLUTION_ROUTING_PROOF');
        }
      } else if (routing) fail('RESOLUTION_ROUTING_PROOF');
      if (
        firstBody?.explanationKey === 'engine.redirect_target_invalid' &&
        (!routing || firstBody.effectKind !== 'intent' || firstBody.status !== 'invalid')
      )
        fail('RESOLUTION_ROUTING_PROOF');
      if (
        firstBody?.explanationKey === 'engine.redirect_target_invalid' &&
        routing &&
        intent &&
        ability &&
        !routedVectorMayFail(intent, ability, routing.effectiveTargets)
      )
        fail('RESOLUTION_ROUTING_PROOF');
    }
    if (effect.preventedByEffectId !== undefined && effect.status !== 'blocked')
      fail('RESOLUTION_GUARD_PROOF');
    if (effect.effectKind === 'routing') {
      if (
        effect.status !== 'applied' ||
        effect.effectIndex !== null ||
        effect.targetId !== null ||
        effect.beforeValue !== null ||
        effect.afterValue !== null ||
        effect.observationId !== null ||
        effect.preventedByEffectId !== undefined ||
        !effect.routingSteps?.length ||
        effect.explanationKey !== 'engine.targets_redirected'
      )
        fail('RESOLUTION_ROUTING_PROOF');
      continue;
    }
    if (effect.routingSteps !== undefined) fail('RESOLUTION_ROUTING_PROOF');
    if (effect.targetId !== null && effect.status === 'applied') {
      const player = facts.get(effect.targetId);
      if (player && (effect.effectKind === 'eliminate' || effect.effectKind === 'revive'))
        player.status = effect.afterValue as PlayerStatus;
      if (player && effect.effectKind === 'change-team') player.teamId = effect.afterValue;
    }
    if (effect.effectKind === 'intent') {
      if (
        blocker &&
        intent?.decision !== 'pass' &&
        effect.explanationKey !== 'engine.actor_cannot_act' &&
        effect.explanationKey !== 'engine.intent_blocked'
      )
        fail('RESOLUTION_GUARD_BYPASS');
      if (effect.preventedByEffectId !== undefined || effect.explanationKey === 'engine.intent_blocked') {
        if (
          effect.status !== 'blocked' ||
          !blocker ||
          effect.preventedByEffectId !== blocker ||
          effect.explanationKey !== 'engine.intent_blocked'
        )
          fail('RESOLUTION_GUARD_PROOF');
      }
      continue;
    }
    if (blocker && !startedIntents.has(effect.intentId)) fail('RESOLUTION_GUARD_BYPASS');
    startedIntents.add(effect.intentId);
    if (!definition || definition.kind !== effect.effectKind || effect.targetId === null) continue;
    if (definition.kind === 'redirect') {
      if (!scenario.requiredCapabilities.includes('phase-redirect.v1')) fail('RESOLUTION_CAPABILITY');
      const from = intent ? bindPlayer(intent, definition.from) : undefined;
      const to = intent ? bindPlayer(intent, definition.to) : undefined;
      if (
        !from ||
        !to ||
        effect.targetId !== from ||
        effect.beforeValue !== from ||
        effect.afterValue !== to ||
        effect.observationId !== null ||
        (effect.status !== 'applied' && effect.status !== 'no-op') ||
        (effect.status === 'applied') !== (from !== to)
      )
        fail('RESOLUTION_ROUTING_PROOF');
      if (effect.status === 'applied' && from && to && from !== to) {
        const installed = redirectGuard(definition, effect.id, from, to);
        const queue = redirects.get(from) ?? [];
        queue.push(installed);
        redirects.set(from, queue);
        redirectsById.set(installed.id, installed);
      }
      continue;
    }
    if (definition.kind === 'protect') {
      if (!scenario.requiredCapabilities.includes('phase-protection.v1')) fail('RESOLUTION_CAPABILITY');
      if (effect.status === 'applied') {
        const queue = protections.get(effect.targetId) ?? [];
        queue.push({ id: effect.id, definition, spent: false });
        protections.set(effect.targetId, queue);
      }
      continue;
    }
    if (definition.kind === 'block') {
      if (!scenario.requiredCapabilities.includes('phase-block.v1')) fail('RESOLUTION_CAPABILITY');
      const coverage = blocks.get(effect.targetId) ?? new Map<string, string>();
      const scope = definition.abilityIds ?? [...abilities.keys()];
      steps += scope.length;
      if (steps > LIMITS.evaluationSteps) {
        fail('RESOLUTION_GUARD_BUDGET');
        return issues;
      }
      const uncovered = scope.filter((id) => !coverage.has(id));
      if ((effect.status === 'applied') !== uncovered.length > 0) fail('RESOLUTION_GUARD_SCOPE');
      if (effect.status === 'applied') {
        for (const id of uncovered) coverage.set(id, effect.id);
        blocks.set(effect.targetId, coverage);
      }
      continue;
    }
    if (definition.kind === 'defer') {
      if (!scenario.requiredCapabilities.includes('phase-deferred.v1')) fail('RESOLUTION_CAPABILITY');
      const source = intent ? facts.get(intent.actorPlayerId) : undefined;
      if (
        !effect.deferredEffect ||
        (source?.roleId !== undefined && source.roleId !== effect.deferredEffect.sourceRoleId) ||
        (source?.teamId !== undefined && source.teamId !== effect.deferredEffect.sourceTeamId)
      )
        fail('DEFERRED_PROOF');
      continue;
    }
    let shield: Shield | undefined;
    for (const candidate of protections.get(effect.targetId) ?? []) {
      steps += 1;
      if (steps > LIMITS.evaluationSteps) {
        fail('RESOLUTION_GUARD_BUDGET');
        return issues;
      }
      if (!candidate.spent && candidate.definition.against.includes(definition.kind)) {
        shield = candidate;
        break;
      }
    }
    if (effect.status === 'blocked') {
      if (
        !shield ||
        effect.preventedByEffectId !== shield.id ||
        effect.explanationKey !== 'engine.effect_protected'
      )
        fail('RESOLUTION_GUARD_PROOF');
      if (shield?.definition.limit === 'one-effect') shield.spent = true;
    } else if (effect.preventedByEffectId !== undefined) fail('RESOLUTION_GUARD_PROOF');
    else if (effect.status === 'applied' && shield) fail('RESOLUTION_GUARD_BYPASS');
  }
  return issues;
}

function positionIssues(
  position: GamePosition,
  state: Pick<GameState, 'scenario' | 'mode' | 'presetId' | 'lastSequence' | 'createdAt' | 'updatedAt'>,
): EngineIssue[] {
  const issues: EngineIssue[] = [];
  const scenario = state.scenario;
  issues.push(...votingPositionIssues(position, scenario));
  issues.push(...deferredPositionIssues(position, state));
  issues.push(...itemPositionIssues(position, state));
  issues.push(...winCheckpointPositionIssues(position, state));
  issues.push(...abilityOwnershipPositionIssues(position, state));
  const players = new Set(position.players.map((player) => player.id));
  const roles = new Map(scenario.roles.map((role) => [role.id, role]));
  const teams = new Set(scenario.teams.map((team) => team.id));
  const abilities = new Map(
    scenario.roles.flatMap((role) => role.abilities).map((ability) => [ability.id, ability]),
  );
  if (!position.name.trim()) issues.push(issue('EMPTY_NAME', ['name']));
  const effectiveLifecycle = position.lifecycle === 'archived' ? position.archivedFrom : position.lifecycle;
  if ((position.lifecycle === 'archived') !== (position.archivedFrom !== null))
    issues.push(issue('ARCHIVE_STATE', ['archivedFrom']));
  if (effectiveLifecycle === 'setup' ? position.phase !== null : position.phase === null)
    issues.push(issue('PHASE_LIFECYCLE', ['phase']));
  if (effectiveLifecycle === 'finished' ? position.outcome === null : position.outcome !== null)
    issues.push(issue('OUTCOME_LIFECYCLE', ['outcome']));
  if (
    position.timer.remainingMs > position.timer.durationMs ||
    position.timer.running !== (position.timer.deadline !== null)
  )
    issues.push(issue('TIMER_STATE', ['timer']));
  if (
    position.timer.running &&
    (effectiveLifecycle !== 'active' || position.lifecycle === 'archived' || position.timer.remainingMs === 0)
  )
    issues.push(issue('TIMER_LIFECYCLE', ['timer']));
  if (position.timer.deadline && !validTimestamp(position.timer.deadline))
    issues.push(issue('INVALID_TIMESTAMP', ['timer', 'deadline']));
  const allocation = position.players
    .filter((player) => player.initialRoleId !== null)
    .map((player) => ({ playerId: player.id, roleId: player.initialRoleId! }));
  const setup = validateSetup(scenario, {
    mode: state.mode,
    presetId: state.presetId,
    players: position.players.map(({ id, name }) => ({ id, name })),
    seats: position.seats,
    allocation,
  });
  issues.push(...setup.issues);
  if (
    position.allocationMethod === 'unassigned'
      ? allocation.length !== 0
      : allocation.length !== position.players.length
  )
    issues.push(issue('ALLOCATION_STATE', ['allocationMethod']));
  if (effectiveLifecycle !== 'setup' && position.allocationMethod === 'unassigned')
    issues.push(issue('UNASSIGNED_ACTIVE_GAME', ['allocationMethod']));
  for (const [index, player] of position.players.entries()) {
    const path = ['players', index];
    const fields = [player.initialRoleId, player.roleId, player.initialTeamId, player.teamId];
    if (fields.some((value) => value === null) && !fields.every((value) => value === null))
      issues.push(issue('PARTIAL_PLAYER_ASSIGNMENT', path));
    if (player.initialRoleId !== null) {
      reference(player.initialRoleId, new Set(roles.keys()), path, issues);
      reference(player.roleId!, new Set(roles.keys()), path, issues);
      reference(player.initialTeamId!, teams, path, issues);
      reference(player.teamId!, teams, path, issues);
      if (roles.get(player.initialRoleId)?.teamId !== player.initialTeamId)
        issues.push(issue('INITIAL_TEAM_MISMATCH', path));
    }
    if (
      effectiveLifecycle === 'setup' &&
      (player.roleId !== player.initialRoleId ||
        player.teamId !== player.initialTeamId ||
        player.status !== 'alive')
    )
      issues.push(issue('SETUP_PLAYER_STATE', path));
  }
  if (position.phase) {
    if (!scenario.phases.some((phase) => phase.id === position.phase!.phaseId))
      issues.push(issue('UNKNOWN_PHASE', ['phase']));
    if (position.phase.id !== `phase:${position.phase.number}`)
      issues.push(issue('PHASE_ID', ['phase', 'id']));
    if (!validTimestamp(position.phase.startedAt))
      issues.push(issue('INVALID_TIMESTAMP', ['phase', 'startedAt']));
    if (position.phase.announced && !position.phase.resolved)
      issues.push(issue('UNRESOLVED_ANNOUNCEMENT', ['phase']));
    if (position.phase.correctionPending && (!position.phase.resolved || position.phase.announced))
      issues.push(issue('CORRECTION_PHASE_STATE', ['phase']));
  }
  const phaseHistoryValid = (id: string): boolean =>
    /^phase:[1-9][0-9]*$/.test(id) && Number(id.slice(6)) <= (position.phase?.number ?? 0);
  checkUnique(
    position.resources.map((resource) => abilityResourceKey(resource)),
    ['resources'],
    issues,
  );
  for (const [index, resource] of position.resources.entries()) {
    const path = ['resources', index];
    reference(resource.playerId, players, path, issues);
    const ability = abilities.get(resource.abilityId);
    if (!ability) issues.push(issue('UNKNOWN_ABILITY', path));
    if (ability?.maxUses !== null && ability?.maxUses !== undefined && resource.uses > ability.maxUses)
      issues.push(issue('RESOURCE_LIMIT', path));
    checkUnique(
      resource.targetHistory.map((entry) => entry.phaseInstanceId),
      [...path, 'targetHistory'],
      issues,
    );
    let priorPhase = 0;
    for (const history of resource.targetHistory) {
      if (!phaseHistoryValid(history.phaseInstanceId)) issues.push(issue('UNKNOWN_PHASE_INSTANCE', path));
      const phaseNumber = Number(history.phaseInstanceId.slice(6));
      if (phaseNumber <= priorPhase) issues.push(issue('RESOURCE_HISTORY_ORDER', path));
      priorPhase = phaseNumber;
      for (const id of history.playerIds) reference(id, players, path, issues);
    }
  }
  if (!usesAbilityOwnership(state))
    for (const player of position.players)
      for (const ability of roles.get(player.roleId ?? '')?.abilities ?? []) {
        if (
          !position.resources.some(
            (resource) => resource.playerId === player.id && resource.abilityId === ability.id,
          )
        )
          issues.push(issue('MISSING_RESOURCE', ['resources', player.id, ability.id]));
      }
  checkUnique(
    position.intents.map((intent) => intent.id),
    ['intents'],
    issues,
  );
  checkUnique(
    position.intents.map((intent) => `${intent.actorPlayerId}/${intent.abilityId}`),
    ['intents'],
    issues,
  );
  for (const [index, intent] of position.intents.entries()) {
    const path = ['intents', index];
    reference(intent.actorPlayerId, players, path, issues);
    if (intent.phaseInstanceId !== position.phase?.id) issues.push(issue('INTENT_PHASE', path));
    if (!validTimestamp(intent.submittedAt)) issues.push(issue('INVALID_TIMESTAMP', path));
    const ability = abilities.get(intent.abilityId);
    if (!ability) issues.push(issue('UNKNOWN_ABILITY', path));
    for (const id of intent.declaredTargets) reference(id, players, path, issues);
    if (intent.decision === 'pass') {
      if (intent.declaredTargets.length) issues.push(issue('PASS_HAS_TARGETS', path));
    } else if (
      ability &&
      (intent.declaredTargets.length < ability.targets.min ||
        intent.declaredTargets.length > ability.targets.max ||
        (ability.targets.unique && duplicates(intent.declaredTargets)))
    )
      issues.push(issue('INTENT_TARGET_SHAPE', path));
  }
  checkUnique(
    position.observations.map((observation) => observation.id),
    ['observations'],
    issues,
  );
  for (const observation of position.observations) {
    reference(observation.playerId, players, ['observations'], issues);
    if (observation.subjectPlayerId)
      reference(observation.subjectPlayerId, players, ['observations'], issues);
    if (observation.fact) {
      if (
        !observation.at ||
        !validTimestamp(observation.at) ||
        !observation.phaseInstanceId ||
        !phaseHistoryValid(observation.phaseInstanceId) ||
        !observation.intentId
      )
        issues.push(issue('OBSERVATION_ATTRIBUTION', ['observations', observation.id]));
      if (observation.subjectPlayerId === null)
        issues.push(issue('OBSERVATION_SUBJECT', ['observations', observation.id]));
      if (observation.fact.kind === 'role') {
        const role = roles.get(observation.fact.roleId);
        if (!role || !sameJson(role.name, observation.fact.label))
          issues.push(issue('OBSERVATION_ROLE_FACT', ['observations', observation.id]));
      }
      if (observation.fact.kind === 'team') {
        const fact = observation.fact;
        const actualTeam = scenario.teams.find((entry) => entry.id === fact.teamId);
        if (!actualTeam || !sameJson(actualTeam.name, fact.label))
          issues.push(issue('OBSERVATION_TEAM_FACT', ['observations', observation.id]));
      }
    }
  }
  checkUnique(
    position.votes.map((vote) => vote.voterId),
    ['votes'],
    issues,
  );
  for (const vote of position.votes) {
    reference(vote.voterId, players, ['votes'], issues);
    if (vote.targetId !== null) reference(vote.targetId, players, ['votes'], issues);
    if (vote.phaseInstanceId !== position.phase?.id) issues.push(issue('VOTE_PHASE', ['votes']));
  }
  checkUnique(
    position.rulings.map((ruling) => ruling.id),
    ['rulings'],
    issues,
  );
  for (const [index, ruling] of position.rulings.entries()) {
    const path = ['rulings', index];
    if (!ruling.reason.trim()) issues.push(issue('REASON_REQUIRED', path));
    if (!validTimestamp(ruling.at)) issues.push(issue('INVALID_TIMESTAMP', path));
    if (ruling.phaseInstanceId !== null && !phaseHistoryValid(ruling.phaseInstanceId))
      issues.push(issue('UNKNOWN_PHASE_INSTANCE', path));
    for (const effect of ruling.effects) {
      reference(effect.playerId, players, path, issues);
      if (effect.kind === 'set-role') reference(effect.roleId, new Set(roles.keys()), path, issues);
      if (effect.kind === 'set-team') reference(effect.teamId, teams, path, issues);
      if (effect.kind === 'set-uses') {
        const ability = abilities.get(effect.abilityId);
        if (!ability) issues.push(issue('UNKNOWN_ABILITY', path));
        if (ability?.maxUses !== null && ability?.maxUses !== undefined && effect.uses > ability.maxUses)
          issues.push(issue('RESOURCE_LIMIT', path));
      }
    }
  }
  if (
    position.phase?.correctionPending &&
    !position.rulings.some(
      (ruling) => ruling.kind === 'correction' && ruling.phaseInstanceId === position.phase!.id,
    )
  )
    issues.push(issue('CORRECTION_RULING_REQUIRED', ['phase']));
  if (position.phaseResolution) {
    const result = position.phaseResolution;
    const phaseDefinition = scenario.phases.find((phase) => phase.id === position.phase?.phaseId);
    if (
      phaseDefinition?.actorOrder !== undefined &&
      (!scenario.requiredCapabilities.includes('phase-actor-order.v1') || phaseDefinition.voting)
    )
      issues.push(issue('RESOLUTION_CAPABILITY', ['phaseResolution']));
    issues.push(...guardTraceIssues(result, position, scenario));
    if (
      !position.phase?.resolved ||
      result.phaseInstanceId !== position.phase.id ||
      !validTimestamp(result.at)
    )
      issues.push(issue('RESOLUTION_PHASE', ['phaseResolution']));
    if (
      scenario.phases.find((phase) => phase.id === position.phase?.phaseId)?.resolution !== 'sequential' ||
      scenario.execution === 'manual' ||
      scenario.provenance.unresolved.length > 0 ||
      scenario.requiredCapabilities.some((capability) => !SUPPORTED_CAPABILITIES.includes(capability))
    )
      issues.push(issue('RESOLUTION_CAPABILITY', ['phaseResolution']));
    for (const [kind, capability] of [
      ['protect', 'phase-protection.v1'],
      ['block', 'phase-block.v1'],
      ['redirect', 'phase-redirect.v1'],
      ['defer', 'phase-deferred.v1'],
    ] as const)
      if (
        !scenario.requiredCapabilities.includes(capability) &&
        [...abilities.values()].some(
          (ability) =>
            ability.phaseIds.includes(position.phase?.phaseId ?? '') &&
            ability.effects.some((effect) => effect.kind === kind),
        )
      )
        issues.push(issue('RESOLUTION_CAPABILITY', ['phaseResolution']));
    checkUnique(
      result.effects.map((effect) => effect.id),
      ['phaseResolution', 'effects'],
      issues,
    );
    checkUnique(result.observationIds, ['phaseResolution', 'observationIds'], issues);
    for (const id of result.observationIds) {
      const observation = position.observations.find((entry) => entry.id === id);
      if (
        !observation ||
        observation.phaseInstanceId !== result.phaseInstanceId ||
        observation.at !== result.at
      )
        issues.push(issue('RESOLUTION_OBSERVATION', ['phaseResolution']));
    }
    const routedTargets = new Map(
      result.effects
        .filter((effect) => effect.effectKind === 'routing')
        .map((effect) => [effect.intentId, effect.effectiveTargets]),
    );
    for (const effect of result.effects) {
      const intent = position.intents.find((entry) => entry.id === effect.intentId);
      const ability = intent ? abilities.get(intent.abilityId) : null;
      if (effect.effectKind !== 'defer' && effect.deferredEffect !== undefined)
        issues.push(issue('DEFERRED_PROOF', ['phaseResolution', 'effects']));
      if (!intent || effect.disclosure.audience !== 'moderator' || effect.status === 'needs-ruling')
        issues.push(issue('RESOLUTION_EFFECT', ['phaseResolution', 'effects']));
      if (intent && !sameJson(effect.declaredTargets, intent.declaredTargets))
        issues.push(issue('RESOLUTION_DECLARED_TARGETS', ['phaseResolution', 'effects']));
      if (ability && !sameJson(effect.ruleRefs, ability.ruleRefs))
        issues.push(issue('RESOLUTION_RULE_REFERENCES', ['phaseResolution', 'effects']));
      for (const id of [...effect.declaredTargets, ...effect.effectiveTargets])
        reference(id, players, ['phaseResolution', 'effects'], issues);
      if (effect.targetId !== null)
        reference(effect.targetId, players, ['phaseResolution', 'effects'], issues);
      if (effect.effectKind === 'routing') {
        if (!scenario.requiredCapabilities.includes('phase-redirect.v1'))
          issues.push(issue('RESOLUTION_CAPABILITY', ['phaseResolution']));
      } else if (effect.effectKind === 'intent') {
        if (
          effect.effectIndex !== null ||
          effect.targetId !== null ||
          effect.effectiveTargets.length ||
          effect.observationId !== null ||
          effect.beforeValue !== null ||
          effect.afterValue !== null ||
          effect.status === 'applied'
        )
          issues.push(issue('RESOLUTION_INTENT_SHAPE', ['phaseResolution', 'effects']));
      } else {
        const definition = effect.effectIndex !== null ? ability?.effects[effect.effectIndex] : null;
        if (!definition || definition.kind !== effect.effectKind || effect.targetId === null)
          issues.push(issue('RESOLUTION_EFFECT_REFERENCE', ['phaseResolution', 'effects']));
        if (definition && definition.kind !== 'manual' && intent) {
          const targetMatches =
            definition.kind === 'redirect'
              ? effect.targetId === bindPlayer(intent, definition.from)
              : definition.target === 'actor'
                ? effect.targetId === intent.actorPlayerId
                : (routedTargets.get(intent.id) ?? intent.declaredTargets).includes(effect.targetId ?? '');
          if (!targetMatches) issues.push(issue('RESOLUTION_EFFECT_TARGET', ['phaseResolution', 'effects']));
        }
        if (effect.status !== 'applied' && effect.status !== 'no-op' && effect.status !== 'blocked')
          issues.push(issue('RESOLUTION_EFFECT_STATUS', ['phaseResolution', 'effects']));
        if (effect.status === 'applied' && !sameJson(effect.effectiveTargets, [effect.targetId]))
          issues.push(issue('RESOLUTION_EFFECT_TARGET', ['phaseResolution', 'effects']));
        if (effect.status !== 'applied' && effect.effectiveTargets.length)
          issues.push(issue('RESOLUTION_EFFECT_TARGET', ['phaseResolution', 'effects']));
        if (effect.effectKind === 'eliminate' || effect.effectKind === 'revive') {
          const from = effect.effectKind === 'eliminate' ? 'alive' : 'eliminated';
          const to = effect.effectKind === 'eliminate' ? 'eliminated' : 'alive';
          const applied = effect.beforeValue === from && effect.status !== 'blocked';
          if (
            !['alive', 'eliminated', 'inactive'].includes(effect.beforeValue ?? '') ||
            effect.afterValue !== (applied ? to : effect.beforeValue) ||
            (effect.status === 'applied') !== applied ||
            (effect.status === 'blocked' && effect.beforeValue !== from) ||
            effect.observationId !== null
          )
            issues.push(issue('RESOLUTION_STATUS_TRANSITION', ['phaseResolution', 'effects']));
        }
        if (effect.effectKind === 'change-team' && definition?.kind === 'change-team') {
          const blocked = effect.status === 'blocked';
          if (
            !teams.has(effect.beforeValue ?? '') ||
            effect.afterValue !== (blocked ? effect.beforeValue : definition.teamId) ||
            (effect.status === 'applied') !== (!blocked && effect.beforeValue !== definition.teamId) ||
            (blocked && effect.beforeValue === definition.teamId) ||
            effect.observationId !== null
          )
            issues.push(issue('RESOLUTION_TEAM_TRANSITION', ['phaseResolution', 'effects']));
        }
        if (effect.effectKind === 'observe') {
          const observation = position.observations.find((entry) => entry.id === effect.observationId);
          const fact = observation?.fact;
          const value =
            fact?.kind === 'role'
              ? fact.roleId
              : fact?.kind === 'team'
                ? fact.teamId
                : fact?.kind === 'status'
                  ? fact.status
                  : null;
          if (effect.status === 'blocked') {
            if (effect.beforeValue !== null || effect.afterValue !== null || effect.observationId !== null)
              issues.push(issue('RESOLUTION_OBSERVATION_FACT', ['phaseResolution', 'effects']));
          } else if (
            effect.status !== 'applied' ||
            effect.beforeValue !== null ||
            !observation ||
            observation.intentId !== effect.intentId ||
            observation.playerId !== intent?.actorPlayerId ||
            observation.subjectPlayerId !== effect.targetId ||
            effect.afterValue !== value ||
            definition?.kind !== 'observe' ||
            definition.observation !== fact?.kind
          )
            issues.push(issue('RESOLUTION_OBSERVATION_FACT', ['phaseResolution', 'effects']));
        }
        if (effect.effectKind === 'protect' || effect.effectKind === 'block') {
          if (
            effect.beforeValue !== null ||
            effect.afterValue !== null ||
            effect.observationId !== null ||
            (effect.effectKind === 'protect'
              ? effect.status !== 'applied'
              : !['applied', 'no-op'].includes(effect.status))
          )
            issues.push(issue('RESOLUTION_GUARD_SHAPE', ['phaseResolution', 'effects']));
        }
      }
      if (
        effect.observationId !== null &&
        (!result.observationIds.includes(effect.observationId) || effect.effectKind !== 'observe')
      )
        issues.push(issue('RESOLUTION_OBSERVATION', ['phaseResolution', 'effects']));
    }
    if (
      !sameJson(
        result.effects
          .filter((effect) => effect.observationId !== null)
          .map((effect) => effect.observationId),
        result.observationIds,
      )
    )
      issues.push(issue('RESOLUTION_OBSERVATION_ORDER', ['phaseResolution']));
  }
  checkUnique(
    position.notes.map((note) => note.id),
    ['notes'],
    issues,
  );
  checkUnique(
    position.overrides.map((override) => override.id),
    ['overrides'],
    issues,
  );
  for (const override of position.overrides)
    if (!override.reason.trim()) issues.push(issue('REASON_REQUIRED', ['overrides']));
  checkUnique(
    position.publicState.playerStatuses.map((entry) => entry.playerId),
    ['publicState', 'playerStatuses'],
    issues,
  );
  if (position.publicState.playerStatuses.length !== position.players.length)
    issues.push(issue('PUBLIC_PLAYER_COUNT', ['publicState']));
  for (const entry of position.publicState.playerStatuses)
    reference(entry.playerId, players, ['publicState'], issues);
  if (position.outcome) issues.push(...validateOutcome(position.outcome, players, teams).issues);
  if (position.publicState.outcome) {
    issues.push(...validateOutcome(position.publicState.outcome, players, teams).issues);
    if (!sameJson(position.publicState.outcome, position.outcome))
      issues.push(issue('PUBLIC_OUTCOME_MISMATCH', ['publicState']));
  }
  for (const phase of scenario.phases)
    for (const transition of phase.transitions)
      validatePredicate(transition.when, teams, players, ['scenario', 'phases', phase.id], issues);
  for (const rule of scenario.winRules)
    validatePredicate(rule.when, teams, players, ['scenario', 'winRules', rule.id], issues);
  return issues;
}

/** Full snapshot validator used by trusted storage callbacks on read, commit and staged restore. */
export function validateGameState(input: unknown): ValidationResult {
  const shape = fixedValidation(input, checkGame);
  if (!shape.valid) return shape;
  const state = input as GameState;
  const scenario = validateScenario(state.scenario);
  if (!scenario.valid) return scenario;
  const issues = positionIssues(state, state);
  if (
    !validTimestamp(state.createdAt) ||
    !validTimestamp(state.updatedAt) ||
    state.createdAt > state.updatedAt
  )
    issues.push(issue('INVALID_TIMESTAMP', ['updatedAt']));
  if (state.lastSequence < state.revision) issues.push(issue('REVISION_SEQUENCE', ['lastSequence']));
  if (state.phase && (state.phase.startedAt < state.createdAt || state.phase.startedAt > state.updatedAt))
    issues.push(issue('PHASE_TIMESTAMP', ['phase', 'startedAt']));
  if (
    state.phaseResolution &&
    (!state.phase ||
      state.phaseResolution.at < state.phase.startedAt ||
      state.phaseResolution.at > state.updatedAt)
  )
    issues.push(issue('RESOLUTION_TIMESTAMP', ['phaseResolution', 'at']));
  for (const observation of state.observations)
    if (observation.at && (observation.at < state.createdAt || observation.at > state.updatedAt))
      issues.push(issue('OBSERVATION_TIMESTAMP', ['observations', observation.id]));
  if (
    state.voting &&
    (state.voting.openedAt > state.updatedAt ||
      (state.voting.closedAt !== null && state.voting.closedAt > state.updatedAt))
  )
    issues.push(issue('VOTE_TIMESTAMP', ['voting']));
  const players = new Set(state.players.map((player) => player.id));
  const observations = new Set(state.observations.map((observation) => observation.id));
  checkUnique(
    state.disclosures.map((disclosure) => disclosure.id),
    ['disclosures'],
    issues,
  );
  let previousSequence = 0;
  let previousAt = state.createdAt;
  for (const [index, disclosure] of state.disclosures.entries()) {
    const path = ['disclosures', index];
    if (disclosure.sequence < previousSequence || disclosure.sequence > state.lastSequence)
      issues.push(issue('DISCLOSURE_SEQUENCE', path));
    if (!validTimestamp(disclosure.at) || disclosure.at < previousAt || disclosure.at > state.updatedAt)
      issues.push(issue('DISCLOSURE_TIMESTAMP', path));
    if (disclosure.audience.audience === 'player')
      reference(disclosure.audience.playerId, players, path, issues);
    if (disclosure.kind === 'role') {
      reference(disclosure.factId, players, path, issues);
      if (!state.players.find((player) => player.id === disclosure.factId)?.initialRoleId)
        issues.push(issue('ROLE_NOT_ASSIGNED', path));
      if (disclosure.audience.audience !== 'player' || disclosure.audience.playerId !== disclosure.factId)
        issues.push(issue('ROLE_DISCLOSURE_AUDIENCE', path));
    }
    if (disclosure.kind === 'observation') {
      reference(disclosure.factId, observations, path, issues);
      const observation = state.observations.find((entry) => entry.id === disclosure.factId);
      if (disclosure.audience.audience === 'player' && disclosure.audience.playerId !== observation?.playerId)
        issues.push(issue('OBSERVATION_DISCLOSURE_AUDIENCE', path));
    }
    if (disclosure.kind === 'announcement') {
      if (disclosure.audience.audience !== 'public') issues.push(issue('ANNOUNCEMENT_AUDIENCE', path));
      const knownPhase =
        /^phase:[1-9][0-9]*$/.test(disclosure.factId) &&
        Number(disclosure.factId.slice(6)) <= (state.phase?.number ?? 0);
      if (!(disclosure.factId === 'outcome' && state.publicState.outcome) && !knownPhase)
        issues.push(issue('UNKNOWN_DISCLOSED_FACT', path));
      if (disclosure.factId === state.phase?.id && !state.phase.announced && !state.phase.correctionPending)
        issues.push(issue('ANNOUNCEMENT_STATE', path));
    }
    if (disclosure.kind === 'vote') {
      const fact = /^vote:([1-9][0-9]*):([1-9][0-9]*):([1-9][0-9]*)$/.exec(disclosure.factId);
      if (disclosure.audience.audience !== 'public') issues.push(issue('ANNOUNCEMENT_AUDIENCE', path));
      if (
        !fact ||
        Number(fact[1]) > (state.phase?.number ?? 0) ||
        Number(fact[2]) > 10 ||
        Number(fact[3]) > 20
      )
        issues.push(issue('UNKNOWN_DISCLOSED_FACT', path));
    }
    previousSequence = disclosure.sequence;
    previousAt = disclosure.at;
  }
  if (state.phase?.correctionPending) {
    const latestAnnouncement = state.disclosures
      .filter((entry) => entry.kind === 'announcement' && entry.factId === state.phase!.id)
      .at(-1);
    const latestCorrection = state.rulings
      .filter((entry) => entry.kind === 'correction' && entry.phaseInstanceId === state.phase!.id)
      .at(-1);
    if (latestAnnouncement && (!latestCorrection || latestCorrection.at < latestAnnouncement.at))
      issues.push(issue('STALE_PENDING_CORRECTION', ['phase']));
  }
  const checkpointIds = [...state.undoStack, ...state.redoStack].map((checkpoint) => checkpoint.commandId);
  checkUnique(checkpointIds, ['history'], issues);
  if (state.historyPolicy === 'budgeted-v1') {
    const cost = historyCost(state.undoStack, state.redoStack);
    if (
      cost.nodes > HISTORY_BUDGET_V1.nodes ||
      cost.stringUnits > HISTORY_BUDGET_V1.stringUnits ||
      state.undoStack.length + state.redoStack.length > LIMITS.historyCheckpoints
    )
      issues.push(issue('HISTORY_BUDGET', ['history']));
  }
  for (const [stackName, stack] of [
    ['undoStack', state.undoStack],
    ['redoStack', state.redoStack],
  ] as const) {
    for (const [index, checkpoint] of stack.entries()) {
      const path = [stackName, index];
      if (checkpoint.revision > state.revision || checkpoint.disclosureSequence !== previousSequence)
        issues.push(issue('HISTORY_BARRIER', path));
      for (const snapshot of [checkpoint.before, checkpoint.after]) {
        for (const error of positionIssues(snapshot, state))
          issues.push({ ...error, path: [...path, ...(error.path ?? [])] });
        if (previousSequence > 0) {
          if (!sameJson(snapshot.publicState, state.publicState))
            issues.push(issue('HISTORY_PUBLIC_DISCLOSURE', path));
          const initialAssignments = (position: GamePosition) =>
            position.players.map((player) => ({
              id: player.id,
              initialRoleId: player.initialRoleId,
              initialTeamId: player.initialTeamId,
            }));
          if (
            !sameJson(initialAssignments(snapshot), initialAssignments(state)) ||
            !sameJson(snapshot.seats, state.seats)
          )
            issues.push(issue('HISTORY_PRIVATE_DISCLOSURE', path));
        }
      }
    }
  }
  const position = extractPosition(state);
  if (state.undoStack.length && !sameJson(state.undoStack.at(-1)!.after, position))
    issues.push(issue('UNDO_POSITION_MISMATCH', ['undoStack']));
  if (state.redoStack.length && !sameJson(state.redoStack.at(-1)!.before, position))
    issues.push(issue('REDO_POSITION_MISMATCH', ['redoStack']));
  for (let i = 1; i < state.undoStack.length; i += 1)
    if (!sameJson(state.undoStack[i - 1]!.after, state.undoStack[i]!.before))
      issues.push(issue('UNDO_CHAIN', ['undoStack', i]));
  for (let i = 1; i < state.redoStack.length; i += 1)
    if (!sameJson(state.redoStack[i - 1]!.before, state.redoStack[i]!.after))
      issues.push(issue('REDO_CHAIN', ['redoStack', i]));
  return done(issues);
}

export function extractPosition(state: GameState): GamePosition {
  const {
    schemaVersion: _schema,
    engineContract: _contract,
    id: _id,
    revision: _revision,
    lastSequence: _sequence,
    createdAt: _created,
    updatedAt: _updated,
    scenario: _scenario,
    mode: _mode,
    presetId: _preset,
    disclosures: _disclosures,
    undoStack: _undo,
    redoStack: _redo,
    historyPolicy: _historyPolicy,
    ...position
  } = state;
  return cloneJson(position);
}

export function validateCommandEnvelope(input: unknown): ValidationResult {
  const shape = fixedValidation(input, checkCommand);
  if (!shape.valid) return shape;
  const command = input as CommandEnvelope;
  return validTimestamp(command.at) ? ok() : { valid: false, issues: [issue('INVALID_TIMESTAMP', ['at'])] };
}

export function validateCreateInput(input: unknown): ValidationResult {
  const shape = fixedValidation(input, checkCreate);
  if (!shape.valid) return shape;
  return validTimestamp((input as CreateGameInput).at)
    ? ok()
    : { valid: false, issues: [issue('INVALID_TIMESTAMP', ['at'])] };
}

export function validateEvent(input: unknown): ValidationResult {
  const shape = fixedValidation(input, checkEvent);
  if (!shape.valid) return shape;
  const event = input as GameEvent;
  if (!validTimestamp(event.at)) return { valid: false, issues: [issue('INVALID_TIMESTAMP', ['at'])] };
  if (event.disclosure.audience !== 'moderator')
    return { valid: false, issues: [issue('EVENT_REQUIRES_PRIVATE_STORAGE', ['disclosure'])] };
  const command = event.payload.command as unknown as CommandEnvelope['command'] | undefined;
  const itemCommands: Readonly<Record<string, string>> = {
    'item.created': 'create-item',
    'item.transferred': 'transfer-item',
    'item.consumed': 'consume-item',
    'item.revoked': 'revoke-item',
  };
  const ownershipCommands: Readonly<Record<string, string>> = {
    'ability.transferred': 'transfer-ability',
    'ability.revoked': 'revoke-ability',
  };
  if (
    (event.type in ownershipCommands ||
      (command && Object.values(ownershipCommands).includes(command.type))) &&
    ownershipCommands[event.type] !== command?.type
  )
    return { valid: false, issues: [issue('EVENT_ABILITY_OWNERSHIP_COMMAND', ['type'])] };
  if (
    (event.type in itemCommands || (command && Object.values(itemCommands).includes(command.type))) &&
    itemCommands[event.type] !== command?.type
  )
    return { valid: false, issues: [issue('EVENT_ITEM_COMMAND', ['type'])] };
  if ((event.type === 'game.outcome-corrected') !== (command?.type === 'correct-outcome'))
    return { valid: false, issues: [issue('EVENT_OUTCOME_CORRECTION', ['type'])] };
  if ((event.type === 'setup.allocation-corrected') !== (command?.type === 'correct-allocation'))
    return { valid: false, issues: [issue('EVENT_ALLOCATION_CORRECTION', ['type'])] };
  if (event.type === 'setup.allocation-corrected' && command?.type === 'correct-allocation') {
    const previous = event.payload.previousAllocation as unknown as readonly AllocationEntry[];
    const position = event.payload.position as unknown as GamePosition;
    const before = new Map(previous.map((entry) => [entry.playerId, entry.roleId]));
    const after = new Map(command.allocation.map((entry) => [entry.playerId, entry.roleId]));
    const counts = (allocation: readonly AllocationEntry[]) => {
      const result = new Map<string, number>();
      for (const entry of allocation) result.set(entry.roleId, (result.get(entry.roleId) ?? 0) + 1);
      return [...result].sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
    };
    if (
      !command.reason.trim() ||
      position.lifecycle !== 'setup' ||
      position.phase !== null ||
      position.allocationMethod !== 'manual' ||
      (event.payload.disclosures as readonly unknown[]).length !== 0 ||
      previous.length !== position.players.length ||
      before.size !== position.players.length ||
      after.size !== position.players.length ||
      command.allocation.length !== position.players.length ||
      !sameJson(
        previous.map((entry) => entry.playerId),
        position.players.map((player) => player.id),
      ) ||
      position.players.some(
        (player) =>
          player.roleId !== after.get(player.id) ||
          player.initialRoleId !== player.roleId ||
          player.initialTeamId !== player.teamId,
      ) ||
      position.players.every((player) => before.get(player.id) === player.roleId) ||
      !sameJson(counts(previous), counts(command.allocation)) ||
      position.resources.some((resource) => resource.uses !== 0 || resource.targetHistory.length > 0) ||
      position.abilityOwnership?.grants.some(
        (grant) =>
          grant.createdSequence !== event.sequence ||
          grant.updatedSequence !== event.sequence ||
          grant.createdAt !== event.at ||
          grant.updatedAt !== event.at ||
          grant.ownerPlayerId !== grant.initialOwnerPlayerId ||
          grant.state !== 'active',
      )
    )
      return { valid: false, issues: [issue('EVENT_ALLOCATION_CORRECTION_PROOF', ['payload'])] };
  }
  return ok();
}

export function findAbility(scenario: ScenarioDefinition, abilityId: string): AbilityDefinition | undefined {
  return scenario.roles.flatMap((role) => role.abilities).find((ability) => ability.id === abilityId);
}
