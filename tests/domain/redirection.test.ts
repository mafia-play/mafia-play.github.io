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
import { decide, dslGame, type AbilitySpec } from './sequential-fixtures';
import {
  redirectDefinition as redirect,
  redirectInstaller as installer,
  redirectionGame as game,
} from './redirection-fixtures';
const attack = (id = 'attack', change: Partial<AbilitySpec> = {}): AbilitySpec => ({
  id,
  effects: [{ kind: 'eliminate', target: 'selected' }],
  ...change,
});
const inspect = (id = 'inspect', change: Partial<AbilitySpec> = {}): AbilitySpec => ({
  id,
  effects: [{ kind: 'observe', observation: 'team', target: 'selected' }],
  ...change,
});
const resolve = (state: GameState) => run(state, { type: 'resolve-phase' });
const uses = (state: GameState, playerId: string, abilityId: string) =>
  state.resources.find((resource) => resource.playerId === playerId && resource.abilityId === abilityId)!
    .uses;
const status = (state: GameState, id: string) => state.players.find((player) => player.id === id)!.status;
const clean = (state: GameState): any => ({ ...clone(state), undoStack: [], redoStack: [] });
function prepared(): GameState {
  let state = game([installer(), attack()]);
  state = decide(state, 'p1', 'route', ['p6', 'p7']);
  return decide(state, 'p2', 'attack', ['p6']);
}

describe('explicit ordered redirect endpoints', () => {
  it('routes one frozen vector while retaining declaration, history and public privacy', () => {
    const base = prepared();
    const before = clone(base);
    const publicBefore = projectPublicGame(base);
    expect(resolvePhasePreview(base).status).toBe('ready');
    expect(base).toEqual(before);
    const result = resolve(base);
    expect(status(result.state, 'p6')).toBe('alive');
    expect(status(result.state, 'p7')).toBe('eliminated');
    expect(result.state.phaseResolution!.effects.map((effect) => effect.effectKind)).toEqual([
      'redirect',
      'routing',
      'eliminate',
    ]);
    const [installed, routed, eliminated] = result.state.phaseResolution!.effects;
    expect(installed).toMatchObject({
      targetId: 'p6',
      beforeValue: 'p6',
      afterValue: 'p7',
      status: 'applied',
    });
    expect(routed).toMatchObject({
      declaredTargets: ['p6'],
      effectiveTargets: ['p7'],
      routingSteps: [{ targetIndex: 0, effectId: installed!.id, fromPlayerId: 'p6', toPlayerId: 'p7' }],
    });
    expect(eliminated).toMatchObject({ targetId: 'p7', declaredTargets: ['p6'] });
    expect(
      result.state.resources.find((resource) => resource.playerId === 'p2')!.targetHistory[0]!.playerIds,
    ).toEqual(['p6']);
    expect(projectPublicGame(result.state)).toEqual(publicBefore);
    expect(JSON.stringify(projectPublicGame(result.state))).not.toMatch(/routing|redirect|SECRET_/);
    expect(replayGame(base, [result.event])).toEqual({ valid: true, state: result.state });
  });

  it('uses explicit reversed selected indices rather than assuming list meaning', () => {
    let state = game([
      installer('route', { from: { kind: 'selected', index: 1 }, to: { kind: 'selected', index: 0 } }),
      attack(),
    ]);
    state = decide(state, 'p1', 'route', ['p7', 'p6']);
    state = decide(state, 'p2', 'attack', ['p6']);
    state = resolve(state).state;
    expect(status(state, 'p6')).toBe('alive');
    expect(status(state, 'p7')).toBe('eliminated');
  });

  it('binds the installer actor explicitly and leaves actor recipients fixed in a mixed intent', () => {
    let state = game([
      installer('route', { from: { kind: 'actor' }, to: { kind: 'selected', index: 0 } }, { min: 1, max: 1 }),
      {
        id: 'mixed',
        effects: [
          { kind: 'change-team', target: 'actor', teamId: 'opposition' },
          { kind: 'eliminate', target: 'selected' },
        ],
      },
    ]);
    state = decide(state, 'p1', 'route', ['p7']);
    state = decide(state, 'p2', 'mixed', ['p1']);
    state = resolve(state).state;
    expect(state.players.find((player) => player.id === 'p2')!.teamId).toBe('opposition');
    expect(status(state, 'p1')).toBe('alive');
    expect(status(state, 'p7')).toBe('eliminated');
    expect(state.phaseResolution!.effects.slice(2).map((effect) => effect.targetId)).toEqual(['p2', 'p7']);
  });

  it('treats equal endpoint bindings as a no-op instead of a cycle or successful use', () => {
    let state = game([
      installer('route', { from: { kind: 'actor' }, to: { kind: 'actor' } }, { min: 0, max: 0 }),
      attack(),
    ]);
    state = decide(state, 'p1', 'route', []);
    state = decide(state, 'p2', 'attack', ['p1']);
    state = resolve(state).state;
    expect(state.phaseResolution!.effects[0]).toMatchObject({
      status: 'no-op',
      beforeValue: 'p1',
      afterValue: 'p1',
    });
    expect(state.phaseResolution!.effects.some((effect) => effect.effectKind === 'routing')).toBe(false);
    expect(uses(state, 'p1', 'route')).toBe(0);
    expect(status(state, 'p1')).toBe('eliminated');
  });

  it('applies only to the declared ability IDs', () => {
    let state = game([installer('route', { abilityIds: ['inspect'] }), inspect(), attack()]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'inspect', ['p6']);
    state = decide(state, 'p3', 'attack', ['p6']);
    state = resolve(state).state;
    expect(state.observations[0]!.subjectPlayerId).toBe('p7');
    expect(status(state, 'p6')).toBe('eliminated');
    expect(status(state, 'p7')).toBe('alive');
    expect(state.phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing')).toHaveLength(
      1,
    );
  });
});

