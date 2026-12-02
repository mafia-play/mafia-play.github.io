import { describe, expect, it } from 'vitest';
import {
  createGame,
  executeCommand,
  findAbilityResource,
  findPlayerAbility,
  playerAbilities,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  resolvePhasePreview,
  usesAbilityOwnership,
  validateGameState,
  validateScenario,
} from '../../src/domain';
import type {
  AbilityGrant,
  GameCommand,
  GameState,
  ManualStateChange,
  ScenarioDefinition,
} from '../../src/domain';
import { clone, createInput, envelope, run } from './fixtures';
import { ownedDecide, ownedGame, ownedIntent, nextOwnedIntake } from './ability-ownership-fixtures';
import { deferredDefinition } from './deferred-fixtures';

const reason = 'TEST_ONLY_PRIVATE_GRANT_REASON';
const resolve = (state: GameState) => run(state, { type: 'resolve-phase' }).state;
const transfer = (abilityGrantId = 'ability:2:0', fromPlayerId = 'p1', toPlayerId = 'p2'): GameCommand => ({
  type: 'transfer-ability',
  abilityGrantId,
  fromPlayerId,
  toPlayerId,
  reason,
});
const ruling = (state: GameState, effects: readonly ManualStateChange[]) =>
  run(state, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_RULING_${state.revision}`,
    issueCodes: [],
    reason,
    effects,
    resolvesPhase: false,
  });

describe('explicit ability grant ownership', () => {
  it('starts with an empty opted-in ledger and initializes grants only from full allocation', () => {
    const scenario = ownedGame().scenario;
    const created = createGame({ ...createInput(3), scenario });
    if (created.status !== 'accepted') throw new Error('TEST_ONLY owned creation refused');
    expect(created.nextState.abilityOwnership).toEqual({ version: 1, grants: [] });
    expect(created.nextState.resources).toEqual([]);
    const allocated = run(created.nextState, {
      type: 'set-allocation',
      method: 'manual',
      allocation: [
        { playerId: 'p1', roleId: 'role-power' },
        { playerId: 'p2', roleId: 'idle' },
        { playerId: 'p3', roleId: 'idle' },
      ],
    });
    expect(allocated.state.abilityOwnership).toEqual({
      version: 1,
      grants: [
        {
          id: 'ability:2:0',
          abilityId: 'power',
          ownerPlayerId: 'p1',
          initialOwnerPlayerId: 'p1',
          sourceRoleId: 'role-power',
          state: 'active',
          createdSequence: 2,
          createdAt: allocated.event.at,
          updatedSequence: 2,
          updatedAt: allocated.event.at,
        },
      ],
    });
    expect(allocated.state.resources).toEqual([
      { playerId: 'p1', abilityId: 'power', abilityGrantId: 'ability:2:0', uses: 0, targetHistory: [] },
    ]);
    expect(usesAbilityOwnership(allocated.state)).toBe(true);
  });

  it('reallocates undisclosed setup with new identities and resets only initial resources', () => {
    const scenario = ownedGame().scenario;
    const created = createGame({ ...createInput(3), scenario });
    if (created.status !== 'accepted') throw new Error('TEST_ONLY owned creation refused');
    const allocation = [
      { playerId: 'p1', roleId: 'role-power' },
      { playerId: 'p2', roleId: 'idle' },
      { playerId: 'p3', roleId: 'idle' },
    ];
    const first = run(created.nextState, { type: 'set-allocation', method: 'manual', allocation });
    const second = run(first.state, {
      type: 'set-allocation',
      method: 'manual',
      allocation: allocation.map((entry, index) => ({
        ...entry,
        roleId: index === 1 ? 'role-power' : 'idle',
      })),
    });
    expect(second.state.abilityOwnership!.grants[0]).toMatchObject({
      id: 'ability:3:0',
      ownerPlayerId: 'p2',
      initialOwnerPlayerId: 'p2',
    });
    expect(second.state.resources[0]).toMatchObject({
      abilityGrantId: 'ability:3:0',
      uses: 0,
      targetHistory: [],
    });
    const reset = run(second.state, {
      type: 'set-players',
      players: second.state.players.map(({ id, name }) => ({ id, name })),
      seats: second.state.seats,
    });
    expect(reset.state.abilityOwnership).toEqual({ version: 1, grants: [] });
    expect(reset.state.resources).toEqual([]);
    const redone = run(run(second.state, { type: 'undo-command' }).state, { type: 'redo-command' });
    expect(redone.state.abilityOwnership).toEqual(second.state.abilityOwnership);
  });

  it('transfers entitlement to a different role and binds both act and pass to the same instance', () => {
    let state = run(ownedGame(), transfer()).state;
    expect(playerAbilities(state, 'p1')).toEqual([]);
    expect(playerAbilities(state, 'p2').map((access) => access.abilityGrantId)).toEqual(['ability:2:0']);
    expect(findPlayerAbility(state, 'p2', 'power')).toBeUndefined();
    expect(findPlayerAbility(state, 'p2', 'power', 'ability:2:0')!.ability.id).toBe('power');
    expect(
      findAbilityResource(state, { playerId: 'p1', abilityId: 'power', abilityGrantId: 'ability:2:0' }),
    ).toBeUndefined();
    expect(projectPrivateRole(state, 'p1')!.abilities).toEqual([]);
    expect(projectPrivateRole(state, 'p2')!.abilities).toHaveLength(1);
    state = ownedDecide(state, 'p2', 'power', [], 'pass');
    state = resolve(state);
    expect(state.resources[0]).toMatchObject({
      playerId: 'p2',
      abilityGrantId: 'ability:2:0',
      uses: 0,
      targetHistory: [],
    });
    expect(state.phaseResolution!.effects[0]!.explanationKey).toBe('engine.explicit_pass');
  });

  it('keeps consumption and repeat history when an ability moves to a different player', () => {
    let state = ownedGame(
      [
        {
          id: 'power',
          maxUses: 2,
          targets: { repeat: 'never' },
          effects: [{ kind: 'observe', target: 'selected', observation: 'status' }],
        },
      ],
      { count: 4 },
    );
    state = resolve(ownedDecide(state, 'p1', 'power', ['p3']));
    expect(state.resources[0]).toMatchObject({
      uses: 1,
      targetHistory: [{ phaseInstanceId: 'phase:1', playerIds: ['p3'] }],
    });
    state = nextOwnedIntake(state);
    const before = clone(state.resources[0]);
    state = run(state, transfer()).state;
    expect(state.resources[0]).toEqual({ ...before, playerId: 'p2' });
    const repeated = ownedIntent(state, 'p2', 'power', ['p3']);
    expect(
      executeCommand(
        state,
        envelope(state, { type: 'record-intent', intent: repeated }, '', repeated.submittedAt),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'REPEATED_TARGET' }] });
    expect(resolvePhasePreview(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'MISSING_ACTION_DECISION', params: { playerId: 'p2', abilityId: 'power' } }],
    });
    state = resolve(ownedDecide(state, 'p2', 'power', ['p4']));
    expect(state.resources[0]!.uses).toBe(2);
    state = nextOwnedIntake(state);
    expect(resolvePhasePreview(state).status).toBe('ready');
    expect(playerAbilities(state, 'p2')).toHaveLength(1);
  });

  it('retains a revoked copy and a newly received same-definition resource without mixing them', () => {
    let state = ownedGame(undefined, {
      count: 4,
      allocation: ['role-power', 'role-power', 'idle', 'idle'],
      configure: (scenario) => ({
        ...scenario,
        phases: scenario.phases.map((phase) =>
          phase.id === 'night' ? { ...phase, actorOrder: 'seat-ascending' } : phase,
        ),
      }),
    });
    state = run(state, {
      type: 'revoke-ability',
      abilityGrantId: 'ability:2:0',
      ownerPlayerId: 'p1',
      reason,
    }).state;
    state = run(state, transfer('ability:2:1', 'p2', 'p1')).state;
    state = ruling(state, [
      { kind: 'set-uses', playerId: 'p1', abilityId: 'power', abilityGrantId: 'ability:2:0', uses: 4 },
    ]).state;
    state = resolve(ownedDecide(state, 'p1', 'power', ['p4']));
    expect(
      state.resources.map((resource) => [
        resource.abilityGrantId,
        resource.playerId,
        resource.uses,
        resource.targetHistory.length,
      ]),
    ).toEqual([
      ['ability:2:0', 'p1', 4, 0],
      ['ability:2:1', 'p1', 1, 1],
    ]);
    expect(state.observations).toHaveLength(1);
    expect(playerAbilities(state, 'p1').map((access) => access.abilityGrantId)).toEqual(['ability:2:1']);
    expect(validateGameState(state).valid).toBe(true);
  });

  it('keeps a pending intent and its deferred attribution after current role changes', () => {
    let state = ownedGame([{ id: 'power', effects: [deferredDefinition()] }]);
    state = ownedDecide(state);
    state = ruling(state, [{ kind: 'set-role', playerId: 'p1', roleId: 'idle' }]).state;
    expect(state.resources).toHaveLength(1);
    expect(playerAbilities(state, 'p1')).toHaveLength(1);
    state = resolve(state);
    expect(state.deferredEffects![0]).toMatchObject({
      abilityGrantId: 'ability:2:0',
      sourcePlayerId: 'p1',
      sourceRoleId: 'idle',
    });
    state = run(state, { type: 'advance-phase', nextPhaseId: 'day' }).state;
    expect(state.players[2]!.status).toBe('eliminated');
    expect(validateGameState(state).valid).toBe(true);
  });

  it.each(['transfer', 'revoke'] as const)(
    'does not move or cancel an already queued job when its grant is later %s',
    (operation) => {
      let state = ownedGame([
        {
          id: 'power',
          effects: [
            deferredDefinition({ afterTransitions: 2, effect: { kind: 'observe', observation: 'status' } }),
          ],
        },
      ]);
      state = resolve(ownedDecide(state));
      state = run(state, { type: 'advance-phase', nextPhaseId: 'day' }).state;
      expect(state.deferredResolution).toBeUndefined();
      state = run(
        state,
        operation === 'transfer'
          ? transfer()
          : { type: 'revoke-ability', abilityGrantId: 'ability:2:0', ownerPlayerId: 'p1', reason },
      ).state;
      state = run(resolve(state), { type: 'advance-phase', nextPhaseId: 'night' }).state;
      expect(state.observations).toHaveLength(1);
      expect(state.observations[0]).toMatchObject({
        playerId: 'p1',
        subjectPlayerId: 'p3',
        fact: { kind: 'status', status: 'alive' },
      });
      expect(state.deferredResolution!.boundary!.effects[0]!.job.abilityGrantId).toBe('ability:2:0');
      expect(validateGameState(state).valid).toBe(true);
    },
  );

  it('permits a new intake transfer after deferred entry proof without rewriting its source observation', () => {
    let state = ownedGame([
      { id: 'power', effects: [deferredDefinition({ effect: { kind: 'observe', observation: 'status' } })] },
    ]);
    state = run(resolve(ownedDecide(state)), { type: 'advance-phase', nextPhaseId: 'day' }).state;
    const proof = clone(state.deferredResolution);
    const transferred = run(state, transfer());
    expect(transferred.state.deferredResolution).toEqual(proof);
    expect(transferred.state.observations[0]!.playerId).toBe('p1');
    expect(replayGame(state, [transferred.event])).toEqual({ valid: true, state: transferred.state });
  });

  it('preserves historical manual use attribution after the current owner changes', () => {
    const first = ruling(ownedGame(), [
      { kind: 'set-uses', playerId: 'p1', abilityId: 'power', abilityGrantId: 'ability:2:0', uses: 2 },
    ]);
    const moved = run(first.state, transfer());
    expect(moved.state.rulings[0]!.effects[0]).toMatchObject({
      playerId: 'p1',
      abilityGrantId: 'ability:2:0',
      uses: 2,
    });
    expect(moved.state.resources[0]).toMatchObject({ playerId: 'p2', uses: 2 });
    expect(validateGameState(moved.state).valid).toBe(true);
    expect(replayGame(ownedGame(), [first.event, moved.event])).toEqual({ valid: true, state: moved.state });
  });

  it('requires exact owned binding for act, pass and manual uses without role fallback', () => {
    const state = ownedGame();
    for (const decision of ['act', 'pass'] as const) {
      const valid = ownedIntent(state, 'p1', 'power', decision === 'pass' ? [] : ['p3'], decision);
      const { abilityGrantId: _id, ...unbound } = valid;
      for (const intent of [unbound, { ...valid, abilityGrantId: 'missing' }])
        expect(
          executeCommand(state, envelope(state, { type: 'record-intent', intent }, '', intent.submittedAt))
            .status,
        ).toBe('rejected');
    }
    const command: GameCommand = {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_BAD_USES',
      issueCodes: [],
      reason,
      effects: [{ kind: 'set-uses', playerId: 'p1', abilityId: 'power', uses: 1 }],
      resolvesPhase: false,
    };
    expect(executeCommand(state, envelope(state, command))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'MISSING_RESOURCE' }],
    });
  });

  it('refuses transfer after any accepted decision or completed phase without changing consumption', () => {
    const initial = ownedGame();
    const decided = ownedDecide(initial, 'p1', 'power', [], 'pass');
    const completed = resolve(decided);
    for (const state of [decided, completed]) {
      const before = clone(state);
      expect(executeCommand(state, envelope(state, transfer()))).toMatchObject({
        status: 'rejected',
        issues: [{ code: 'ABILITY_TRANSFER_INTAKE_REQUIRED' }],
      });
      expect(state).toEqual(before);
    }
  });

  it.each([
    transfer('missing'),
    transfer('ability:2:0', 'p2', 'p3'),
    transfer('ability:2:0', 'p1', 'p1'),
    transfer('ability:2:0', 'p1', 'missing'),
    { type: 'revoke-ability', abilityGrantId: 'missing', ownerPlayerId: 'p1', reason },
    { type: 'revoke-ability', abilityGrantId: 'ability:2:0', ownerPlayerId: 'p2', reason },
  ] as GameCommand[])('refuses invalid ownership commands atomically', (command) => {
    const state = ownedGame();
    const before = clone(state);
    expect(executeCommand(state, envelope(state, command)).status).toBe('rejected');
    expect(state).toEqual(before);
  });

  it('refuses another active copy for a recipient even when its current copy is exhausted', () => {
    let state = ownedGame(
      [
        {
          id: 'power',
          maxUses: 1,
          effects: [{ kind: 'observe', target: 'selected', observation: 'status' }],
        },
      ],
      { count: 4, allocation: ['role-power', 'role-power', 'idle', 'idle'] },
    );
    state = ruling(state, [
      { kind: 'set-uses', playerId: 'p2', abilityId: 'power', abilityGrantId: 'ability:2:1', uses: 1 },
    ]).state;
    expect(executeCommand(state, envelope(state, transfer()))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'ABILITY_ALREADY_OWNED' }],
    });
  });

  it('keeps private cards truthful for dead and exhausted owners without exposing grant metadata publicly', () => {
    let state = ownedGame([
      { id: 'power', maxUses: 1, effects: [{ kind: 'observe', target: 'selected', observation: 'status' }] },
    ]);
    const publicBefore = projectPublicGame(state);
    state = run(state, transfer()).state;
    state = ruling(state, [
      { kind: 'set-status', playerId: 'p2', status: 'eliminated' },
      { kind: 'set-uses', playerId: 'p2', abilityId: 'power', abilityGrantId: 'ability:2:0', uses: 1 },
    ]).state;
    expect(playerAbilities(state, 'p2')).toHaveLength(1);
    expect(projectPrivateRole(state, 'p1')!.abilities).toEqual([]);
    expect(projectPrivateRole(state, 'p2')!.abilities).toHaveLength(1);
    expect(projectPublicGame(state)).toEqual(publicBefore);
    expect(JSON.stringify(projectPublicGame(state))).not.toMatch(
      /abilityOwnership|abilityGrantId|ability:|PRIVATE_GRANT/,
    );
    expect(JSON.stringify(projectPrivateRole(state, 'p2'))).not.toMatch(
      /abilityGrantId|ability:|initialOwnerPlayerId|PRIVATE_GRANT/,
    );
  });

  it('keeps marker-free scenarios in legacy mode despite the capability token', () => {
    const input = { ...createInput(3), scenario: ownedGame().scenario };
    const { abilityOwnership: _marker, ...scenario } = input.scenario;
    const created = createGame({ ...input, scenario });
    if (created.status !== 'accepted') throw new Error('TEST_ONLY legacy creation refused');
    const state = run(created.nextState, {
      type: 'set-allocation',
      method: 'manual',
      allocation: created.nextState.players.map((player, index) => ({
        playerId: player.id,
        roleId: index === 0 ? 'role-power' : 'idle',
      })),
    }).state;
    expect(usesAbilityOwnership(state)).toBe(false);
    expect(state.abilityOwnership).toBeUndefined();
    expect(state.resources[0]).toEqual({ playerId: 'p1', abilityId: 'power', uses: 0, targetHistory: [] });
    expect(
      executeCommand(
        run(state, { type: 'start-game' }).state,
        envelope(run(state, { type: 'start-game' }).state, transfer()),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'ABILITY_OWNERSHIP_REQUIRED' }] });
  });

  it('keeps a missing-capability definition readable but refuses creation', () => {
    const scenario = {
      ...ownedGame().scenario,
      requiredCapabilities: ownedGame().scenario.requiredCapabilities.filter(
        (id) => id !== 'ability-ownership.v1',
      ),
    };
    expect(validateScenario(scenario)).toMatchObject({ valid: true, executable: false });
    expect(createGame({ ...createInput(3), scenario })).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'ABILITY_OWNERSHIP_CAPABILITY_REQUIRED' }],
    });
  });

  it.each([
    (state: GameState) => {
      delete (state.resources[0] as { abilityGrantId?: string }).abilityGrantId;
    },
    (state: GameState) => {
      (state.resources[0] as { playerId: string }).playerId = 'p2';
    },
    (state: GameState) => {
      (state.abilityOwnership!.grants[0] as { sourceRoleId: string }).sourceRoleId = 'idle';
    },
    (state: GameState) => {
      (state.abilityOwnership!.grants[0] as { initialOwnerPlayerId: string }).initialOwnerPlayerId = 'p2';
    },
    (state: GameState) => {
      (state.abilityOwnership!.grants[0] as { id: string }).id = 'ability:2:9';
    },
    (state: GameState) => {
      (state.abilityOwnership!.grants[0] as { state: string }).state = 'revoked';
    },
    (state: GameState) => {
      (state.abilityOwnership!.grants as AbilityGrant[]).pop();
    },
  ])('rejects missing or forged complete ownership data', (mutate) => {
    const state = clone(ownedGame());
    mutate(state);
    expect(validateGameState({ ...state, undoStack: [], redoStack: [] }).valid).toBe(false);
  });

  it.each([0, 2])('rejects an unknown ownership wrapper version %s', (version) => {
    const scenario = clone(ownedGame().scenario);
    (scenario.abilityOwnership as { version: number }).version = version;
    expect(validateScenario(scenario).valid).toBe(false);
  });

  it('preflights the 1000-grant ceiling before allocation and accepts the exact bound', () => {
    const scenario = ownedGame().scenario;
    for (const count of [1000, 1001]) {
      const created = createGame({ ...createInput(count), scenario, historyPolicy: 'budgeted-v1' });
      if (created.status !== 'accepted') throw new Error('TEST_ONLY large ownership creation refused');
      const before = clone(created.nextState);
      const result = executeCommand(
        created.nextState,
        envelope(created.nextState, {
          type: 'set-allocation',
          method: 'manual',
          allocation: created.nextState.players.map((player) => ({
            playerId: player.id,
            roleId: 'role-power',
          })),
        }),
      );
      if (count === 1000) {
        expect(result.status).toBe('accepted');
        if (result.status === 'accepted') {
          expect(result.nextState.abilityOwnership!.grants).toHaveLength(1000);
          expect(result.nextState.resources).toHaveLength(1000);
        }
      } else {
        expect(result).toMatchObject({ status: 'needs-ruling', issues: [{ code: 'ABILITY_GRANT_LIMIT' }] });
        expect(created.nextState).toEqual(before);
      }
    }
  });

  it('undoes/replays ownership changes atomically and retains original grant identity', () => {
    const base = ownedGame();
    const moved = run(base, transfer());
    const undone = run(moved.state, { type: 'undo-command' });
    expect(undone.state.abilityOwnership).toEqual(base.abilityOwnership);
    expect(undone.state.resources).toEqual(base.resources);
    const redone = run(undone.state, { type: 'redo-command' });
    expect(redone.state.abilityOwnership).toEqual(moved.state.abilityOwnership);
    expect(redone.state.resources).toEqual(moved.state.resources);
    expect(replayGame(base, [moved.event, undone.event, redone.event])).toEqual({
      valid: true,
      state: redone.state,
    });
  });
});
