import type { EffectDefinition, GameState, ManualStateChange } from '../../src/domain';
import { dslGame, type AbilitySpec } from './sequential-fixtures';
import { run } from './fixtures';

type Deferred = Extract<EffectDefinition, { kind: 'defer' }>;

export function deferredDefinition(change: Partial<Deferred> = {}): Deferred {
  return {
    kind: 'defer',
    target: 'selected',
    afterTransitions: 1,
    sourcePolicy: { statuses: ['alive'], mayAct: 'required', role: 'unchanged', team: 'unchanged' },
    targetPolicy: { statuses: ['alive'], mayBeTargeted: 'required', teamIds: null },
    effect: { kind: 'eliminate' },
    ...change,
  };
}

/** Bounded synthetic jobs, not a publisher's delayed-action rules. */
export function deferredGame(
  specs: readonly AbilitySpec[] = [{ id: 'later', effects: [deferredDefinition()] }],
  options: Parameters<typeof dslGame>[1] = {},
): GameState {
  return dslGame(specs, {
    ...options,
    configure: (scenario) => {
      const supported = {
        ...scenario,
        requiredCapabilities: [
          ...scenario.requiredCapabilities,
          'phase-deferred.v1',
          'phase-protection.v1',
          'phase-block.v1',
          'phase-redirect.v1',
        ],
        phases: scenario.phases.map((phase) => ({ ...phase, requiresAnnouncement: false })),
      };
      return options.configure ? options.configure(supported) : supported;
    },
  });
}

export function alterDeferredPlayers(state: GameState, effects: readonly ManualStateChange[]): GameState {
  return run(state, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_CHANGE_${state.revision}`,
    issueCodes: ['TEST_ONLY_POLICY_CHANGE'],
    reason: 'TEST_ONLY explicit policy fixture change',
    effects,
    resolvesPhase: false,
  }).state;
}