describe('routing applicability, reservation and charging', () => {
  it('does not route or spend when the original target fails its normal resolution check', () => {
    let state = game([
      installer('route', { limit: 'one-intent', abilityIds: ['invalid', 'later'] }),
      attack('early'),
      attack('invalid'),
      {
        id: 'revive',
        effects: [{ kind: 'revive', target: 'selected' }],
        targets: { statuses: ['eliminated'], recheck: 'resolution' },
      },
      attack('later'),
    ]);
    state = decide(state, 'p1', 'route', ['p7', 'p8']);
    state = decide(state, 'p2', 'early', ['p7']);
    state = decide(state, 'p3', 'invalid', ['p7']);
    state = decide(state, 'p4', 'revive', ['p7']);
    state = decide(state, 'p5', 'later', ['p7']);
    state = resolve(state).state;
    expect(status(state, 'p7')).toBe('alive');
    expect(status(state, 'p8')).toBe('eliminated');
    expect(
      state
        .phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing')
        .map((effect) => effect.intentId),
    ).toEqual(['intent:1:p5:later']);
  });

  it('does not spend when an incoming ability becomes exhausted before resolution', () => {
    let state = game([
      installer('route', { limit: 'one-intent' }),
      attack('exhausted', { maxUses: 1, consumeOn: 'attempt' }),
      attack('later'),
    ]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'exhausted', ['p6']);
    state = decide(state, 'p3', 'later', ['p6']);
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'resource-change',
      issueCodes: [],
      reason: 'Synthetic prior resource correction',
      effects: [{ kind: 'set-uses', playerId: 'p2', abilityId: 'exhausted', uses: 1 }],
      resolvesPhase: false,
    }).state;
    state = resolve(state).state;
    expect(status(state, 'p6')).toBe('alive');
    expect(status(state, 'p7')).toBe('eliminated');
    expect(
      state
        .phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing')
        .map((effect) => effect.intentId),
    ).toEqual(['intent:1:p3:later']);
  });

  it('keeps declared-repeat history and expires installed mappings after phase advance', () => {
    let state = game([installer(), inspect('inspect', { targets: { repeat: 'never' } })]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'inspect', ['p6']);
    state = resolve(state).state;
    expect(state.observations[0]!.subjectPlayerId).toBe('p7');
    state = run(state, { type: 'announce-phase-result', text: 'Synthetic phase complete.' }).state;
    state = run(state, { type: 'advance-phase', nextPhaseId: 'day' }).state;
    state = resolve(state).state;
    state = run(state, { type: 'advance-phase', nextPhaseId: 'night' }).state;
    state = decide(state, 'p1', 'route', [], 'pass');
    state = decide(state, 'p2', 'inspect', ['p7']);
    state = resolve(state).state;
    expect(state.observations.at(-1)!.subjectPlayerId).toBe('p7');
    expect(
      state.resources
        .find((resource) => resource.playerId === 'p2')!
        .targetHistory.map((entry) => entry.playerIds),
    ).toEqual([['p6'], ['p7']]);
    expect(state.phaseResolution!.effects.some((effect) => effect.effectKind === 'routing')).toBe(false);
  });
  it('does not spend a one-intent guard on a passed or actor-only intent', () => {
    let state = game([
      installer('route', { limit: 'one-intent' }),
      attack('passed'),
      {
        id: 'actorOnly',
        effects: [{ kind: 'change-team', target: 'actor', teamId: 'opposition' }],
      },
      attack('last'),
    ]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'passed', [], 'pass');
    state = decide(state, 'p3', 'actorOnly', ['p6']);
    state = decide(state, 'p4', 'last', ['p6']);
    state = resolve(state).state;
    expect(status(state, 'p6')).toBe('alive');
    expect(status(state, 'p7')).toBe('eliminated');
    expect(
      state
        .phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing')
        .map((effect) => effect.intentId),
    ).toEqual(['intent:1:p4:last']);
  });

  it('reserves one mapping for every repeated slot of one intent, then spends it once', () => {
    let state = game([
      installer('route', { limit: 'one-intent' }),
      attack('double', { targets: { min: 2, max: 2, unique: false } }),
      attack('next'),
    ]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'double', ['p6', 'p6']);
    state = decide(state, 'p3', 'next', ['p6']);
    state = resolve(state).state;
    const routing = state.phaseResolution!.effects.find((effect) => effect.effectKind === 'routing')!;
    expect(routing.effectiveTargets).toEqual(['p7', 'p7']);
    expect(routing.routingSteps!.map((step) => step.targetIndex)).toEqual([0, 1]);
    expect(new Set(routing.routingSteps!.map((step) => step.effectId)).size).toBe(1);
    expect(status(state, 'p6')).toBe('eliminated');
    expect(status(state, 'p7')).toBe('eliminated');
    expect(state.phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing')).toHaveLength(
      1,
    );
  });

  it.each(['submission', 'attempt', 'success'] as const)(
    'spends routing attempt but keeps %s resource semantics on an invalid self destination',
    (consumeOn) => {
      let state = game([
        installer('route', { limit: 'one-intent' }),
        attack('first', { consumeOn, maxUses: 1, targets: { recheck: 'submission' } }),
        attack('next'),
      ]);
      state = decide(state, 'p1', 'route', ['p6', 'p2']);
      state = decide(state, 'p2', 'first', ['p6']);
      state = decide(state, 'p3', 'next', ['p6']);
      state = resolve(state).state;
      expect(uses(state, 'p2', 'first')).toBe(consumeOn === 'success' ? 0 : 1);
      expect(status(state, 'p2')).toBe('alive');
      expect(status(state, 'p6')).toBe('eliminated');
      expect(state.phaseResolution!.effects[2]).toMatchObject({
        effectKind: 'intent',
        status: 'invalid',
        explanationKey: 'engine.redirect_target_invalid',
      });
    },
  );

  it('invalidates a whole unique multi-target vector when routing merges recipients', () => {
    let state = game([installer(), attack('double', { targets: { min: 2, max: 2, unique: true } })]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'double', ['p6', 'p7']);
    state = resolve(state).state;
    expect(status(state, 'p6')).toBe('alive');
    expect(status(state, 'p7')).toBe('alive');
    expect(state.phaseResolution!.effects.map((effect) => effect.effectKind)).toEqual([
      'redirect',
      'routing',
      'intent',
    ]);
    expect(uses(state, 'p2', 'double')).toBe(0);
  });

  it.each(['team', 'status', 'right'] as const)(
    'checks changed destination %s even for submission-only eligibility',
    (kind) => {
      let state = game([
        installer('route', {}, { recheck: 'submission' }),
        attack('attack', { consumeOn: 'attempt', targets: { recheck: 'submission', teams: ['town'] } }),
      ]);
      state = decide(state, 'p1', 'route', ['p6', 'p7']);
      state = decide(state, 'p2', 'attack', ['p6']);
      state = run(state, {
        type: 'record-manual-ruling',
        rulingId: 'destination-change',
        issueCodes: [],
        reason: 'Synthetic destination change',
        resolvesPhase: false,
        effects:
          kind === 'team'
            ? [{ kind: 'set-team', playerId: 'p7', teamId: 'opposition' }]
            : kind === 'status'
              ? [{ kind: 'set-status', playerId: 'p7', status: 'eliminated' }]
              : [
                  {
                    kind: 'set-rights',
                    playerId: 'p7',
                    rights: { mayAct: true, mayVote: true, maySpeak: true, mayBeTargeted: false },
                  },
                ],
      }).state;
      const result = executeCommand(state, envelope(state, { type: 'resolve-phase' }));
      expect(result.status).toBe('accepted');
      if (result.status !== 'accepted') throw new Error('Synthetic routing refused');
      expect(result.warnings).toContainEqual(
        expect.objectContaining({
          code: 'REDIRECT_TARGET_INVALID',
          params: { cause: kind === 'team' ? 'TARGET_TEAM' : 'TARGET_STATUS' },
        }),
      );
      expect(status(result.nextState, 'p6')).toBe('alive');
      expect(uses(result.nextState, 'p2', 'attack')).toBe(1);
    },
  );

  it('keeps an installer intent wholly exempt, including its selected protection effects', () => {
    let state = game([
      installer('first'),
      {
        id: 'second',
        targets: { min: 2, max: 2 },
        effects: [
          redirect(),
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
      attack(),
    ]);
    state = decide(state, 'p1', 'first', ['p6', 'p7']);
    state = decide(state, 'p2', 'second', ['p6', 'p8']);
    state = decide(state, 'p3', 'attack', ['p6']);
    state = resolve(state).state;
    expect(
      state
        .phaseResolution!.effects.filter((effect) => effect.effectKind === 'protect')
        .map((effect) => effect.targetId),
    ).toEqual(['p6', 'p8']);
    expect(
      state
        .phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing')
        .map((effect) => effect.intentId),
    ).toEqual(['intent:1:p3:attack']);
    expect(status(state, 'p7')).toBe('eliminated');
  });
});

