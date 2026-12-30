import { describe, expect, it } from 'vitest';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import {
  mafiaPlayNegotiation10Once,
  mafiaPlayNegotiation10Unlimited,
} from '../../src/data/scenarios/mafia-play-negotiation10';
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
  ManualStateChange,
  ScenarioDefinition,
  SetupInput,
} from '../../src/domain';
import {
  exportScenarioPackage,
  parseScenarioPackage,
  phaseSupport,
} from '../../src/features/catalog/packages';
import { envelope } from '../domain/fixtures';
import { makeStore } from '../storage/helpers';
import { projectScenarios } from '../../src/features/catalog/builtins';
import authorityDecision from '../../research/decisions/negotiation10-authority-2026-12-29.json';

const DECK = [
  'boss',
  'negotiator',
  'mafia',
  'doctor',
  'detective',
  'sniper',
  'armored',
  'reporter',
  'citizen',
  'citizen',
];
const players = DECK.map((_role, index) => ({ id: `p${index + 1}`, name: `TEST_ONLY player ${index + 1}` }));
const seats = players.map((player, index) => ({ playerId: player.id, number: index + 1 }));
const allocation = players.map((player, index) => ({ playerId: player.id, roleId: DECK[index]! }));
const callbacks = {
  validateDocument,
  validateEvent: validateStoredEvent,
  validateGameHistory: validateHistory,
};
const section = (profile: ScenarioDefinition, id: string) =>
  profile.guide!.sections.find((value) => value.id === id)!;
