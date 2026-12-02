import type { GameState } from '../../src/domain';
import { dslGame } from '../domain/sequential-fixtures';
import { run } from '../domain/fixtures';

export function ownedGame(): GameState {
  return dslGame(
    [
      {
        id: 'inspect',
        effects: [{ kind: 'observe', target: 'selected', observation: 'team' }],
        maxUses: 3,
        targets: { repeat: 'never' },
      },
    ],
    {
      count: 4,
      allocation: ['role-inspect', 'role-inspect', 'idle', 'idle'],
      configure: (scenario) => ({
        ...scenario,
        abilityOwnership: { version: 1, initial: 'role-abilities' },
        requiredCapabilities: [
          ...scenario.requiredCapabilities,
          'ability-ownership.v1',
          'phase-actor-order.v1',
        ],
        phases: scenario.phases.map((phase) => ({
          ...phase,
          requiresAnnouncement: false,
          ...(phase.id === 'night' ? { actorOrder: 'seat-ascending' as const } : {}),
        })),
      }),
    },
  );
}
export function ownedUses(game: GameState, abilityGrantId: string, uses: number): GameState {
  const grant = game.abilityOwnership!.grants.find((entry) => entry.id === abilityGrantId)!;
  return run(game, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_USES_${game.revision}`,
    issueCodes: ['TEST_ONLY_USAGE'],
    reason: 'TEST_ONLY explicit usage correction',
    effects: [
      { kind: 'set-uses', playerId: grant.ownerPlayerId, abilityId: grant.abilityId, abilityGrantId, uses },
    ],
    resolvesPhase: false,
  }).state;
}
