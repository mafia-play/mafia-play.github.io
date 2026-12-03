import { describe, expect, it } from 'vitest';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import {
  mafiaPlayJester6AnyVote,
  mafiaPlayJester6Night,
  mafiaPlayJester6Sources,
} from '../../src/data/scenarios/mafia-play-jester6';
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
  ScenarioDefinition,
  SetupInput,
} from '../../src/domain';
import {
  classifyImport,
  exportScenarioPackage,
  parseScenarioPackage,
} from '../../src/features/catalog/packages';
import { envelope } from '../domain/fixtures';
import { makeStore } from '../storage/helpers';

const profiles = [mafiaPlayJester6Night, mafiaPlayJester6AnyVote];
const deck = ['don', 'doctor', 'citizen', 'citizen', 'citizen', 'jester'];
const players = ['A', 'B', 'C', 'D', 'E', 'F'].map((id) => ({ id, name: `TEST_ONLY player ${id}` }));
const allocation = players.map((player, index) => ({ playerId: player.id, roleId: deck[index]! }));
const section = (scenario: ScenarioDefinition, id: string) =>
  scenario.guide!.sections.find((value) => value.id === id)!;
function input(scenario: ScenarioDefinition): CreateGameInput {
  return {
    id: 'TEST_ONLY_jester_game',
    commandId: 'TEST_ONLY_jester_create',
    at: '2026-12-03T07:00:00.000Z',
    name: 'TEST_ONLY Jester table',
    scenario: structuredClone(scenario),
    mode: 'standard',
    presetId: 'jester6',
    players,
    seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    historyPolicy: 'budgeted-v1',
  };
}
function setup(scenario: ScenarioDefinition): SetupInput {
  const value = input(scenario);
  return { mode: 'standard', presetId: 'jester6', players: value.players, seats: value.seats, allocation };
}
interface Session {
  state: GameState;
  events: GameEvent[];
}
function act(session: Session, command: GameCommand): void {
  const result = executeCommand(session.state, envelope(session.state, command));
  if (result.status !== 'accepted') throw Error(JSON.stringify(result));
  session.state = result.nextState;
  session.events.push(...result.events);
}
function started(scenario: ScenarioDefinition): Session {
  const result = createGame(input(scenario));
  if (result.status !== 'accepted') throw Error(JSON.stringify(result));
  const session = { state: result.nextState, events: [...result.events] };
  act(session, { type: 'set-allocation', allocation, method: 'manual' });
  act(session, { type: 'start-game' });
  return session;
}
function ruling(session: Session, ids: string[] = []): void {
  act(session, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_ruling_${session.state.revision}`,
    issueCodes: [],
    reason: 'TEST_ONLY moderator applies the selected table rules and physical decisions',
    effects: ids.map((playerId) => ({
      kind: 'set-status' as const,
      playerId,
      status: 'eliminated' as const,
    })),
    resolvesPhase: true,
  });
}
function next(session: Session, phase: 'day' | 'night', text = 'TEST_ONLY phase complete'): void {
  act(session, { type: 'announce-phase-result', text });
  act(session, { type: 'advance-phase', nextPhaseId: phase });
}
function noExit(session: Session, phase: 'day' | 'night'): void {
  ruling(session);
  next(session, phase);
}
function note(session: Session, text: string): void {
  act(session, { type: 'set-note', note: { id: 'TEST_ONLY_private_ledger', text } });
}
function outcome(
  team: string,
  playerIds: string[] = [],
  reason = 'TEST_ONLY moderator checks the selected ending',
): GameOutcome {
  return {
    kind: 'winners',
    winnerTeamIds: [team],
    winnerPlayerIds: playerIds,
    basis: 'manual',
    reason,
    ruleRefs: ['MPJ-07', 'MPJ-09'],
  };
}
function refused(session: Session, command: GameCommand, code: string): void {
  const before = structuredClone(session.state);
  const result = executeCommand(session.state, envelope(session.state, command));
  expect(result.status).not.toBe('accepted');
  if (result.status === 'accepted') throw Error('TEST_ONLY expected refusal');
  expect(result.issues).toContainEqual(expect.objectContaining({ code }));
  expect(result).not.toHaveProperty('events');
  expect(session.state).toEqual(before);
}
function votes(session: Session, rows: Record<string, string>): void {
  for (const [voterId, targetId] of Object.entries(rows))
    act(session, { type: 'record-vote', voterId, targetId });
}
function tally(rows: Record<string, string | null>): Record<string, number> {
  const counts = new Map<string, number>();
  for (const [voter, target] of Object.entries(rows)) {
    if (target === null) continue;
    expect(target).not.toBe(voter);
    expect(Object.hasOwn(rows, target)).toBe(true);
    counts.set(target, (counts.get(target) ?? 0) + 1);
  }
  return Object.fromEntries([...counts].sort());
}

describe('two explicit Mafia Play Jester table profiles', () => {
  it('pins different variant identities, guides and role cards before the deal', () => {
    expect(profiles.map((value) => value.id)).toEqual([
      'mafia-play-jester6-night',
      'mafia-play-jester6-any-vote',
    ]);
    expect(new Set(profiles.map((value) => value.familyId))).toEqual(new Set(['mafia-play-jester6']));
    expect(mafiaPlayJester6Night.guide).not.toBe(mafiaPlayJester6AnyVote.guide);
    expect(mafiaPlayJester6Night.roles.find((role) => role.id === 'jester')!.description).not.toEqual(
      mafiaPlayJester6AnyVote.roles.find((role) => role.id === 'jester')!.description,
    );
    expect(mafiaPlayJester6Night.name.fa).toContain('فعال‌سازی شب');
    expect(mafiaPlayJester6AnyVote.name.fa).toContain('هر حذف با رأی');
  });

  it.each(profiles)('admits the fixed manual six-card deck and valid bilingual guide for $id', (scenario) => {
    expect(validateScenario(scenario)).toMatchObject({
      valid: true,
      executable: false,
      unsupportedCapabilities: [],
    });
    expect(scenario).toMatchObject({
      version: '1.0.0',
      execution: 'manual',
      initialPhaseId: 'day',
      winRules: [],
    });
    expect(scenario.presets).toHaveLength(1);
    expect(scenario.presets[0]).toMatchObject({
      id: 'jester6',
      playerCount: 6,
      roles: [
        { roleId: 'don', count: 1 },
        { roleId: 'doctor', count: 1 },
        { roleId: 'citizen', count: 3 },
        { roleId: 'jester', count: 1 },
      ],
    });
    expect(validateSetup(scenario, setup(scenario)).valid).toBe(true);
    for (const role of scenario.roles) expect(role.abilities).toEqual([]);
    for (const phase of scenario.phases) {
      expect(phase.resolution).toBe('manual');
      expect(phase).not.toHaveProperty('voting');
      expect(phase.effectOrder).toEqual([]);
    }
    expect(scenario.provenance).toMatchObject({
      kind: 'adaptation',
      declaredRulesStatus: 'guide',
      unresolved: [],
    });
    expect(scenario.guide!.sections).toHaveLength(16);
    expect(new Set(scenario.guide!.sections.map((value) => value.id)).size).toBe(16);
    for (const value of scenario.guide!.sections) {
      for (const language of ['fa', 'en'] as const) {
        expect(value.body[language].trim()).not.toBe('');
        expect(value.body[language].length).toBeLessThanOrEqual(20_000);
      }
      for (const id of value.ruleRefs)
        expect(
          mafiaPlayJester6Sources.some((source) => source.id === id),
          id,
        ).toBe(true);
    }
  });

  it.each(profiles)('refuses changed Standard composition and extra special roles in $id', (scenario) => {
    for (const changed of [
      allocation.map((value, index) => ({ ...value, roleId: index === 2 ? 'don' : value.roleId })),
      allocation.slice(0, 5),
    ])
      expect(validateSetup(scenario, { ...setup(scenario), allocation: changed }).valid).toBe(false);
    const custom = {
      ...setup(scenario),
      mode: 'custom' as const,
      presetId: null,
      allocation: allocation.map((value, index) => ({
        ...value,
        roleId: index === 2 ? 'jester' : value.roleId,
      })),
    };
    expect(validateSetup(scenario, custom).valid).toBe(false);
    expect(section(scenario, 'deck').body.en).toContain('requires another reviewed profile');
  });

  it('removes the Jester wake and activation ledger entirely from the any-vote variant', () => {
    expect(mafiaPlayJester6Night.phases[1]!.wakeOrder).toEqual(['don', 'jester', 'doctor']);
    expect(mafiaPlayJester6AnyVote.phases[1]!.wakeOrder).toEqual(['don', 'doctor']);
    expect(section(mafiaPlayJester6AnyVote, 'jester-variant').body.en).toContain(
      'no smile, night activation, activation resource, expiry',
    );
    expect(section(mafiaPlayJester6AnyVote, 'before-deal').body.en).toContain(
      'create no Jester night action or activation resource',
    );
    expect(section(mafiaPlayJester6AnyVote, 'blind-day').body.en).toContain(
      'no previous night action is required',
    );
    expect(section(mafiaPlayJester6Night, 'blind-day').body.en).toContain('receives no smile victory');
  });

  it('states the exact night-one/day-two expiry, night-two restriction and night-three last use', () => {
    const body = section(mafiaPlayJester6Night, 'jester-variant').body;
    for (const clause of [
      'two nights in the whole game, never consecutively',
      'expires if Jester does not exit that day',
      'night-one smile covers day two, not day three',
      'Night two cannot repeat it',
      'night three, covering day four',
      'Night immunity is always active',
    ])
      expect(body.en).toContain(clause);
    expect(body.fa).toContain('شب دوم حق تکرار ندارد');
    expect(body.fa).toContain('شب سوم برای روز چهارم');
    expect(body.fa).toContain('مصونیت شب همیشه برقرار است');
  });

  it.each(profiles)(
    'preserves independent optional speakers without changing voter rights in $id',
    (scenario) => {
      const body = section(scenario, 'defense').body;
      for (const clause of [
        'Either slot may independently be omitted',
        'only target, only support, both or neither',
        'distinct living players other than the defender',
        'Another defender may be selected',
        'same person may appear in different defenses',
        'target, then support, then the defender',
        'declined turn',
        'no immunity, removal from defense or extra voting right',
      ])
        expect(body.en).toContain(clause);
      expect(body.fa).toContain('هر جایگاه مستقل اختیاری است');
      expect(body.fa).toContain('هدف، سپس پوشش، سپس صحبت خود مدافع');
    },
  );

  it.each(profiles)(
    'keeps shared owner ballots, two self-saves and all living night targets in $id',
    (scenario) => {
      const entry = section(scenario, 'entry-ballot').body.en;
      expect(entry).toContain('three endorsements');
      expect(entry).toContain('five or fewer, they need two');
      expect(entry).toContain('endorse several different names');
      expect(entry).toContain('never themself');
      const exit = section(scenario, 'exit-ballot').body.en;
      expect(exit).toContain('including abstainers and defenders');
      expect(exit).toContain('3 of 6, 3 of 5, 2 of 4 and 2 of 3');
      expect(exit).toContain('unique highest total');
      expect(exit).toContain('there is no same-day revote');
      const doctor = section(scenario, 'doctor').body.en;
      expect(doctor).toContain('twice in the entire game');
      expect(doctor).toContain('Don did not shoot Doctor or passed entirely');
      expect(doctor).toContain('passing spends no self-save');
      expect(doctor).toContain('Other targets may repeat');
      const night = section(scenario, 'night').body.en;
      expect(night).toContain('including Don, or pass');
      expect(night).toContain('including Don or Doctor, or pass');
      expect(night).toContain('alive at the start of night');
      expect(night).toContain('before resolving any death');
      expect(section(scenario, 'dawn').body.en).toContain('full role, not merely their team');
    },
  );

  it('checks the teaching ballots using literal counts rather than a scenario adjudicator', () => {
    expect(tally({ A: 'B', B: 'A', C: 'A', D: 'B', E: 'A', F: 'B' })).toEqual({ A: 3, B: 3 });
    expect(tally({ A: 'F', B: 'F', C: 'F', E: 'B', F: 'B' })).toEqual({ B: 2, F: 3 });
    expect(tally({ A: 'F', B: 'F', C: 'F', D: 'F', E: 'B', F: 'B' })).toEqual({ B: 2, F: 4 });
    expect(tally({ A: 'B', B: 'A', C: null, D: null, E: null, F: null })).toEqual({ A: 1, B: 1 });
    for (const scenario of profiles) {
      expect(section(scenario, 'example-ballots').body.en).toContain('tie means no exit');
      expect(section(scenario, 'example-smile').body.en).toContain('F has three votes and B two');
    }
  });

  it.each(profiles)(
    'replaces source parity explicitly without a generic greater-than rule in $id',
    (scenario) => {
      const body = section(scenario, 'endings').body.en;
      for (const clause of [
        'no Mafia remains alive, Town wins even if Jester survives',
        'Mafia remains and no Town remains alive, Mafia wins',
        'M = T + J',
        'One Mafia, one Town and one Jester continue',
        'one Mafia and one Jester gives Mafia victory',
        'one Mafia and one Town without Jester also gives Mafia victory',
        'replaces the source sentence',
        'Do not silently turn equality into greater-than-or-equal',
      ])
        expect(body).toContain(clause);
      expect(mafiaPlayJester6Sources.find((source) => source.id === 'MPJ-02')!.locator).toContain('replaced');
      expect(mafiaPlayJester6Sources.find((source) => source.id === 'MPJ-06')!.url).toBeNull();
    },
  );
});

describe('manual Jester play and pinned private record', () => {
  it.each(profiles)('runs the tie, night, five-player Jester victory and replay in $id', (scenario) => {
    const session = started(scenario);
    const nightVariant = scenario.id.endsWith('-night');
    expect(resolvePhasePreview(session.state).status).toBe('needs-ruling');
    refused(session, { type: 'advance-phase', nextPhaseId: 'night' }, 'PHASE_NOT_RESOLVED');
    votes(session, { A: 'B', B: 'A', C: 'A', D: 'B', E: 'A', F: 'B' });
    expect(session.state.players.every((player) => player.status === 'alive')).toBe(true);
    ruling(session);
    refused(session, { type: 'advance-phase', nextPhaseId: 'night' }, 'ANNOUNCEMENT_REQUIRED');
    next(session, 'night');
    note(
      session,
      nightVariant
        ? 'TEST_ONLY_PRIVATE N1 shot D; Doctor self 2->1; Jester activation 2->1, last1, valid day2'
        : 'TEST_ONLY_PRIVATE N1 shot D; Doctor self 2->1; Jester has no action',
    );
    ruling(session, ['D']);
    expect(projectPublicGame(session.state).players.find((player) => player.id === 'D')!.status).toBe(
      'alive',
    );
    next(session, 'day', 'TEST_ONLY_PUBLIC D exited; full role Ordinary Town');
    expect(projectPublicGame(session.state).players.find((player) => player.id === 'D')!.status).toBe(
      'eliminated',
    );
    refused(session, { type: 'record-vote', voterId: 'D', targetId: 'F' }, 'VOTER_CANNOT_VOTE');
    votes(session, { A: 'F', B: 'F', C: 'F', E: 'B', F: 'B' });
    ruling(session, ['F']);
    expect(evaluateWin(session.state).status).toBe('needs-ruling');
    refused(
      session,
      { type: 'finish-game', outcome: { ...outcome('jester', ['F']), basis: 'rule' } },
      'UNSUPPORTED_RULE_OUTCOME',
    );
    act(session, {
      type: 'finish-game',
      outcome: outcome(
        'jester',
        ['F'],
        nightVariant
          ? 'TEST_ONLY day2 vote after recorded night1 activation'
          : 'TEST_ONLY day2 valid vote exit requires no activation',
      ),
    });
    expect(session.state.lifecycle).toBe('finished');
    expect(projectPublicGame(session.state).outcome).toMatchObject({
      winnerTeamIds: ['jester'],
      winnerPlayerIds: ['F'],
    });
    expect(projectPrivateRole(session.state, 'F')).toMatchObject({
      role: { name: { en: expect.stringContaining(nightVariant ? 'night activation' : 'every vote exit') } },
    });
    expect(JSON.stringify(projectPublicGame(session.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|MPJ-|roleId|teamId|wakeOrder|guide|sources/,
    );
    expect(validateGameState(session.state).valid).toBe(true);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it.each(profiles)('distinguishes an actual blind-day Jester vote exit in $id', (scenario) => {
    const session = started(scenario);
    votes(session, { A: 'F', B: 'F', C: 'F', D: 'F', E: 'B', F: 'B' });
    ruling(session, ['F']);
    if (scenario.id.endsWith('-any-vote')) {
      act(session, {
        type: 'finish-game',
        outcome: outcome('jester', ['F'], 'TEST_ONLY blind day1 valid vote in any-vote variant'),
      });
      expect(session.state.lifecycle).toBe('finished');
    } else {
      next(session, 'night', 'TEST_ONLY_PUBLIC F exited; full role Jester; no earlier night');
      expect(session.state.lifecycle).toBe('active');
      expect(session.state.phase!.phaseId).toBe('night');
      expect(session.state.outcome).toBeNull();
    }
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('retains the activation ledger through night two and treats a day-three exit as ordinary', () => {
    const session = started(mafiaPlayJester6Night);
    noExit(session, 'night');
    note(session, 'TEST_ONLY_PRIVATE N1: Don pass; Doctor pass; smile uses1,last1,validday2');
    noExit(session, 'day');
    noExit(session, 'night');
    note(
      session,
      'TEST_ONLY_PRIVATE N2: Don pass; Doctor pass; no consecutive activation; smile uses1,last1,day2 expired',
    );
    noExit(session, 'day');
    expect(session.state.phase!.phaseId).toBe('day');
    votes(session, { A: 'F', B: 'F', C: 'F', D: 'F', E: 'B', F: 'B' });
    ruling(session, ['F']);
    next(session, 'night', 'TEST_ONLY_PUBLIC F vote exit on day3 without previous-night activation');
    expect(session.state.lifecycle).toBe('active');
    expect(session.state.outcome).toBeNull();
    expect(session.state.notes.some((value) => value.text.includes('uses1,last1,day2 expired'))).toBe(true);
    expect(session.state.resources).toEqual([]);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it.each(profiles)(
    'records a Don self-shot only after the Doctor choice, with Town victory in $id',
    (scenario) => {
      const session = started(scenario);
      noExit(session, 'night');
      note(
        session,
        'TEST_ONLY_PRIVATE Don chose self A; Doctor B chose self, uses2->1; all choices before dawn',
      );
      ruling(session, ['A']);
      expect(session.state.players.find((player) => player.id === 'B')!.status).toBe('alive');
      expect(evaluateWin(session.state).status).toBe('needs-ruling');
      act(session, {
        type: 'finish-game',
        outcome: outcome(
          'town',
          [],
          'TEST_ONLY only Mafia self-shot at dawn; living Jester does not stop Town',
        ),
      });
      expect(session.state.outcome!.winnerTeamIds).toEqual(['town']);
      expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
    },
  );

  it.each(profiles)(
    'records the exact one-Mafia/one-Town/one-Jester continuation then Mafia finish in $id',
    (scenario) => {
      const session = started(scenario);
      ruling(session, ['C', 'D', 'E']);
      expect(
        session.state.players.filter((player) => player.status === 'alive').map((player) => player.id),
      ).toEqual(['A', 'B', 'F']);
      expect(session.state.lifecycle).toBe('active');
      expect(evaluateWin(session.state).status).toBe('needs-ruling');
      next(session, 'night', 'TEST_ONLY_PUBLIC three Town exits are a staged correction fixture');
      ruling(session, ['B']);
      expect(
        session.state.players.filter((player) => player.status === 'alive').map((player) => player.id),
      ).toEqual(['A', 'F']);
      act(session, {
        type: 'finish-game',
        outcome: outcome('mafia', [], 'TEST_ONLY M1 = T0 + J1; no Town remains'),
      });
      expect(session.state.outcome!.winnerTeamIds).toEqual(['mafia']);
      expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
    },
  );

  it('pins both different scenario and guide identities through package import and creation', () => {
    const packaged = exportScenarioPackage(profiles);
    const parsed = parseScenarioPackage(packaged);
    expect(parsed).toEqual(profiles);
    expect(classifyImport(parsed[1]!, [parsed[0]!])).toBe('new');
    for (const scenario of parsed) {
      const supplied = structuredClone(scenario),
        expected = structuredClone(scenario);
      const result = createGame({ ...input(supplied), scenario: supplied });
      if (result.status !== 'accepted') throw Error(JSON.stringify(result));
      (supplied.guide!.sections[0]!.body as { en: string }).en = 'TEST_ONLY later changed library prose';
      expect(result.nextState.scenario).toEqual(expected);
      expect(replayGame(null, result.events)).toEqual({ valid: true, state: result.nextState });
    }
  });

  it.each(profiles)(
    'restores the exact variant, guide, phase and private ledger from encrypted compressed Backup in $id',
    async (scenario) => {
      const callbacks = {
        validateDocument,
        validateEvent: validateStoredEvent,
        validateGameHistory: validateHistory,
      };
      const { store, name } = await makeStore(callbacks);
      const workspace = await store.createWorkspace({
        label: 'TEST_ONLY Jester workspace',
        protection: { mode: 'plain' },
      });
      const session = started(scenario);
      noExit(session, 'night');
      note(
        session,
        scenario.id.endsWith('-night')
          ? 'TEST_ONLY_PRIVATE two self-saves; smile1,last1,nextday2'
          : 'TEST_ONLY_PRIVATE two self-saves; no Jester resource',
      );
      ruling(session);
      let previous: GameState | null = null;
      for (const event of session.events) {
        const replayed = replayGame(previous, [event]);
        if (!replayed.valid || !replayed.state) throw Error('TEST_ONLY bad replay snapshot');
        await store.commitGame(workspace, {
          gameId: replayed.state.id,
          expectedRevision: previous?.revision ?? null,
          commitId: event.commandId,
          snapshot: replayed.state,
          events: [event],
        });
        previous = replayed.state;
      }
      const backup = await store.exportBackup(
        { kind: 'game', session: workspace, gameId: session.state.id },
        { compression: 'gzip', passphrase: 'TEST_ONLY portable Jester fixture' },
      );
      const stage = await store.stageImport(backup, { passphrase: 'TEST_ONLY portable Jester fixture' });
      expect(stage.summary).toMatchObject({ version: 2, encrypted: true, compression: 'gzip', gameCount: 1 });
      const [restored] = await store.restoreImport(stage, {
        protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored Jester fixture' },
      });
      store.close();
      const reopened = (await makeStore({ ...callbacks, name })).store;
      const imported = await reopened.unlockWorkspace(restored!.id, 'TEST_ONLY restored Jester fixture');
      const recovered = (await reopened.read<GameState>(imported, 'games', session.state.id))!.value;
      expect(recovered).toEqual(session.state);
      expect(recovered.scenario.id).toBe(scenario.id);
      expect(recovered.scenario.guide).toEqual(scenario.guide);
      expect(await reopened.list(imported, 'scenarios')).toEqual([]);
      expect(replayGame(null, await readAllGameEvents(reopened, imported, recovered.id))).toEqual({
        valid: true,
        state: recovered,
      });
      expect(JSON.stringify(projectPublicGame(recovered))).not.toMatch(
        /TEST_ONLY_PRIVATE|MPJ-|guide|roleId|teamId/,
      );
      expect(recovered.resources).toEqual([]);
    },
  );
});
