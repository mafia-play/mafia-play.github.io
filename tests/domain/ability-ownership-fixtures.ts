import type { ActionIntent, GameState } from '../../src/domain';
import { playerAbilities } from '../../src/domain';
import { run } from './fixtures';
import { dslGame, type AbilitySpec } from './sequential-fixtures';

export function ownedGame(
  specs: readonly AbilitySpec[] = [
    { id: 'power', effects: [{ kind: 'observe', target: 'selected', observation: 'status' }] },
  ],
  options: Parameters<typeof dslGame>[1] = {},
): GameState {
  return dslGame(specs, {
    ...options,
    configure: (scenario) => {
      const explicit = {
        ...scenario,
        abilityOwnership: { version: 1 as const, initial: 'role-abilities' as const },
        requiredCapabilities: [
          ...scenario.requiredCapabilities,
          'ability-ownership.v1',
          'phase-deferred.v1',
          'phase-block.v1',
          'phase-protection.v1',
          'phase-redirect.v1',
          'phase-actor-order.v1',
        ],
        phases: scenario.phases.map((phase) => ({ ...phase, requiresAnnouncement: false })),
      };
      return options.configure ? options.configure(explicit) : explicit;
    },
  });
}

export function ownedIntent(
  state: GameState,
  actorPlayerId = 'p1',
  abilityId = 'power',
  declaredTargets: readonly string[] = ['p3'],
  decision?: 'act' | 'pass',
): ActionIntent {
  const access = playerAbilities(state, actorPlayerId).find((entry) => entry.ability.id === abilityId);
  if (!access?.abilityGrantId) throw new Error('TEST_ONLY owned intent has no grant');
  return {
    id: `TEST_ONLY_INTENT:${state.phase!.number}:${actorPlayerId}:${abilityId}`,
    phaseInstanceId: state.phase!.id,
    actorPlayerId,
    abilityId,
    abilityGrantId: access.abilityGrantId,
    declaredTargets,
    submittedAt: new Date(Date.parse(state.updatedAt) + 1_000).toISOString(),
    ruleRefs: [],
    ...(decision ? { decision } : {}),
  };
}

export function ownedDecide(
  state: GameState,
  actor = 'p1',
  ability = 'power',
  targets: readonly string[] = ['p3'],
  decision?: 'act' | 'pass',
): GameState {
  const intent = ownedIntent(state, actor, ability, targets, decision);
  return run(state, { type: 'record-intent', intent }, intent.submittedAt).state;
}

export function nextOwnedIntake(state: GameState): GameState {
  state = run(state, { type: 'advance-phase', nextPhaseId: 'day' }).state;
  state = run(state, { type: 'resolve-phase' }).state;
  return run(state, { type: 'advance-phase', nextPhaseId: 'night' }).state;
}
