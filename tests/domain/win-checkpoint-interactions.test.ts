import { describe, expect, it } from 'vitest';
import { evaluateWin, executeCommand, projectPublicGame, validateGameState } from '../../src/domain';
import type { GameCommand, GameState, ScenarioDefinition } from '../../src/domain';
import { envelope, run } from './fixtures';
import { decide, dslGame } from './sequential-fixtures';
import { deferredGame } from './deferred-fixtures';
import { castBallots, votingGame, votingStage } from './voting-fixtures';
import { checkpointGame, checkpointRule, eliminateForCheckpoint } from './win-checkpoint-fixtures';

const enabled = (scenario: ScenarioDefinition): ScenarioDefinition => ({
  ...scenario,
  requiredCapabilities: [...scenario.requiredCapabilities, 'win-checkpoints.v1'],
  winRules: [checkpointRule('after-elimination'), checkpointRule('after-phase')],
  phases: scenario.phases.map((phase) => ({ ...phase, requiresAnnouncement: false })),
});
function finish(state: GameState, checkpoint: 'after-phase' | 'after-elimination'): GameState {
  const evaluated = evaluateWin(state, checkpoint);
  if (evaluated.status !== 'resolved') throw new Error('TEST_ONLY checkpoint result absent');
  return run(state, {
    type: 'finish-game',
    outcome: evaluated.outcome,
    checkpoint,
    checkpointId: state.winCheckpoint!.id,
  }).state;
}

