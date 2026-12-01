import { describe, expect, it } from 'vitest';
import {
  evaluateWin,
  executeCommand,
  projectPublicGame,
  replayGame,
  validateEvent,
  validateGameState,
  validateScenario,
} from '../../src/domain';
import type { GameOutcome, GameState } from '../../src/domain';
import { clone, envelope, run } from './fixtures';
import { individualGame, individualRule } from './individual-winner-fixtures';

const selector = (
  roleIds: readonly string[] | null = null,
  teamIds: readonly string[] | null = null,
  statuses: ('alive' | 'eliminated' | 'inactive')[] = ['alive'],
) => ({ roleIds, teamIds, statuses });
function outcome(state: GameState): GameOutcome {
  const result = evaluateWin(state);
  expect(result.status).toBe('resolved');
  if (result.status !== 'resolved') throw new Error('TEST_ONLY win was not resolved');
  return result.outcome;
}

describe('explicit individual recipients', () => {
  it('selects individuals without requiring or inventing a team winner', () => {
    const state = individualGame([individualRule({ winnerPlayers: selector(['observer'], ['town']) })]);
    const before = clone(state),
      publicBefore = projectPublicGame(state);
    expect(evaluateWin(state)).toEqual({
      status: 'resolved',
      outcome: {
        kind: 'winners',
        winnerTeamIds: [],
        winnerPlayerIds: ['p1'],
        basis: 'rule',
        reason: 'rules:TEST_ONLY_PERSONAL_WIN',
        ruleRefs: ['TEST_ONLY_PRIVATE_SOURCE'],
      },
    });
    expect(state).toEqual(before);
    expect(projectPublicGame(state)).toEqual(publicBefore);
    expect(projectPublicGame(state).outcome).toBeNull();
  });

  it('sorts unique player IDs independently of player array or numeric name order', () => {
    const state = individualGame([individualRule()], 12);
    expect(outcome(state).winnerPlayerIds).toEqual([
      'p1',
      'p10',
      'p11',
      'p12',
      'p2',
      'p3',
      'p4',
      'p5',
      'p6',
      'p7',
      'p8',
      'p9',
    ]);
  });

  it('keeps explicit player selection separate from membership of a winning team', () => {
    const state = individualGame([
      individualRule({ winnerTeamIds: ['town'], winnerPlayers: selector(['ordinary']) }),
    ]);
    expect(outcome(state)).toMatchObject({ winnerTeamIds: ['town'], winnerPlayerIds: ['p2', 'p3'] });
  });

  it('uses current role and team independently, retaining initial affiliations only as history', () => {
    let state = individualGame([individualRule({ winnerPlayers: selector(['opponent'], ['town']) })]);
    expect(evaluateWin(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'WINNER_PLAYERS_EMPTY' }],
    });
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_ROLE_CHANGE',
      issueCodes: [],
      reason: 'TEST_ONLY current role change without team change',
      effects: [{ kind: 'set-role', playerId: 'p2', roleId: 'opponent' }],
      resolvesPhase: false,
    }).state;
    expect(outcome(state).winnerPlayerIds).toEqual(['p2']);
    expect(state.players.find((player) => player.id === 'p2')).toMatchObject({
      initialRoleId: 'ordinary',
      roleId: 'opponent',
      teamId: 'town',
    });
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_TEAM_CHANGE',
      issueCodes: [],
      reason: 'TEST_ONLY current team change',
      effects: [{ kind: 'set-team', playerId: 'p2', teamId: 'opposition' }],
      resolvesPhase: false,
    }).state;
    expect(evaluateWin(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'WINNER_PLAYERS_EMPTY' }],
    });
  });

  it('selects exactly the declared life statuses without an alive or rights default', () => {
    let state = individualGame([
      individualRule({ winnerPlayers: selector(null, null, ['eliminated', 'inactive']) }),
    ]);
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_LIFE_RIGHTS',
      issueCodes: [],
      reason: 'TEST_ONLY explicit life and right values',
      effects: [
        { kind: 'set-status', playerId: 'p2', status: 'eliminated' },
        { kind: 'set-status', playerId: 'p3', status: 'inactive' },
        {
          kind: 'set-rights',
          playerId: 'p2',
          rights: { mayVote: false, mayAct: false, maySpeak: false, mayBeTargeted: false },
        },
      ],
      resolvesPhase: false,
    }).state;
    expect(outcome(state).winnerPlayerIds).toEqual(['p2', 'p3']);
  });

  it.each([{ winnerTeamIds: [] }, { winnerTeamIds: ['town'] }])(
    'requires a ruling for zero explicit recipients even with team winners $winnerTeamIds',
    ({ winnerTeamIds }) => {
      const state = individualGame([
        individualRule({ winnerTeamIds, winnerPlayers: selector(null, null, ['eliminated']) }),
      ]);
      const before = clone(state);
      expect(evaluateWin(state)).toMatchObject({
        status: 'needs-ruling',
        issues: [{ code: 'WINNER_PLAYERS_EMPTY', params: { ruleId: 'TEST_ONLY_PERSONAL_WIN' } }],
      });
      expect(state).toEqual(before);
    },
  );

  it('intersects role, team and status instead of treating them as alternatives', () => {
    let state = individualGame([
      individualRule({ winnerPlayers: selector(['ordinary'], ['town'], ['eliminated']) }),
    ]);
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_INTERSECTION',
      issueCodes: [],
      reason: 'TEST_ONLY one matching recipient',
      effects: [
        { kind: 'set-status', playerId: 'p1', status: 'eliminated' },
        { kind: 'set-status', playerId: 'p2', status: 'eliminated' },
        { kind: 'set-status', playerId: 'p3', status: 'eliminated' },
        { kind: 'set-team', playerId: 'p3', teamId: 'opposition' },
      ],
      resolvesPhase: false,
    }).state;
    expect(outcome(state).winnerPlayerIds).toEqual(['p2']);
  });
});