describe('guard interaction and declared sequential order', () => {
  it.each([false, true])(
    'handles installer blocking before versus after installation, block first: %s',
    (blockedFirst) => {
      let state = game(
        [
          installer(),
          {
            id: 'block',
            effects: [{ kind: 'block', target: 'selected', abilityIds: null, duration: 'phase' }],
          },
          attack(),
        ],
        {
          configure: (scenario) => ({
            ...scenario,
            phases: scenario.phases.map((phase) =>
              phase.id === 'night' && blockedFirst
                ? { ...phase, effectOrder: ['block', 'route', 'attack'] }
                : phase,
            ),
          }),
        },
      );
      state = decide(state, 'p1', 'route', ['p6', 'p7']);
      state = decide(state, 'p2', 'block', ['p1']);
      state = decide(state, 'p3', 'attack', ['p6']);
      state = resolve(state).state;
      expect(status(state, 'p6')).toBe(blockedFirst ? 'eliminated' : 'alive');
      expect(status(state, 'p7')).toBe(blockedFirst ? 'alive' : 'eliminated');
    },
  );

  it('can install after an explicit earlier revival of its creator', () => {
    let state = game([
      attack('early'),
      {
        id: 'revive',
        effects: [{ kind: 'revive', target: 'selected' }],
        targets: { statuses: ['eliminated'], recheck: 'resolution' },
      },
      installer(),
      attack('later'),
    ]);
    state = decide(state, 'p1', 'early', ['p3']);
    state = decide(state, 'p2', 'revive', ['p3']);
    state = decide(state, 'p3', 'route', ['p6', 'p7']);
    state = decide(state, 'p4', 'later', ['p6']);
    const result = resolve(state);
    expect(status(result.state, 'p3')).toBe('alive');
    expect(status(result.state, 'p6')).toBe('alive');
    expect(status(result.state, 'p7')).toBe('eliminated');
    expect(replayGame(state, [result.event])).toEqual({ valid: true, state: result.state });
  });
  it('routes protection recipients and evaluates protection on the final destination', () => {
    let state = game([
      installer(),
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
      attack(),
    ]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'shield', ['p6']);
    state = decide(state, 'p3', 'attack', ['p6']);
    state = resolve(state).state;
    expect(state.phaseResolution!.effects.find((effect) => effect.effectKind === 'protect')!.targetId).toBe(
      'p7',
    );
    expect(state.phaseResolution!.effects.at(-1)).toMatchObject({
      targetId: 'p7',
      status: 'blocked',
      explanationKey: 'engine.effect_protected',
    });
    expect(status(state, 'p6')).toBe('alive');
    expect(status(state, 'p7')).toBe('alive');
  });

  it('routes block recipients while keeping each actor identity and ability ownership', () => {
    let state = game([
      installer('route', { abilityIds: ['block'] }),
      { id: 'block', effects: [{ kind: 'block', target: 'selected', abilityIds: null, duration: 'phase' }] },
      inspect('left'),
      inspect('right'),
    ]);
    state = decide(state, 'p1', 'route', ['p3', 'p4']);
    state = decide(state, 'p2', 'block', ['p3']);
    state = decide(state, 'p3', 'left', ['p6']);
    state = decide(state, 'p4', 'right', ['p6']);
    state = resolve(state).state;
    expect(state.phaseResolution!.effects.find((effect) => effect.effectKind === 'block')!.targetId).toBe(
      'p4',
    );
    expect(state.observations.map((observation) => observation.playerId)).toEqual(['p3']);
    expect(state.phaseResolution!.effects.at(-1)).toMatchObject({
      effectKind: 'intent',
      explanationKey: 'engine.intent_blocked',
    });
  });

  it('does not spend a mapping on an actor blocked before routing', () => {
    let state = game([
      installer('route', { limit: 'one-intent' }),
      { id: 'block', effects: [{ kind: 'block', target: 'selected', abilityIds: null, duration: 'phase' }] },
      attack('blocked'),
      attack('next'),
    ]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'block', ['p3']);
    state = decide(state, 'p3', 'blocked', ['p6']);
    state = decide(state, 'p4', 'next', ['p6']);
    state = resolve(state).state;
    expect(status(state, 'p6')).toBe('alive');
    expect(status(state, 'p7')).toBe('eliminated');
    expect(
      state
        .phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing')
        .map((effect) => effect.intentId),
    ).toEqual(['intent:1:p4:next']);
  });

  it.each([false, true])(
    'checks installer eligibility at execution, creator killed first: %s',
    (killedFirst) => {
      let state = game([installer(), attack('creatorDeath'), attack()], {
        configure: (scenario) => ({
          ...scenario,
          phases: scenario.phases.map((phase) =>
            phase.id === 'night' && killedFirst
              ? { ...phase, effectOrder: ['creatorDeath', 'route', 'attack'] }
              : phase,
          ),
        }),
      });
      state = decide(state, 'p1', 'route', ['p6', 'p7']);
      state = decide(state, 'p2', 'creatorDeath', ['p1']);
      state = decide(state, 'p3', 'attack', ['p6']);
      state = resolve(state).state;
      expect(status(state, 'p6')).toBe(killedFirst ? 'eliminated' : 'alive');
      expect(status(state, 'p7')).toBe(killedFirst ? 'alive' : 'eliminated');
      expect(uses(state, 'p1', 'route')).toBe(killedFirst ? 0 : 1);
    },
  );

  it.each(['one-intent', 'all-intents'] as const)(
    'uses the earliest matching %s mapping before later mappings',
    (limit) => {
      let state = game([installer('first', { limit }), installer('second'), attack('left'), attack('right')]);
      state = decide(state, 'p1', 'first', ['p6', 'p7']);
      state = decide(state, 'p2', 'second', ['p6', 'p8']);
      state = decide(state, 'p3', 'left', ['p6']);
      state = decide(state, 'p4', 'right', ['p6']);
      state = resolve(state).state;
      const routes = state.phaseResolution!.effects.filter((effect) => effect.effectKind === 'routing');
      expect(routes.map((effect) => effect.effectiveTargets)).toEqual([
        ['p7'],
        [limit === 'one-intent' ? 'p8' : 'p7'],
      ]);
      expect(status(state, 'p6')).toBe('alive');
      expect(status(state, 'p8')).toBe(limit === 'one-intent' ? 'eliminated' : 'alive');
    },
  );
});

