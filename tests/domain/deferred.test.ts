import { describe, expect, it } from 'vitest';
import {
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  resolvePhasePreview,
  validateGameState,
  validateScenario,
} from '../../src/domain';
import type { GameState, ManualStateChange } from '../../src/domain';
import { clone, envelope, run } from './fixtures';
import { decide } from './sequential-fixtures';
import { alterDeferredPlayers, deferredDefinition, deferredGame } from './deferred-fixtures';

const resolve = (state: GameState) => run(state, { type: 'resolve-phase' }).state;
const enterDay = (state: GameState) => run(state, { type: 'advance-phase', nextPhaseId: 'day' });
const uses = (state: GameState) => state.resources.find((resource) => resource.playerId === 'p1')!.uses;
const status = (state: GameState, id = 'p3') => state.players.find((player) => player.id === id)!.status;
function queued(
  definition = deferredDefinition(),
  consumeOn: 'submission' | 'attempt' | 'success' = 'success',
) {
  let state = deferredGame([{ id: 'later', consumeOn, effects: [definition] }]);
  state = decide(state, 'p1', 'later', ['p3']);
  return resolve(state);
}

describe('explicit phase-boundary deferred effects', () => {
  it('schedules one frozen job and executes at destination entry exactly once without another charge', () => {
    let state = queued();
    expect(status(state)).toBe('alive');
    expect(uses(state)).toBe(1);
    expect(state.deferredEffects).toEqual([
      {
        id: 'deferred:5:0',
        sourceEffectId: 'effect:5:0',
        intentId: 'intent:1:p1:later',
        abilityId: 'later',
        effectIndex: 0,
        sourcePlayerId: 'p1',
        sourceRoleId: 'role-later',
        sourceTeamId: 'town',
        targetPlayerId: 'p3',
        scheduledPhaseId: 'night',
        scheduledPhaseInstanceId: 'phase:1',
        scheduledPhaseNumber: 1,
        duePhaseNumber: 2,
        scheduledAt: state.updatedAt,
      },
    ]);
    expect(state.phaseResolution!.effects[0]).toMatchObject({
      effectKind: 'defer',
      status: 'applied',
      beforeValue: null,
      afterValue: 'deferred:5:0',
      explanationKey: 'engine.deferred_scheduled',
      deferredEffect: state.deferredEffects![0],
    });
    state = enterDay(state).state;
    expect(status(state)).toBe('eliminated');
    expect(state.phase).toMatchObject({ id: 'phase:2', phaseId: 'day', resolved: false });
    expect(state.deferredEffects).toEqual([]);
    expect(state.deferredResolution?.boundary?.effects[0]).toMatchObject({
      status: 'applied',
      beforeValue: 'alive',
      afterValue: 'eliminated',
      observationId: null,
    });
    expect(uses(state)).toBe(1);
    expect(projectPublicGame(state).players.find((player) => player.id === 'p3')!.status).toBe('alive');
    state = resolve(state);
    state = run(state, { type: 'advance-phase', nextPhaseId: 'night' }).state;
    expect(state.deferredEffects).toBeUndefined();
    expect(state.deferredResolution).toBeUndefined();
    expect(status(state)).toBe('eliminated');
  });

  it('counts explicit transitions rather than elapsed time and preserves preview input', () => {
    let state = deferredGame([{ id: 'later', effects: [deferredDefinition({ afterTransitions: 2 })] }]);
    state = decide(state, 'p1', 'later', ['p3']);
    const before = clone(state);
    expect(resolvePhasePreview(state)).toMatchObject({ status: 'ready', effects: [{ effectKind: 'defer' }] });
    expect(state).toEqual(before);
    state = resolve(state);
    const delayed = run(
      state,
      { type: 'set-note', note: { id: 'TEST_ONLY_TIME', text: 'TEST_ONLY' } },
      '2030-01-01T00:00:00.000Z',
    ).state;
    expect(status(delayed)).toBe('alive');
    state = enterDay(delayed).state;
    expect(status(state)).toBe('alive');
    expect(state.deferredEffects![0]!.duePhaseNumber).toBe(3);
    expect(state.deferredResolution).toBeUndefined();
    state = run(resolve(state), { type: 'advance-phase', nextPhaseId: 'night' }).state;
    expect(status(state)).toBe('eliminated');
  });

  it.each(['submission', 'attempt', 'success'] as const)(
    'charges %s at scheduling, not no-op execution',
    (consumeOn) => {
      let state = queued(deferredDefinition({ effect: { kind: 'change-team', teamId: 'town' } }), consumeOn);
      expect(uses(state)).toBe(1);
      state = enterDay(state).state;
      expect(state.deferredResolution!.boundary!.effects[0]!.status).toBe('no-op');
      expect(uses(state)).toBe(1);
    },
  );

  it('keeps explicit passes free of queue, history and uses', () => {
    let state = deferredGame();
    state = decide(state, 'p1', 'later', [], 'pass');
    state = resolve(state);
    expect(state.deferredEffects).toBeUndefined();
    expect(uses(state)).toBe(0);
    expect(state.resources[0]!.targetHistory).toEqual([]);
  });

  it.each([
    { name: 'source death', changes: [{ kind: 'set-status', playerId: 'p1', status: 'eliminated' }] },
    {
      name: 'source rights',
      changes: [
        {
          kind: 'set-rights',
          playerId: 'p1',
          rights: { mayAct: false, mayBeTargeted: true, maySpeak: true, mayVote: true },
        },
      ],
    },
    { name: 'source team', changes: [{ kind: 'set-team', playerId: 'p1', teamId: 'opposition' }] },
    { name: 'source role', changes: [{ kind: 'set-role', playerId: 'p1', roleId: 'idle' }] },
  ] as { name: string; changes: ManualStateChange[] }[])(
    'cancels once for $name under the explicit policy',
    ({ changes }) => {
      let state = alterDeferredPlayers(queued(), changes);
      state = enterDay(state).state;
      expect(status(state)).toBe('alive');
      expect(state.deferredEffects).toEqual([]);
      expect(state.deferredResolution!.boundary!.effects[0]).toMatchObject({
        status: 'cancelled',
        explanationKey: 'engine.deferred_source_ineligible',
      });
      expect(uses(state)).toBe(1);
    },
  );

  it('retains an independent source policy after death, role/team changes and loss of action rights', () => {
    let state = queued(
      deferredDefinition({
        sourcePolicy: {
          statuses: ['alive', 'eliminated', 'inactive'],
          mayAct: 'ignored',
          role: 'any',
          team: 'any',
        },
      }),
    );
    state = alterDeferredPlayers(state, [
      { kind: 'set-status', playerId: 'p1', status: 'inactive' },
      { kind: 'set-team', playerId: 'p1', teamId: 'opposition' },
      { kind: 'set-role', playerId: 'p1', roleId: 'idle' },
      {
        kind: 'set-rights',
        playerId: 'p1',
        rights: { mayAct: false, mayBeTargeted: false, maySpeak: false, mayVote: false },
      },
    ]);
    state = enterDay(state).state;
    expect(status(state)).toBe('eliminated');
    expect(state.deferredResolution!.boundary!.effects[0]!.status).toBe('applied');
  });

  it.each([
    [{ kind: 'set-status', playerId: 'p3', status: 'eliminated' }],
    [{ kind: 'set-team', playerId: 'p3', teamId: 'opposition' }],
    [
      {
        kind: 'set-rights',
        playerId: 'p3',
        rights: { mayAct: true, mayBeTargeted: false, maySpeak: true, mayVote: true },
      },
    ],
  ] as ManualStateChange[][])(
    'invalidates a target against its explicit due policy without refund',
    (...changes) => {
      let state = queued(
        deferredDefinition({
          targetPolicy: { statuses: ['alive'], mayBeTargeted: 'required', teamIds: ['town'] },
        }),
      );
      state = alterDeferredPlayers(state, changes.flat() as ManualStateChange[]);
      state = enterDay(state).state;
      expect(state.deferredResolution!.boundary!.effects[0]).toMatchObject({
        status: 'invalid',
        explanationKey: 'engine.deferred_target_ineligible',
      });
      expect(state.deferredEffects).toEqual([]);
      expect(uses(state)).toBe(1);
    },
  );

  it('executes jobs in installation order with current facts visible to the next job', () => {
    let state = deferredGame([
      {
        id: 'change',
        effects: [deferredDefinition({ effect: { kind: 'change-team', teamId: 'opposition' } })],
      },
      { id: 'look', effects: [deferredDefinition({ effect: { kind: 'observe', observation: 'team' } })] },
      {
        id: 'last',
        effects: [
          deferredDefinition({
            targetPolicy: { statuses: ['alive'], mayBeTargeted: 'ignored', teamIds: ['town'] },
          }),
        ],
      },
    ]);
    state = decide(state, 'p1', 'change', ['p5']);
    state = decide(state, 'p2', 'look', ['p5']);
    state = decide(state, 'p3', 'last', ['p5']);
    state = enterDay(resolve(state)).state;
    expect(state.deferredResolution!.boundary!.effects.map((effect) => effect.status)).toEqual([
      'applied',
      'applied',
      'invalid',
    ]);
    expect(state.observations[0]).toMatchObject({
      playerId: 'p2',
      subjectPlayerId: 'p5',
      fact: { kind: 'team', teamId: 'opposition' },
      phaseInstanceId: 'phase:2',
      intentId: 'intent:1:p2:look',
    });
    expect(status(state, 'p5')).toBe('alive');
  });

  it('supports explicit delayed revive without a hidden alive target rule', () => {
    let state = queued(
      deferredDefinition({
        effect: { kind: 'revive' },
        targetPolicy: { statuses: ['eliminated'], mayBeTargeted: 'ignored', teamIds: null },
      }),
    );
    state = alterDeferredPlayers(state, [{ kind: 'set-status', playerId: 'p3', status: 'eliminated' }]);
    state = enterDay(state).state;
    expect(status(state)).toBe('alive');
    expect(state.deferredResolution!.boundary!.effects[0]!.status).toBe('applied');
  });

  it('cancels IDs in queue order with private reason and keeps earlier cancellation evidence', () => {
    let state = deferredGame(
      [{ id: 'later', effects: [deferredDefinition()], targets: { min: 2, max: 2 } }],
      { count: 4 },
    );
    state = resolve(decide(state, 'p1', 'later', ['p4', 'p3']));
    const [first, second] = state.deferredEffects!;
    state = run(state, { type: 'pause-game' }).state;
    state = run(state, {
      type: 'cancel-deferred-effects',
      deferredIds: [second!.id],
      reason: 'TEST_ONLY_PRIVATE_CANCEL',
    }).state;
    state = run(state, {
      type: 'cancel-deferred-effects',
      deferredIds: [first!.id],
      reason: 'TEST_ONLY_PRIVATE_SECOND',
    }).state;
    expect(state.deferredEffects).toEqual([]);
    expect(state.deferredResolution!.cancellations.map((group) => group.effects[0]!.job.id)).toEqual([
      second!.id,
      first!.id,
    ]);
    expect(uses(state)).toBe(1);
    const publicText = JSON.stringify(projectPublicGame(state));
    expect(publicText).not.toContain('TEST_ONLY_PRIVATE');
    expect(publicText).not.toContain('deferred');
    expect(JSON.stringify(projectPrivateRole(state, 'p1'))).not.toContain('deferred');
  });

  it.each([
    { ids: ['missing'], reason: 'TEST_ONLY' },
    { ids: ['deferred:5:0', 'missing'], reason: 'TEST_ONLY' },
    { ids: ['deferred:5:0', 'deferred:5:0'], reason: 'TEST_ONLY' },
    { ids: ['deferred:5:0'], reason: '   ' },
    { ids: [], reason: 'TEST_ONLY' },
  ])('refuses incomplete cancellation atomically', ({ ids, reason }) => {
    const state = queued();
    const before = clone(state);
    expect(
      executeCommand(state, envelope(state, { type: 'cancel-deferred-effects', deferredIds: ids, reason }))
        .status,
    ).toBe('rejected');
    expect(state).toEqual(before);
  });

  it('undoes and redoes an undisclosed boundary with queue, observation and player facts intact', () => {
    const base = queued(deferredDefinition({ effect: { kind: 'observe', observation: 'status' } }));
    const entered = enterDay(base);
    const undone = run(entered.state, { type: 'undo-command' });
    expect(undone.state.deferredEffects).toEqual(base.deferredEffects);
    expect(undone.state.deferredResolution).toBeUndefined();
    expect(undone.state.observations).toEqual([]);
    const redone = run(undone.state, { type: 'redo-command' });
    expect(redone.state.deferredEffects).toEqual(entered.state.deferredEffects);
    expect(redone.state.deferredResolution).toEqual(entered.state.deferredResolution);
    expect(redone.state.observations).toEqual(entered.state.observations);
    expect(replayGame(base, [entered.event, undone.event, redone.event])).toEqual({
      valid: true,
      state: redone.state,
    });
  });

  it('retains jobs inert while archived or finished and refuses execution/cancellation', () => {
    const base = queued();
    const archived = run(base, { type: 'archive-game' }).state;
    expect(enterDay(run(archived, { type: 'unarchive-game' }).state).state.deferredEffects).toEqual([]);
    expect(
      executeCommand(archived, envelope(archived, { type: 'advance-phase', nextPhaseId: 'day' })).status,
    ).toBe('rejected');
    const finished = run(base, {
      type: 'finish-game',
      outcome: {
        kind: 'cancelled',
        winnerPlayerIds: [],
        winnerTeamIds: [],
        basis: 'manual',
        reason: 'TEST_ONLY_CANCELLED_GAME',
        ruleRefs: [],
      },
    }).state;
    expect(finished.deferredEffects).toEqual(base.deferredEffects);
    expect(status(finished)).toBe('alive');
    expect(
      executeCommand(
        finished,
        envelope(finished, {
          type: 'cancel-deferred-effects',
          deferredIds: [base.deferredEffects![0]!.id],
          reason: 'TEST_ONLY',
        }),
      ).status,
    ).toBe('rejected');
  });

  it('keeps a missing capability readable and refuses scheduling without mutation', () => {
    let state = deferredGame(undefined, {
      configure: (scenario) => ({
        ...scenario,
        requiredCapabilities: scenario.requiredCapabilities.filter((id) => id !== 'phase-deferred.v1'),
      }),
    });
    expect(validateScenario(state.scenario)).toMatchObject({ valid: true, executable: false });
    state = decide(state, 'p1', 'later', ['p3']);
    const before = clone(state);
    expect(resolvePhasePreview(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'MECHANIC_CAPABILITY_REQUIRED' }],
    });
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' })).status).toBe('needs-ruling');
    expect(state).toEqual(before);
  });

  it.each([
    (definition: Record<string, unknown>) => {
      definition.afterTransitions = 0;
    },
    (definition: Record<string, unknown>) => {
      definition.afterTransitions = 101;
    },
    (definition: Record<string, unknown>) => {
      definition.afterTransitions = 1.5;
    },
    (definition: Record<string, unknown>) => {
      delete definition.sourcePolicy;
    },
    (definition: Record<string, unknown>) => {
      definition.effect = { kind: 'defer' };
    },
    (definition: Record<string, unknown>) => {
      definition.effect = { kind: 'change-team', teamId: 'missing' };
    },
    (definition: Record<string, unknown>) => {
      definition.targetPolicy = { statuses: ['alive'], mayBeTargeted: 'required', teamIds: ['missing'] };
    },
  ])('rejects malformed or unknown deferred definitions', (mutate) => {
    const scenario = clone(deferredGame().scenario);
    mutate(scenario.roles[0]!.abilities[0]!.effects[0] as unknown as Record<string, unknown>);
    expect(validateScenario(scenario).valid).toBe(false);
  });

  it.each([
    (state: GameState) => {
      (state.deferredEffects![0] as unknown as { duePhaseNumber: number }).duePhaseNumber = 3;
    },
    (state: GameState) => {
      (state.deferredEffects![0] as unknown as { sourceRoleId: string }).sourceRoleId = 'idle';
    },
    (state: GameState) => {
      (state.deferredEffects![0] as unknown as { targetPlayerId: string }).targetPlayerId = 'p2';
    },
    (state: GameState) => {
      (state as unknown as { deferredEffects: [] }).deferredEffects = [];
    },
    (state: GameState) => {
      delete (state.phaseResolution!.effects[0] as unknown as { deferredEffect?: unknown }).deferredEffect;
    },
  ])('rejects forged queue or omitted installation proof', (mutate) => {
    const state = clone(queued());
    mutate(state);
    expect(validateGameState({ ...state, undoStack: [], redoStack: [] }).valid).toBe(false);
  });

  it('rejects forged due result and a stale boundary proof after another transition', () => {
    const base = queued();
    const entered = enterDay(base);
    const forged = clone(entered.state);
    (forged.deferredResolution!.boundary!.effects[0] as unknown as { afterValue: string }).afterValue =
      'alive';
    expect(validateGameState({ ...forged, undoStack: [], redoStack: [] }).valid).toBe(false);
    const next = run(resolve(entered.state), { type: 'advance-phase', nextPhaseId: 'night' }).state;
    const stale = {
      ...next,
      deferredEffects: [],
      deferredResolution: entered.state.deferredResolution,
      undoStack: [],
      redoStack: [],
    };
    expect(validateGameState(stale).valid).toBe(false);
    const event = clone(entered.event);
    (event.payload.position as unknown as { deferredResolution: unknown }).deferredResolution =
      forged.deferredResolution;
    expect(replayGame(base, [event]).valid).toBe(false);
  });
});
