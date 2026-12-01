import { describe, expect, it } from 'vitest';
import {
  executeCommand,
  projectPublicGame,
  replayGame,
  resolvePhasePreview,
  validateGameState,
  validateScenario,
} from '../../src/domain';
import type { GameState } from '../../src/domain';
import { clone, envelope, run } from './fixtures';
import { actorOrderGame } from './actor-order-fixtures';
import { decide, type AbilitySpec } from './sequential-fixtures';
import { redirectDefinition } from './redirection-fixtures';
import { votingGame } from './voting-fixtures';

const observe: AbilitySpec = {
  id: 'inspect',
  effects: [{ kind: 'observe', observation: 'team', target: 'selected' }],
  maxUses: 1,
};
const strike: AbilitySpec = {
  id: 'strike',
  effects: [{ kind: 'eliminate', target: 'selected' }],
  maxUses: 1,
};
const swapped = [
  { number: 2, playerId: 'p1' },
  { number: 1, playerId: 'p2' },
  { number: 3, playerId: 'p3' },
  { number: 4, playerId: 'p4' },
];
const resolve = (state: GameState) => run(state, { type: 'resolve-phase' });
const uses = (state: GameState, id: string, abilityId: string) =>
  state.resources.find((resource) => resource.playerId === id && resource.abilityId === abilityId)!.uses;
const status = (state: GameState, id: string) => state.players.find((player) => player.id === id)!.status;
const clean = (state: GameState): any => ({ ...clone(state), undoStack: [], redoStack: [] });