describe('chaining, cycles and bounded atomic failure', () => {
  it.each(['single-hop', 'follow'] as const)('uses the chosen mapping %s continuation policy', (chaining) => {
    let state = game([
      installer('first', { chaining }),
      installer('second', { chaining: 'follow' }),
      attack(),
    ]);
    state = decide(state, 'p1', 'first', ['p6', 'p7']);
    state = decide(state, 'p2', 'second', ['p7', 'p8']);
    state = decide(state, 'p3', 'attack', ['p6']);
    state = resolve(state).state;
    const route = state.phaseResolution!.effects.find((effect) => effect.effectKind === 'routing')!;
    expect(route.effectiveTargets).toEqual([chaining === 'follow' ? 'p8' : 'p7']);
    expect(route.routingSteps).toHaveLength(chaining === 'follow' ? 2 : 1);
  });

  it.each(['single-hop', 'follow'] as const)(
    'refuses a continued cycle even when its final mapping is %s',
    (chaining) => {
      let state = game([
        installer('first', { chaining: 'follow' }),
        installer('second', { chaining }),
        attack(),
      ]);
      state = decide(state, 'p1', 'first', ['p6', 'p7']);
      state = decide(state, 'p2', 'second', ['p7', 'p6']);
      state = decide(state, 'p3', 'attack', ['p6']);
      const before = clone(state);
      expect(executeCommand(state, envelope(state, { type: 'resolve-phase' }))).toMatchObject({
        status: 'needs-ruling',
        issues: [{ code: 'REDIRECT_CYCLE' }],
      });
      expect(state).toEqual(before);
    },
  );

  it('refuses more than sixteen hops without committing earlier installed guards', () => {
    const specs = [
      ...Array.from({ length: 17 }, (_, index) => installer(`route${index}`, { chaining: 'follow' })),
      attack(),
    ];
    let state = game(specs, { count: 40 });
    for (let index = 0; index < 17; index += 1)
      state = decide(state, `p${index + 1}`, `route${index}`, [`p${index + 21}`, `p${index + 22}`]);
    state = decide(state, 'p18', 'attack', ['p21']);
    const before = clone(state);
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' }))).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'REDIRECT_HOP_LIMIT' }],
    });
    expect(state).toEqual(before);
  });

  it('bounds total routing steps across intents and discards earlier computed effects', () => {
    let state = game([
      installer(),
      attack('left', { targets: { min: 1100, max: 1100, unique: false } }),
      attack('right', { targets: { min: 1100, max: 1100, unique: false } }),
    ]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(
      state,
      'p2',
      'left',
      Array.from({ length: 1100 }, () => 'p6'),
    );
    state = decide(
      state,
      'p3',
      'right',
      Array.from({ length: 1100 }, () => 'p6'),
    );
    const before = clone(state);
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' }))).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'REDIRECT_STEP_LIMIT' }],
    });
    expect(state).toEqual(before);
  });
});