describe('priority, checkpoints and shared winners', () => {
  it('ignores zero-match selectors belonging to nonmatching or lower-priority rules', () => {
    const main = individualRule({ priority: 20, winnerPlayers: selector(['observer']) });
    const empty = individualRule({
      id: 'TEST_ONLY_LOWER_EMPTY',
      priority: 10,
      winnerPlayers: selector(null, null, ['eliminated']),
    });
    const falseRule = {
      ...empty,
      id: 'TEST_ONLY_FALSE_EMPTY',
      priority: 30,
      when: { op: 'literal', value: false } as const,
    };
    expect(outcome(individualGame([main, empty, falseRule])).winnerPlayerIds).toEqual(['p1']);
  });

  it('checks conflicting highest-priority rules before scanning individual selectors', () => {
    const state = individualGame([
      individualRule({ id: 'TEST_ONLY_FIRST', winnerPlayers: selector(['observer']) }),
      individualRule({ id: 'TEST_ONLY_CONFLICT_EMPTY', winnerPlayers: selector(null, null, ['eliminated']) }),
    ]);
    expect(evaluateWin(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'CONFLICTING_WIN_RULES' }],
    });
  });

  it('unions shared explicit teams and individuals while deduplicating overlapping selectors', () => {
    const rules = [
      individualRule({
        id: 'TEST_ONLY_A',
        winnerTeamIds: ['town'],
        winnerPlayers: selector(['ordinary']),
        allowShared: true,
        ruleRefs: ['TEST_ONLY_Z', 'TEST_ONLY_A'],
      }),
      individualRule({
        id: 'TEST_ONLY_B',
        winnerTeamIds: ['opposition'],
        winnerPlayers: selector(null, ['town']),
        allowShared: true,
        ruleRefs: ['TEST_ONLY_A'],
      }),
    ];
    expect(outcome(individualGame(rules))).toMatchObject({
      winnerTeamIds: ['opposition', 'town'],
      winnerPlayerIds: ['p1', 'p2', 'p3'],
      reason: 'rules:TEST_ONLY_A,TEST_ONLY_B',
      ruleRefs: ['TEST_ONLY_A', 'TEST_ONLY_Z'],
    });
  });

  it('does not mistake an already-unioned recipient for an empty selected rule', () => {
    const first = individualRule({
      id: 'TEST_ONLY_A',
      winnerPlayers: selector(['observer']),
      allowShared: true,
    });
    const second = { ...first, id: 'TEST_ONLY_B' };
    expect(outcome(individualGame([first, second])).winnerPlayerIds).toEqual(['p1']);
  });

  it('refuses one selected empty rule even when another shared rule already selected players', () => {
    const state = individualGame([
      individualRule({ id: 'TEST_ONLY_A', winnerPlayers: selector(['observer']), allowShared: true }),
      individualRule({
        id: 'TEST_ONLY_B_EMPTY',
        winnerTeamIds: ['town'],
        winnerPlayers: selector(null, null, ['eliminated']),
        allowShared: true,
      }),
    ]);
    expect(evaluateWin(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'WINNER_PLAYERS_EMPTY', params: { ruleId: 'TEST_ONLY_B_EMPTY' } }],
    });
  });

  it('evaluates only rules for the explicitly requested checkpoint and does not add triggers', () => {
    const rules = [
      individualRule({
        id: 'TEST_ONLY_PHASE',
        checkpoint: 'after-phase',
        winnerPlayers: selector(['observer']),
      }),
      individualRule({
        id: 'TEST_ONLY_ELIMINATION',
        checkpoint: 'after-elimination',
        winnerPlayers: selector(['opponent']),
      }),
    ];
    const state = individualGame(rules);
    expect(evaluateWin(state, 'manual')).toEqual({ status: 'ongoing' });
    expect(evaluateWin(state, 'after-phase')).toMatchObject({
      status: 'resolved',
      outcome: { winnerPlayerIds: ['p1'] },
    });
    expect(evaluateWin(state, 'after-elimination')).toMatchObject({
      status: 'resolved',
      outcome: { winnerPlayerIds: ['p4'] },
    });
    const phaseResult = evaluateWin(state, 'after-phase');
    if (phaseResult.status !== 'resolved') throw new Error('TEST_ONLY phase result missing');
    expect(
      executeCommand(state, envelope(state, { type: 'finish-game', outcome: phaseResult.outcome })),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'UNSUPPORTED_RULE_OUTCOME' }] });
    expect(state.lifecycle).toBe('active');
  });

  it('obeys an explicit resolved-phase predicate before permitting manual-checkpoint finish', () => {
    let state = individualGame([
      individualRule({ when: { op: 'phase-resolved', value: true }, winnerPlayers: selector(['observer']) }),
    ]);
    expect(evaluateWin(state)).toEqual({ status: 'ongoing' });
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_COMPLETE',
      issueCodes: [],
      reason: 'TEST_ONLY explicit phase completion',
      effects: [],
      resolvesPhase: true,
    }).state;
    const selected = outcome(state);
    state = run(state, { type: 'finish-game', outcome: selected }).state;
    expect(state.lifecycle).toBe('finished');
    expect(state.outcome!.winnerPlayerIds).toEqual(['p1']);
  });
});

