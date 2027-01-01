import { workshopScenario } from '../../data/workshop-scenario';
import { plotkinWerewolfBase } from '../../data/plotkin-werewolf';
import { looneyWerewolfBase } from '../../data/looney-werewolf';
import { looneyWerewolfThreeWolves } from '../../data/scenarios/looney-werewolf-three-wolves';
import { mafiaPersianRussianBase } from '../../data/scenarios/mafia-persian-russian';
import { mafiaPlayClassic10 } from '../../data/scenarios/mafia-play-classic10';
import { mafiaPlayJester6Night, mafiaPlayJester6AnyVote } from '../../data/scenarios/mafia-play-jester6';
import { mafiaPlayDadestan10 } from '../../data/scenarios/mafia-play-dadestan10';
import {
  mafiaPlayNegotiation10Once,
  mafiaPlayNegotiation10Unlimited,
} from '../../data/scenarios/mafia-play-negotiation10';
import type { ScenarioDefinition } from '../../domain/types';
import { scenarioKey } from './packages';

/** Only playable product scenarios belong in the public catalog. Development
 * exercises remain available by identity for existing saved drafts and links. */
export const projectScenarios: readonly ScenarioDefinition[] = [
  plotkinWerewolfBase,
  looneyWerewolfBase,
  looneyWerewolfThreeWolves,
  mafiaPersianRussianBase,
  mafiaPlayClassic10,
  mafiaPlayJester6Night,
  mafiaPlayJester6AnyVote,
  mafiaPlayDadestan10,
  mafiaPlayNegotiation10Once,
  mafiaPlayNegotiation10Unlimited,
];
const legacyProjectScenarios: readonly ScenarioDefinition[] = [workshopScenario];
export const projectBuilderId = (s: ScenarioDefinition) => `project:${scenarioKey(s)}`;
export function findProjectScenario(id: string | undefined): ScenarioDefinition | undefined {
  return [...projectScenarios, ...legacyProjectScenarios].find(
    (s) => id === projectBuilderId(s) || id === scenarioKey(s),
  );
}
