import { describe, expect, it } from 'vitest';
import { executeCommand, playerAbilities, replayGame, validateGameState } from '../../src/domain';
import type { GameCommand, GameState } from '../../src/domain';
import { clone, envelope, run } from './fixtures';
import { ownedDecide, ownedGame } from './ability-ownership-fixtures';
import { dslGame, decide } from './sequential-fixtures';
import { redirectDefinition } from './redirection-fixtures';
import { votingStage } from './voting-fixtures';
import { deferredDefinition } from './deferred-fixtures';

const reason = 'TEST_ONLY_PRIVATE_OWNERSHIP';
const move = (id = 'ability:2:0', from = 'p1', to = 'p2'): GameCommand => ({
  type: 'transfer-ability',
  abilityGrantId: id,
  fromPlayerId: from,
  toPlayerId: to,
  reason,
});
const resolve = (state: GameState) => run(state, { type: 'resolve-phase' }).state;

describe('owned powers with guards, privacy and lifecycle', () => {
  it('still prevents a borrowed actor killed earlier in sequential order from attempting', () => {
    let state = ownedGame(
      [
        { id: 'kill', effects: [{ kind: 'eliminate', target: 'selected' }] },
        {
          id: 'power',
          consumeOn: 'attempt',
          effects: [{ kind: 'observe', target: 'selected', observation: 'status' }],
        },
      ],
      { count: 4 },
    );
    state = run(state, move('ability:2:1', 'p2', 'p3')).state;
    state = ownedDecide(state, 'p1', 'kill', ['p3']);
    state = resolve(ownedDecide(state, 'p3', 'power', ['p4']));
    expect(state.resources[1]).toMatchObject({ playerId: 'p3', abilityGrantId: 'ability:2:1', uses: 0 });
    expect(state.observations).toEqual([]);
    expect(state.phaseResolution!.effects[1]).toMatchObject({
      effectKind: 'intent',
      status: 'blocked',
      explanationKey: 'engine.actor_cannot_act',
    });
  });

  it('blocks a borrowed ability by definition while preserving grant-bound resource policy', () => {
    let state = ownedGame(
      [
        {
          id: 'stop',
          effects: [{ kind: 'block', target: 'selected', abilityIds: ['power'], duration: 'phase' }],
        },
        {
          id: 'power',
          consumeOn: 'submission',
          effects: [{ kind: 'observe', target: 'selected', observation: 'status' }],
        },
      ],
      { count: 4 },
    );
    state = run(state, move('ability:2:1', 'p2', 'p3')).state;
    state = ownedDecide(state, 'p1', 'stop', ['p3']);
    state = resolve(ownedDecide(state, 'p3', 'power', ['p4']));
    expect(state.resources[1]).toMatchObject({ abilityGrantId: 'ability:2:1', uses: 1 });
    expect(state.observations).toEqual([]);
    expect(state.phaseResolution!.effects[1]).toMatchObject({
      status: 'blocked',
      explanationKey: 'engine.intent_blocked',
    });
  });

  it.each([
    { to: 'p5', expected: 'applied' },
    { to: 'p3', expected: 'invalid' },
  ] as const)('rechecks redirected $to for a borrowed actor with status $expected', ({ to, expected }) => {
    let state = ownedGame(
      [
        {
          id: 'route',
          targets: { min: 2, max: 2 },
          effects: [redirectDefinition({ abilityIds: ['power'] })],
        },
        {
          id: 'power',
          consumeOn: 'attempt',
          effects: [{ kind: 'observe', target: 'selected', observation: 'status' }],
        },
      ],
      { count: 5 },
    );
    state = run(state, move('ability:2:1', 'p2', 'p3')).state;
    state = ownedDecide(state, 'p1', 'route', ['p4', to]);
    state = resolve(ownedDecide(state, 'p3', 'power', ['p4']));
    expect(state.phaseResolution!.effects[1]).toMatchObject({
      effectKind: 'routing',
      effectiveTargets: [to],
    });
    expect(state.phaseResolution!.effects[2]!.status).toBe(expected);
    expect(state.resources[1]!.uses).toBe(1);
    if (expected === 'applied')
      expect(state.observations[0]).toMatchObject({ playerId: 'p3', subjectPlayerId: 'p5' });
    else expect(state.observations).toEqual([]);
  });

  it('does not mint the current role abilities for a player whose role identity changes', () => {
    const base = ownedGame();
    const changed = run(base, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_NEW_ROLE',
      issueCodes: [],
      reason,
      effects: [{ kind: 'set-role', playerId: 'p2', roleId: 'role-power' }],
      resolvesPhase: false,
    }).state;
    expect(changed.resources).toEqual(base.resources);
    expect(changed.abilityOwnership).toEqual(base.abilityOwnership);
    expect(playerAbilities(changed, 'p2')).toEqual([]);
  });

  it('permits manual intake transfer while paused and after source death without removing the grant', () => {
    let state = ownedGame();
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_SOURCE_DEATH',
      issueCodes: [],
      reason,
      effects: [{ kind: 'set-status', playerId: 'p1', status: 'eliminated' }],
      resolvesPhase: false,
    }).state;
    state = run(state, { type: 'pause-game' }).state;
    state = run(state, move()).state;
    expect(state.resources[0]).toMatchObject({ playerId: 'p2', uses: 0 });
    expect(playerAbilities(state, 'p2')).toHaveLength(1);
  });

  it('refuses transfer during an open configured ballot and while setup/finished/archived', () => {
    let state = ownedGame(undefined, {
      configure: (scenario) => ({
        ...scenario,
        initialPhaseId: 'day',
        requiredCapabilities: [...scenario.requiredCapabilities, 'phase-voting.v1'],
        phases: scenario.phases.map((phase) =>
          phase.id === 'day'
            ? { ...phase, resolution: 'manual', voting: { version: 1, stages: [votingStage()] } }
            : phase,
        ),
      }),
    });
    state = run(state, { type: 'open-vote', stageId: 'decision', candidateIds: ['p2', 'p3'] }).state;
    expect(executeCommand(state, envelope(state, move()))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'ABILITY_TRANSFER_INTAKE_REQUIRED' }],
    });
    const base = ownedGame();
    const stopped = [
      run(base, { type: 'archive-game' }).state,
      run(base, {
        type: 'finish-game',
        outcome: {
          kind: 'cancelled',
          winnerTeamIds: [],
          winnerPlayerIds: [],
          basis: 'manual',
          reason,
          ruleRefs: [],
        },
      }).state,
    ];
    for (const entry of stopped)
      expect(executeCommand(entry, envelope(entry, move())).status).toBe('rejected');
    const setup = base.undoStack.find((checkpoint) => checkpoint.commandId === 'command-2')!.after;
    expect(
      executeCommand(
        { ...base, ...setup, undoStack: [], redoStack: [] },
        envelope({ ...base, ...setup }, move()),
      ).status,
    ).toBe('rejected');
  });

  it('refuses repeated revocation and owner mismatch without resurrecting or changing uses', () => {
    const state = run(ownedGame(), {
      type: 'revoke-ability',
      abilityGrantId: 'ability:2:0',
      ownerPlayerId: 'p1',
      reason,
    }).state;
    for (const command of [
      move(),
      { type: 'revoke-ability', abilityGrantId: 'ability:2:0', ownerPlayerId: 'p1', reason },
    ] as GameCommand[]) {
      const before = clone(state);
      expect(executeCommand(state, envelope(state, command))).toMatchObject({
        status: 'rejected',
        issues: [{ code: 'ABILITY_GRANT_REVOKED' }],
      });
      expect(state).toEqual(before);
    }
  });

  it('requires private nonblank reasons and rejects stale ownership commands', () => {
    const base = ownedGame();
    for (const command of [
      { ...move(), reason: '   ' },
      { type: 'revoke-ability', abilityGrantId: 'ability:2:0', ownerPlayerId: 'p1', reason: ' ' },
    ] as GameCommand[])
      expect(executeCommand(base, envelope(base, command))).toMatchObject({
        status: 'rejected',
        issues: [{ code: 'REASON_REQUIRED' }],
      });
    const stale = envelope(base, move());
    const changed = run(base, {
      type: 'set-note',
      note: { id: 'TEST_ONLY_REVISION', text: 'TEST_ONLY' },
    }).state;
    expect(executeCommand(changed, stale)).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'STALE_REVISION' }],
    });
  });

  it('rejects legacy grant fields on resources, actions and manual uses rather than ignoring them', () => {
    const legacy = dslGame([
      { id: 'power', effects: [{ kind: 'observe', target: 'selected', observation: 'status' }] },
    ]);
    const valid = decide(legacy, 'p1', 'power', ['p3']);
    const badIntent = { ...valid.intents[0]!, abilityGrantId: 'ability:2:0' };
    expect(
      executeCommand(
        legacy,
        envelope(legacy, { type: 'record-intent', intent: badIntent }, '', badIntent.submittedAt),
      ).status,
    ).toBe('rejected');
    expect(
      validateGameState({
        ...legacy,
        resources: legacy.resources.map((entry) => ({ ...entry, abilityGrantId: 'ability:2:0' })),
        undoStack: [],
        redoStack: [],
      }).valid,
    ).toBe(false);
    expect(
      executeCommand(
        legacy,
        envelope(legacy, {
          type: 'record-manual-ruling',
          rulingId: 'TEST_ONLY_BAD_LEGACY',
          issueCodes: [],
          reason,
          effects: [
            { kind: 'set-uses', playerId: 'p1', abilityId: 'power', abilityGrantId: 'ability:2:0', uses: 1 },
          ],
          resolvesPhase: false,
        }),
      ).status,
    ).toBe('rejected');
  });

  it('requires replay to reject a plausible ownership substitution that contradicts the transfer command', () => {
    const base = ownedGame();
    const moved = run(base, move());
    const forged = clone(moved.event);
    const position = forged.payload.position as unknown as GameState;
    (position.abilityOwnership!.grants[0] as { ownerPlayerId: string }).ownerPlayerId = 'p3';
    (position.resources[0] as { playerId: string }).playerId = 'p3';
    expect(validateGameState({ ...moved.state, ...position, undoStack: [], redoStack: [] }).valid).toBe(true);
    expect(replayGame(base, [forged]).valid).toBe(false);
    expect(replayGame(base, [moved.event])).toEqual({ valid: true, state: moved.state });
  });

  it.each(['sequence', 'timestamp'] as const)(
    'rejects a queued job predating its claimed grant creation %s',
    (field) => {
      const state = clone(
        resolve(ownedDecide(ownedGame([{ id: 'power', effects: [deferredDefinition()] }]))),
      );
      const grant = state.abilityOwnership!.grants[0]!;
      const job = state.deferredEffects![0]!;
      if (field === 'sequence') {
        const newId = `ability:${state.lastSequence}:0`;
        Object.assign(grant, {
          id: newId,
          createdSequence: state.lastSequence,
          updatedSequence: state.lastSequence,
          createdAt: job.scheduledAt,
          updatedAt: job.scheduledAt,
        });
        Object.assign(state.resources[0]!, { abilityGrantId: newId });
        Object.assign(state.intents[0]!, { abilityGrantId: newId });
        Object.assign(job, { abilityGrantId: newId });
        Object.assign(state.phaseResolution!.effects[0]!.deferredEffect!, { abilityGrantId: newId });
      } else {
        const later = new Date(Date.parse(job.scheduledAt) + 1_000).toISOString();
        Object.assign(grant, { createdAt: later, updatedAt: later });
        Object.assign(state, { updatedAt: later });
      }
      expect(validateGameState({ ...state, undoStack: [], redoStack: [] })).toMatchObject({
        valid: false,
        issues: expect.arrayContaining([expect.objectContaining({ code: 'DEFERRED_ENTRY_INVALID' })]),
      });
    },
  );
});
