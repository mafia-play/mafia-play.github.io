import { describe, expect, it } from 'vitest';
import {
  evaluateWin,
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  validateGameState,
  validateScenario,
} from '../../src/domain';
import type {
  GameCommand,
  GameOutcome,
  GameState,
  WinCheckpoint,
  WinCheckpointWindow,
} from '../../src/domain';
import { clone, envelope, run } from './fixtures';
import { checkpointGame, checkpointRule, eliminateForCheckpoint } from './win-checkpoint-fixtures';

const resolve: GameCommand = {
  type: 'record-manual-ruling',
  rulingId: 'TEST_ONLY_RESOLVE',
  issueCodes: [],
  reason: 'TEST_ONLY explicit custom-table resolution',
  effects: [],
  resolvesPhase: true,
};
function outcome(state: GameState, checkpoint: WinCheckpoint): GameOutcome {
  const result = evaluateWin(state, checkpoint);
  if (result.status !== 'resolved') throw new Error('TEST_ONLY expected explicit rule outcome');
  return result.outcome;
}
function refusal(state: GameState, command: GameCommand, code: string): void {
  const before = clone(state);
  const result = executeCommand(state, envelope(state, command));
  expect(result.status).toBe('rejected');
  if (result.status === 'accepted') throw new Error('TEST_ONLY expected refusal');
  expect(result.issues.map((entry) => entry.code)).toContain(code);
  expect(result).not.toHaveProperty('nextState');
  expect(result).not.toHaveProperty('events');
  expect(state).toEqual(before);
}
function finish(
  state: GameState,
  checkpoint: Exclude<WinCheckpoint, 'manual'>,
): Extract<GameCommand, { type: 'finish-game' }> {
  return {
    type: 'finish-game',
    outcome: outcome(state, checkpoint),
    checkpoint,
    checkpointId: state.winCheckpoint!.id,
  };
}