describe('redirect import and private proof validation', () => {
  it.each([
    'actor_cannot_act',
    'ability_exhausted',
    'self_target_forbidden',
    'target_status',
    'target_team',
  ] as const)('rejects a forged %s excuse for omitting a matched routing proof', (code) => {
    const state = clean(resolve(prepared()).state);
    const routing = state.phaseResolution.effects[1];
    const skipped = {
      ...routing,
      effectKind: 'intent',
      effectiveTargets: [],
      status: code === 'actor_cannot_act' || code === 'ability_exhausted' ? 'blocked' : 'invalid',
      explanationKey: `engine.${code}`,
    };
    delete skipped.routingSteps;
    state.phaseResolution.effects = [state.phaseResolution.effects[0], skipped];
    state.players.find((player: any) => player.id === 'p7').status = 'alive';
    state.resources.find(
      (resource: any) => resource.playerId === 'p2' && resource.abilityId === 'attack',
    ).uses = 0;
    const validation = validateGameState(state);
    expect(validation.valid).toBe(false);
    expect(validation.issues.some((issue) => issue.code === 'RESOLUTION_ROUTING_PROOF')).toBe(true);
  });

  it('rejects a fabricated invalid-destination result when the routed vector is eligible', () => {
    const state = clean(resolve(prepared()).state);
    const effect = state.phaseResolution.effects[2];
    state.phaseResolution.effects[2] = {
      ...effect,
      effectKind: 'intent',
      effectIndex: null,
      targetId: null,
      beforeValue: null,
      afterValue: null,
      effectiveTargets: [],
      status: 'invalid',
      explanationKey: 'engine.redirect_target_invalid',
    };
    state.players.find((player: any) => player.id === 'p7').status = 'alive';
    state.resources.find(
      (resource: any) => resource.playerId === 'p2' && resource.abilityId === 'attack',
    ).uses = 0;
    expect(validateGameState(state).issues.some((issue) => issue.code === 'RESOLUTION_ROUTING_PROOF')).toBe(
      true,
    );
  });

  it('preserves a valid skipped dead actor after a later reasoned revival', () => {
    let state = game([installer(), attack('early'), attack('skipped')]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'early', ['p3']);
    state = decide(state, 'p3', 'skipped', ['p6']);
    const base = state;
    const resolved = resolve(state);
    const corrected = run(resolved.state, {
      type: 'record-correction',
      rulingId: 'revive-after-result',
      issueCodes: [],
      reason: 'Synthetic later revival preserves the earlier skipped action',
      effects: [{ kind: 'set-status', playerId: 'p3', status: 'alive' }],
    });
    expect(validateGameState(clean(corrected.state)).valid).toBe(true);
    expect(replayGame(base, [resolved.event, corrected.event])).toEqual({
      valid: true,
      state: corrected.state,
    });
  });

  it('preserves valid exhaustion after a later reasoned resource correction', () => {
    let state = game([installer(), attack('exhausted', { maxUses: 1, consumeOn: 'attempt' })]);
    state = decide(state, 'p1', 'route', ['p6', 'p7']);
    state = decide(state, 'p2', 'exhausted', ['p6']);
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'prior-use',
      issueCodes: [],
      reason: 'Synthetic prior resource use',
      effects: [{ kind: 'set-uses', playerId: 'p2', abilityId: 'exhausted', uses: 1 }],
      resolvesPhase: false,
    }).state;
    const base = state;
    const resolved = resolve(state);
    const corrected = run(resolved.state, {
      type: 'record-correction',
      rulingId: 'resource-after-result',
      issueCodes: [],
      reason: 'Synthetic later resource correction preserves earlier exhaustion',
      effects: [{ kind: 'set-uses', playerId: 'p2', abilityId: 'exhausted', uses: 0 }],
    });
    expect(validateGameState(clean(corrected.state)).valid).toBe(true);
    expect(replayGame(base, [resolved.event, corrected.event])).toEqual({
      valid: true,
      state: corrected.state,
    });
  });
  it('requires every chain step and preserves slot order in the proof', () => {
    let state = game([
      installer('first', { chaining: 'follow' }),
      installer('second'),
      attack('double', { targets: { min: 2, max: 2, unique: false } }),
    ]);
    state = decide(state, 'p1', 'first', ['p6', 'p7']);
    state = decide(state, 'p2', 'second', ['p7', 'p8']);
    state = decide(state, 'p3', 'double', ['p6', 'p6']);
    const resolved = resolve(state).state;
    for (const mode of ['omitted', 'reordered'] as const) {
      const forged = clean(resolved);
      const routing = forged.phaseResolution.effects.find((effect: any) => effect.effectKind === 'routing');
      expect(routing.routingSteps).toHaveLength(4);
      if (mode === 'omitted') routing.routingSteps.splice(1, 1);
      else
        [routing.routingSteps[0], routing.routingSteps[2]] = [
          routing.routingSteps[2],
          routing.routingSteps[0],
        ];
      expect(
        validateGameState(forged).issues.some((issue) => issue.code === 'RESOLUTION_ROUTING_PROOF'),
      ).toBe(true);
    }
  });
  it.each(['missing', 'foreign', 'slot', 'destination', 'vector', 'late-record', 'endpoint'] as const)(
    'rejects forged %s routing evidence without undo checkpoints',
    (kind) => {
      const state = clean(resolve(prepared()).state);
      expect(validateGameState(state).valid).toBe(true);
      const [guard, routing, effect] = state.phaseResolution.effects;
      if (kind === 'missing') state.phaseResolution.effects.splice(1, 1);
      if (kind === 'foreign') routing.routingSteps[0].effectId = effect.id;
      if (kind === 'slot') routing.routingSteps[0].targetIndex = 1;
      if (kind === 'destination') routing.routingSteps[0].toPlayerId = 'p8';
      if (kind === 'vector') {
        routing.effectiveTargets = ['p8'];
        effect.targetId = 'p8';
        effect.effectiveTargets = ['p8'];
      }
      if (kind === 'late-record') state.phaseResolution.effects = [guard, effect, routing];
      if (kind === 'endpoint') {
        guard.beforeValue = 'p5';
        guard.targetId = 'p5';
        guard.effectiveTargets = ['p5'];
      }
      const validation = validateGameState(state);
      expect(validation.valid).toBe(false);
      expect(validation.issues.some((issue) => issue.code === 'RESOLUTION_ROUTING_PROOF')).toBe(true);
    },
  );

  it.each(['index', 'fraction', 'unknown ability', 'empty scope', 'chaining', 'missing field'] as const)(
    'refuses an invalid %s redirect definition',
    (kind) => {
      const scenario: any = clone(prepared().scenario);
      const effect = scenario.roles[0].abilities[0].effects[0];
      if (kind === 'index') effect.to.index = 2;
      if (kind === 'fraction') effect.to.index = 0.5;
      if (kind === 'unknown ability') effect.abilityIds = ['missing'];
      if (kind === 'empty scope') effect.abilityIds = [];
      if (kind === 'chaining') effect.chaining = 'unbounded';
      if (kind === 'missing field') delete effect.limit;
      expect(validateScenario(scenario).valid).toBe(false);
    },
  );

  it('requires an explicit redirect capability before any automatic resolution', () => {
    let state = dslGame([installer(), attack()]);
    expect(validateScenario(state.scenario)).toMatchObject({ valid: true, executable: false });
    state = decide(state, 'p1', 'route', ['p3', 'p4']);
    state = decide(state, 'p2', 'attack', ['p3']);
    const before = clone(state);
    expect(executeCommand(state, envelope(state, { type: 'resolve-phase' }))).toMatchObject({
      status: 'needs-ruling',
    });
    expect(state).toEqual(before);
  });
});