describe('win checkpoints at concrete mechanics boundaries', () => {
  it('captures an actual sequential elimination and resolved phase in one private window', () => {
    let state = dslGame([{ id: 'kill', effects: [{ kind: 'eliminate', target: 'selected' }] }], {
      count: 4,
      configure: enabled,
    });
    const publicBefore = projectPublicGame(state);
    state = decide(state, 'p1', 'kill', ['p4']);
    state = run(state, { type: 'resolve-phase' }).state;
    expect(state.winCheckpoint).toMatchObject({
      sequence: 5,
      phaseInstanceId: 'phase:1',
      checkpoints: ['after-elimination', 'after-phase'],
      eliminatedPlayerIds: ['p4'],
    });
    expect(projectPublicGame(state)).toEqual(publicBefore);
    expect(state.outcome).toBeNull();
    expect(finish(state, 'after-elimination').lifecycle).toBe('finished');
  });

  it('opens only after-phase for a protected effect and excludes an intermediate kill then revival', () => {
    let protectedState = dslGame(
      [
        {
          id: 'shield',
          effects: [
            {
              kind: 'protect',
              target: 'selected',
              against: ['eliminate'],
              limit: 'all-effects',
              duration: 'phase',
              stacking: 'queue',
            },
          ],
        },
        { id: 'kill', effects: [{ kind: 'eliminate', target: 'selected' }] },
      ],
      {
        count: 4,
        configure: (scenario) =>
          enabled({
            ...scenario,
            requiredCapabilities: [...scenario.requiredCapabilities, 'phase-protection.v1'],
          }),
      },
    );
    protectedState = decide(protectedState, 'p1', 'shield', ['p4']);
    protectedState = decide(protectedState, 'p2', 'kill', ['p4']);
    protectedState = run(protectedState, { type: 'resolve-phase' }).state;
    expect(protectedState.players[3]!.status).toBe('alive');
    expect(protectedState.winCheckpoint).toMatchObject({
      checkpoints: ['after-phase'],
      eliminatedPlayerIds: [],
    });
    let revived = dslGame(
      [
        {
          id: 'kill-revive',
          effects: [
            { kind: 'eliminate', target: 'selected' },
            { kind: 'revive', target: 'selected' },
          ],
        },
      ],
      { count: 4, configure: enabled },
    );
    revived = decide(revived, 'p1', 'kill-revive', ['p4']);
    revived = run(revived, { type: 'resolve-phase' }).state;
    expect(revived.players[3]!.status).toBe('alive');
    expect(revived.winCheckpoint).toMatchObject({ checkpoints: ['after-phase'], eliminatedPlayerIds: [] });
  });

  it('uses configured final vote closure as a combined checkpoint without an automatic game outcome', () => {
    let state = votingGame(
      4,
      [votingStage({ resultEffect: 'eliminate-selected', visibility: 'moderator' })],
      enabled,
    );
    state = run(state, { type: 'open-vote', stageId: 'decision', candidateIds: ['p4'] }).state;
    state = castBallots(state, ['p4', 'p4', 'p4', 'p4']);
    expect(state).not.toHaveProperty('winCheckpoint');
    state = run(state, { type: 'close-vote' }).state;
    expect(state.winCheckpoint).toMatchObject({
      checkpoints: ['after-elimination', 'after-phase'],
      eliminatedPlayerIds: ['p4'],
    });
    expect(state.outcome).toBeNull();
    expect(state.publicState.outcome).toBeNull();
    expect(finish(state, 'after-phase').lifecycle).toBe('finished');
  });

  it('does not count an intermediate voting stage as completion', () => {
    let state = votingGame(
      4,
      [
        votingStage({ id: 'screen', resultEffect: 'none', visibility: 'moderator' }),
        votingStage({
          id: 'decision',
          candidateSource: 'previous-selected',
          resultEffect: 'eliminate-selected',
          visibility: 'moderator',
        }),
      ],
      enabled,
    );
    state = run(state, { type: 'open-vote', stageId: 'screen', candidateIds: ['p4'] }).state;
    state = castBallots(state, ['p4', 'p4', 'p4', 'p4']);
    state = run(state, { type: 'close-vote' }).state;
    expect(state.phase!.resolved).toBe(false);
    expect(state).not.toHaveProperty('winCheckpoint');
    state = run(state, { type: 'open-vote', stageId: 'decision', candidateIds: ['p4'] }).state;
    state = castBallots(state, ['p4', 'p4', 'p4', 'p4']);
    state = run(state, { type: 'close-vote' }).state;
    expect(state.winCheckpoint).toMatchObject({ checkpoints: ['after-elimination', 'after-phase'] });
  });

  it('replaces the old phase opportunity with a destination elimination caused by a due job', () => {
    let state = deferredGame(undefined, { count: 4, configure: enabled });
    const publicBefore = projectPublicGame(state);
    state = decide(state, 'p1', 'later', ['p4']);
    state = run(state, { type: 'resolve-phase' }).state;
    const priorId = state.winCheckpoint!.id;
    expect(state.winCheckpoint!.checkpoints).toEqual(['after-phase']);
    state = run(state, { type: 'advance-phase', nextPhaseId: 'day' }).state;
    expect(state.phase!.resolved).toBe(false);
    expect(state.winCheckpoint).toEqual({
      id: `win-checkpoint:${state.lastSequence}`,
      sequence: state.lastSequence,
      at: state.updatedAt,
      phaseInstanceId: 'phase:2',
      checkpoints: ['after-elimination'],
      eliminatedPlayerIds: ['p4'],
    });
    expect(state.winCheckpoint!.id).not.toBe(priorId);
    expect(state.deferredResolution!.boundary!.effects[0]!.status).toBe('applied');
    expect(projectPublicGame(state).players).toEqual(publicBefore.players);
    expect(finish(state, 'after-elimination').lifecycle).toBe('finished');
  });

  it('retains a window through explicit item and ability ownership bookkeeping', () => {
    let state = checkpointGame({
      requiredCapabilities: [
        'manual-ruling.v1',
        'target-validation.v1',
        'win-checkpoints.v1',
        'item-ownership.v1',
        'ability-ownership.v1',
      ],
      abilityOwnership: { version: 1, initial: 'role-abilities' },
      items: {
        version: 1,
        definitions: [
          {
            id: 'token',
            name: { fa: '', en: 'Test token' },
            description: { fa: '', en: 'Custom table bookkeeping' },
            ruleRefs: [],
          },
        ],
      },
    });
    state = eliminateForCheckpoint(state);
    const original = state.winCheckpoint;
    const commands: readonly GameCommand[] = [
      { type: 'create-item', itemId: 'token', ownerPlayerId: 'p1', quantity: 2, reason: 'TEST_ONLY create' },
      {
        type: 'transfer-item',
        itemInstanceId: 'item:5:0',
        fromPlayerId: 'p1',
        toPlayerId: 'p2',
        reason: 'TEST_ONLY transfer',
      },
      {
        type: 'consume-item',
        itemInstanceId: 'item:5:0',
        ownerPlayerId: 'p2',
        quantity: 1,
        reason: 'TEST_ONLY consume',
      },
      {
        type: 'transfer-ability',
        abilityGrantId: 'ability:2:0',
        fromPlayerId: 'p1',
        toPlayerId: 'p2',
        reason: 'TEST_ONLY grant transfer',
      },
      {
        type: 'revoke-ability',
        abilityGrantId: 'ability:2:0',
        ownerPlayerId: 'p2',
        reason: 'TEST_ONLY grant revoke',
      },
    ];
    for (const command of commands) {
      state = run(state, command).state;
      expect(state.winCheckpoint).toEqual(original);
      expect(validateGameState(state).valid).toBe(true);
    }
    expect(finish(state, 'after-elimination').lifecycle).toBe('finished');
  });

  it('captures a correction elimination but not an already eliminated player set to the same status', () => {
    let state = run(checkpointGame(), {
      type: 'record-manual-ruling',
      rulingId: 'resolve',
      issueCodes: [],
      reason: 'TEST_ONLY resolve',
      effects: [],
      resolvesPhase: true,
    }).state;
    state = run(state, {
      type: 'record-correction',
      rulingId: 'kill',
      issueCodes: [],
      reason: 'TEST_ONLY correction',
      effects: [{ kind: 'set-status', playerId: 'p4', status: 'eliminated' }],
    }).state;
    const original = state.winCheckpoint;
    expect(original!.checkpoints).toEqual(['after-elimination']);
    state = run(state, {
      type: 'record-correction',
      rulingId: 'same',
      issueCodes: [],
      reason: 'TEST_ONLY no change',
      effects: [{ kind: 'set-status', playerId: 'p4', status: 'eliminated' }],
    }).state;
    expect(state.winCheckpoint).toEqual(original);
  });

  it('keeps predicate work bounded on nonmanual finish and commits no partial state on exhaustion', () => {
    let state = checkpointGame(
      {
        winRules: Array.from({ length: 100 }, (_, index) =>
          checkpointRule('after-phase', {
            id: `rule-${index}`,
            allowShared: true,
            when: { op: 'count-players', teamId: null, status: null, compare: 'gte', value: 0 },
          }),
        ),
      },
      1000,
    );
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'resolve',
      issueCodes: [],
      reason: 'TEST_ONLY resolve large custom table',
      effects: [],
      resolvesPhase: true,
    }).state;
    expect(evaluateWin(state, 'after-phase')).toMatchObject({
      status: 'needs-ruling',
      issues: [expect.objectContaining({ code: 'PREDICATE_BUDGET' })],
    });
    const before = JSON.stringify(state);
    const result = executeCommand(
      state,
      envelope(state, {
        type: 'finish-game',
        checkpoint: 'after-phase',
        checkpointId: state.winCheckpoint!.id,
        outcome: {
          kind: 'winners',
          winnerTeamIds: ['town'],
          winnerPlayerIds: [],
          basis: 'rule',
          reason: 'TEST_ONLY forged result',
          ruleRefs: [],
        },
      }),
    );
    expect(result).toMatchObject({
      status: 'rejected',
      issues: [expect.objectContaining({ code: 'UNSUPPORTED_RULE_OUTCOME' })],
    });
    expect(JSON.stringify(state)).toBe(before);
    expect(result).not.toHaveProperty('events');
  });
});