describe('private accepted win checkpoint windows', () => {
  it('opens no window at setup/start and does not infer one from an already eliminated player', () => {
    const state = checkpointGame();
    expect(state).not.toHaveProperty('winCheckpoint');
    expect(evaluateWin(state, 'after-elimination').status).toBe('resolved');
    refusal(
      state,
      {
        type: 'finish-game',
        outcome: outcome(state, 'after-elimination'),
        checkpoint: 'after-elimination',
        checkpointId: 'win-checkpoint:3',
      },
      'WIN_CHECKPOINT_REQUIRED',
    );
    const eliminated = eliminateForCheckpoint(state);
    const { winCheckpoint: _window, ...without } = eliminated;
    const stripped: GameState = { ...without, undoStack: [], redoStack: [] };
    expect(validateGameState(stripped).valid).toBe(true);
    const noted = run(stripped, {
      type: 'set-note',
      note: { id: 'note', text: 'TEST_ONLY bookkeeping' },
    }).state;
    expect(noted).not.toHaveProperty('winCheckpoint');
  });

  it('records canonical kinds and newly eliminated players in stored order without public outcome', () => {
    const state = checkpointGame();
    const publicBefore = projectPublicGame(state);
    const next = run(state, {
      ...resolve,
      effects: [
        { kind: 'set-status', playerId: 'p4', status: 'eliminated' },
        { kind: 'set-status', playerId: 'p2', status: 'eliminated' },
      ],
    }).state;
    expect(next.winCheckpoint).toEqual({
      id: 'win-checkpoint:4',
      sequence: 4,
      at: next.updatedAt,
      phaseInstanceId: 'phase:1',
      checkpoints: ['after-elimination', 'after-phase'],
      eliminatedPlayerIds: ['p2', 'p4'],
    });
    expect(next.lifecycle).toBe('active');
    expect(next.outcome).toBeNull();
    expect(projectPublicGame(next)).toEqual(publicBefore);
    expect(JSON.stringify(projectPrivateRole(next, 'p1'))).not.toContain('win-checkpoint');
    expect(validateGameState(next).valid).toBe(true);
  });

  it('uses accepted final status, without manufacturing a kill/revive checkpoint inside a ruling', () => {
    const state = checkpointGame();
    const next = run(state, {
      ...resolve,
      resolvesPhase: false,
      effects: [
        { kind: 'set-status', playerId: 'p4', status: 'eliminated' },
        { kind: 'set-status', playerId: 'p4', status: 'alive' },
      ],
    }).state;
    expect(next).not.toHaveProperty('winCheckpoint');
  });

  it('creates a new after-phase window instead of retaining an earlier elimination checkpoint', () => {
    const eliminated = eliminateForCheckpoint(checkpointGame());
    const resolved = run(eliminated, resolve).state;
    expect(resolved.winCheckpoint).toMatchObject({
      id: 'win-checkpoint:5',
      checkpoints: ['after-phase'],
      eliminatedPlayerIds: [],
    });
    refusal(
      resolved,
      { ...finish(resolved, 'after-phase'), checkpoint: 'after-elimination' },
      'WIN_CHECKPOINT_MISMATCH',
    );
  });

  it('retains the exact window through notes, timer, pause/resume and private role disclosure', () => {
    let state = eliminateForCheckpoint(checkpointGame());
    const window = clone(state.winCheckpoint);
    const commands: readonly GameCommand[] = [
      { type: 'set-note', note: { id: 'note', text: 'TEST_ONLY retained note' } },
      { type: 'start-timer', durationMs: 10000, visibility: 'moderator' },
      { type: 'pause-game' },
      { type: 'resume-game' },
      { type: 'record-role-disclosure', playerId: 'p1' },
      { type: 'rename-game', name: 'TEST_ONLY renamed' },
      { type: 'set-category', category: 'TEST_ONLY category' },
    ];
    for (const command of commands) {
      state = run(state, command).state;
      expect(state.winCheckpoint).toEqual(window);
    }
    expect(run(state, finish(state, 'after-elimination')).state.lifecycle).toBe('finished');
  });

  it('retains after-phase through public announcement and no-op correction bookkeeping', () => {
    let state = run(checkpointGame(), resolve).state;
    const window = clone(state.winCheckpoint);
    state = run(state, { type: 'announce-phase-result', text: 'TEST_ONLY announced' }).state;
    state = run(state, {
      type: 'record-correction',
      rulingId: 'TEST_ONLY_NOOP_CORRECTION',
      issueCodes: [],
      reason: 'TEST_ONLY no player change',
      effects: [],
    }).state;
    expect(state.winCheckpoint).toEqual(window);
    expect(run(state, finish(state, 'after-phase')).state.lifecycle).toBe('finished');
  });

  it.each([
    { kind: 'set-role', playerId: 'p2', roleId: 'observer' },
    { kind: 'set-team', playerId: 'p2', teamId: 'independent' },
    { kind: 'set-status', playerId: 'p2', status: 'inactive' },
    { kind: 'set-status', playerId: 'p4', status: 'alive' },
    {
      kind: 'set-rights',
      playerId: 'p2',
      rights: { maySpeak: false, mayVote: true, mayAct: true, mayBeTargeted: true },
    },
  ] as const)('expires after changed player facts: $kind', (effect) => {
    const state = eliminateForCheckpoint(checkpointGame());
    const next = run(state, {
      ...resolve,
      rulingId: 'TEST_ONLY_CHANGE',
      resolvesPhase: false,
      effects: [effect],
    }).state;
    expect(next).not.toHaveProperty('winCheckpoint');
  });

  it('expires on a newly recorded action and cannot be revived just by removing that action', () => {
    let state = eliminateForCheckpoint(checkpointGame());
    const at = new Date(Date.parse(state.updatedAt) + 1000).toISOString();
    state = run(
      state,
      {
        type: 'record-intent',
        intent: {
          id: 'intent',
          phaseInstanceId: 'phase:1',
          actorPlayerId: 'p1',
          abilityId: 'inspect',
          declaredTargets: ['p2'],
          submittedAt: at,
          ruleRefs: [],
        },
      },
      at,
    ).state;
    expect(state).not.toHaveProperty('winCheckpoint');
    state = run(state, { type: 'remove-intent', intentId: 'intent' }).state;
    expect(state).not.toHaveProperty('winCheckpoint');
  });

  it('expires on a recorded vote and ordinary phase advancement', () => {
    let state = run(checkpointGame(), resolve).state;
    state = run(state, { type: 'advance-phase', nextPhaseId: 'day' }).state;
    expect(state).not.toHaveProperty('winCheckpoint');
    state = eliminateForCheckpoint(state);
    state = run(state, { type: 'record-vote', voterId: 'p1', targetId: 'p2' }).state;
    expect(state).not.toHaveProperty('winCheckpoint');
  });

  it('clears on archive and does not infer a new opportunity on unarchive', () => {
    let state = eliminateForCheckpoint(checkpointGame());
    state = run(state, { type: 'archive-game' }).state;
    expect(state).not.toHaveProperty('winCheckpoint');
    state = run(state, { type: 'unarchive-game' }).state;
    expect(state).not.toHaveProperty('winCheckpoint');
  });

  it('restores the original window on undo/redo and allocates a fresh ID on a divergent trigger', () => {
    const initial = checkpointGame();
    const eliminated = eliminateForCheckpoint(initial);
    const window = clone(eliminated.winCheckpoint);
    const undone = run(eliminated, { type: 'undo-command' }).state;
    expect(undone).not.toHaveProperty('winCheckpoint');
    expect(undone.players[3]!.status).toBe('alive');
    const redone = run(undone, { type: 'redo-command' }).state;
    expect(redone.winCheckpoint).toEqual(window);
    const changed = run(run(redone, { type: 'undo-command' }).state, {
      type: 'set-note',
      note: { id: 'note', text: 'TEST_ONLY branch' },
    }).state;
    const branch = eliminateForCheckpoint(changed);
    expect(branch.winCheckpoint!.id).toBe(`win-checkpoint:${branch.lastSequence}`);
    expect(branch.winCheckpoint!.id).not.toBe(window!.id);
    expect(branch.redoStack).toEqual([]);
    expect(validateGameState(branch).valid).toBe(true);
  });

  it('restores an expired window by undo without inventing an elimination or new timestamp', () => {
    const eliminated = eliminateForCheckpoint(checkpointGame());
    const changed = run(eliminated, {
      ...resolve,
      rulingId: 'TEST_ONLY_ROLE',
      resolvesPhase: false,
      effects: [{ kind: 'set-role', playerId: 'p2', roleId: 'observer' }],
    }).state;
    const undone = run(changed, { type: 'undo-command' }).state;
    expect(undone.winCheckpoint).toEqual(eliminated.winCheckpoint);
    expect(run(undone, finish(undone, 'after-elimination')).state.lifecycle).toBe('finished');
  });
});