describe('explicit seat order inside a shared ability', () => {
  it('keeps declared ability order ahead of each ability actor seat order', () => {
    const convert: AbilitySpec = {
      id: 'convert',
      effects: [{ kind: 'change-team', target: 'selected', teamId: 'opposition' }],
    };
    let state = actorOrderGame([observe, convert], {
      order: 'seat-ascending',
      allocation: ['role-inspect', 'role-inspect', 'role-convert', 'idle'],
      seats: [
        { number: 3, playerId: 'p1' },
        { number: 2, playerId: 'p2' },
        { number: 1, playerId: 'p3' },
        { number: 4, playerId: 'p4' },
      ],
    });
    state = decide(state, 'p3', 'convert', ['p4']);
    state = decide(state, 'p1', 'inspect', ['p4']);
    state = decide(state, 'p2', 'inspect', ['p4']);
    state = resolve(state).state;
    expect(state.phaseResolution!.effects.map((effect) => effect.intentId)).toEqual([
      'intent:1:p2:inspect',
      'intent:1:p1:inspect',
      'intent:1:p3:convert',
    ]);
    expect(state.observations.map((observation) => observation.fact)).toEqual([
      { kind: 'team', teamId: 'town', label: { fa: 'تیم الف', en: 'Team A' } },
      { kind: 'team', teamId: 'town', label: { fa: 'تیم الف', en: 'Team A' } },
    ]);
    expect(state.players.find((player) => player.id === 'p4')!.teamId).toBe('opposition');
  });
  it.each(['seat-ascending', 'seat-descending'] as const)(
    'uses %s without an ID or submission-time tie breaker',
    (order) => {
      let state = actorOrderGame([strike], { order, seats: swapped });
      state = decide(state, 'p1', 'strike', ['p2']);
      state = decide(state, 'p2', 'strike', ['p1']);
      const base = clone(state);
      expect(resolvePhasePreview(state).status).toBe('ready');
      expect(state).toEqual(base);
      const result = resolve(state);
      const first = order === 'seat-ascending' ? 'p2' : 'p1';
      const last = order === 'seat-ascending' ? 'p1' : 'p2';
      expect(result.state.phaseResolution!.effects.map((effect) => effect.intentId)).toEqual([
        `intent:1:${first}:strike`,
        `intent:1:${last}:strike`,
      ]);
      expect(status(result.state, first)).toBe('alive');
      expect(status(result.state, last)).toBe('eliminated');
      expect(uses(result.state, first, 'strike')).toBe(1);
      expect(uses(result.state, last, 'strike')).toBe(0);
      expect(result.state.phaseResolution!.effects[1]).toMatchObject({
        effectKind: 'intent',
        explanationKey: 'engine.actor_cannot_act',
      });
      expect(replayGame(base, [result.event])).toEqual({ valid: true, state: result.state });
    },
  );

  it('continues to later shared actors after an earlier actor has an invalid target', () => {
    const convert: AbilitySpec = {
      id: 'convert',
      effects: [{ kind: 'change-team', target: 'selected', teamId: 'opposition' }],
      targets: { teams: ['town'], recheck: 'both' },
      maxUses: 1,
    };
    let state = actorOrderGame([convert], {
      order: 'seat-ascending',
      count: 5,
      allocation: ['role-convert', 'role-convert', 'role-convert', 'idle', 'idle'],
    });
    state = decide(state, 'p1', 'convert', ['p4']);
    state = decide(state, 'p2', 'convert', ['p4']);
    state = decide(state, 'p3', 'convert', ['p5']);
    state = resolve(state).state;
    expect(state.phaseResolution!.effects.map((effect) => effect.status)).toEqual([
      'applied',
      'invalid',
      'applied',
    ]);
    expect(
      state.players.filter((player) => ['p4', 'p5'].includes(player.id)).map((player) => player.teamId),
    ).toEqual(['opposition', 'opposition']);
    expect(uses(state, 'p2', 'convert')).toBe(0);
    expect(uses(state, 'p3', 'convert')).toBe(1);
  });

  it.each(['submission', 'attempt', 'success'] as const)(
    'keeps %s consumption per actor when one actor is killed before acting',
    (consumeOn) => {
      let state = actorOrderGame([{ ...strike, consumeOn }], { order: 'seat-ascending' });
      state = decide(state, 'p1', 'strike', ['p2']);
      state = decide(state, 'p2', 'strike', ['p1']);
      state = resolve(state).state;
      expect(uses(state, 'p1', 'strike')).toBe(1);
      expect(uses(state, 'p2', 'strike')).toBe(consumeOn === 'submission' ? 1 : 0);
    },
  );

  it('keeps separate resources and target histories for role copies sharing an ability ID', () => {
    let state = actorOrderGame([observe], { order: 'seat-ascending', seats: swapped });
    state = decide(state, 'p1', 'inspect', ['p3']);
    state = decide(state, 'p2', 'inspect', ['p4']);
    const publicBefore = projectPublicGame(state);
    state = resolve(state).state;
    expect(
      state.observations.map((observation) => [observation.playerId, observation.subjectPlayerId]),
    ).toEqual([
      ['p2', 'p4'],
      ['p1', 'p3'],
    ]);
    expect(uses(state, 'p1', 'inspect')).toBe(1);
    expect(uses(state, 'p2', 'inspect')).toBe(1);
    expect(
      state.resources.find((resource) => resource.playerId === 'p1')!.targetHistory[0]!.playerIds,
    ).toEqual(['p3']);
    expect(
      state.resources.find((resource) => resource.playerId === 'p2')!.targetHistory[0]!.playerIds,
    ).toEqual(['p4']);
    expect(projectPublicGame(state)).toEqual(publicBefore);
    expect(JSON.stringify(projectPublicGame(state))).not.toMatch(/actorOrder|inspect|SECRET_/);
  });

  it('keeps deterministic state-free passes before the ordered actions', () => {
    let state = actorOrderGame([observe], {
      order: 'seat-descending',
      count: 5,
      allocation: ['role-inspect', 'role-inspect', 'role-inspect', 'idle', 'idle'],
      seats: [
        { number: 5, playerId: 'p1' },
        { number: 1, playerId: 'p2' },
        { number: 2, playerId: 'p3' },
        { number: 3, playerId: 'p4' },
        { number: 4, playerId: 'p5' },
      ],
    });
    state = decide(state, 'p3', 'inspect', [], 'pass');
    state = decide(state, 'p2', 'inspect', ['p4']);
    state = decide(state, 'p1', 'inspect', [], 'pass');
    state = resolve(state).state;
    expect(state.phaseResolution!.effects.map((effect) => effect.intentId)).toEqual([
      'intent:1:p1:inspect',
      'intent:1:p3:inspect',
      'intent:1:p2:inspect',
    ]);
    expect(uses(state, 'p1', 'inspect')).toBe(0);
    expect(uses(state, 'p3', 'inspect')).toBe(0);
    expect(state.observations.map((observation) => observation.playerId)).toEqual(['p2']);
  });

  it('does not consume another actor resource when one shared actor is exhausted', () => {
    let state = actorOrderGame([{ ...observe, consumeOn: 'attempt' }], { order: 'seat-ascending' });
    state = decide(state, 'p1', 'inspect', ['p3']);
    state = decide(state, 'p2', 'inspect', ['p4']);
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'used',
      issueCodes: [],
      reason: 'Synthetic prior actor resource use',
      effects: [{ kind: 'set-uses', playerId: 'p1', abilityId: 'inspect', uses: 1 }],
      resolvesPhase: false,
    }).state;
    state = resolve(state).state;
    expect(state.phaseResolution!.effects[0]).toMatchObject({
      effectKind: 'intent',
      explanationKey: 'engine.ability_exhausted',
    });
    expect(state.observations.map((observation) => observation.playerId)).toEqual(['p2']);
    expect(uses(state, 'p2', 'inspect')).toBe(1);
  });

  it.each(['seat-ascending', 'seat-descending'] as const)(
    'rechecks target eligibility separately for each actor using %s',
    (order) => {
      let state = actorOrderGame(
        [
          {
            id: 'convert',
            effects: [{ kind: 'change-team', target: 'selected', teamId: 'opposition' }],
            targets: { teams: ['town'], recheck: 'both' },
            maxUses: 1,
          },
        ],
        { order },
      );
      state = decide(state, 'p1', 'convert', ['p4']);
      state = decide(state, 'p2', 'convert', ['p4']);
      state = resolve(state).state;
      expect(state.phaseResolution!.effects.map((effect) => effect.status)).toEqual(['applied', 'invalid']);
      expect(state.phaseResolution!.effects[1]!.explanationKey).toBe('engine.target_team');
      expect(uses(state, order === 'seat-ascending' ? 'p1' : 'p2', 'convert')).toBe(1);
      expect(uses(state, order === 'seat-ascending' ? 'p2' : 'p1', 'convert')).toBe(0);
    },
  );
});

