import { describe, expect, it } from 'vitest';
import readings from '../../research/verification/looney-three-wolves-readings-2026-12-31.json';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { makeAllocation } from '../../src/app/setup';
import { aggregateStatistics, deriveTimeline } from '../../src/app/statistics';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import { looneyWerewolfBase } from '../../src/data/looney-werewolf';
import { looneyThreeWolvesGuide } from '../../src/data/guides/looney-three-wolves-guide';
import { looneyWerewolfThreeWolves } from '../../src/data/scenarios/looney-werewolf-three-wolves';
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

const DECK = [
  'werewolf',
  'werewolf',
  'werewolf',
  'seer',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
];
const PDF_HASH = '8bcdfcfd56f84b05ede81b21625a9350682c55f75128b8187083f61d6e4e6d26';

function input(deck: readonly string[] = DECK, standard = true): CreateGameInput {
  const players = deck.map((_role, index) => ({
    id: `p${index + 1}`,
    name: `TEST_ONLY player ${index + 1}`,
  }));
  return {
    id: 'TEST_ONLY_looney_three_wolves',
    commandId: 'TEST_ONLY_create_looney_three_wolves',
    at: '2026-12-31T20:00:00.000Z',
    name: 'TEST_ONLY fifteen-player Looney table',
    scenario: structuredClone(looneyWerewolfThreeWolves),
    mode: standard ? 'standard' : 'custom',
    presetId: standard ? 'fifteen-three-wolves' : null,
    players,
    seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    historyPolicy: 'budgeted-v1',
  };
}

