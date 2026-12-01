import { createGame } from '../../src/domain';
import type { CreateGameInput, GameState, PhaseDefinition, ScenarioDefinition, Seat } from '../../src/domain';
import { createInput, run } from './fixtures';
import { dslGame, type AbilitySpec } from './sequential-fixtures';

export interface ActorOrderOptions {
  order?: PhaseDefinition['actorOrder'];
  capability?: boolean;
  count?: number;
  allocation?: readonly string[];
  seats?: readonly Seat[];
  historyPolicy?: CreateGameInput['historyPolicy'];
  configure?: (scenario: ScenarioDefinition) => ScenarioDefinition;
}

export function actorOrderInput(
  specs: readonly AbilitySpec[],
  options: ActorOrderOptions = {},
): CreateGameInput {
  const count = options.count ?? 4;
  const base = dslGame(specs, { count }).scenario;
  let scenario: ScenarioDefinition = {
    ...base,
    requiredCapabilities: [
      ...base.requiredCapabilities,
      'phase-protection.v1',
      'phase-block.v1',
      'phase-redirect.v1',
      ...(options.capability === false ? [] : ['phase-actor-order.v1']),
    ],
    phases: base.phases.map((phase) =>
      phase.id === 'night' && options.order !== undefined ? { ...phase, actorOrder: options.order } : phase,
    ),
  };
  if (options.configure) scenario = options.configure(scenario);
  const input = createInput(count);
  return {
    ...input,
    scenario,
    ...(options.seats ? { seats: options.seats } : {}),
    ...(options.historyPolicy ? { historyPolicy: options.historyPolicy } : {}),
  };
}

/** Repeated role instances retain separate resources and declared actor seats. */
export function actorOrderGame(specs: readonly AbilitySpec[], options: ActorOrderOptions = {}): GameState {
  const input = actorOrderInput(specs, options);
  const created = createGame(input);
  if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
  const assigned = run(created.nextState, {
    type: 'set-allocation',
    method: 'manual',
    allocation: created.nextState.players.map((player, index) => ({
      playerId: player.id,
      roleId: options.allocation?.[index] ?? (index < 2 ? `role-${specs[0]!.id}` : 'idle'),
    })),
  });
  return run(assigned.state, { type: 'start-game' }).state;
}