describe('shared actor order and phase guards', () => {
  it.each(['seat-ascending', 'seat-descending'] as const)('uses %s for mutual blocks', (order) => {
    const disable: AbilitySpec = {
      id: 'disable',
      effects: [{ kind: 'block', target: 'selected', abilityIds: ['disable'], duration: 'phase' }],
      maxUses: 1,
    };
    let state = actorOrderGame([disable], { order });
    state = decide(state, 'p1', 'disable', ['p2']);
    state = decide(state, 'p2', 'disable', ['p1']);
    state = resolve(state).state;
    expect(state.phaseResolution!.effects.map((effect) => effect.status)).toEqual(['applied', 'blocked']);
    expect(state.phaseResolution!.effects[1]!.preventedByEffectId).toBe(
      state.phaseResolution!.effects[0]!.id,
    );
    expect(uses(state, order === 'seat-ascending' ? 'p1' : 'p2', 'disable')).toBe(1);
  });

  it.each(['seat-ascending', 'seat-descending'] as const)(
    'uses state at each %s actor turn after earlier death and revival',
    (order) => {
      const revive: AbilitySpec = {
        id: 'revive',
        effects: [{ kind: 'revive', target: 'selected' }],
        targets: { statuses: ['eliminated'], recheck: 'resolution' },
        maxUses: 1,
      };
      const kill: AbilitySpec = {
        id: 'kill',
        effects: [{ kind: 'eliminate', target: 'selected' }],
        targets: { min: 2, max: 2 },
      };
      let state = actorOrderGame([revive, kill], {
        order,
        allocation: ['role-revive', 'role-revive', 'role-kill', 'idle'],
        configure: (scenario) => ({
          ...scenario,
          phases: scenario.phases.map((phase) =>
            phase.id === 'night' ? { ...phase, effectOrder: ['kill', 'revive'] } : phase,
          ),
        }),
      });
      state = decide(state, 'p1', 'revive', ['p2']);
      state = decide(state, 'p2', 'revive', ['p4']);
      state = decide(state, 'p3', 'kill', ['p2', 'p4']);
      const base = state;
      const result = resolve(state);
      expect(status(result.state, 'p2')).toBe('alive');
      expect(status(result.state, 'p4')).toBe(order === 'seat-ascending' ? 'alive' : 'eliminated');
      expect(uses(result.state, 'p2', 'revive')).toBe(order === 'seat-ascending' ? 1 : 0);
      expect(replayGame(base, [result.event])).toEqual({ valid: true, state: result.state });
    },
  );

  it.each(['seat-ascending', 'seat-descending'] as const)(
    'creates shared redirect queues in %s order',
    (order) => {
      const route: AbilitySpec = {
        id: 'route',
        effects: [redirectDefinition()],
        targets: { min: 2, max: 2 },
        maxUses: 1,
      };
      let state = actorOrderGame([route, strike], {
        order,
        count: 8,
        allocation: ['role-route', 'role-route', 'role-strike', 'idle', 'idle', 'idle', 'idle', 'idle'],
      });
      state = decide(state, 'p1', 'route', ['p5', 'p6']);
      state = decide(state, 'p2', 'route', ['p5', 'p7']);
      state = decide(state, 'p3', 'strike', ['p5']);
      state = resolve(state).state;
      const routing = state.phaseResolution!.effects.find((effect) => effect.effectKind === 'routing')!;
      expect(routing.effectiveTargets).toEqual([order === 'seat-ascending' ? 'p6' : 'p7']);
      expect(routing.routingSteps![0]!.effectId).toBe(state.phaseResolution!.effects[0]!.id);
      expect(uses(state, 'p1', 'route')).toBe(1);
      expect(uses(state, 'p2', 'route')).toBe(1);
    },
  );

  it.each(['seat-ascending', 'seat-descending'] as const)(
    'reserves one-intent redirection for the first %s shared actor',
    (order) => {
      const route: AbilitySpec = {
        id: 'route',
        effects: [redirectDefinition({ limit: 'one-intent' })],
        targets: { min: 2, max: 2 },
      };
      let state = actorOrderGame([strike, route], {
        order,
        count: 8,
        allocation: ['role-strike', 'role-strike', 'role-route', 'idle', 'idle', 'idle', 'idle', 'idle'],
        configure: (scenario) => ({
          ...scenario,
          phases: scenario.phases.map((phase) =>
            phase.id === 'night' ? { ...phase, effectOrder: ['route', 'strike'] } : phase,
          ),
        }),
      });
      state = decide(state, 'p1', 'strike', ['p6']);
      state = decide(state, 'p2', 'strike', ['p6']);
      state = decide(state, 'p3', 'route', ['p6', 'p7']);
      state = resolve(state).state;
      expect(
        state
          .phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing')
          .map((effect) => effect.intentId),
      ).toEqual([`intent:1:${order === 'seat-ascending' ? 'p1' : 'p2'}:strike`]);
      expect(status(state, 'p6')).toBe('eliminated');
      expect(status(state, 'p7')).toBe('eliminated');
    },
  );
});