function setup(deck: readonly string[] = DECK, standard = true): SetupInput {
  const value = input(deck, standard);
  return {
    mode: value.mode,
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

function started(): Session {
  const result = createGame(input());
  if (result.status !== 'accepted') throw new Error(JSON.stringify(result));
  const session = { state: result.nextState, events: [...result.events] };
  act(session, { type: 'set-allocation', allocation: setup().allocation, method: 'manual' });
  act(session, { type: 'start-game' });
  return session;
}

function refused(session: Session, command: GameCommand, code: string): void {
  const original = structuredClone(session.state);
  const result = executeCommand(session.state, envelope(session.state, command));
  expect(result.status).not.toBe('accepted');
  if (result.status === 'accepted') throw new Error('TEST_ONLY expected refusal');
  expect(result.issues).toContainEqual(expect.objectContaining({ code }));
  expect(result).not.toHaveProperty('events');
  expect(session.state).toEqual(original);
}

function eliminate(session: Session, playerIds: readonly string[]): void {
  act(session, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_looney_ruling_${session.state.revision + 1}`,
    issueCodes: [],
    reason: 'TEST_ONLY moderator records the printed procedure through the manual app mapping',
    effects: playerIds.map((playerId) => ({ kind: 'set-status', playerId, status: 'eliminated' })),
    resolvesPhase: true,
  });
}

function next(session: Session, nextPhaseId: 'day' | 'night'): void {
  act(session, { type: 'announce-phase-result', text: 'TEST_ONLY announced revealed victim card' });
  act(session, { type: 'advance-phase', nextPhaseId });
}

function living(state: GameState): [number, number] {
  return [
    state.players.filter((player) => player.status === 'alive' && player.teamId === 'werewolves').length,
    state.players.filter((player) => player.status === 'alive' && player.teamId === 'village').length,
  ];
}

function winners(teamId: string, playerIds: readonly string[]): GameOutcome {
  return {
    kind: 'winners',
    winnerTeamIds: [teamId],
    winnerPlayerIds: [...playerIds],
    basis: 'manual',
    reason: 'TEST_ONLY moderator checked the printed ending and surviving personal winners',
    ruleRefs: ['L3W-06', 'L3W-08'],
  };
}

describe('Looney fifteen-player three-Wolf selection', () => {
  it('supports a valid manual profile without manufactured attacks, inquiries, ballots or wins', () => {
    expect(validateScenario(looneyWerewolfThreeWolves)).toMatchObject({
      valid: true,
      executable: false,
      unsupportedCapabilities: [],
    });
    expect(looneyWerewolfThreeWolves).toMatchObject({
      id: 'looney-werewolf-three-wolves',
      familyId: 'looney-werewolf',
      version: '1.0.0',
      execution: 'manual',
      initialPhaseId: 'night',
      winRules: [],
      provenance: { kind: 'adaptation', declaredRulesStatus: 'guide' },
    });
    expect(looneyWerewolfThreeWolves.roles.flatMap((role) => role.abilities)).toEqual([]);
    expect(looneyWerewolfThreeWolves).not.toHaveProperty('items');
    expect(looneyWerewolfThreeWolves).not.toHaveProperty('abilityOwnership');
    expect(looneyWerewolfThreeWolves.phases.map((phase) => [phase.id, phase.wakeOrder])).toEqual([
      ['night', ['werewolf', 'seer']],
      ['day', []],
    ]);
    for (const phase of looneyWerewolfThreeWolves.phases) {
      expect(phase.resolution).toBe('manual');
      expect(phase.effectOrder).toEqual([]);
      expect(phase.collectionOrder).toEqual([]);
      expect(phase.requiresAnnouncement).toBe(true);
      expect(phase).not.toHaveProperty('voting');
      expect(phase).not.toHaveProperty('actorOrder');
      expect(phaseSupport(looneyWerewolfThreeWolves, phase).status).toBe('ruling-required');
    }
  });

  it('uses one exact deck and excludes the moderator from allocation under either printed count reading', () => {
    expect(looneyWerewolfThreeWolves.presets).toHaveLength(1);
    const preset = looneyWerewolfThreeWolves.presets[0]!;
    expect(preset).toMatchObject({
      id: 'fifteen-three-wolves',
      playerCount: 15,
      roles: [
        { roleId: 'werewolf', count: 3 },
        { roleId: 'seer', count: 1 },
        { roleId: 'villager', count: 11 },
      ],
    });
    expect(preset.roles.reduce((sum, role) => sum + role.count, 0)).toBe(15);
    for (const possibleSourceCount of [15, 16]) {
      expect(possibleSourceCount).toBeGreaterThan(14);
      expect(possibleSourceCount).toBeGreaterThanOrEqual(7);
      expect(possibleSourceCount).toBeLessThanOrEqual(16);
    }
    const allocation = makeAllocation(setup().players, { werewolf: 3, seer: 1, villager: 11 }, 'ordered');
    expect(allocation.map((entry) => entry.roleId)).toEqual(DECK);
    expect(validateSetup(looneyWerewolfThreeWolves, { ...setup(), allocation })).toEqual({
      valid: true,
      issues: [],
    });
    const session = started();
    expect(session.state.players).toHaveLength(15);
    expect(session.state.players.map((player) => player.roleId)).toEqual(DECK);
    expect(session.state.phase).toMatchObject({ phaseId: 'night', number: 1, resolved: false });
    expect(session.state.scenario.guide).toEqual(looneyThreeWolvesGuide);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it.each([
    ['fourteen dealt players', DECK.slice(0, 14)],
    ['sixteen dealt players', [...DECK, 'villager']],
    ['only two Wolves', ['villager', ...DECK.slice(1)]],
    ['a fourth Wolf', [...DECK.slice(0, 14), 'werewolf']],
    ['a second Seer', [...DECK.slice(0, 14), 'seer']],
    ['no Seer', [...DECK.slice(0, 3), 'villager', ...DECK.slice(4)]],
  ])('refuses %s without weakening the exact composition through custom allocation', (_label, deck) => {
    expect(validateSetup(looneyWerewolfThreeWolves, setup(deck, false)).issues).toContainEqual(
      expect.objectContaining({ code: 'ROLE_COPY_LIMIT' }),
    );
    const created = createGame(input(deck, false));
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    refused(
      { state: created.nextState, events: [...created.events] },
      {
        type: 'set-allocation',
        allocation: setup(deck, false).allocation,
        method: 'manual',
      },
      'ROLE_COPY_LIMIT',
    );
  });

  it('preserves the earlier two-Wolf version and does not create ambiguous fourteen or sixteen presets', () => {
    expect(looneyWerewolfBase.version).toBe('1.0.0');
    expect(looneyWerewolfBase.id).toBe('looney-werewolf-base');
    expect(looneyWerewolfBase.roles.find((role) => role.id === 'werewolf')).toMatchObject({
      minCopies: 2,
      maxCopies: 2,
    });
    expect(looneyWerewolfBase.roles.find((role) => role.id === 'villager')).toMatchObject({
      minCopies: 4,
      maxCopies: 10,
    });
    expect(looneyWerewolfBase.presets.map((preset) => preset.playerCount)).toEqual([7, 9, 11]);
    expect(looneyWerewolfThreeWolves.presets.map((preset) => preset.playerCount)).toEqual([15]);
    expect(looneyWerewolfBase.provenance.sources.every((source) => !source.id.startsWith('L3W-'))).toBe(true);
  });

  it('keeps source facts, arithmetic and application instructions distinct in both languages', () => {
    const sources = looneyWerewolfThreeWolves.provenance.sources;
    const sourceIds = new Set(sources.map((source) => source.id));
    expect(sourceIds.size).toBe(sources.length);
    expect(JSON.stringify(sources)).toContain(PDF_HASH);
    for (const source of sources.slice(0, 7)) {
      expect(source.url).toBe('https://www.looneylabs.com/sites/default/files/literature/AYAW-Rules.pdf');
      expect(source.accessedAt).toBeNull();
    }
    expect(sources[7]).toMatchObject({ id: 'L3W-08', url: null });
    const sections = looneyThreeWolvesGuide.sections;
    expect(sections).toHaveLength(18);
    expect(new Set(sections.map((section) => section.id)).size).toBe(18);
    for (const section of sections) {
      for (const language of ['fa', 'en'] as const) {
        expect(section.title[language].trim()).not.toBe('');
        expect(section.body[language].trim()).not.toBe('');
      }
      expect(section.ruleRefs.every((ref) => sourceIds.has(ref))).toBe(true);
    }
    expect(sections.find((section) => section.id === 'other-recommendations')!.body.en).toContain(
      'does not enable it',
    );
    expect(sections.find((section) => section.id === 'endings')!.body.en).toContain(
      'equality, not greater-than-or-equal',
    );
    expect(sections.find((section) => section.id === 'limits')!.body.en).toContain('ballot/deadlock');
    expect(looneyWerewolfThreeWolves.provenance.unresolved.join(' ')).toContain('denominator');
    expect(looneyWerewolfThreeWolves.provenance.unresolved.join(' ')).toContain('no-kill default');
  });

  it('pins the complete guide and source version independently of a later personal copy', () => {
    const supplied = structuredClone(looneyWerewolfThreeWolves);
    const created = createGame({ ...input(), scenario: supplied });
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    const pinned = structuredClone(supplied);
    expect(parseScenarioPackage(exportScenarioPackage([supplied]))).toEqual([pinned]);
    (supplied.guide!.sections[0].body as { en: string }).en = 'TEST_ONLY changed personal guide';
    expect(created.nextState.scenario).toEqual(pinned);
    expect(replayGame(null, created.events)).toEqual({ valid: true, state: created.nextState });
  });

  it('binds the reading record to the same artifact, exact deck and unchanged question identities', () => {
    expect(readings.source).toMatchObject({
      sha256: PDF_HASH,
      bytes: 1468491,
      pages: 2,
      originalAcquisitionDate: '2026-12-02',
      publisherNumberedRevision: null,
    });
    expect(readings.readingDate).toBe('2026-12-31');
    expect(readings.profile).toMatchObject({
      id: 'looney-werewolf-three-wolves',
      version: '1.0.0',
      execution: 'manual',
      dealtPlayers: 15,
      separateModerators: 1,
      deck: { werewolf: 3, seer: 1, villager: 11 },
      preservedExistingProfile: 'looney-werewolf-base@1.0.0',
    });
    expect(readings.guideSectionLocators.map((entry) => entry.id)).toEqual(
      looneyThreeWolvesGuide.sections.map((section) => section.id),
    );
    const sourceIds = new Set(looneyWerewolfThreeWolves.provenance.sources.map((source) => source.id));
    expect(
      readings.guideSectionLocators.every((entry) => entry.refs.every((ref) => sourceIds.has(ref))),
    ).toBe(true);
    expect(readings.questionIdentityPolicy.unchanged).toBe(true);
    expect(
      readings.questionIdentityPolicy.affectedOriginalQuestions.map(({ number, id }) => [number, id]),
    ).toEqual([
      [165, 'EN-AYAW-O01'],
      [166, 'EN-AYAW-O02'],
      [167, 'EN-AYAW-O03'],
      [168, 'EN-AYAW-O04'],
      [169, 'EN-AYAW-O05'],
    ]);
    expect(readings.source.notClaimed).toContain('Human playtest');
    expect(readings.source.notClaimed).toContain('Fresh remote retrieval in this pass');
  });
});

describe('Looney three-Wolf physical procedure recorded manually', () => {
  it('keeps one private shared victim and a doomed Seer inquiry before dawn without public disclosure', () => {
    const session = started();
    act(session, {
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_night_one',
        text: 'TEST_ONLY_PRIVATE_SHARED p4 victim; p4 Seer asks p1 and receives Wolf before dawn',
      },
    });
    expect(session.state.players[3]).toMatchObject({ roleId: 'seer', status: 'alive' });
    expect(projectPrivateRole(session.state, 'p4')).toMatchObject({
      role: { name: { en: 'Seer' } },
      team: { en: 'Village' },
      abilities: [],
    });
    expect(session.state.intents).toEqual([]);
    expect(session.state.observations).toEqual([]);
    expect(session.state.resources).toEqual([]);
    expect(resolvePhasePreview(session.state).status).toBe('needs-ruling');
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'PHASE_NOT_RESOLVED');
    eliminate(session, ['p4']);
    expect(living(session.state)).toEqual([3, 11]);
    expect(projectPublicGame(session.state).players[3]!.status).toBe('alive');
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'ANNOUNCEMENT_REQUIRED');
    expect(JSON.stringify(projectPublicGame(session.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|L3W-|guide|roleId|teamId|wakeOrder|observations/,
    );
    next(session, 'day');
    expect(projectPublicGame(session.state).players[3]!.status).toBe('eliminated');
    refused(session, { type: 'record-vote', voterId: 'p4', targetId: 'p1' }, 'VOTER_CANNOT_VOTE');
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('records vote totals without inventing a denominator or automatically eliminating a plurality target', () => {
    const session = started();
    eliminate(session, ['p4']);
    next(session, 'day');
    for (const voterId of ['p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12'])
      act(session, { type: 'record-vote', voterId, targetId: 'p1' });
    expect(session.state.votes).toHaveLength(8);
    expect(session.state.players[0]!.status).toBe('alive');
    expect(session.state.phase!.resolved).toBe(false);
    expect(session.state.outcome).toBeNull();
    expect(projectPublicGame(session.state)).not.toHaveProperty('voting');
    expect(resolvePhasePreview(session.state).status).toBe('needs-ruling');
    refused(session, { type: 'advance-phase', nextPhaseId: 'night' }, 'PHASE_NOT_RESOLVED');
  });

  it('replays the full fifteen-player example and excludes the dead Seer and Villagers from personal wins', () => {
    const session = started();
    const sequence = [
      ['p4', [3, 11]],
      ['p1', [2, 11]],
      ['p5', [2, 10]],
      ['p2', [1, 10]],
      ['p6', [1, 9]],
      ['p3', [0, 9]],
    ] as const;
    for (const [index, [playerId, counts]] of sequence.entries()) {
      eliminate(session, [playerId]);
      expect(living(session.state)).toEqual(counts);
      expect(evaluateWin(session.state).status).toBe('needs-ruling');
      if (index < sequence.length - 1) next(session, index % 2 === 0 ? 'day' : 'night');
    }
    const survivingVillagers = ['p7', 'p8', 'p9', 'p10', 'p11', 'p12', 'p13', 'p14', 'p15'];
    expect(session.state.outcome).toBeNull();
    const outcome = winners('village', survivingVillagers);
    refused(
      session,
      { type: 'finish-game', outcome: { ...outcome, basis: 'rule' } },
      'UNSUPPORTED_RULE_OUTCOME',
    );
    act(session, { type: 'finish-game', outcome });
    expect(session.state.outcome).toEqual(outcome);
    expect(projectPublicGame(session.state).outcome).toMatchObject({
      winnerTeamIds: ['village'],
      winnerPlayerIds: survivingVillagers,
    });
    const timeline = deriveTimeline(session.state, session.events, session.state.updatedAt);
    if (timeline.status !== 'known') throw new Error(JSON.stringify(timeline));
    const statistics = aggregateStatistics([timeline.value]);
    for (const playerId of ['p4', 'p5', 'p6'])
      expect(statistics.players.find((player) => player.id === playerId)).toMatchObject({
        winningTeamMembership: 1,
        explicitIndividualWins: 0,
      });
    for (const playerId of survivingVillagers)
      expect(statistics.players.find((player) => player.id === playerId)).toMatchObject({
        explicitIndividualWins: 1,
      });
    expect(validateGameState(session.state).valid).toBe(true);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('stops ordinary play at three against three and records the printed final overrun separately', () => {
    const session = started();
    for (let playerNumber = 4; playerNumber <= 12; playerNumber++) {
      eliminate(session, [`p${playerNumber}`]);
      if (playerNumber < 12) next(session, playerNumber % 2 === 0 ? 'day' : 'night');
    }
    expect(living(session.state)).toEqual([3, 3]);
    expect(session.state.outcome).toBeNull();
    expect(evaluateWin(session.state).status).toBe('needs-ruling');
    const terminalPhase = session.state.phase!.id;
    const originalRulingCount = session.state.rulings.length;
    eliminate(session, ['p13', 'p14', 'p15']);
    expect(session.state.phase!.id).toBe(terminalPhase);
    expect(session.state.rulings).toHaveLength(originalRulingCount + 1);
    expect(living(session.state)).toEqual([3, 0]);
    act(session, { type: 'finish-game', outcome: winners('werewolves', ['p1', 'p2', 'p3']) });
    expect(
      session.state.players.filter((player) => player.status === 'alive').map((player) => player.id),
    ).toEqual(['p1', 'p2', 'p3']);
    expect(session.state.outcome!.winnerPlayerIds).toEqual(['p1', 'p2', 'p3']);
    expect(validateGameState(session.state).valid).toBe(true);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });
});

describe('Looney three-Wolf saved version and journal independence', () => {
  it('restores an encrypted gzip Backup after a completed round and resumes the exact private next-night choice', async () => {
    const callbacks = {
      validateDocument,
      validateEvent: validateStoredEvent,
      validateGameHistory: validateHistory,
    };
    const { store, name } = await makeStore(callbacks);
    const workspace = await store.createWorkspace({
      label: 'TEST_ONLY Looney three-Wolf workspace',
      protection: { mode: 'plain' },
    });
    const session = started();
    eliminate(session, ['p4']);
    next(session, 'day');
    eliminate(session, ['p1']);
    next(session, 'night');
    act(session, {
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_saved_next_night',
        text: 'TEST_ONLY_PRIVATE p2 and p3 chose p5; Seer dead; next dawn is not yet recorded',
      },
    });
    const baseline = structuredClone(session.state);
    let prior: GameState | null = null;
    for (const event of session.events) {
      const replayed = replayGame(prior, [event]);
      if (!replayed.valid || !replayed.state) throw new Error('TEST_ONLY single-command replay failed');
      await store.commitGame(workspace, {
        gameId: replayed.state.id,
        expectedRevision: prior?.revision ?? null,
        commitId: event.commandId,
        snapshot: replayed.state,
        events: [event],
      });
      prior = replayed.state;
    }
    const backup = await store.exportBackup(
      { kind: 'game', session: workspace, gameId: session.state.id },
      {
        compression: 'gzip',
        passphrase: 'TEST_ONLY three-Wolf portable phrase',
      },
    );
    const stage = await store.stageImport(backup, { passphrase: 'TEST_ONLY three-Wolf portable phrase' });
    expect(stage.summary).toMatchObject({ version: 2, encrypted: true, compression: 'gzip', gameCount: 1 });
    const imported = await store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY three-Wolf restored phrase' },
    });
    expect(imported).toHaveLength(1);
    expect(imported[0]!.id).not.toBe(workspace.workspaceId);
    expect((await store.read<GameState>(workspace, 'games', baseline.id))!.value).toEqual(baseline);
    store.close();
    const reopened = (await makeStore({ ...callbacks, name })).store;
    const restored = await reopened.unlockWorkspace(imported[0]!.id, 'TEST_ONLY three-Wolf restored phrase');
    const recovered = (await reopened.read<GameState>(restored, 'games', baseline.id))!.value;
    expect(recovered).toEqual(baseline);
    expect(recovered.scenario).toEqual(looneyWerewolfThreeWolves);
    expect(await reopened.list(restored, 'scenarios')).toEqual([]);
    const journal = await readAllGameEvents(reopened, restored, recovered.id);
    expect(journal).toEqual(session.events);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: baseline });
    expect(JSON.stringify(projectPublicGame(recovered))).not.toMatch(
      /TEST_ONLY_PRIVATE|L3W-|guide|roleId|teamId|wakeOrder/,
    );
    const resumed = { state: recovered, events: [...journal] };
    eliminate(resumed, ['p5']);
    expect(living(resumed.state)).toEqual([2, 10]);
    expect(projectPublicGame(resumed.state).players[4]!.status).toBe('alive');
    next(resumed, 'day');
    expect(resumed.state.phase!.phaseId).toBe('day');
    expect(replayGame(null, resumed.events)).toEqual({ valid: true, state: resumed.state });
  });
});
