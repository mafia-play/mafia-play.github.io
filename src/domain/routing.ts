import { LIMITS } from './safety';
import type { AbilityDefinition, ActionIntent, EffectDefinition, PlayerBinding, RoutingStep } from './types';

export interface RedirectGuard {
  readonly id: string;
  readonly fromPlayerId: string;
  readonly toPlayerId: string;
  readonly definition: Extract<EffectDefinition, { kind: 'redirect' }>;
  readonly scope: ReadonlySet<string> | null;
}

export function bindPlayer(intent: ActionIntent, binding: PlayerBinding): string | undefined {
  return binding.kind === 'actor' ? intent.actorPlayerId : intent.declaredTargets[binding.index];
}

export function redirectGuard(
  definition: Extract<EffectDefinition, { kind: 'redirect' }>,
  id: string,
  fromPlayerId: string,
  toPlayerId: string,
): RedirectGuard {
  return {
    id,
    fromPlayerId,
    toPlayerId,
    definition,
    scope: definition.abilityIds === null ? null : new Set(definition.abilityIds),
  };
}

export function canRouteIntent(intent: ActionIntent, ability: AbilityDefinition): boolean {
  return (
    intent.decision !== 'pass' &&
    intent.declaredTargets.length > 0 &&
    !ability.effects.some((effect) => effect.kind === 'redirect') &&
    ability.effects.some(
      (effect) => effect.kind !== 'manual' && effect.kind !== 'redirect' && effect.target === 'selected',
    )
  );
}

/** Reconstruct a frozen vector; spent mappings are external phase-local data. */
export function routeSelectedTargets(
  intent: ActionIntent,
  ability: AbilityDefinition,
  guards: ReadonlyMap<string, readonly RedirectGuard[]>,
  spent: ReadonlySet<string>,
  charge: () => void,
): { targets: string[]; steps: RoutingStep[]; usedGuardIds: Set<string> } {
  const targets = [...intent.declaredTargets];
  const steps: RoutingStep[] = [];
  const usedGuardIds = new Set<string>();
  if (!canRouteIntent(intent, ability)) return { targets, steps, usedGuardIds };
  for (const [targetIndex, declared] of intent.declaredTargets.entries()) {
    charge();
    let current = declared;
    let hops = 0;
    const visited = new Set([current]);
    for (;;) {
      let chosen: RedirectGuard | undefined;
      for (const candidate of guards.get(current) ?? []) {
        charge();
        if (!spent.has(candidate.id) && (candidate.scope === null || candidate.scope.has(ability.id))) {
          chosen = candidate;
          break;
        }
      }
      if (!chosen) break;
      if (hops >= LIMITS.redirectHops) throw new Error('REDIRECT_HOP_LIMIT');
      if (visited.has(chosen.toPlayerId)) throw new Error('REDIRECT_CYCLE');
      if (steps.length >= LIMITS.redirectSteps) throw new Error('REDIRECT_STEP_LIMIT');
      charge();
      steps.push({ targetIndex, effectId: chosen.id, fromPlayerId: current, toPlayerId: chosen.toPlayerId });
      usedGuardIds.add(chosen.id);
      current = chosen.toPlayerId;
      visited.add(current);
      targets[targetIndex] = current;
      hops += 1;
      if (chosen.definition.chaining === 'single-hop') break;
    }
  }
  return { targets, steps, usedGuardIds };
}
