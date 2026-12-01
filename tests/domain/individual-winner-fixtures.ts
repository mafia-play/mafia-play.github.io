import { createGame } from '../../src/domain';
import type { CreateGameInput, GameState, WinRule } from '../../src/domain';
import { createInput, run, syntheticScenario } from './fixtures';

export function individualRule(change: Partial<WinRule> = {}): WinRule {
  return {
    id: 'TEST_ONLY_PERSONAL_WIN',
    when: { op: 'literal', value: true },
    checkpoint: 'manual',
    winnerTeamIds: [],
    winnerPlayers: { roleIds: null, teamIds: null, statuses: ['alive'] },
    priority: 10,
    allowShared: false,
    ruleRefs: ['TEST_ONLY_PRIVATE_SOURCE'],
    ...change,
  };
}

export function individualInput(rules = [individualRule()], count = 4, capability = true): CreateGameInput {
  const base = syntheticScenario();
  return {
    ...createInput(count),
    scenario: {
      ...base,
      id: 'test-only-individual-winners',
      familyId: 'test-only-individual-winners',
      name: { fa: 'TEST_ONLY انتخاب برنده', en: 'TEST_ONLY winner selectors' },
      requiredCapabilities: [
        ...base.requiredCapabilities,
        'phase-resolved.v1',
        ...(capability ? ['individual-winners.v1'] : []),
      ],
      roles: base.roles.map((role) => ({ ...role, abilities: [] })),
      presets: [],
      phases: base.phases.map((phase) => ({ ...phase, wakeOrder: [], collectionOrder: [], effectOrder: [] })),
      winRules: rules,
    },
  };
}

/** Explicit synthetic recipients, never a named scenario's win rule. */
export function individualGame(rules = [individualRule()], count = 4, capability = true): GameState {
  const input = individualInput(rules, count, capability);
  const created = createGame(input);
  if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
  const allocated = run(created.nextState, {
    type: 'set-allocation',
    method: 'manual',
    allocation: created.nextState.players.map((player, index) => ({
      playerId: player.id,
      roleId: index === 0 ? 'observer' : index === count - 1 ? 'opponent' : 'ordinary',
    })),
  });
  return run(allocated.state, { type: 'start-game' }).state;
}
