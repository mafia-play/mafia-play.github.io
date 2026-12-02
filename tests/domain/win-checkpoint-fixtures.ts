import { createGame } from '../../src/domain';
import type {
  CreateGameInput,
  GameState,
  ScenarioDefinition,
  WinCheckpoint,
  WinRule,
} from '../../src/domain';
import { createInput, run, syntheticScenario } from './fixtures';

export function checkpointRule(checkpoint: WinCheckpoint, changes: Partial<WinRule> = {}): WinRule {
  return {
    id: `custom-${checkpoint}`,
    checkpoint,
    when: { op: 'literal', value: true },
    winnerTeamIds: ['town'],
    priority: 1,
    allowShared: false,
    ruleRefs: [],
    ...changes,
  };
}

/** Custom table choices only. No source-defined scenario timing is asserted by these fixtures. */
export function checkpointInput(changes: Partial<ScenarioDefinition> = {}, count = 4): CreateGameInput {
  const base = syntheticScenario();
  return {
    ...createInput(count),
    scenario: {
      ...base,
      requiredCapabilities: [...base.requiredCapabilities, 'win-checkpoints.v1'],
      winRules: [
        checkpointRule('after-elimination'),
        checkpointRule('after-phase'),
        checkpointRule('manual'),
      ],
      phases: base.phases.map((phase) => ({ ...phase, requiresAnnouncement: false })),
      ...changes,
    },
  };
}

export function checkpointGame(changes: Partial<ScenarioDefinition> = {}, count = 4): GameState {
  const created = createGame(checkpointInput(changes, count));
  if (created.status !== 'accepted') throw new Error('TEST_ONLY checkpoint creation refused');
  const assigned = run(created.nextState, {
    type: 'set-allocation',
    method: 'manual',
    allocation: created.nextState.players.map((player, index) => ({
      playerId: player.id,
      roleId: index === 0 ? 'observer' : index === count - 1 ? 'opponent' : 'ordinary',
    })),
  }).state;
  return run(assigned, { type: 'start-game' }).state;
}

export function eliminateForCheckpoint(state: GameState, resolvesPhase = false): GameState {
  return run(state, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_ELIMINATION_${state.revision}`,
    issueCodes: [],
    reason: 'TEST_ONLY explicit custom-table elimination',
    effects: [{ kind: 'set-status', playerId: 'p4', status: 'eliminated' }],
    resolvesPhase,
  }).state;
}