describe('explicit ordering contracts and forged traces', () => {
  it('retains the original ambiguity refusal when the field is absent, even with the capability', () => {
    let state = actorOrderGame([observe]);
    state = decide(state, 'p1', 'inspect', ['p3']);
    state = decide(state, 'p2', 'inspect', ['p4']);
    const before = clone(state);
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' }))).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'AMBIGUOUS_ACTOR_ORDER' }],
    });
    expect(state).toEqual(before);
  });

  it('preserves the absent-field path for one act and another explicit pass', () => {
    let state = actorOrderGame([observe]);
    state = decide(state, 'p1', 'inspect', [], 'pass');
    state = decide(state, 'p2', 'inspect', ['p4']);
    state = resolve(state).state;
    expect(state.observations).toHaveLength(1);
    expect(state.scenario.phases[0]).not.toHaveProperty('actorOrder');
    expect(state.phaseResolution!.effects.every((effect) => !Object.hasOwn(effect, 'actorOrder'))).toBe(true);
  });

  it('requires the explicit capability rather than trusting an imported field alone', () => {
    let state = actorOrderGame([observe], { order: 'seat-ascending', capability: false });
    expect(validateScenario(state.scenario)).toMatchObject({ valid: true, executable: false });
    state = decide(state, 'p1', 'inspect', ['p3']);
    state = decide(state, 'p2', 'inspect', ['p4']);
    const result = executeCommand(state, envelope(state, { type: 'resolve-phase' }));
    expect(result.status).toBe('needs-ruling');
    if (result.status !== 'accepted')
      expect(result.issues.some((issue) => issue.code === 'MECHANIC_CAPABILITY_REQUIRED')).toBe(true);
  });

  it.each(['reordered', 'omitted', 'missing-policy', 'missing-capability'] as const)(
    'rejects a %s shared actor trace without undo checkpoints',
    (mode) => {
      let state = actorOrderGame([observe], { order: 'seat-ascending', seats: swapped });
      state = decide(state, 'p1', 'inspect', ['p3']);
      state = decide(state, 'p2', 'inspect', ['p4']);
      const forged = clean(resolve(state).state);
      expect(validateGameState(forged).valid).toBe(true);
      if (mode === 'reordered') {
        forged.phaseResolution.effects.reverse();
        forged.phaseResolution.observationIds.reverse();
      }
      if (mode === 'omitted') {
        const omitted = forged.phaseResolution.effects.pop();
        forged.phaseResolution.observationIds.pop();
        forged.observations = forged.observations.filter(
          (observation: any) => observation.id !== omitted.observationId,
        );
      }
      if (mode === 'missing-policy') delete forged.scenario.phases[0].actorOrder;
      if (mode === 'missing-capability')
        forged.scenario.requiredCapabilities = forged.scenario.requiredCapabilities.filter(
          (capability: string) => capability !== 'phase-actor-order.v1',
        );
      const validation = validateGameState(forged);
      expect(validation.valid).toBe(false);
      expect(
        validation.issues.some(
          (issue) =>
            issue.code ===
            (mode === 'missing-capability' ? 'RESOLUTION_CAPABILITY' : 'RESOLUTION_EFFECT_ORDER'),
        ),
      ).toBe(true);
    },
  );

  it('rejects unknown policy values and treats nonsequential ordering as unsupported metadata', () => {
    const scenario: any = clone(actorOrderGame([observe], { order: 'seat-ascending' }).scenario);
    scenario.phases[0].actorOrder = 'id-ascending';
    expect(validateScenario(scenario).valid).toBe(false);
    scenario.phases[0].actorOrder = 'seat-ascending';
    scenario.phases[0].resolution = 'manual';
    const manual = validateScenario(scenario);
    expect(manual).toMatchObject({ valid: true, executable: false });
    expect(manual.issues.some((issue) => issue.code === 'ACTOR_ORDER_REQUIRES_SEQUENTIAL')).toBe(true);
    const voting: any = clone(votingGame().scenario);
    voting.requiredCapabilities.push('phase-actor-order.v1');
    voting.phases.find((phase: any) => phase.id === 'day').actorOrder = 'seat-ascending';
    expect(
      validateScenario(voting).issues.some((issue) => issue.code === 'ACTOR_ORDER_REQUIRES_SEQUENTIAL'),
    ).toBe(true);
  });

  it('keeps preview and command nonexecutable for imported voting plus actor-order metadata', () => {
    const state = votingGame(4, undefined, (scenario) => ({
      ...scenario,
      requiredCapabilities: [...scenario.requiredCapabilities, 'phase-actor-order.v1'],
      phases: scenario.phases.map((phase) =>
        phase.id === 'day' ? { ...phase, resolution: 'sequential', actorOrder: 'seat-ascending' } : phase,
      ),
    }));
    const before = clone(state);
    const preview = resolvePhasePreview(state);
    expect(preview.status).toBe('needs-ruling');
    expect(preview.issues.some((issue) => issue.code === 'ACTOR_ORDER_REQUIRES_SEQUENTIAL')).toBe(true);
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' }))).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'ACTOR_ORDER_REQUIRES_SEQUENTIAL' }],
    });
    expect(state).toEqual(before);
  });

  it('refuses malformed seat coverage instead of falling back to actor IDs', () => {
    let state = actorOrderGame([observe], { order: 'seat-ascending' });
    state = decide(state, 'p1', 'inspect', ['p3']);
    state = decide(state, 'p2', 'inspect', ['p4']);
    const forged = clean(resolve(state).state);
    forged.seats = forged.seats.filter((seat: any) => seat.playerId !== 'p2');
    expect(() => validateGameState(forged)).not.toThrow();
    expect(validateGameState(forged).valid).toBe(false);
  });

  it('executes one independent action for each of one hundred ordered role copies', () => {
    let state = actorOrderGame([observe], {
      order: 'seat-descending',
      count: 100,
      allocation: Array.from({ length: 100 }, () => 'role-inspect'),
      historyPolicy: 'budgeted-v1',
    });
    for (let index = 1; index <= 100; index += 1)
      state = decide(state, `p${index}`, 'inspect', [index === 100 ? 'p1' : 'p100']);
    state = resolve(state).state;
    expect(state.observations).toHaveLength(100);
    expect(state.observations[0]!.playerId).toBe('p100');
    expect(state.observations.at(-1)!.playerId).toBe('p1');
    expect(state.resources.reduce((sum, resource) => sum + resource.uses, 0)).toBe(100);
    expect(validateGameState(state).valid).toBe(true);
  });

  it('keeps the effect budget global across all actors and discards earlier computed changes', () => {
    const mass: AbilitySpec = {
      id: 'mass',
      effects: Array.from(
        { length: 100 },
        () => ({ kind: 'observe', observation: 'team', target: 'selected' }) as const,
      ),
      maxUses: 1,
    };
    let state = actorOrderGame([mass], {
      order: 'seat-ascending',
      count: 21,
      allocation: Array.from({ length: 21 }, () => 'role-mass'),
      historyPolicy: 'budgeted-v1',
    });
    for (let index = 1; index <= 21; index += 1)
      state = decide(state, `p${index}`, 'mass', [index === 21 ? 'p1' : 'p21']);
    const before = clone(state);
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' }))).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'RESOLUTION_EFFECT_LIMIT' }],
    });
    expect(state).toEqual(before);
    expect(state.observations).toEqual([]);
    expect(state.resources.every((resource) => resource.uses === 0)).toBe(true);
  });
});