describe('bounded selectors and compatible data', () => {
  it.each([
    'role',
    'team',
    'empty-roles',
    'empty-teams',
    'empty-status',
    'duplicate-role',
    'duplicate-team',
    'duplicate-status',
    'missing-filter',
    'active-code',
  ] as const)('rejects malformed or unknown %s selector data', (kind) => {
    const scenario: any = clone(individualGame().scenario);
    const filter = scenario.winRules[0].winnerPlayers;
    if (kind === 'role') filter.roleIds = ['TEST_ONLY_ABSENT'];
    if (kind === 'team') filter.teamIds = ['TEST_ONLY_ABSENT'];
    if (kind === 'empty-roles') filter.roleIds = [];
    if (kind === 'empty-teams') filter.teamIds = [];
    if (kind === 'empty-status') filter.statuses = [];
    if (kind === 'duplicate-role') filter.roleIds = ['observer', 'observer'];
    if (kind === 'duplicate-team') filter.teamIds = ['town', 'town'];
    if (kind === 'duplicate-status') filter.statuses = ['alive', 'alive'];
    if (kind === 'missing-filter') delete filter.teamIds;
    if (kind === 'active-code') filter.script = 'TEST_ONLY_NO_EXECUTION';
    expect(validateScenario(scenario).valid).toBe(false);
  });

  it('keeps a missing capability readable with a warning while refusing automatic evaluation', () => {
    const state = individualGame([individualRule()], 4, false);
    const before = clone(state);
    const validation = validateScenario(state.scenario);
    expect(validation).toMatchObject({ valid: true, executable: false });
    expect(validation.issues.some((issue) => issue.code === 'MECHANIC_CAPABILITY_REQUIRED')).toBe(true);
    expect(evaluateWin(state)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'MECHANIC_CAPABILITY_REQUIRED', params: { capability: 'individual-winners.v1' } }],
    });
    expect(state).toEqual(before);
  });

  it('preserves legacy nonempty team rules and does not expand them to individual winners', () => {
    const { winnerPlayers: _unused, ...legacy } = individualRule({ winnerTeamIds: ['town'] });
    const state = individualGame([legacy], 4, false);
    expect(outcome(state).winnerPlayerIds).toEqual([]);
    expect(state.scenario.winRules[0]).not.toHaveProperty('winnerPlayers');
    expect(validateScenario({ ...state.scenario, winRules: [{ ...legacy, winnerTeamIds: [] }] }).valid).toBe(
      false,
    );
  });

  it('shares a single exact work budget across all predicates and selected recipient scans', () => {
    const rules = Array.from({ length: 100 }, (_, index) =>
      individualRule({ id: `TEST_ONLY_WIN_${index}`, allowShared: true }),
    );
    const fits = individualGame(rules, 998);
    const fitsBefore = clone(fits);
    expect(outcome(fits).winnerPlayerIds).toHaveLength(998);
    expect(fits).toEqual(fitsBefore);
    const exceeds = individualGame(rules, 999);
    const before = clone(exceeds);
    expect(evaluateWin(exceeds)).toMatchObject({
      status: 'needs-ruling',
      issues: [{ code: 'PREDICATE_BUDGET' }],
    });
    expect(exceeds).toEqual(before);
  });

  it('does not scan many losing selectors after a higher-priority rule wins', () => {
    const rules = Array.from({ length: 99 }, (_, index) =>
      individualRule({
        id: `TEST_ONLY_LOWER_${index}`,
        priority: 1,
        winnerPlayers: selector(null, null, ['eliminated']),
      }),
    );
    rules.push(individualRule({ id: 'TEST_ONLY_HIGHER', priority: 2 }));
    expect(outcome(individualGame(rules, 999)).winnerPlayerIds).toHaveLength(999);
  });
});