describe('reviewed win finish authorization', () => {
  it.each(['after-phase', 'after-elimination'] as const)(
    'finishes only the exact fresh %s result and then clears the private window',
    (kind) => {
      const state = eliminateForCheckpoint(checkpointGame(), true);
      const next = run(state, finish(state, kind)).state;
      expect(next.lifecycle).toBe('finished');
      expect(next).not.toHaveProperty('winCheckpoint');
      expect(next.publicState.outcome).toEqual(outcome(state, kind));
      expect(projectPublicGame(next).outcome!.winnerTeamIds).toEqual(['town']);
      expect(next.disclosures.at(-1)!.factId).toBe('outcome');
      expect(next.undoStack).toEqual([]);
    },
  );

  it('rejects stale checkpoint IDs after a later trigger, missing IDs, and a mismatched outcome', () => {
    const first = eliminateForCheckpoint(checkpointGame());
    const state = run(first, resolve).state;
    refusal(
      state,
      { ...finish(state, 'after-phase'), checkpointId: first.winCheckpoint!.id },
      'WIN_CHECKPOINT_MISMATCH',
    );
    refusal(
      state,
      { type: 'finish-game', checkpoint: 'after-phase', outcome: outcome(state, 'after-phase') },
      'WIN_CHECKPOINT_REQUIRED',
    );
    refusal(
      state,
      {
        ...finish(state, 'after-phase'),
        outcome: { ...outcome(state, 'after-phase'), winnerTeamIds: ['independent'] },
      },
      'UNSUPPORTED_RULE_OUTCOME',
    );
  });

  it('requires rule basis for nonmanual checkpoints and rejects checkpoint IDs on the manual path', () => {
    const state = eliminateForCheckpoint(checkpointGame());
    refusal(
      state,
      {
        ...finish(state, 'after-elimination'),
        outcome: { ...outcome(state, 'after-elimination'), basis: 'manual' },
      },
      'WIN_CHECKPOINT_REQUIRES_RULE_OUTCOME',
    );
    refusal(
      state,
      {
        type: 'finish-game',
        checkpoint: 'manual',
        checkpointId: state.winCheckpoint!.id,
        outcome: outcome(state, 'manual'),
      },
      'WIN_CHECKPOINT_MANUAL_ID',
    );
    refusal(
      state,
      { type: 'finish-game', checkpointId: state.winCheckpoint!.id, outcome: outcome(state, 'manual') },
      'WIN_CHECKPOINT_MANUAL_ID',
    );
  });

  it('keeps omitted and explicit manual rule finishes equivalent without requiring a new capability', () => {
    const state = checkpointGame({
      requiredCapabilities: ['manual-ruling.v1'],
      winRules: [checkpointRule('manual')],
    });
    const result = outcome(state, 'manual');
    const omitted = run(state, { type: 'finish-game', outcome: result }).state;
    const explicit = run(state, { type: 'finish-game', outcome: result, checkpoint: 'manual' }).state;
    expect(omitted).toEqual(explicit);
    expect(omitted).not.toHaveProperty('winCheckpoint');
  });

  it('leaves old nonmanual rules readable with a warning and refuses unsupported nonmanual finishes', () => {
    const state = checkpointGame({ requiredCapabilities: ['manual-ruling.v1'] });
    const validation = validateScenario(state.scenario);
    expect(validation.valid).toBe(true);
    expect(validation.issues).toContainEqual(
      expect.objectContaining({
        code: 'MECHANIC_CAPABILITY_REQUIRED',
        params: { capability: 'win-checkpoints.v1' },
      }),
    );
    const eliminated = eliminateForCheckpoint(state);
    expect(eliminated).not.toHaveProperty('winCheckpoint');
    refusal(
      eliminated,
      {
        type: 'finish-game',
        checkpoint: 'after-elimination',
        checkpointId: 'win-checkpoint:4',
        outcome: outcome(eliminated, 'after-elimination'),
      },
      'WIN_CHECKPOINT_CAPABILITY_REQUIRED',
    );
    expect(
      run(eliminated, { type: 'finish-game', outcome: outcome(eliminated, 'manual') }).state.lifecycle,
    ).toBe('finished');
  });
});

