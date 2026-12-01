import type { EffectDefinition, GameState } from '../../src/domain';
import { dslGame, type AbilitySpec } from './sequential-fixtures';

type Redirect = Extract<EffectDefinition, { kind: 'redirect' }>;
export const redirectDefinition = (change: Partial<Redirect> = {}): Redirect => ({
  kind: 'redirect',
  from: { kind: 'selected', index: 0 },
  to: { kind: 'selected', index: 1 },
  abilityIds: null,
  limit: 'all-intents',
  chaining: 'single-hop',
  duration: 'phase',
  stacking: 'first-match',
  ...change,
});
export const redirectInstaller = (
  id = 'route',
  change: Partial<Redirect> = {},
  targets: AbilitySpec['targets'] = {},
): AbilitySpec => ({
  id,
  effects: [redirectDefinition(change)],
  targets: { min: 2, max: 2, ...targets },
});

/** Synthetic ordered-target rules only, with no publisher certification. */
export function redirectionGame(
  specs: readonly AbilitySpec[],
  options: Parameters<typeof dslGame>[1] = {},
): GameState {
  return dslGame(specs, {
    count: Math.max(8, specs.length + 2),
    ...options,
    configure: (scenario) => {
      const supported = {
        ...scenario,
        requiredCapabilities: [
          ...scenario.requiredCapabilities,
          'phase-protection.v1',
          'phase-block.v1',
          'phase-redirect.v1',
        ],
      };
      return options.configure ? options.configure(supported) : supported;
    },
  });
}
