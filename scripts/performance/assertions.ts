import { aggregateStatistics, deriveTimeline } from '../../src/app/statistics';
import type { GameTimeline } from '../../src/app/statistics';
import { validateGameState } from '../../src/domain';
import type { Workload } from './workloads';

const requireFact = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(`Independent performance expectation failed: ${message}`);
};

/** Independent traversal, rather than the history implementation's accounting helper. */
export function jsonCost(value: unknown): { nodes: number; stringUnits: number; bytes: number } {
  let nodes = 0;
  let stringUnits = 0;
  const stack = [value];
  while (stack.length) {
    const entry = stack.pop();
    nodes++;
    if (typeof entry === 'string') stringUnits += entry.length;
    else if (entry !== null && typeof entry === 'object') {
      for (const [key, child] of Object.entries(entry)) {
        stringUnits += key.length;
        stack.push(child);
      }
    }
  }
  return { nodes, stringUnits, bytes: new TextEncoder().encode(JSON.stringify(value)).length };
}

export function assertWorkload(workload: Workload): GameTimeline {
  const { state, beforeFinish, events, expected } = workload;
  const count = state.players.length;
  requireFact(validateGameState(state).valid, 'final state validates');
  requireFact(validateGameState(beforeFinish).valid, 'pre-finish state validates');
  requireFact(state.revision === expected.revision, 'one revision per accepted command');
  requireFact(
    events.length === expected.revision && state.lastSequence === expected.revision,
    'no lost events',
  );
  requireFact(
    events.every((event, index) => event.sequence === index + 1 && event.revision === index + 1),
    'ordered journal',
  );
  requireFact(new Set(events.map((event) => event.id)).size === events.length, 'unique command receipts');
  requireFact(state.lifecycle === 'finished', 'explicit manual finish');
  requireFact(
    state.players.every((player) => player.status === 'alive'),
    'recording choices does not eliminate anyone',
  );
  requireFact(state.resources.length === expected.resources, 'five independent resources per player');
  requireFact(
    state.resources.reduce((total, resource) => total + resource.uses, 0) === expected.decisions,
    'exact submission charges',
  );
  requireFact(
    state.resources.every((resource) => resource.uses === 0 || resource.uses === 1),
    'no duplicate use',
  );
  requireFact(
    state.intents.length === expected.decisions && state.votes.length === expected.decisions,
    'accepted choices retained',
  );
  for (let index = 0; index < expected.decisions; index++) {
    const actor = `p${index + 1}`;
    const target = `p${((index + 1) % count) + 1}`;
    requireFact(
      state.votes.some((vote) => vote.voterId === actor && vote.targetId === target),
      'cyclic vote choices',
    );
    requireFact(
      state.intents.some((intent) => intent.actorPlayerId === actor && intent.declaredTargets[0] === target),
      'cyclic action choices',
    );
  }
  requireFact(
    state.notes.length === (expected.noteText === null ? 0 : 1),
    'editing one note does not duplicate it',
  );
  if (expected.noteText !== null)
    requireFact(state.notes[0].text === expected.noteText, 'last note text retained');
  const history = jsonCost([...beforeFinish.undoStack, ...beforeFinish.redoStack]);
  // The helper includes its outer array node, which the policy does not charge.
  requireFact(history.nodes - 1 <= 100_000 && history.stringUnits <= 2_097_152, 'pinned checkpoint budgets');
  requireFact(
    beforeFinish.undoStack.length + beforeFinish.redoStack.length <= 50,
    'checkpoint count ceiling',
  );
  requireFact(state.undoStack.length === 0 && state.redoStack.length === 0, 'finish disclosure seals undo');
  const timeline = deriveTimeline(state, events, '2026-12-31T10:00:00.000Z');
  requireFact(timeline.status === 'known', 'full journal has a known timeline');
  if (timeline.status !== 'known') throw new Error('Unreachable timeline guard');
  requireFact(
    timeline.value.activeMs === expected.activeMs,
    'setup, two paused seconds and post-finish time excluded',
  );
  requireFact(
    timeline.value.phases.total === 1 &&
      timeline.value.phases.days === 1 &&
      timeline.value.phases.nights === 0,
    'one observed phase',
  );
  const aggregate = aggregateStatistics([timeline.value]);
  requireFact(
    aggregate.completed === 1 && aggregate.unfinished === 0 && aggregate.cancelled === 0,
    'one completed result',
  );
  requireFact(
    aggregate.compositions.length === 1 && aggregate.compositions[0].playerCount === count,
    'initial deck preserved',
  );
  requireFact(aggregate.teams.length === 2, 'only participating teams enter the result');
  requireFact(aggregate.teams.find((team) => team.teamId === 'town')?.won === 1, 'explicit Town team win');
  requireFact(
    aggregate.teams.find((team) => team.teamId === 'opposition')?.lost === 1,
    'participating opposition loses',
  );
  requireFact(
    aggregate.players
      .filter((player) => player.explicitIndividualWins === 1)
      .map((player) => player.id)
      .join() === 'p1',
    'only the declared individual winner',
  );
  requireFact(
    aggregate.players.filter((player) => player.winningTeamMembership === 1).length === expected.townPlayers,
    'team membership is counted separately',
  );
  return timeline.value;
}
