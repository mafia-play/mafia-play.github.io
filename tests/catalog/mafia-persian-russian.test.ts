import { describe, expect, it } from 'vitest';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { makeAllocation } from '../../src/app/setup';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import {
  mafiaPersianRussianBase,
  mafiaPersianRussianGuide,
  mafiaPersianRussianSources,
} from '../../src/data/scenarios/mafia-persian-russian';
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
import { projectScenarios } from '../../src/features/catalog/builtins';
import {
  exportScenarioPackage,
  parseScenarioPackage,
  phaseSupport,
} from '../../src/features/catalog/packages';
import { envelope } from '../domain/fixtures';
import { makeStore } from '../storage/helpers';

// Literal arithmetic examples of the source ratio, with the app recorder outside the roster.
const SIX = ['mafia', 'mafia', 'citizen', 'citizen', 'citizen', 'citizen'];
const NINE = ['mafia', 'mafia', 'mafia', 'citizen', 'citizen', 'citizen', 'citizen', 'citizen', 'citizen'];
const TWELVE = [
  'mafia',
  'mafia',
  'mafia',
  'mafia',
  'citizen',
  'citizen',
  'citizen',
  'citizen',
  'citizen',
  'citizen',
  'citizen',
  'citizen',
];

function input(deck: readonly string[] = SIX, mode: 'standard' | 'custom' = 'standard'): CreateGameInput {
  const players = deck.map((_role, index) => ({
    id: `p${index + 1}`,
    name: `TEST_ONLY player ${index + 1}`,
  }));
  return {
    id: 'TEST_ONLY_russian_game',
    commandId: 'TEST_ONLY_russian_create',
    at: '2026-12-02T22:00:00.000Z',
    name: 'TEST_ONLY Russian table',
    scenario: structuredClone(mafiaPersianRussianBase),
    mode,
    presetId: mode === 'standard' ? `russian-${deck.length}` : null,
    players,
    seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    historyPolicy: 'budgeted-v1',
  };
}
function setup(deck: readonly string[], mode: 'standard' | 'custom' = 'standard'): SetupInput {
  const value = input(deck, mode);
  return {
    mode,
    presetId: value.presetId,
    players: value.players,
    seats: value.seats,
    allocation: value.players.map((player, index) => ({ playerId: player.id, roleId: deck[index]! })),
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
function started(deck: readonly string[] = SIX, mode: 'standard' | 'custom' = 'standard'): Session {
  const created = createGame(input(deck, mode));
  if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
  const session = { state: created.nextState, events: [...created.events] };
  act(session, { type: 'set-allocation', allocation: setup(deck, mode).allocation, method: 'manual' });
  act(session, { type: 'start-game' });
  return session;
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
function ruling(session: Session, playerId?: string): void {
  act(session, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_ruling_${session.state.revision + 1}`,
    issueCodes: [],
    reason:
      'TEST_ONLY recorder records physical recognition or an exit decided under pre-agreed table conventions',
    effects: playerId ? [{ kind: 'set-status', playerId, status: 'eliminated' }] : [],
    resolvesPhase: true,
  });
}
function announce(session: Session): void {
  act(session, { type: 'announce-phase-result', text: 'TEST_ONLY announced completed procedure' });
}
function nextRound(session: Session): void {
  announce(session);
  act(session, { type: 'advance-phase', nextPhaseId: 'day' });
}
function opened(): Session {
  const session = started();
  ruling(session);
  nextRound(session);
  return session;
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
    reason: 'TEST_ONLY recorder checks the separately selected general-site victory clause',
    ruleRefs: ['MPR-04', 'MPR-05'],
  };
}
const section = (id: string) => mafiaPersianRussianGuide.sections.find((value) => value.id === id)!;

describe('Mafia Persian Russian manual profile', () => {
  it('admits only the bounded plain-role base and no automatic action, ballot or victory claim', () => {
    const validation = validateScenario(mafiaPersianRussianBase);
    expect(validation.valid).toBe(true);
    expect(validation.executable).toBe(false);
    expect(validation.unsupportedCapabilities).toEqual([]);
    expect(mafiaPersianRussianBase).toMatchObject({
      id: 'mafia-persian-russian-base',
      familyId: 'mafia-persian-russian',
      version: '1.0.0',
      execution: 'manual',
      winRules: [],
      provenance: { kind: 'adaptation', declaredRulesStatus: 'guide' },
    });
    expect(mafiaPersianRussianBase.roles.map((role) => role.id)).toEqual(['citizen', 'mafia']);
    expect(mafiaPersianRussianBase.roles.flatMap((role) => role.abilities)).toEqual([]);
    for (const phase of mafiaPersianRussianBase.phases) {
      expect(phase.resolution).toBe('manual');
      expect(phase).not.toHaveProperty('voting');
      expect(phase.effectOrder).toEqual([]);
      expect(phaseSupport(mafiaPersianRussianBase, phase).status).toBe('ruling-required');
    }
  });

  it.each([
    ['russian-6', SIX, 2, 4],
    ['russian-9', NINE, 3, 6],
    ['russian-12', TWELVE, 4, 8],
  ] as const)(
    'pins %s as an exact one-third Standard deck, excluding the nonplaying recorder',
    (presetId, deck, mafia, town) => {
      expect(projectScenarios).toContain(mafiaPersianRussianBase);
      const preset = mafiaPersianRussianBase.presets.find((value) => value.id === presetId)!;
      expect(preset).toMatchObject({
        playerCount: deck.length,
        roles: [
          { roleId: 'mafia', count: mafia },
          { roleId: 'citizen', count: town },
        ],
      });
      expect(mafia * 3).toBe(deck.length);
      const configuration = setup(deck);
      const allocation = makeAllocation(
        configuration.players,
        Object.fromEntries(preset.roles.map((value) => [value.roleId, value.count])),
        'ordered',
      );
      expect(allocation.map((value) => value.roleId)).toEqual(deck);
      expect(validateSetup(mafiaPersianRussianBase, { ...configuration, allocation }).valid).toBe(true);
      const session = started(deck);
      expect(session.state.mode).toBe('standard');
      expect(session.state.players).toHaveLength(deck.length);
      expect(counts(session.state)).toEqual([mafia, town]);
      expect(session.state.phase!.phaseId).toBe('recognition');
      expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
    },
  );

  it('keeps a wrong-ratio Custom deck classified Custom while refusing it as the Standard nine-player deck', () => {
    const changed = [
      'mafia',
      'mafia',
      'citizen',
      'citizen',
      'citizen',
      'citizen',
      'citizen',
      'citizen',
      'citizen',
    ];
    expect(validateSetup(mafiaPersianRussianBase, setup(changed)).issues).toContainEqual(
      expect.objectContaining({ code: 'PRESET_COMPOSITION_MISMATCH' }),
    );
    const created = createGame(input(changed));
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    refused(
      { state: created.nextState, events: [...created.events] },
      { type: 'set-allocation', allocation: setup(changed).allocation, method: 'manual' },
      'PRESET_COMPOSITION_MISMATCH',
    );
    expect(validateSetup(mafiaPersianRussianBase, setup(changed, 'custom')).valid).toBe(true);
    const custom = started(changed, 'custom');
    expect(custom.state).toMatchObject({ mode: 'custom', presetId: null });
    expect(counts(custom.state)).toEqual([2, 7]);
    expect(section('custom').body.en).toContain('a Custom deck is not claimed source-standard');
    expect(section('custom').body.en).toContain('individual role bounds do not enforce the one-third ratio');
    expect(mafiaPersianRussianBase.description.en).toContain('Custom deck is not claimed source-standard');
  });

  it.each([
    ['below the app range', ['mafia', 'citizen', 'citizen', 'citizen', 'citizen']],
    ['above the app range', ['mafia', 'mafia', 'mafia', 'mafia', ...Array<string>(9).fill('citizen')]],
  ])('refuses %s without claiming a publisher minimum or maximum', (_label, deck) => {
    expect(validateSetup(mafiaPersianRussianBase, setup(deck, 'custom')).issues).toContainEqual(
      expect.objectContaining({ code: 'ROLE_COPY_LIMIT' }),
    );
    expect(section('counts').body.en).toContain('not a publisher maximum');
  });

  it('contains only one opening recognition followed by repeated discussion/vote rounds', () => {
    expect(mafiaPersianRussianBase.initialPhaseId).toBe('recognition');
    expect(
      mafiaPersianRussianBase.phases.map((phase) => ({
        id: phase.id,
        kind: phase.kind,
        wake: phase.wakeOrder,
        next: phase.transitions.map((transition) => transition.to),
      })),
    ).toEqual([
      { id: 'recognition', kind: 'intro', wake: ['mafia'], next: ['day'] },
      { id: 'day', kind: 'day', wake: [], next: ['day'] },
    ]);
    expect(mafiaPersianRussianBase.phases.some((phase) => phase.kind === 'night')).toBe(false);
    expect(section('opening').body.en).toContain('Nobody shoots or is eliminated during this opening');
  });

  it('preserves source voting ambiguity and the narrow two-defender restriction without another scenario’s rights rule', () => {
    const conventions = section('conventions').body.en;
    expect(conventions).toContain('denominator and exact entry/exit threshold');
    expect(conventions).toContain('odd-count rounding');
    expect(conventions).toContain(
      'self-voting, multiple targets, ties, no candidate, one defender and more than two defenders',
    );
    expect(conventions).toContain('two defenders cannot vote for each other');
    expect(conventions).toContain('does not remove both from all voting');
    expect(section('second-ballot').body.en).toContain('Do not equate this with a blanket ban');
  });

  it('distinguishes an app recorder from the source’s playing physical facilitator and role announcement from card display', () => {
    expect(section('recorder').body.en).toContain(
      'A participant may facilitate only opening recognition and votes',
    );
    expect(section('recorder').body.en).toContain('choose a nonplaying recorder');
    expect(section('recorder').body.en).toContain('Do not count that person as a player, voter');
    expect(section('exit').body.en).toContain('An exiting player announces their own role');
    expect(section('exit').body.en).toContain('does not itself prescribe showing a card or a will duration');
    expect(section('victory').body.en).toContain('does not present it as an explicit Russian-article ending');
    expect(section('victory').body.en).toContain(
      'neither an independent personal win nor a survivors-only requirement',
    );
  });
});

describe('Russian manual lifecycle and private record', () => {
  it('requires an explicit nonlethal recognition ruling and neutral announcement before day', () => {
    const session = started();
    act(session, {
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_conventions',
        text: 'TEST_ONLY_PRIVATE table recorded exact voting conventions before dealing',
      },
    });
    expect(session.state.players.every((player) => player.status === 'alive')).toBe(true);
    expect(session.state.intents).toEqual([]);
    expect(session.state.resources).toEqual([]);
    expect(session.state.observations).toEqual([]);
    expect(resolvePhasePreview(session.state).status).toBe('needs-ruling');
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'PHASE_NOT_RESOLVED');
    ruling(session);
    expect(session.state.players.every((player) => player.status === 'alive')).toBe(true);
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'ANNOUNCEMENT_REQUIRED');
    expect(projectPublicGame(session.state).phaseName).toEqual({
      fa: 'شناسایی آغازین',
      en: 'Opening recognition',
    });
    expect(JSON.stringify(projectPublicGame(session.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|roleId|teamId|wakeOrder|MPR-|guide|sources/,
    );
    expect(projectPrivateRole(session.state, 'p1')).toMatchObject({
      role: { name: { en: 'Mafia member' } },
      abilities: [],
    });
    nextRound(session);
    expect(session.state.phase!.phaseId).toBe('day');
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('keeps vote tally advisory and does not manufacture a night or automatic defense/exit', () => {
    const session = opened();
    for (const voterId of ['p1', 'p2', 'p4', 'p5'])
      act(session, { type: 'record-vote', voterId, targetId: 'p3' });
    expect(session.state.votes).toHaveLength(4);
    expect(session.state.phase!.resolved).toBe(false);
    expect(session.state.players[2]!.status).toBe('alive');
    expect(projectPublicGame(session.state)).not.toHaveProperty('voting');
    ruling(session, 'p3');
    expect(counts(session.state)).toEqual([2, 3]);
    expect(projectPublicGame(session.state).players[2]!.status).toBe('alive');
    announce(session);
    expect(projectPublicGame(session.state).players[2]!.status).toBe('eliminated');
    refused(session, { type: 'advance-phase', nextPhaseId: 'recognition' }, 'ILLEGAL_PHASE_TRANSITION');
    refused(session, { type: 'advance-phase', nextPhaseId: 'night' }, 'ILLEGAL_PHASE_TRANSITION');
    act(session, { type: 'advance-phase', nextPhaseId: 'day' });
    expect(session.state.votes).toEqual([]);
    expect(counts(session.state)).toEqual([2, 3]);
    refused(session, { type: 'record-vote', voterId: 'p3', targetId: 'p1' }, 'VOTER_CANNOT_VOTE');
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('records exact positive parity after two valid Town exits with no night loss between rounds', () => {
    const session = opened();
    ruling(session, 'p3');
    expect(counts(session.state)).toEqual([2, 3]);
    nextRound(session);
    expect(counts(session.state)).toEqual([2, 3]);
    ruling(session, 'p4');
    expect(counts(session.state)).toEqual([2, 2]);
    expect(session.state.lifecycle).toBe('active');
    expect(evaluateWin(session.state).status).toBe('needs-ruling');
    refused(
      session,
      { type: 'finish-game', outcome: { ...outcome('mafia'), basis: 'rule' } },
      'UNSUPPORTED_RULE_OUTCOME',
    );
    act(session, { type: 'finish-game', outcome: outcome('mafia') });
    expect(projectPublicGame(session.state).outcome).toEqual({
      kind: 'winners',
      winnerTeamIds: ['mafia'],
      winnerPlayerIds: [],
      winnerTeamNames: [{ fa: 'مافیا', en: 'Mafia' }],
    });
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('records Town victory after all Mafia exit without inventing personal survivors-only winners', () => {
    const session = opened();
    ruling(session, 'p3');
    nextRound(session);
    ruling(session, 'p1');
    expect(counts(session.state)).toEqual([1, 3]);
    nextRound(session);
    ruling(session, 'p2');
    expect(counts(session.state)).toEqual([0, 3]);
    act(session, { type: 'finish-game', outcome: outcome('town') });
    expect(session.state.players[2]!.status).toBe('eliminated');
    expect(session.state.outcome).toEqual(outcome('town'));
    expect(validateGameState(session.state).valid).toBe(true);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('keeps source and guide copies pinned through scenario packages and creation', () => {
    const supplied = structuredClone(mafiaPersianRussianBase);
    const expected = structuredClone(supplied);
    const [packaged] = parseScenarioPackage(exportScenarioPackage([supplied]));
    expect(packaged).toEqual(expected);
    const created = createGame({ ...input(), scenario: supplied });
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    (supplied.guide!.sections[0].body as { en: string }).en = 'TEST_ONLY later personal guide';
    expect(created.nextState.scenario).toEqual(expected);
    expect(replayGame(null, created.events)).toEqual({ valid: true, state: created.nextState });
    expect(mafiaPersianRussianGuide.sections).toHaveLength(14);
    expect(new Set(mafiaPersianRussianGuide.sections.map((value) => value.id)).size).toBe(14);
    for (const value of mafiaPersianRussianGuide.sections) {
      expect(value.body.fa.trim()).not.toBe('');
      expect(value.body.en.trim()).not.toBe('');
      expect(
        value.ruleRefs.every((id) => mafiaPersianRussianSources.some((source) => source.id === id)),
      ).toBe(true);
    }
    expect(mafiaPersianRussianSources.map((source) => source.id)).toEqual([
      'MPR-01',
      'MPR-02',
      'MPR-03',
      'MPR-04',
      'MPR-05',
    ]);
    expect(mafiaPersianRussianSources[3].url).toBe('https://tgmafia.com/mafia-game/');
    expect(mafiaPersianRussianSources[4].url).toBeNull();
  });

  it('restores the exact manual round and guide from encrypted compressed Backup without a scenario library', async () => {
    const callbacks = {
      validateDocument,
      validateEvent: validateStoredEvent,
      validateGameHistory: validateHistory,
    };
    const { store, name } = await makeStore(callbacks);
    const workspace = await store.createWorkspace({
      label: 'TEST_ONLY Russian workspace',
      protection: { mode: 'plain' },
    });
    const session = opened();
    act(session, {
      type: 'set-note',
      note: { id: 'TEST_ONLY_saved_rules', text: 'TEST_ONLY_PRIVATE table conventions remain local' },
    });
    ruling(session, 'p3');
    let previous: GameState | null = null;
    for (const event of session.events) {
      const replayed = replayGame(previous, [event]);
      if (!replayed.valid || !replayed.state) throw new Error('TEST_ONLY snapshot replay failed');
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
      { compression: 'gzip', passphrase: 'TEST_ONLY Russian portable phrase' },
    );
    const stage = await store.stageImport(backup, { passphrase: 'TEST_ONLY Russian portable phrase' });
    expect(stage.summary).toMatchObject({ version: 2, encrypted: true, compression: 'gzip', gameCount: 1 });
    const restored = await store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY Russian restored phrase' },
    });
    expect(restored[0]!.id).not.toBe(workspace.workspaceId);
    store.close();
    const reopened = (await makeStore({ ...callbacks, name })).store;
    const imported = await reopened.unlockWorkspace(restored[0]!.id, 'TEST_ONLY Russian restored phrase');
    const recovered = (await reopened.read<GameState>(imported, 'games', session.state.id))!.value;
    expect(recovered).toEqual(session.state);
    expect(await reopened.list(imported, 'scenarios')).toEqual([]);
    expect(replayGame(null, await readAllGameEvents(reopened, imported, recovered.id))).toEqual({
      valid: true,
      state: recovered,
    });
    expect(JSON.stringify(projectPublicGame(recovered))).not.toMatch(
      /TEST_ONLY_PRIVATE|MPR-|guide|roleId|teamId/,
    );
    const resumed = { state: recovered, events: [] };
    nextRound(resumed);
    expect(resumed.state.phase!.phaseId).toBe('day');
    expect(resumed.state.scenario.guide).toEqual(mafiaPersianRussianGuide);
  });
});
