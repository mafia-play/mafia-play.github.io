import { manualScenario } from '../../src/data/manual-scenario';
import { createGame, executeCommand } from '../../src/domain';
import type { GameState, ScenarioDefinition } from '../../src/domain';

export const SOURCE_A = 'a'.repeat(64);
export const SOURCE_B = 'b'.repeat(64);

/** Independent inert ancestry claims, not compiler-produced expected values. */
export function originScenario(): ScenarioDefinition {
  const base = structuredClone(manualScenario);
  return {
    ...base,
    id: 'TEST_ONLY_composed_origin',
    familyId: 'TEST_ONLY_composed_origin',
    version: '4.2.0',
    name: { fa: 'ترکیب آزمایشی', en: 'TEST_ONLY composed origin' },
    roles: ['a', 'b'].flatMap((source) =>
      base.roles.map((role) => ({ ...role, id: `${source}-${role.id}` })),
    ),
    presets: [
      {
        id: 'TEST_ONLY_deck',
        name: { fa: '', en: 'TEST_ONLY deck' },
        playerCount: 2,
        roles: [
          { roleId: 'a-citizen', count: 1 },
          { roleId: 'b-citizen', count: 1 },
        ],
      },
    ],
    composition: {
      version: 1,
      sources: [
        {
          scenarioId: 'TEST_ONLY_source_a',
          version: '1.0.0',
          sha256: SOURCE_A,
          name: { fa: 'منبع مشترک', en: 'Same source name' },
        },
        {
          scenarioId: 'TEST_ONLY_source_b',
          version: '1.0.0',
          sha256: SOURCE_B,
          name: { fa: 'منبع مشترک', en: 'Same source name' },
        },
      ],
      contractSourceHash: SOURCE_A,
      derivations: ['a', 'b'].flatMap((source) =>
        base.roles.map((role) => ({
          kind: 'role' as const,
          outputId: `${source}-${role.id}`,
          sourceHash: source === 'a' ? SOURCE_A : SOURCE_B,
          sourceId: role.id,
          lineage: [],
        })),
      ),
      manualAcknowledged: true,
    },
  };
}

/** A valid import whose local fallback text equals another role's recorded origin. */
export function collidingOriginScenario(): ScenarioDefinition {
  const scenario = originScenario();
  const pin = scenario.composition!.sources[0];
  return {
    ...scenario,
    id: pin.scenarioId,
    familyId: pin.scenarioId,
    version: pin.version,
    name: pin.name,
    roles: scenario.roles.map((role) => (role.id === 'b-citizen' ? { ...role, id: 'citizen' } : role)),
    presets: scenario.presets.map((preset) => ({
      ...preset,
      roles: preset.roles.map((entry) =>
        entry.roleId === 'b-citizen' ? { ...entry, roleId: 'citizen' } : entry,
      ),
    })),
    composition: {
      ...scenario.composition!,
      derivations: scenario.composition!.derivations.filter((entry) => entry.outputId !== 'b-citizen'),
    },
  };
}

export function originGame(scenario = originScenario()): GameState {
  const players = [
    { id: 'p1', name: 'TEST_ONLY first' },
    { id: 'p2', name: 'TEST_ONLY second' },
  ];
  const created = createGame({
    id: 'TEST_ONLY_origin_game',
    commandId: 'TEST_ONLY_create_origin',
    at: '2026-12-01T00:00:00.000Z',
    name: 'TEST_ONLY origin game',
    scenario,
    mode: 'custom',
    presetId: null,
    players,
    seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
  });
  if (created.status !== 'accepted') throw new Error('TEST_ONLY origin creation failed');
  const assigned = executeCommand(created.nextState, {
    gameId: created.nextState.id,
    commandId: 'TEST_ONLY_allocate_origin',
    expectedRevision: 1,
    at: '2026-12-01T00:00:01.000Z',
    actor: { kind: 'moderator' },
    command: {
      type: 'set-allocation',
      method: 'manual',
      allocation: players.map((player, index) => ({
        playerId: player.id,
        roleId: scenario.composition ? (index ? 'b-citizen' : 'a-citizen') : 'citizen',
      })),
    },
  });
  if (assigned.status !== 'accepted') throw new Error('TEST_ONLY origin allocation failed');
  return assigned.nextState;
}
