import { issue, sameJson, validTimestamp } from './safety';
import type { EngineIssue, GamePosition, GameState, WinCheckpointWindow } from './types';

const capability = 'win-checkpoints.v1';

function phaseFacts(position: GamePosition): unknown {
  const phase = position.phase;
  return (
    phase && {
      id: phase.id,
      phaseId: phase.phaseId,
      number: phase.number,
      startedAt: phase.startedAt,
      resolved: phase.resolved,
    }
  );
}

function playerFacts(position: GamePosition): unknown {
  return position.players.map(({ id, roleId, teamId, status, rights }) => ({
    id,
    roleId,
    teamId,
    status,
    rights,
  }));
}

/** An accepted command opens or retains a private opportunity, without evaluating or publishing a win. */
export function updateWinCheckpoint(state: GameState, next: GamePosition, at: string): GamePosition {
  if (!state.scenario.requiredCapabilities.includes(capability) && !next.winCheckpoint) return next;
  const { winCheckpoint: _previousWindow, ...withoutWindow } = next;
  if (
    !state.scenario.requiredCapabilities.includes(capability) ||
    !['active', 'paused'].includes(next.lifecycle)
  )
    return withoutWindow;
  if (!next.phase) return withoutWindow;
  const beforePlayers = new Map(state.players.map((player) => [player.id, player]));
  const eliminatedPlayerIds = next.players
    .filter((player) => {
      const before = beforePlayers.get(player.id);
      return before && before.status !== 'eliminated' && player.status === 'eliminated';
    })
    .map((player) => player.id);
  const samePhase =
    state.phase !== null &&
    state.phase.id === next.phase.id &&
    state.phase.phaseId === next.phase.phaseId &&
    state.phase.number === next.phase.number;
  const resolved = samePhase && !state.phase!.resolved && next.phase.resolved;
  const checkpoints: WinCheckpointWindow['checkpoints'][number][] = [];
  if (eliminatedPlayerIds.length) checkpoints.push('after-elimination');
  if (resolved) checkpoints.push('after-phase');
  if (checkpoints.length) {
    const sequence = state.lastSequence + 1;
    return {
      ...withoutWindow,
      winCheckpoint: {
        id: `win-checkpoint:${sequence}`,
        sequence,
        at,
        phaseInstanceId: next.phase.id,
        checkpoints,
        eliminatedPlayerIds,
      },
    };
  }
  if (
    state.winCheckpoint &&
    sameJson(phaseFacts(state), phaseFacts(next)) &&
    sameJson(playerFacts(state), playerFacts(next)) &&
    sameJson(state.intents, next.intents) &&
    sameJson(state.votes, next.votes) &&
    sameJson(state.voting, next.voting) &&
    sameJson(state.phaseResolution, next.phaseResolution)
  )
    return { ...withoutWindow, winCheckpoint: state.winCheckpoint };
  return withoutWindow;
}

/** Snapshot checks bind the window to its position; full event replay verifies its accepted trigger. */
export function winCheckpointPositionIssues(
  position: GamePosition,
  context: Pick<GameState, 'scenario' | 'lastSequence' | 'createdAt' | 'updatedAt'>,
): EngineIssue[] {
  const window = position.winCheckpoint;
  if (!window) return [];
  const issues: EngineIssue[] = [];
  const fail = (code = 'WIN_CHECKPOINT_PROOF'): void => {
    issues.push(issue(code, ['winCheckpoint']));
  };
  if (!context.scenario.requiredCapabilities.includes(capability)) fail('WIN_CHECKPOINT_CAPABILITY_REQUIRED');
  if (!['active', 'paused'].includes(position.lifecycle) || !position.phase) fail();
  const canonical = (['after-elimination', 'after-phase'] as const).filter((kind) =>
    window.checkpoints.includes(kind),
  );
  const eliminated = new Set(window.eliminatedPlayerIds);
  const canonicalPlayers = position.players
    .filter((player) => eliminated.has(player.id) && player.status === 'eliminated')
    .map((player) => player.id);
  if (
    window.id !== `win-checkpoint:${window.sequence}` ||
    window.sequence > context.lastSequence ||
    (window.sequence === context.lastSequence && window.at !== context.updatedAt) ||
    !validTimestamp(window.at) ||
    window.at < context.createdAt ||
    window.at > context.updatedAt ||
    window.phaseInstanceId !== position.phase?.id ||
    (position.phase && window.at < position.phase.startedAt) ||
    !sameJson(window.checkpoints, canonical) ||
    !sameJson(window.eliminatedPlayerIds, canonicalPlayers) ||
    window.checkpoints.includes('after-elimination') !== window.eliminatedPlayerIds.length > 0 ||
    (window.checkpoints.includes('after-phase') && !position.phase?.resolved)
  )
    fail();
  return issues;
}