describe('explicit outcome commit, history and privacy', () => {
  it('refuses a fabricated or outdated rule outcome without mutating current state', () => {
    let state = individualGame([individualRule({ winnerPlayers: selector(['observer']) })]);
    const selected = outcome(state);
    const before = clone(state);
    expect(
      executeCommand(
        state,
        envelope(state, { type: 'finish-game', outcome: { ...selected, winnerPlayerIds: ['p4'] } }),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'UNSUPPORTED_RULE_OUTCOME' }] });
    expect(state).toEqual(before);
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_OUTDATED',
      issueCodes: [],
      reason: 'TEST_ONLY recipient no longer has the selected role',
      effects: [{ kind: 'set-role', playerId: 'p1', roleId: 'ordinary' }],
      resolvesPhase: false,
    }).state;
    expect(executeCommand(state, envelope(state, { type: 'finish-game', outcome: selected }))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'UNSUPPORTED_RULE_OUTCOME' }],
    });
  });

  it('publishes only explicit winners after commit and preserves correction/replay contracts', () => {
    const base = individualGame([individualRule({ winnerPlayers: selector(['observer']) })]);
    const finished = run(base, { type: 'finish-game', outcome: outcome(base) });
    expect(projectPublicGame(finished.state).outcome).toEqual({
      kind: 'winners',
      winnerTeamIds: [],
      winnerTeamNames: [],
      winnerPlayerIds: ['p1'],
    });
    expect(JSON.stringify(projectPublicGame(finished.state))).not.toMatch(
      /winnerPlayers|roleIds|teamIds|TEST_ONLY_PRIVATE|TEST_ONLY_PERSONAL_WIN|SECRET_/,
    );
    const corrected = run(finished.state, {
      type: 'correct-outcome',
      reason: 'TEST_ONLY explicit manual correction',
      outcome: {
        ...finished.state.outcome!,
        basis: 'manual',
        winnerPlayerIds: ['p4'],
        reason: 'TEST_ONLY corrected result',
        ruleRefs: [],
      },
    });
    expect(replayGame(base, [finished.event, corrected.event])).toEqual({
      valid: true,
      state: corrected.state,
    });
    expect(corrected.event.payload.previousOutcome).toEqual(finished.state.outcome);
    expect(projectPublicGame(corrected.state).outcome!.winnerPlayerIds).toEqual(['p4']);
  });

  it('rejects forged or outdated individual winner results during complete replay', () => {
    const base = individualGame([individualRule({ winnerPlayers: selector(['observer']) })]);
    const finished = run(base, { type: 'finish-game', outcome: outcome(base) });
    const forged: any = clone(finished.event);
    forged.payload.position.outcome.winnerPlayerIds = ['p4'];
    forged.payload.position.publicState.outcome.winnerPlayerIds = ['p4'];
    expect(validateEvent(forged).valid).toBe(true);
    expect(validateGameState({ ...finished.state, ...forged.payload.position }).valid).toBe(true);
    expect(replayGame(base, [forged])).toMatchObject({
      valid: false,
      issues: [{ code: 'REPLAY_RESULT_MISMATCH' }],
    });
  });
});