describe('bounded checkpoint snapshot and replay validation', () => {
  it.each([
    ['wrong id', { id: 'win-checkpoint:999' }],
    ['future sequence', { id: 'win-checkpoint:999', sequence: 999 }],
    ['fractional sequence', { sequence: 4.5 }],
    ['wrong phase', { phaseInstanceId: 'phase:2' }],
    ['bad time', { at: '2026-11-23T10:00:02.001Z' }],
    ['future time', { at: '2099-01-01T00:00:00.000Z' }],
    ['empty kinds', { checkpoints: [] }],
    ['duplicate kinds', { checkpoints: ['after-phase', 'after-phase'] }],
    ['wrong kind order', { checkpoints: ['after-phase', 'after-elimination'] }],
    ['manual kind', { checkpoints: ['manual'] }],
    ['unknown player', { eliminatedPlayerIds: ['unknown'] }],
    ['alive player', { eliminatedPlayerIds: ['p1'] }],
    ['missing eliminated player', { eliminatedPlayerIds: [] }],
    ['extra field', { extra: true }],
  ])('rejects %s without repairing imported metadata', (_label, changes) => {
    const source = eliminateForCheckpoint(checkpointGame(), true);
    const state = {
      ...source,
      undoStack: [],
      redoStack: [],
      winCheckpoint: { ...source.winCheckpoint, ...changes },
    };
    expect(validateGameState(state).valid).toBe(false);
  });

  it('rejects an after-phase proof on an unresolved phase, missing capability, and a terminal window', () => {
    const state = eliminateForCheckpoint(checkpointGame());
    expect(
      validateGameState({
        ...state,
        undoStack: [],
        redoStack: [],
        winCheckpoint: { ...state.winCheckpoint, checkpoints: ['after-elimination', 'after-phase'] },
      }).valid,
    ).toBe(false);
    expect(
      validateGameState({
        ...state,
        undoStack: [],
        redoStack: [],
        scenario: { ...state.scenario, requiredCapabilities: ['manual-ruling.v1'] },
      }).valid,
    ).toBe(false);
    const archived = run(state, { type: 'archive-game' }).state;
    expect(
      validateGameState({ ...archived, undoStack: [], redoStack: [], winCheckpoint: state.winCheckpoint })
        .valid,
    ).toBe(false);
  });

  it('rejects forged or omitted event-window metadata by replay instead of trusting a plausible snapshot', () => {
    const base = checkpointGame();
    const result = run(base, resolve);
    expect(replayGame(base, [result.event])).toEqual({ valid: true, state: result.state });
    const forged = clone(result.event);
    const position = forged.payload.position as unknown as { winCheckpoint?: WinCheckpointWindow };
    delete position.winCheckpoint;
    expect(replayGame(base, [forged])).toMatchObject({
      valid: false,
      issues: [expect.objectContaining({ code: 'REPLAY_RESULT_MISMATCH' })],
    });
    const note = run(base, { type: 'set-note', note: { id: 'note', text: 'TEST_ONLY non-trigger' } });
    const forgedNote = clone(note.event);
    (forgedNote.payload.position as unknown as { winCheckpoint?: WinCheckpointWindow }).winCheckpoint =
      result.state.winCheckpoint;
    expect(replayGame(base, [forgedNote]).valid).toBe(false);
  });
});
