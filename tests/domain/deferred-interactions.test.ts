import { describe, expect, it } from 'vitest';
import {
  executeCommand,
  projectPrivateObservation,
  projectPublicGame,
  replayGame,
  resolvePhasePreview,
  validateGameState,
} from '../../src/domain';
import type { GameState } from '../../src/domain';
import { clone, envelope, run } from './fixtures';
import { alterDeferredPlayers, deferredDefinition, deferredGame } from './deferred-fixtures';
import { decide } from './sequential-fixtures';
import { redirectDefinition } from './redirection-fixtures';
import { votingStage } from './voting-fixtures';

const resolve = (state: GameState) => run(state, { type: 'resolve-phase' }).state;
const enterDay = (state: GameState) => run(state, { type: 'advance-phase', nextPhaseId: 'day' });

describe('deferred effects with sequential mechanics and lifecycle', () => {
  it('captures the source team after a preceding primitive of that same running intent', () => {
    let state = deferredGame([
      {
        id: 'later',
        effects: [{ kind: 'change-team', target: 'actor', teamId: 'opposition' }, deferredDefinition()],
      },
    ]);
    state = resolve(decide(state, 'p1', 'later', ['p3']));
    expect(state.deferredEffects![0]!.sourceTeamId).toBe('opposition');
    state = enterDay(state).state;
    expect(state.deferredResolution!.boundary!.effects[0]!.status).toBe('applied');
  });

  it('continues a running self-eliminated intent and uses its explicit dead-source policy later', () => {
    let state = deferredGame([
      {
        id: 'later',
        effects: [
          { kind: 'eliminate', target: 'actor' },
          deferredDefinition({
            sourcePolicy: {
              statuses: ['eliminated'],
              mayAct: 'ignored',
              role: 'unchanged',
              team: 'unchanged',
            },
          }),
        ],
      },
    ]);
    state = resolve(decide(state, 'p1', 'later', ['p3']));
    expect(state.players[0]!.status).toBe('eliminated');
    state = enterDay(state).state;
    expect(state.players[2]!.status).toBe('eliminated');
    expect(state.deferredResolution!.boundary!.effects[0]!.status).toBe('applied');
  });

  it.each(['submission', 'attempt', 'success'] as const)(
    'a blocked scheduler keeps %s consumption semantics and installs no job',
    (consumeOn) => {
      let state = deferredGame([
        {
          id: 'stop',
          effects: [{ kind: 'block', target: 'selected', abilityIds: ['later'], duration: 'phase' }],
        },
        { id: 'later', consumeOn, effects: [deferredDefinition()] },
      ]);
      state = decide(state, 'p1', 'stop', ['p2']);
      state = decide(state, 'p2', 'later', ['p4']);
      state = resolve(state);
      expect(state.deferredEffects).toBeUndefined();
      expect(state.resources.find((resource) => resource.playerId === 'p2')!.uses).toBe(
        consumeOn === 'submission' ? 1 : 0,
      );
      expect(state.phaseResolution!.effects[1]).toMatchObject({
        status: 'blocked',
        explanationKey: 'engine.intent_blocked',
      });
    },
  );

  it('routes selected recipients once at installation and never reroutes a job at execution', () => {
    let state = deferredGame(
      [
        {
          id: 'route',
          targets: { min: 2, max: 2 },
          effects: [redirectDefinition({ abilityIds: ['later'] })],
        },
        { id: 'later', effects: [deferredDefinition()] },
      ],
      { count: 5 },
    );
    state = decide(state, 'p1', 'route', ['p4', 'p5']);
    state = resolve(decide(state, 'p2', 'later', ['p4']));
    expect(state.deferredEffects![0]!.targetPlayerId).toBe('p5');
    expect(state.phaseResolution!.effects[1]).toMatchObject({
      effectKind: 'routing',
      declaredTargets: ['p4'],
      effectiveTargets: ['p5'],
    });
    state = enterDay(state).state;
    expect(state.players.find((player) => player.id === 'p4')!.status).toBe('alive');
    expect(state.players.find((player) => player.id === 'p5')!.status).toBe('eliminated');
  });

  it('does not let a departing protection guard protect a nested deferred payload', () => {
    let state = deferredGame([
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
      { id: 'later', effects: [deferredDefinition()] },
    ]);
    state = decide(state, 'p1', 'shield', ['p4']);
    state = resolve(decide(state, 'p2', 'later', ['p4']));
    expect(state.deferredEffects).toHaveLength(1);
    state = enterDay(state).state;
    expect(state.players.find((player) => player.id === 'p4')!.status).toBe('eliminated');
  });

  it.each(['manual', 'voting'] as const)(
    'runs before intake in a %s destination without resolving it or choosing a winner',
    (kind) => {
      let state = deferredGame(undefined, {
        configure: (scenario) => ({
          ...scenario,
          requiredCapabilities: [
            ...scenario.requiredCapabilities,
            ...(kind === 'voting' ? ['phase-voting.v1'] : []),
          ],
          phases: scenario.phases.map((phase) =>
            phase.id === 'day'
              ? {
                  ...phase,
                  resolution: 'manual',
                  ...(kind === 'voting' ? { voting: { version: 1, stages: [votingStage()] } } : {}),
                }
              : phase,
          ),
        }),
      });
      state = enterDay(resolve(decide(state, 'p1', 'later', ['p3']))).state;
      expect(state.players[2]!.status).toBe('eliminated');
      expect(state.phase!.resolved).toBe(false);
      expect(state.outcome).toBeNull();
      expect(state.voting).toBeUndefined();
      if (kind === 'voting') {
        const opened = run(state, {
          type: 'open-vote',
          stageId: 'decision',
          candidateIds: ['p1', 'p2'],
        }).state;
        expect(opened.voting!.eligibleVoterIds).toEqual(['p1', 'p2']);
      }
    },
  );

  it('uses installation chronology for kill then revive and rejects reversed boundary proof', () => {
    let state = deferredGame([
      {
        id: 'later',
        effects: [
          deferredDefinition(),
          deferredDefinition({
            effect: { kind: 'revive' },
            targetPolicy: { statuses: ['eliminated'], mayBeTargeted: 'ignored', teamIds: null },
          }),
        ],
      },
    ]);
    state = enterDay(resolve(decide(state, 'p1', 'later', ['p3']))).state;
    expect(state.players[2]!.status).toBe('alive');
    expect(
      state.deferredResolution!.boundary!.effects.map((effect) => [effect.beforeValue, effect.afterValue]),
    ).toEqual([
      ['alive', 'eliminated'],
      ['eliminated', 'alive'],
    ]);
    const forged = clone(state);
    (forged.deferredResolution!.boundary!.effects as unknown[]).reverse();
    expect(validateGameState({ ...forged, undoStack: [], redoStack: [] }).valid).toBe(false);
  });

  it('orders multi-digit ordinals numerically and cancellation follows queue order rather than submitted IDs', () => {
    let state = deferredGame([
      { id: 'later', effects: Array.from({ length: 12 }, () => deferredDefinition()) },
    ]);
    state = resolve(decide(state, 'p1', 'later', ['p3']));
    const ids = state.deferredEffects!.map((job) => job.id);
    expect(ids.slice(9)).toEqual(['deferred:5:9', 'deferred:5:10', 'deferred:5:11']);
    state = run(state, {
      type: 'cancel-deferred-effects',
      deferredIds: [...ids].reverse(),
      reason: 'TEST_ONLY_CANCEL_ORDER',
    }).state;
    expect(state.deferredResolution!.cancellations[0]!.effects.map((effect) => effect.job.id)).toEqual(ids);
  });

  it('keeps delayed observations private until the existing explicit disclosure barrier', () => {
    let state = deferredGame([
      {
        id: 'later',
        effects: [
          deferredDefinition({
            effect: { kind: 'observe', observation: 'role' },
            sourcePolicy: { statuses: ['eliminated'], mayAct: 'ignored', role: 'any', team: 'any' },
          }),
        ],
      },
    ]);
    state = resolve(decide(state, 'p1', 'later', ['p3']));
    state = alterDeferredPlayers(state, [
      { kind: 'set-status', playerId: 'p1', status: 'eliminated' },
      { kind: 'set-role', playerId: 'p1', roleId: 'idle' },
    ]);
    state = enterDay(state).state;
    const observation = state.observations[0]!;
    expect(observation).toMatchObject({
      playerId: 'p1',
      subjectPlayerId: 'p3',
      fact: { kind: 'role', roleId: 'idle' },
    });
    expect(state.disclosures.some((entry) => entry.factId === observation.id)).toBe(false);
    expect(projectPrivateObservation(state, observation.id, 'p2')).toBeNull();
    expect(JSON.stringify(projectPublicGame(state))).not.toMatch(/observation|deferred|roleId|SECRET_/);
    state = run(state, { type: 'record-observation-disclosure', observationId: observation.id }).state;
    expect(state.disclosures.at(-1)).toMatchObject({
      kind: 'observation',
      factId: observation.id,
      audience: { audience: 'player', playerId: 'p1' },
    });
    expect(projectPrivateObservation(state, observation.id, 'p1')).toMatchObject({ fact: observation.fact });
    expect(projectPrivateObservation(state, observation.id, 'p2')).toBeNull();
    expect(executeCommand(state, envelope(state, { type: 'undo-command' })).status).toBe('rejected');
  });

  it('does not advance a job on a refused transition or stale revision', () => {
    let state = deferredGame();
    state = resolve(decide(state, 'p1', 'later', ['p3']));
    const before = clone(state);
    expect(
      executeCommand(state, envelope(state, { type: 'advance-phase', nextPhaseId: 'night' })).status,
    ).toBe('rejected');
    const stale = {
      ...envelope(state, { type: 'advance-phase', nextPhaseId: 'day' }),
      expectedRevision: state.revision - 1,
    };
    expect(executeCommand(state, stale)).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'STALE_REVISION' }],
    });
    const paused = run(state, { type: 'pause-game' }).state;
    expect(
      executeCommand(paused, envelope(paused, { type: 'advance-phase', nextPhaseId: 'day' })).status,
    ).toBe('rejected');
    expect(state).toEqual(before);
    expect(paused.deferredEffects).toEqual(before.deferredEffects);
  });

  it('refuses queue overflow after computing an earlier immediate change and returns no partial state', () => {
    let state = deferredGame(
      [
        {
          id: 'later',
          consumeOn: 'attempt',
          targets: { min: 257, max: 257 },
          effects: [{ kind: 'change-team', target: 'actor', teamId: 'opposition' }, deferredDefinition()],
        },
      ],
      { count: 258 },
    );
    state = decide(
      state,
      'p1',
      'later',
      state.players.slice(1).map((player) => player.id),
    );
    const before = clone(state);
    expect(resolvePhasePreview(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'DEFERRED_QUEUE_LIMIT' }],
    });
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' })).status).toBe('needs-ruling');
    expect(state).toEqual(before);
    expect(state.players[0]!.teamId).toBe('town');
    expect(state.resources[0]!.uses).toBe(0);
    expect(state.deferredEffects).toBeUndefined();
  });

  it('refuses the shared resolution budget after an earlier intent without keeping its changes', () => {
    let state = deferredGame(
      [
        { id: 'first', effects: [{ kind: 'change-team', target: 'actor', teamId: 'opposition' }] },
        {
          id: 'later',
          consumeOn: 'attempt',
          targets: { min: 100, max: 100 },
          effects: [deferredDefinition()],
        },
      ],
      { count: 1002 },
    );
    state = decide(state, 'p1', 'first', ['p3']);
    state = decide(
      state,
      'p2',
      'later',
      state.players.slice(2, 102).map((player) => player.id),
    );
    const before = clone(state);
    expect(resolvePhasePreview(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'RESOLUTION_BUDGET' }],
    });
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' })).status).toBe('needs-ruling');
    expect(state).toEqual(before);
    expect(state.players[0]!.teamId).toBe('town');
  });

  it('refuses a destination observation collision after an earlier due change without consuming any jobs', () => {
    let state = deferredGame([
      {
        id: 'later',
        effects: [
          deferredDefinition({ effect: { kind: 'change-team', teamId: 'opposition' } }),
          deferredDefinition({ effect: { kind: 'observe', observation: 'team' } }),
        ],
      },
    ]);
    state = resolve(decide(state, 'p1', 'later', ['p3']));
    const base = {
      ...state,
      observations: [
        {
          id: `observation:deferred:${state.lastSequence + 1}:1`,
          playerId: 'p1',
          subjectPlayerId: 'p3',
          text: 'TEST_ONLY_COLLISION',
          ruleRefs: [],
        },
      ],
      undoStack: [],
      redoStack: [],
    };
    expect(validateGameState(base).valid).toBe(true);
    const before = clone(base);
    expect(executeCommand(base, envelope(base, { type: 'advance-phase', nextPhaseId: 'day' }))).toMatchObject(
      { status: 'needs-ruling', issues: [{ code: 'OBSERVATION_ID_COLLISION' }] },
    );
    expect(base).toEqual(before);
    expect(base.players[2]!.teamId).toBe('town');
    expect(base.deferredEffects).toHaveLength(2);
  });

  it('shares one command budget across transition predicates and due execution', () => {
    let state = deferredGame(undefined, {
      count: 100,
      configure: (scenario) => ({
        ...scenario,
        phases: scenario.phases.map((phase) =>
          phase.id === 'night'
            ? {
                ...phase,
                transitions: [
                  {
                    to: 'day',
                    ruleRefs: [],
                    when: {
                      op: 'all',
                      args: Array.from({ length: 10 }, (_, index) => ({
                        op: 'all' as const,
                        args: Array.from({ length: index === 9 ? 98 : 99 }, () => ({
                          op: 'count-players' as const,
                          teamId: null,
                          status: null,
                          compare: 'eq' as const,
                          value: 100,
                        })),
                      })),
                    },
                  },
                ],
              }
            : phase,
        ),
      }),
    });
    state = resolve(decide(state, 'p1', 'later', ['p3']));
    const before = clone(state);
    expect(
      executeCommand(state, envelope(state, { type: 'advance-phase', nextPhaseId: 'day' })),
    ).toMatchObject({ status: 'needs-ruling', issues: [{ code: 'RESOLUTION_BUDGET' }] });
    expect(state).toEqual(before);
    expect(state.players[2]!.status).toBe('alive');
    expect(state.deferredEffects).toHaveLength(1);
    const cancelled = run(state, {
      type: 'cancel-deferred-effects',
      deferredIds: [state.deferredEffects![0]!.id],
      reason: 'TEST_ONLY_GUARD_BUDGET_CONTROL',
    }).state;
    expect(
      executeCommand(cancelled, envelope(cancelled, { type: 'advance-phase', nextPhaseId: 'day' })).status,
    ).toBe('accepted');
  });

  it('replays cancellation and its undo/redo without erasing the original scheduling command', () => {
    const base = resolve(decide(deferredGame(), 'p1', 'later', ['p3']));
    const cancelled = run(base, {
      type: 'cancel-deferred-effects',
      deferredIds: [base.deferredEffects![0]!.id],
      reason: 'TEST_ONLY_PRIVATE_REASON',
    });
    const undone = run(cancelled.state, { type: 'undo-command' });
    const redone = run(undone.state, { type: 'redo-command' });
    expect(undone.state.deferredEffects).toEqual(base.deferredEffects);
    expect(redone.state.deferredResolution).toEqual(cancelled.state.deferredResolution);
    expect(replayGame(base, [cancelled.event, undone.event, redone.event])).toEqual({
      valid: true,
      state: redone.state,
    });
  });

  it('uses a new observation identity for an undo branch while ordinary redo restores the original', () => {
    let state = deferredGame([
      {
        id: 'later',
        effects: [
          deferredDefinition({
            effect: { kind: 'observe', observation: 'status' },
            targetPolicy: { statuses: ['alive', 'eliminated'], mayBeTargeted: 'ignored', teamIds: null },
          }),
        ],
      },
    ]);
    state = resolve(decide(state, 'p1', 'later', ['p3']));
    const first = enterDay(state);
    const undone = run(first.state, { type: 'undo-command' });
    const redone = run(undone.state, { type: 'redo-command' });
    expect(redone.state.observations[0]!.id).toBe(first.state.observations[0]!.id);
    const changed = run(undone.state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_BRANCH_CHANGE',
      issueCodes: [],
      reason: 'TEST_ONLY changed undisclosed branch',
      effects: [{ kind: 'set-status', playerId: 'p3', status: 'eliminated' }],
      resolvesPhase: false,
    });
    const branched = enterDay(changed.state);
    expect(first.state.observations[0]!.fact).toEqual({ kind: 'status', status: 'alive' });
    expect(branched.state.observations[0]!.fact).toEqual({ kind: 'status', status: 'eliminated' });
    expect(branched.state.observations[0]!.id).not.toBe(first.state.observations[0]!.id);
    expect(branched.state.observations[0]!.id).toBe(`observation:deferred:${branched.event.sequence}:0`);
    expect(replayGame(state, [first.event, undone.event, changed.event, branched.event])).toEqual({
      valid: true,
      state: branched.state,
    });
  });
});