interface Session {
  state: GameState;
  events: GameEvent[];
}
function input(profile: ScenarioDefinition): CreateGameInput {
  return {
    id: `TEST_ONLY_${profile.id}`,
    commandId: `TEST_ONLY_create_${profile.id}`,
    at: '2026-12-29T09:00:00.000Z',
    name: 'TEST_ONLY Negotiation owner table',
    scenario: structuredClone(profile),
    mode: 'standard',
    presetId: 'negotiation10',
    players,
    seats,
    historyPolicy: 'budgeted-v1',
  };
}
function setup(): SetupInput {
  return { mode: 'standard', presetId: 'negotiation10', players, seats, allocation };
}
function act(session: Session, command: GameCommand) {
  const result = executeCommand(session.state, envelope(session.state, command));
  if (result.status !== 'accepted') throw Error(JSON.stringify(result));
  session.state = result.nextState;
  session.events.push(...result.events);
}
function ruling(session: Session, effects: readonly ManualStateChange[] = [], resolvesPhase = true) {
  act(session, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_ruling_${session.state.revision}`,
    issueCodes: [],
    reason: 'TEST_ONLY_PRIVATE moderator applied the selected table procedure',
    effects,
    resolvesPhase,
  });
}
function deaths(session: Session, ids: readonly string[]) {
  ruling(
    session,
    ids.map((playerId) => ({ kind: 'set-status', playerId, status: 'eliminated' })),
  );
}
function note(session: Session, value: unknown) {
  act(session, {
    type: 'set-note',
    note: { id: 'TEST_ONLY_ledger', text: `TEST_ONLY_PRIVATE ${JSON.stringify(value)}` },
  });
}
function next(session: Session, phase: string, announcement = 'TEST_ONLY no exit') {
  act(session, { type: 'announce-phase-result', text: announcement });
  act(session, { type: 'advance-phase', nextPhaseId: phase });
}
function started(profile: ScenarioDefinition): Session {
  const result = createGame(input(profile));
  if (result.status !== 'accepted') throw Error(JSON.stringify(result));
  const session = { state: result.nextState, events: [...result.events] };
  act(session, { type: 'set-allocation', method: 'manual', allocation });
  act(session, { type: 'start-game' });
  return session;
}
function firstDay(profile: ScenarioDefinition) {
  const session = started(profile);
  ruling(session);
  next(session, 'recognition');
  ruling(session);
  next(session, 'day');
  return session;
}
function activeNight(profile: ScenarioDefinition) {
  const session = firstDay(profile);
  ruling(session);
  next(session, 'night');
  return session;
}
function counts(session: Session) {
  return ['mafia', 'town'].map(
    (team) => session.state.players.filter((p) => p.teamId === team && p.status === 'alive').length,
  );
}
function replay(session: Session) {
  expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
}
function convertedWithLaterDeaths(profile: ScenarioDefinition): Session {
  const session = firstDay(profile);
  deaths(session, ['p3']);
  next(session, 'night', 'TEST_ONLY p3 exits; Mafia');
  note(session, {
    night: 1,
    quota: 2,
    recruitmentTarget: 'p7',
    recruitmentAttemptsLeft: 0,
    reporterActive: true,
    armor: { day: 0, night: 0, removedByConversion: true },
    privateDetectiveResult: ['p7', 'positive'],
  });
  const before = session.state.revision;
  ruling(
    session,
    [
      { kind: 'set-role', playerId: 'p7', roleId: 'mafia' },
      { kind: 'set-team', playerId: 'p7', teamId: 'mafia' },
      { kind: 'set-status', playerId: 'p2', status: 'eliminated' },
    ],
    true,
  );
  expect(session.state.revision).toBe(before + 1);
  expect(session.state.phase?.resolved).toBe(true);
  next(session, 'day', 'TEST_ONLY p2 exits; Mafia');
  ruling(session);
  next(session, 'night');
  note(session, {
    night: 2,
    startLiving: 8,
    quota: 2,
    mafiaTarget: 'p8',
    sniperTarget: 'p7',
    doctorTargets: ['p9', 'p10'],
    sniperShotsLeft: 0,
    recruitmentAttemptsLeft: 0,
    reporterActive: true,
    reporterPrivateResult: ['p7', 'positive'],
    armorRemovedByConversion: true,
  });
  deaths(session, ['p7', 'p8']);
  return session;
}

describe.each([
  { mode: 'once', profile: mafiaPlayNegotiation10Once },
  { mode: 'unlimited', profile: mafiaPlayNegotiation10Unlimited },
])('Mafia Play Negotiation10 $mode manual table', ({ mode, profile }) => {
  it('admits an exact ten-card manual variant with no automatic powers, ballots or wins', () => {
    expect(validateScenario(profile)).toMatchObject({
      valid: true,
      executable: false,
      unsupportedCapabilities: [],
    });
    expect(profile.id).toBe(`mafia-play-negotiation10-${mode}`);
    expect(profile.execution).toBe('manual');
    expect(profile.version).toBe('1.0.0');
    expect(profile.provenance.unresolved).toEqual([]);
    expect(
      projectScenarios.find((entry) => entry.id === profile.id && entry.version === profile.version),
    ).toEqual(profile);
    expect(projectScenarios.filter((entry) => entry.id === profile.id)).toHaveLength(1);
    expect(profile.winRules).toEqual([]);
    expect(profile.roles.flatMap((role) => role.abilities)).toEqual([]);
    expect(profile.phases.map((phase) => phase.id)).toEqual(['intro-day', 'recognition', 'day', 'night']);
    expect(profile.provenance).toMatchObject({ kind: 'adaptation', declaredRulesStatus: 'guide' });
    for (const phase of profile.phases) {
      expect(phase.resolution).toBe('manual');
      expect(phase.collectionOrder).toEqual([]);
      expect(phase.effectOrder).toEqual([]);
      expect(phase).not.toHaveProperty('voting');
      expect(phaseSupport(profile, phase).status).toBe('ruling-required');
    }
  });
  it('deals nine distinct role types as ten actual players and rejects altered counts', () => {
    expect(profile.presets[0]).toMatchObject({ id: 'negotiation10', playerCount: 10 });
    expect(profile.roles).toHaveLength(9);
    expect(validateSetup(profile, setup()).valid).toBe(true);
    const session = started(profile);
    expect(session.state.players.map((player) => player.roleId)).toEqual(DECK);
    expect(counts(session)).toEqual([3, 7]);
    expect(projectPrivateRole(session.state, 'p7')).toMatchObject({
      role: { name: { en: 'Armored' } },
      abilities: [],
    });
    expect(validateSetup(profile, { ...setup(), allocation: allocation.slice(0, 9) }).valid).toBe(false);
    expect(
      validateSetup(profile, {
        ...setup(),
        mode: 'custom',
        presetId: null,
        allocation: allocation.map((entry, index) => (index === 9 ? { ...entry, roleId: 'doctor' } : entry)),
      }).valid,
    ).toBe(false);
    replay(session);
  });
  it('states the independent night oracle without representing guide text as executable powers', () => {
    const start = section(profile, 'night-start').body.en;
    const doctor = section(profile, 'doctor').body.en;
    const sniper = section(profile, 'sniper').body.en;
    expect(start).toContain('Only players alive then choose');
    expect(start).toContain('same-night death does not cancel the action');
    expect(doctor).toContain('8 living at night start');
    expect(doctor).toContain('up to two distinct players');
    expect(doctor).toContain('every ordinary Mafia and Sniper shot');
    expect(doctor).toContain('Check Doctor rescue before spending night armor');
    expect(sniper).toContain('that target is not hit and Sniper exits instead');
    expect(sniper).toContain('protecting Sniper cannot stop this penalty');
    expect(sniper).toContain('spends no armor');
    expect(section(profile, 'mafia-shot').body.en).toContain(
      'neither the ordinary Mafia shot nor Sniper removes Boss',
    );
    expect(section(profile, 'conversion').body.en).toContain(
      'current role ordinary Mafia and current team Mafia',
    );
    expect(section(profile, 'reporter').body.en).toContain('including a failed request');
    expect(section(profile, 'endings-disclosure').body.en).toContain('do not declare victory midway');
    expect(profile.roles.flatMap((role) => role.abilities)).toEqual([]);
  });
  it('records the moderator-selected friendly-fire save and spent Sniper shot without an automatic resolver', () => {
    const session = activeNight(profile),
      publicBefore = projectPublicGame(session.state);
    note(session, {
      startLiving: 10,
      doctorQuota: 2,
      mafiaTarget: 'p3',
      sniperTarget: 'p3',
      doctorTargets: ['p3'],
      allOrdinaryHitsPrevented: true,
      sniperShotsLeft: 0,
    });
    ruling(session);
    expect(counts(session)).toEqual([3, 7]);
    expect(session.state.resources).toEqual([]);
    expect(session.state.intents).toEqual([]);
    expect(session.state.notes[0]!.text).toContain('"sniperShotsLeft":0');
    expect(projectPublicGame(session.state)).toEqual(publicBefore);
    expect(section(profile, 'doctor').body.en).toContain('every ordinary Mafia and Sniper shot');
    replay(session);
  });
  it('keeps post-Boss recruitment with Negotiator while ordinary shots still require survivor agreement', () => {
    const recruitment = [section(profile, 'recruitment-gate'), section(profile, 'recruitment-protocol')]
      .map((part) => part.body.en)
      .join(' ');
    expect(recruitment).toMatch(
      /after Boss (?:exits|leaves)(?=[^.]*Negotiator)(?=[^.]*(?:target|recipient))/i,
    );
    expect(recruitment).toContain('even when ordinary Mafia remains');
    expect(section(profile, 'mafia-shot').body.en).toMatch(
      /after Boss exits,[^.]*survivors must agree[^.]*no shot/i,
    );
    const authority = profile.provenance.sources.find((source) =>
      source.locator?.includes('NEG10-20261229-RECRUITMENT-AUTHORITY'),
    );
    expect(authority?.locator).toContain('Negotiator');
    expect(authority?.locator).toContain('ordinary Mafia');
    expect(authority?.locator).toContain('research/decisions/negotiation10-authority-2026-12-29.json');
    expect(
      authorityDecision.decisions.find((decision) => decision.id === 'NEG10-20261229-RECRUITMENT-AUTHORITY'),
    ).toMatchObject({
      accepted: true,
      clauses: {
        recruitmentTargetAuthorityAfterBossExit: 'negotiator-final-choice',
        survivingMafiaAgreementRequiredForRecruitmentTarget: false,
      },
    });
    const session = firstDay(profile);
    deaths(session, ['p1']);
    next(session, 'night', 'TEST_ONLY p1 exits; Mafia');
    expect(counts(session)).toEqual([2, 7]);
    const publicBefore = projectPublicGame(session.state);
    note(session, {
      ordinaryShotAgreement: false,
      ordinaryShot: 'none',
      recruitmentAuthority: 'p2',
      negotiatorTarget: 'p9',
      ordinaryMafiaPreference: 'p10',
      committedRecruitmentTarget: 'p9',
      recruitmentAttemptsLeft: 0,
      reporterActive: true,
    });
    const revision = session.state.revision;
    ruling(session, [
      { kind: 'set-role', playerId: 'p9', roleId: 'mafia' },
      { kind: 'set-team', playerId: 'p9', teamId: 'mafia' },
    ]);
    expect(session.state.revision).toBe(revision + 1);
    expect(session.state.phase?.resolved).toBe(true);
    expect(counts(session)).toEqual([3, 6]);
    expect(session.state.players.find((player) => player.id === 'p9')).toMatchObject({
      roleId: 'mafia',
      teamId: 'mafia',
      initialRoleId: 'citizen',
      initialTeamId: 'town',
    });
    expect(session.state.players.find((player) => player.id === 'p10')).toMatchObject({
      roleId: 'citizen',
      teamId: 'town',
      status: 'alive',
    });
    expect(session.state.notes[0]!.text).toContain('"committedRecruitmentTarget":"p9"');
    expect(projectPublicGame(session.state)).toEqual(publicBefore);
    expect(session.state.intents).toEqual([]);
    replay(session);
  });
  it('stores both starting-night actors dying in a legal Mafia-versus-Sniper exchange', () => {
    const session = activeNight(profile),
      before = session.state.revision;
    note(session, { mafiaTarget: 'p6', sniperTarget: 'p3', doctorTargets: [], sniperShotsLeft: 0 });
    deaths(session, ['p6', 'p3']);
    expect(session.state.revision).toBe(before + 2);
    expect(counts(session)).toEqual([2, 6]);
    expect(session.state.phase?.resolved).toBe(true);
    expect(session.state.lifecycle).toBe('active');
    expect(section(profile, 'examples-shots').body.en).toContain('Both starting-night actions count');
    replay(session);
  });
  it('records same-night role-and-team conversion before recruiter death and a later private two-death result', () => {
    const session = convertedWithLaterDeaths(profile);
    expect(counts(session)).toEqual([1, 5]);
    expect(session.state.players.find((player) => player.id === 'p7')).toMatchObject({
      roleId: 'mafia',
      teamId: 'mafia',
      initialRoleId: 'armored',
      initialTeamId: 'town',
      status: 'eliminated',
    });
    const conversion = session.state.rulings.find((entry) =>
      entry.effects.some((effect) => effect.kind === 'set-role' && effect.playerId === 'p7'),
    )!;
    expect(conversion.effects).toEqual([
      { kind: 'set-role', playerId: 'p7', roleId: 'mafia' },
      { kind: 'set-team', playerId: 'p7', teamId: 'mafia' },
      { kind: 'set-status', playerId: 'p2', status: 'eliminated' },
    ]);
    expect(session.state.players.find((player) => player.id === 'p2')?.status).toBe('eliminated');
    expect(session.state.players.find((player) => player.id === 'p8')?.status).toBe('eliminated');
    expect(session.state.notes[0]!.text).toContain('"reporterPrivateResult":["p7","positive"]');
    expect(projectPrivateRole(session.state, 'p7')?.role?.name.en).toBe('Ordinary Mafia');
    const publicBeforeAnnouncement = projectPublicGame(session.state);
    expect(publicBeforeAnnouncement.players.find((player) => player.id === 'p7')?.status).toBe('alive');
    expect(JSON.stringify(publicBeforeAnnouncement)).not.toMatch(
      /TEST_ONLY_PRIVATE|positive|armorRemovedByConversion|roleId|teamId/,
    );
    act(session, { type: 'announce-phase-result', text: 'TEST_ONLY p7 exits; Mafia. p8 exits; Town' });
    expect(projectPublicGame(session.state).players.find((player) => player.id === 'p7')?.status).toBe(
      'eliminated',
    );
    expect(JSON.stringify(projectPublicGame(session.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|positive|sniperShotsLeft|roleId|teamId/,
    );
    replay(session);
  });
  it('records private night armor separately from a public day break and permanent no-recruit marker', () => {
    const session = activeNight(profile),
      publicBefore = projectPublicGame(session.state);
    note(session, {
      armorPlayer: 'p7',
      unsavedMafiaHit: true,
      nightArmorLeft: mode === 'once' ? 0 : 'unlimited',
      dayArmorLeft: 1,
      publicDayArmorLoss: false,
      mayRecruit: true,
    });
    ruling(session);
    expect(session.state.players.find((player) => player.id === 'p7')).toMatchObject({
      roleId: 'armored',
      teamId: 'town',
      status: 'alive',
    });
    expect(projectPublicGame(session.state)).toEqual(publicBefore);
    next(session, 'day');
    note(session, {
      armorPlayer: 'p7',
      nightProtection: false,
      dayArmorLeft: 0,
      publicDayArmorLoss: true,
      mayRecruit: false,
      dayContinuation: 'no-exit-no-substitute',
    });
    ruling(session, [{ kind: 'set-role', playerId: 'p7', roleId: 'citizen' }]);
    expect(session.state.rulings.at(-1)!.effects).toEqual([
      { kind: 'set-role', playerId: 'p7', roleId: 'citizen' },
    ]);
    expect(session.state.players.find((player) => player.id === 'p7')).toMatchObject({
      roleId: 'citizen',
      teamId: 'town',
      initialRoleId: 'armored',
      status: 'alive',
    });
    next(session, 'night', 'TEST_ONLY p7 Armored shield broke; no exit');
    expect(session.state.notes[0]!.text).toContain('"mayRecruit":false');
    expect(section(profile, 'day-armor').body.en).toMatch(/not recruitable|cannot be recruited/);
    expect(section(profile, 'day-armor').body.en).toContain(
      'without an exit, a new ballot or a substitute candidate',
    );
    expect(JSON.stringify(projectPublicGame(session.state))).not.toMatch(
      /mayRecruit|nightProtection|TEST_ONLY_PRIVATE/,
    );
    replay(session);
  });
  it('requires the explicit outcome after every selected night exit, including superiority beyond parity', () => {
    const session = firstDay(profile);
    deaths(session, ['p9']);
    next(session, 'night', 'TEST_ONLY p9 exits; Town');
    deaths(session, ['p10']);
    next(session, 'day', 'TEST_ONLY p10 exits; Town');
    deaths(session, ['p5']);
    next(session, 'night', 'TEST_ONLY p5 exits; Town');
    expect(counts(session)).toEqual([3, 4]);
    note(session, {
      startLiving: 7,
      doctorQuota: 1,
      doctor: 'pass',
      mafiaTarget: 'p4',
      sniperTarget: 'p8',
      mistakenTownTargetUnharmed: true,
      sniperShotsLeft: 0,
    });
    deaths(session, ['p4', 'p6']);
    expect(counts(session)).toEqual([3, 2]);
    expect(session.state.lifecycle).toBe('active');
    expect(session.state.outcome).toBeNull();
    expect(evaluateWin(session.state).status).toBe('needs-ruling');
    const automatic: GameOutcome = {
      kind: 'winners',
      winnerTeamIds: ['mafia'],
      winnerPlayerIds: [],
      basis: 'rule',
      reason: 'TEST_ONLY refused automatic outcome',
      ruleRefs: ['MPN10-10'],
    };
    expect(
      executeCommand(session.state, envelope(session.state, { type: 'finish-game', outcome: automatic }))
        .status,
    ).not.toBe('accepted');
    act(session, { type: 'announce-phase-result', text: 'TEST_ONLY p4 and p6 exit; Town' });
    act(session, {
      type: 'finish-game',
      outcome: {
        ...automatic,
        basis: 'manual',
        reason: 'TEST_ONLY all night effects complete; three Mafia exceed two Town',
      },
    });
    expect(session.state.lifecycle).toBe('finished');
    expect(session.state.outcome?.winnerTeamIds).toEqual(['mafia']);
    replay(session);
  });
  it('pins the armor variant and guide through package reimport and later source edits', () => {
    const supplied = structuredClone(profile),
      expected = structuredClone(profile);
    const other = mode === 'once' ? mafiaPlayNegotiation10Unlimited : mafiaPlayNegotiation10Once;
    expect(other.id).not.toBe(profile.id);
    expect(parseScenarioPackage(exportScenarioPackage([supplied, other]))).toEqual([expected, other]);
    const created = createGame({ ...input(profile), scenario: supplied });
    if (created.status !== 'accepted') throw Error(JSON.stringify(created));
    (supplied.guide!.sections[0]!.body as { en: string }).en = 'TEST_ONLY later custom guide';
    expect(created.nextState.scenario).toEqual(expected);
    expect(created.nextState.scenario.id).toBe(`mafia-play-negotiation10-${mode}`);
  });
  it('restores the selected guide, converted identity, completed deaths and private ledger from encrypted Backup', async () => {
    const { store, name } = await makeStore(callbacks);
    const workspace = await store.createWorkspace({
      label: `TEST_ONLY Negotiation ${mode}`,
      protection: { mode: 'plain' },
    });
    const session = convertedWithLaterDeaths(profile),
      publicBefore = projectPublicGame(session.state);
    let previous: GameState | null = null,
      offset = 0;
    while (offset < session.events.length) {
      const commandId = session.events[offset]!.commandId;
      let end = offset + 1;
      while (end < session.events.length && session.events[end]!.commandId === commandId) end++;
      const batch = session.events.slice(offset, end),
        replayed = replayGame(previous, batch);
      if (!replayed.valid || !replayed.state) throw Error('TEST_ONLY invalid command batch');
      await store.commitGame(workspace, {
        gameId: replayed.state.id,
        expectedRevision: previous?.revision ?? null,
        commitId: commandId,
        snapshot: replayed.state,
        events: batch,
      });
      previous = replayed.state;
      offset = end;
    }
    expect((await store.read<GameState>(workspace, 'games', session.state.id))!.value).toEqual(session.state);
    const backup = await store.exportBackup(
      { kind: 'game', session: workspace, gameId: session.state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY portable Negotiation phrase' },
    );
    const stage = await store.stageImport(backup, { passphrase: 'TEST_ONLY portable Negotiation phrase' });
    expect(stage.summary).toMatchObject({ version: 2, encrypted: true, compression: 'gzip', gameCount: 1 });
    const [restored] = await store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored Negotiation phrase' },
    });
    expect(restored!.id).not.toBe(workspace.workspaceId);
    store.close();
    const reopened = (await makeStore({ ...callbacks, name })).store;
    const imported = await reopened.unlockWorkspace(restored!.id, 'TEST_ONLY restored Negotiation phrase');
    const recovered = (await reopened.read<GameState>(imported, 'games', session.state.id))!.value;
    expect(recovered).toEqual(session.state);
    expect(recovered.scenario.id).toBe(`mafia-play-negotiation10-${mode}`);
    expect(recovered.scenario.guide).toEqual(profile.guide);
    expect(recovered.players.find((player) => player.id === 'p7')).toMatchObject({
      roleId: 'mafia',
      teamId: 'mafia',
      initialRoleId: 'armored',
      status: 'eliminated',
    });
    expect(recovered.notes[0]!.text).toContain('"reporterPrivateResult":["p7","positive"]');
    expect(projectPublicGame(recovered)).toEqual(publicBefore);
    expect(await reopened.list(imported, 'scenarios')).toEqual([]);
    expect(replayGame(null, await readAllGameEvents(reopened, imported, recovered.id))).toEqual({
      valid: true,
      state: recovered,
    });
    const resumed = { state: recovered, events: [] };
    next(resumed, 'day', 'TEST_ONLY p7 exits; Mafia. p8 exits; Town');
    expect(resumed.state.notes).toEqual(recovered.notes);
    expect(validateGameState(resumed.state).valid).toBe(true);
    expect(JSON.stringify(projectPublicGame(resumed.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|positive|armorRemovedByConversion|roleId|teamId/,
    );
  });
  it('bounds bilingual guide sections and keeps every citation tied to actual provenance', () => {
    const guide = profile.guide!,
      sources = profile.provenance.sources;
    expect(guide.sections).toHaveLength(24);
    expect(new Set(guide.sections.map((part) => part.id)).size).toBe(24);
    expect(new Set(sources.map((source) => source.id)).size).toBe(sources.length);
    for (const part of guide.sections) {
      for (const language of ['fa', 'en'] as const) {
        expect(part.title[language].trim()).not.toBe('');
        expect(part.body[language].trim()).not.toBe('');
        expect(part.body[language].length).toBeLessThanOrEqual(20000);
      }
      expect(part.ruleRefs.length).toBeGreaterThan(0);
      expect(part.ruleRefs.every((id) => sources.some((source) => source.id === id))).toBe(true);
    }
    expect(sources.find((source) => source.id === 'MPN10-S4')?.url).toBe('https://gorgine.com/roles/sniper/');
    expect(sources.find((source) => source.id === 'MPN10-S7')?.url).toBe(
      'https://gorgine.com/scenarios/negotiator/',
    );
    expect(sources.find((source) => source.id === 'MPN10-05')?.locator).toContain('NEG10-20261229-ARMOR');
  });
  it('keeps introduction and recognition powerless and requires explicit active-night results', () => {
    const session = started(profile);
    expect(session.state.phase?.phaseId).toBe('intro-day');
    ruling(session);
    next(session, 'recognition');
    expect(session.state.resources).toEqual([]);
    expect(session.state.observations).toEqual([]);
    ruling(session);
    next(session, 'day');
    ruling(session);
    next(session, 'night');
    const before = structuredClone(session.state);
    expect(resolvePhasePreview(before).status).toBe('needs-ruling');
    const result = executeCommand(before, envelope(before, { type: 'resolve-phase' }));
    expect(result.status).not.toBe('accepted');
    expect(result).not.toHaveProperty('events');
    expect(session.state).toEqual(before);
    expect(section(profile, 'opening').body.en).toMatch(
      /Recognition night has no shot, save, inquiry or recruitment/,
    );
    replay(session);
  });
});
