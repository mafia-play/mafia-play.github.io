import { createGame, executeCommand } from '../../src/domain';
import type { GameCommand, GameEvent, GameState } from '../../src/domain';
import { createInput, envelope } from '../../tests/domain/fixtures';
import type { BackupBundle } from '../../src/storage/backup';

/** Synthetic stress data, with no claim about a published scenario. */
export interface WorkloadOptions {
  playerCount: 30 | 50 | 100;
  noteEdits: number;
  allDecisions?: boolean;
  id?: string;
}

export interface Workload {
  state: GameState;
  beforeFinish: GameState;
  events: GameEvent[];
  commandMs: { type: GameCommand['type']; ms: number }[];
  trimWarnings: number;
  expected: {
    revision: number;
    activeMs: number;
    resources: number;
    decisions: number;
    townPlayers: number;
    noteText: string | null;
  };
}

export function buildWorkload(options: WorkloadOptions): Workload {
  const { playerCount, noteEdits, allDecisions = true, id = `performance-${playerCount}` } = options;
  if (!Number.isSafeInteger(noteEdits) || noteEdits < 0) throw new Error('Invalid synthetic edit count');
  const input = createInput(playerCount);
  const template = input.scenario.roles[0];
  const roles = ['town', 'opposition'].map((teamId) => ({
    ...template,
    id: `performance-${teamId}`,
    teamId,
    abilities: Array.from({ length: 5 }, (_, index) => ({
      ...template.abilities[0],
      id: `performance-${teamId}-${index}`,
      phaseIds: ['day'],
      maxUses: 2,
      consumeOn: 'submission' as const,
      targets: { ...template.abilities[0].targets, repeat: 'allowed' as const },
    })),
  }));
  const day = input.scenario.phases[1];
  const created = createGame({
    ...input,
    id,
    commandId: `${id}-create`,
    at: '2026-12-30T10:00:00.000Z',
    historyPolicy: 'budgeted-v1',
    scenario: {
      ...input.scenario,
      id: 'synthetic-performance',
      initialPhaseId: 'day',
      roles,
      presets: [],
      phases: [
        {
          ...day,
          wakeOrder: roles.map((role) => role.id),
          collectionOrder: roles.flatMap((role) => role.abilities.map((ability) => ability.id)),
          effectOrder: roles.flatMap((role) => role.abilities.map((ability) => ability.id)),
          transitions: [{ to: 'day', when: { op: 'literal', value: true }, ruleRefs: [] }],
        },
      ],
    },
  });
  if (created.status !== 'accepted')
    throw new Error(`Synthetic creation refused: ${JSON.stringify(created)}`);
  let state = created.nextState;
  const events = [...created.events];
  const commandMs: Workload['commandMs'] = [];
  let trimWarnings = 0;
  const commit = (command: GameCommand) => {
    const start = performance.now();
    const result = executeCommand(state, envelope(state, command));
    commandMs.push({ type: command.type, ms: performance.now() - start });
    if (result.status !== 'accepted')
      throw new Error(`Synthetic ${command.type} refused: ${JSON.stringify(result)}`);
    state = result.nextState;
    events.push(...result.events);
    trimWarnings += result.warnings.filter((entry) => entry.code === 'HISTORY_TRIMMED').length;
  };
  const townPlayers = (playerCount * 4) / 5;
  commit({
    type: 'set-allocation',
    method: 'manual',
    allocation: input.players.map((player, index) => ({
      playerId: player.id,
      roleId: `performance-${index < townPlayers ? 'town' : 'opposition'}`,
    })),
  });
  commit({ type: 'start-game' });
  const decisions = allDecisions ? playerCount : 1;
  for (let index = 0; index < decisions; index++) {
    const at = new Date(Date.parse(state.updatedAt) + 1000).toISOString();
    commit({
      type: 'record-intent',
      intent: {
        id: `performance-intent-${index}`,
        phaseInstanceId: state.phase!.id,
        actorPlayerId: input.players[index].id,
        abilityId: `performance-${index < townPlayers ? 'town' : 'opposition'}-${index % 5}`,
        declaredTargets: [input.players[(index + 1) % playerCount].id],
        submittedAt: at,
        ruleRefs: [],
      },
    });
    commit({
      type: 'record-vote',
      voterId: input.players[index].id,
      targetId: input.players[(index + 1) % playerCount].id,
    });
  }
  for (let index = 0; index < noteEdits; index++)
    commit({ type: 'set-note', note: { id: 'performance-note', text: `Synthetic edit ${index}` } });
  commit({ type: 'pause-game' });
  commit({ type: 'rename-game', name: `Synthetic paused ${playerCount}` });
  commit({ type: 'resume-game' });
  const beforeFinish = state;
  commit({
    type: 'finish-game',
    outcome: {
      kind: 'winners',
      basis: 'manual',
      winnerTeamIds: ['town'],
      winnerPlayerIds: ['p1'],
      reason: 'Synthetic benchmark result',
      ruleRefs: [],
    },
  });
  return {
    state,
    beforeFinish,
    events,
    commandMs,
    trimWarnings,
    expected: {
      revision: decisions * 2 + noteEdits + 7,
      activeMs: (decisions * 2 + noteEdits + 2) * 1000,
      resources: playerCount * 5,
      decisions,
      townPlayers,
      noteText: noteEdits ? `Synthetic edit ${noteEdits - 1}` : null,
    },
  };
}

export function workloadBundle(workloads: readonly Workload[]): BackupBundle {
  return {
    version: 1,
    workspaces: [
      {
        sourceId: 'performance-synthetic',
        label: 'Synthetic performance records',
        documents: workloads.map(({ state }) => ({
          collection: 'games',
          id: state.id,
          revision: state.revision,
          value: state as unknown as BackupBundle['workspaces'][number]['documents'][number]['value'],
        })),
        events: workloads.flatMap(
          ({ events }) => events,
        ) as unknown as BackupBundle['workspaces'][number]['events'],
      },
    ],
  };
}
