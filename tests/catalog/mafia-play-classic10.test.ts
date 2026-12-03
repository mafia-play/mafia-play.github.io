import { describe, expect, it } from 'vitest';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { makeAllocation } from '../../src/app/setup';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import {
  mafiaPlayClassic10,
  mafiaPlayClassic10Guide,
  mafiaPlayClassic10Sources,
} from '../../src/data/scenarios/mafia-play-classic10';
import {
  createGame,
  evaluateWin,
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  resolvePhasePreview,
  validateGameState,
  validateScenario,
  validateSetup,
} from '../../src/domain';
import type {
  CreateGameInput,
  GameCommand,
  GameEvent,
  GameOutcome,
  GameState,
  SetupInput,
} from '../../src/domain';
import {
  exportScenarioPackage,
  parseScenarioPackage,
  phaseSupport,
} from '../../src/features/catalog/packages';
import { envelope } from '../domain/fixtures';
import { makeStore } from '../storage/helpers';

// Independent owner deck: one Don, two Mafia, one Doctor, one Detective and five Town.
const DECK = [
  'don',
  'mafia',
  'mafia',
  'doctor',
  'detective',
  'citizen',
  'citizen',
  'citizen',
  'citizen',
  'citizen',
];
const PLAYERS = DECK.map((_role, index) => ({ id: `p${index + 1}`, name: `TEST_ONLY player ${index + 1}` }));
function input(): CreateGameInput {
  return {
    id: 'TEST_ONLY_classic10_game',
    commandId: 'TEST_ONLY_classic10_create',
    at: '2026-12-02T23:00:00.000Z',
    name: 'TEST_ONLY owner Classic table',
    scenario: structuredClone(mafiaPlayClassic10),
    mode: 'standard',
    presetId: 'classic10',
    players: PLAYERS,
    seats: PLAYERS.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    historyPolicy: 'budgeted-v1',
  };
}
function setup(): SetupInput {
  const value = input();
  return {
    mode: 'standard',
    presetId: 'classic10',
    players: value.players,
    seats: value.seats,
    allocation: PLAYERS.map((player, index) => ({ playerId: player.id, roleId: DECK[index]! })),
  };
}
interface Session {
  state: GameState;
  events: GameEvent[];
}
function act(session: Session, command: GameCommand): void {
  const result = executeCommand(session.state, envelope(session.state, command));
  if (result.status !== 'accepted') throw new Error(JSON.stringify(result));
  session.state = result.nextState;
  session.events.push(...result.events);
}
function refused(session: Session, command: GameCommand, code: string): void {
  const before = structuredClone(session.state);
  const result = executeCommand(session.state, envelope(session.state, command));
  expect(result.status).not.toBe('accepted');
  if (result.status === 'accepted') throw new Error('TEST_ONLY expected refusal');
  expect(result.issues).toContainEqual(expect.objectContaining({ code }));
  expect(result).not.toHaveProperty('events');
  expect(session.state).toEqual(before);
}
function started(): Session {
  const created = createGame(input());
  if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
  const session = { state: created.nextState, events: [...created.events] };
  act(session, { type: 'set-allocation', allocation: setup().allocation, method: 'manual' });
  act(session, { type: 'start-game' });
  return session;
}
function ruling(
  session: Session,
  playerIds: readonly string[] = [],
  reason = 'TEST_ONLY physical procedure completed',
): void {
  act(session, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_ruling_${session.state.revision + 1}`,
    issueCodes: [],
    reason,
    effects: playerIds.map((playerId) => ({ kind: 'set-status', playerId, status: 'eliminated' })),
    resolvesPhase: true,
  });
}
function announce(session: Session, text = 'TEST_ONLY completed phase'): void {
  act(session, { type: 'announce-phase-result', text });
}
function next(session: Session, phaseId: string): void {
  announce(session);
  act(session, { type: 'advance-phase', nextPhaseId: phaseId });
}
function ordinaryDay(): Session {
  const session = started();
  ruling(session);
  next(session, 'recognition');
  ruling(session);
  next(session, 'day');
  return session;
}
function activeNight(): Session {
  const session = ordinaryDay();
  ruling(session);
  next(session, 'night');
  return session;
}
function note(session: Session, text: string): void {
  act(session, {
    type: 'set-note',
    note: { id: 'TEST_ONLY_private_ledger', text: `TEST_ONLY_PRIVATE ${text}` },
  });
}
function counts(state: GameState): [number, number] {
  return [
    state.players.filter((player) => player.status === 'alive' && player.teamId === 'mafia').length,
    state.players.filter((player) => player.status === 'alive' && player.teamId === 'town').length,
  ];
}
function outcome(teamId: string): GameOutcome {
  return {
    kind: 'winners',
    winnerTeamIds: [teamId],
    winnerPlayerIds: [],
    basis: 'manual',
    reason: 'TEST_ONLY owner ending checked after the complete phase',
    ruleRefs: ['MPC10-10', 'MPC10-12'],
  };
}
const section = (id: string) => mafiaPlayClassic10Guide.sections.find((value) => value.id === id)!;

describe('Mafia Play Classic10 owner table', () => {
  it('admits a distinct fixed manual profile without automatic actions, ballots or endings', () => {
    expect(validateScenario(mafiaPlayClassic10)).toMatchObject({
      valid: true,
      executable: false,
      unsupportedCapabilities: [],
    });
    expect(mafiaPlayClassic10).toMatchObject({
      id: 'mafia-play-classic10',
      familyId: 'mafia-play-classic10',
      version: '1.0.0',
      execution: 'manual',
      winRules: [],
      provenance: { kind: 'adaptation', declaredRulesStatus: 'guide', unresolved: [] },
    });
    expect(mafiaPlayClassic10.roles.flatMap((role) => role.abilities)).toEqual([]);
    for (const phase of mafiaPlayClassic10.phases) {
      expect(phase.resolution).toBe('manual');
      expect(phase.collectionOrder).toEqual([]);
      expect(phase.effectOrder).toEqual([]);
      expect(phase).not.toHaveProperty('voting');
      expect(phaseSupport(mafiaPlayClassic10, phase).status).toBe('ruling-required');
    }
  });

  it('deals exactly the independent ten-card deck and excludes the moderator', () => {
    const allocation = makeAllocation(
      PLAYERS,
      { don: 1, mafia: 2, doctor: 1, detective: 1, citizen: 5 },
      'ordered',
    );
    expect(allocation.map((value) => value.roleId)).toEqual(DECK);
    expect(validateSetup(mafiaPlayClassic10, { ...setup(), allocation }).valid).toBe(true);
    const session = started();
    expect(session.state.players).toHaveLength(10);
    expect(counts(session.state)).toEqual([3, 7]);
    expect(session.state.players.map((player) => player.roleId)).toEqual(DECK);
    expect(projectPrivateRole(session.state, 'p4')).toMatchObject({
      role: { name: { en: 'Doctor' } },
      abilities: [],
    });
  });

  it('does not admit a silent nine-player or changed-role Custom deck', () => {
    const value = setup();
    expect(
      validateSetup(mafiaPlayClassic10, {
        ...value,
        players: value.players.slice(0, 9),
        seats: value.seats.slice(0, 9),
        allocation: value.allocation.slice(0, 9),
      }).valid,
    ).toBe(false);
    expect(
      validateSetup(mafiaPlayClassic10, {
        ...value,
        mode: 'custom',
        presetId: null,
        allocation: value.allocation.map((entry, index) =>
          index === 9 ? { ...entry, roleId: 'mafia' } : entry,
        ),
      }).valid,
    ).toBe(false);
  });

  it('pins complete bilingual prose and separates the source roster from owner decisions', () => {
    expect(mafiaPlayClassic10Guide.sections).toHaveLength(22);
    expect(new Set(mafiaPlayClassic10Guide.sections.map((value) => value.id)).size).toBe(22);
    for (const value of mafiaPlayClassic10Guide.sections) {
      expect(value.body.fa.trim()).not.toBe('');
      expect(value.body.en.trim()).not.toBe('');
      expect(value.ruleRefs.length).toBeGreaterThan(0);
      expect(value.ruleRefs.every((id) => mafiaPlayClassic10Sources.some((source) => source.id === id))).toBe(
        true,
      );
    }
    expect(mafiaPlayClassic10Sources).toHaveLength(13);
    expect(mafiaPlayClassic10Sources[0]).toMatchObject({
      id: 'MPC10-01',
      url: 'https://t.me/mafia_persian_ch/976',
      accessedAt: null,
    });
    expect(
      mafiaPlayClassic10Sources
        .slice(1, 12)
        .every((source) => source.url === null && source.locator!.includes('docs/classic10-table-rules.md')),
    ).toBe(true);
    expect(mafiaPlayClassic10Sources[12]).toMatchObject({
      id: 'MPC10-13',
      url: 'https://tgmafia.com/mafia-game/mafia-roles/detective/',
      accessedAt: null,
    });
    expect(mafiaPlayClassic10Sources[12]!.locator).toContain('always-negative Don clause is excluded');
    expect(section('detective').ruleRefs).toContain('MPC10-13');
    expect(section('profile').body.en).toContain('separate table version');
    expect(section('attribution').body.en).toContain('original project writing');
  });

  it('starts with introductions and recognition without a shot, save, query or redeal', () => {
    const session = started();
    expect(session.state.phase!.phaseId).toBe('intro-day');
    refused(session, { type: 'advance-phase', nextPhaseId: 'recognition' }, 'PHASE_NOT_RESOLVED');
    ruling(session);
    refused(session, { type: 'advance-phase', nextPhaseId: 'recognition' }, 'ANNOUNCEMENT_REQUIRED');
    next(session, 'recognition');
    expect(session.state.scenario.phases.find((phase) => phase.id === 'recognition')!.wakeOrder).toEqual([
      'don',
      'mafia',
    ]);
    expect(session.state.resources).toEqual([]);
    expect(session.state.intents).toEqual([]);
    expect(session.state.observations).toEqual([]);
    ruling(session);
    next(session, 'day');
    expect(counts(session.state)).toEqual([3, 7]);
    expect(session.state.players.map((player) => player.roleId)).toEqual(DECK);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('keeps active-night ordering a manual collection convention', () => {
    const session = activeNight();
    expect(session.state.scenario.phases.find((phase) => phase.id === 'night')!.wakeOrder).toEqual([
      'don',
      'mafia',
      'doctor',
      'detective',
    ]);
    expect(resolvePhasePreview(session.state).status).toBe('needs-ruling');
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'PHASE_NOT_RESOLVED');
    expect(section('night-collection').body.en).toContain('not an imported effect-priority rule');
    expect(section('recognition').body.en).toContain('no shot, Doctor save or Detective inquiry');
  });

  it('states the independent entry and eligible-voter exit arithmetic including ten and nine alive', () => {
    expect(section('entry').body.en).toContain('With 10 living players, 4 approvals suffice');
    expect(section('entry').body.en).toContain(
      '9, 8, 7, 6, 5, 4 and 3 players, the thresholds are 4, 4, 3, 3, 2, 2 and 1',
    );
    expect(section('exit').body.en).toContain('1, 1, 2, 2, 3, 3, 4, 4, 5 and 5');
    expect(section('vote-example').body.en).toContain('8 eligible voters and a threshold of 4');
    expect(section('vote-example').body.en).toContain('7 are eligible and the threshold is still 4');
    expect(section('defense').body.en).toContain('Abstentions do not reduce it');
    expect(section('discussion').body.en).toContain('does not permit skipping the second ballot');
  });

  it('records multiple approvals physically without fabricating single-target VoteRecords', () => {
    const session = ordinaryDay();
    note(
      session,
      JSON.stringify({
        living: 10,
        entry: { p1: 4, p2: 4 },
        defenders: ['p1', 'p2'],
        eligible: ['p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10'],
        threshold: 4,
        approvals: { p1: ['p3', 'p4', 'p5', 'p6'], p2: ['p3', 'p4', 'p5', 'p6'] },
        defenseHistory: { p1: 3, p2: 2 },
      }),
    );
    expect(session.state.votes).toEqual([]);
    ruling(session, ['p1'], 'TEST_ONLY four approvals tied; three total defenses exceeds two');
    expect(counts(session.state)).toEqual([2, 7]);
    expect(session.state.votes).toEqual([]);
    expect(projectPublicGame(session.state).players[0]!.status).toBe('alive');
    announce(session, 'TEST_ONLY player 1 exits; Mafia');
    expect(projectPublicGame(session.state).players[0]!.status).toBe('eliminated');
    expect(JSON.stringify(projectPublicGame(session.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|defenseHistory|Don|roleId|MPC10-/,
    );
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('retains today’s tied defense history and continues without substituting a lower candidate', () => {
    const session = ordinaryDay();
    note(
      session,
      'nine alive illustration: two top defenders each four approvals and three cumulative defenses, including today; no exit',
    );
    ruling(session, [], 'TEST_ONLY leading vote and maximum history tied; no lower-vote substitution');
    expect(counts(session.state)).toEqual([3, 7]);
    next(session, 'night');
    expect(session.state.notes[0]!.text).toContain('including today');
    expect(session.state.players.every((player) => player.status === 'alive')).toBe(true);
    expect(section('ties').body.en).toContain(
      'Today’s defense remains part of history even when nobody exits',
    );
  });

  it('retains two charged self-choices despite no shot and three repeated Don inquiry results', () => {
    const session = activeNight();
    const choices = [
      {
        night: 1,
        mafia: 'pass',
        doctor: 'p4',
        selfSavesLeft: 1,
        detective: 'p1',
        donQueries: 1,
        result: 'negative',
      },
      {
        night: 2,
        mafia: 'pass',
        doctor: 'p4',
        selfSavesLeft: 0,
        detective: 'p1',
        donQueries: 2,
        result: 'positive',
      },
      {
        night: 3,
        mafia: 'pass',
        doctor: 'p6',
        selfSavesLeft: 0,
        detective: 'p1',
        donQueries: 3,
        result: 'positive',
      },
    ];
    note(session, JSON.stringify(choices));
    for (let index = 0; index < choices.length; index++) {
      ruling(
        session,
        [],
        'TEST_ONLY all private choices collected; Mafia passed, chosen self-save still charged',
      );
      if (index < choices.length - 1) {
        next(session, 'day');
        ruling(session);
        next(session, 'night');
      }
    }
    expect(session.state.notes[0]!.text).toContain('"selfSavesLeft":0');
    expect(session.state.notes[0]!.text).toContain('"donQueries":3,"result":"positive"');
    expect(session.state.resources).toEqual([]);
    expect(session.state.observations).toEqual([]);
    expect(counts(session.state)).toEqual([3, 7]);
    expect(section('doctor').body.en).toContain('even without an incoming shot');
    expect(section('detective').body.en).toContain(
      'passing or querying someone else does not increase Don’s count',
    );
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('preserves a Doctor’s selected save when Doctor is the same-night victim', () => {
    const session = activeNight();
    note(
      session,
      'Mafia target p4; Doctor p4 protects p6; Detective queries p2 -> positive delivered privately before deaths',
    );
    ruling(
      session,
      ['p4'],
      'TEST_ONLY Doctor chose before the Mafia shot resolved; protection of p6 remains',
    );
    expect(session.state.players.find((player) => player.id === 'p4')!.status).toBe('eliminated');
    expect(session.state.players.find((player) => player.id === 'p6')!.status).toBe('alive');
    expect(session.state.notes[0]!.text).toContain('protects p6');
    expect(section('doctor').body.en).toContain('that protection remains valid');
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it.each([
    ['p5', 'p2', 'positive'],
    ['p1', 'p1', 'negative'],
  ] as const)('delivers the private query before same-night exit of %s', (victim, query, result) => {
    const session = activeNight();
    note(
      session,
      `all choices before deaths; shot ${victim}; Doctor protects p6; Detective queries ${query}; answer ${result} delivered privately`,
    );
    ruling(session, [victim], 'TEST_ONLY collected inquiry remains valid despite actor or target death');
    expect(session.state.players.find((player) => player.id === victim)!.status).toBe('eliminated');
    expect(session.state.notes[0]!.text).toContain(`answer ${result} delivered privately`);
    expect(session.state.observations).toEqual([]);
    announce(session, `TEST_ONLY ${victim} exits; ${victim === 'p1' ? 'Mafia' : 'Town'}`);
    expect(JSON.stringify(projectPublicGame(session.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|positive|negative|Detective|Don|roleName/,
    );
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('allows a reasoned friendly-fire exit and then a no-agreement pass without adding an executor power', () => {
    const session = activeNight();
    note(session, 'Don chooses own-side p1, Doctor protects p6, Detective passes');
    ruling(session, ['p1']);
    next(session, 'day');
    ruling(session);
    next(session, 'night');
    note(session, 'Don is out; p2 and p3 fail to agree and pass; Doctor and Detective also pass');
    ruling(session);
    expect(counts(session.state)).toEqual([2, 7]);
    expect(session.state.intents).toEqual([]);
    expect(session.state.resources).toEqual([]);
    expect(section('mafia-shot').body.en).toContain('without agreement, pass that night');
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('requires a completed manual phase and explicit finish for positive Mafia parity', () => {
    const session = ordinaryDay();
    ruling(session, ['p6']);
    next(session, 'night');
    ruling(session, ['p7']);
    next(session, 'day');
    ruling(session, ['p8']);
    next(session, 'night');
    expect(counts(session.state)).toEqual([3, 4]);
    ruling(session, ['p9']);
    expect(counts(session.state)).toEqual([3, 3]);
    expect(session.state.lifecycle).toBe('active');
    expect(evaluateWin(session.state).status).toBe('needs-ruling');
    refused(
      session,
      { type: 'finish-game', outcome: { ...outcome('mafia'), basis: 'rule' } },
      'UNSUPPORTED_RULE_OUTCOME',
    );
    act(session, { type: 'finish-game', outcome: outcome('mafia') });
    expect(session.state.outcome).toEqual(outcome('mafia'));
    expect(projectPublicGame(session.state).outcome).toMatchObject({
      winnerTeamIds: ['mafia'],
      winnerPlayerIds: [],
    });
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('finishes a complete Town sequence without a survivor-only or individual winner rule', () => {
    const session = ordinaryDay();
    ruling(session, ['p1']);
    next(session, 'night');
    ruling(session, ['p6']);
    next(session, 'day');
    ruling(session, ['p2']);
    next(session, 'night');
    ruling(session, ['p7']);
    next(session, 'day');
    ruling(session, ['p3']);
    expect(counts(session.state)).toEqual([0, 5]);
    act(session, { type: 'finish-game', outcome: outcome('town') });
    expect(session.state.outcome).toEqual(outcome('town'));
    expect(session.state.players.find((player) => player.id === 'p6')!.status).toBe('eliminated');
    expect(validateGameState(session.state).valid).toBe(true);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('pins the original guide, source and team-only disclosure scope through package import and creation', () => {
    const supplied = structuredClone(mafiaPlayClassic10);
    const expected = structuredClone(supplied);
    expect(parseScenarioPackage(exportScenarioPackage([supplied]))).toEqual([expected]);
    const created = createGame({ ...input(), scenario: supplied });
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    (supplied.guide!.sections[0]!.body as { en: string }).en = 'TEST_ONLY later local rules';
    expect(created.nextState.scenario).toEqual(expected);
    expect(section('dawn').body.en).toContain('announce only the exited player’s team');
    expect(section('dawn').body.en).toContain('Night victims have a will');
    expect(section('before-deal').body.en).toContain('Before roles are seen');
    expect(section('endings').body.en).toContain('does not use the source’s undefined red status');
    expect(replayGame(null, created.events)).toEqual({ valid: true, state: created.nextState });
  });

  it.each(['plain', 'encrypted-gzip'] as const)(
    'restores the pinned guide, private ledger and accepted history from %s Backup',
    async (format) => {
      const callbacks = {
        validateDocument,
        validateEvent: validateStoredEvent,
        validateGameHistory: validateHistory,
      };
      const { store, name } = await makeStore(callbacks);
      const workspace = await store.createWorkspace({
        label: 'TEST_ONLY Classic workspace',
        protection: { mode: 'plain' },
      });
      const session = activeNight();
      note(
        session,
        'selfSavesLeft=1; DonQueries=1; negative answer delivered; physical approvals kept separately',
      );
      ruling(session);
      let previous: GameState | null = null;
      for (const event of session.events) {
        const replayed = replayGame(previous, [event]);
        if (!replayed.valid || !replayed.state) throw new Error('TEST_ONLY event replay failed');
        await store.commitGame(workspace, {
          gameId: replayed.state.id,
          expectedRevision: previous?.revision ?? null,
          commitId: event.commandId,
          snapshot: replayed.state,
          events: [event],
        });
        previous = replayed.state;
      }
      const options =
        format === 'encrypted-gzip'
          ? { compression: 'gzip' as const, passphrase: 'TEST_ONLY Classic portable phrase' }
          : {};
      const backup = await store.exportBackup(
        { kind: 'game', session: workspace, gameId: session.state.id },
        options,
      );
      const stage = await store.stageImport(
        backup,
        format === 'encrypted-gzip' ? { passphrase: 'TEST_ONLY Classic portable phrase' } : {},
      );
      expect(stage.summary).toMatchObject({
        version: format === 'encrypted-gzip' ? 2 : 1,
        encrypted: format === 'encrypted-gzip',
        gameCount: 1,
      });
      const restored = await store.restoreImport(stage, {
        protection: { mode: 'encrypted', passphrase: 'TEST_ONLY Classic restored phrase' },
      });
      expect(restored[0]!.id).not.toBe(workspace.workspaceId);
      store.close();
      const reopened = (await makeStore({ ...callbacks, name })).store;
      const imported = await reopened.unlockWorkspace(restored[0]!.id, 'TEST_ONLY Classic restored phrase');
      const recovered = (await reopened.read<GameState>(imported, 'games', session.state.id))!.value;
      expect(recovered).toEqual(session.state);
      expect(recovered.scenario.guide).toEqual(mafiaPlayClassic10Guide);
      expect(recovered.notes[0]!.text).toContain('DonQueries=1');
      expect(recovered.votes).toEqual([]);
      expect(await reopened.list(imported, 'scenarios')).toEqual([]);
      expect(replayGame(null, await readAllGameEvents(reopened, imported, recovered.id))).toEqual({
        valid: true,
        state: recovered,
      });
      expect(JSON.stringify(projectPublicGame(recovered))).not.toMatch(
        /TEST_ONLY_PRIVATE|DonQueries|selfSaves|guide|MPC10-/,
      );
      const resumed = { state: recovered, events: [] };
      next(resumed, 'day');
      expect(resumed.state.phase!.phaseId).toBe('day');
      expect(resumed.state.players.map((player) => player.roleId)).toEqual(DECK);
    },
  );
});
