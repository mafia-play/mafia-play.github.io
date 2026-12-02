import { describe, expect, it } from 'vitest';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { makeAllocation } from '../../src/app/setup';
import { aggregateStatistics, deriveTimeline } from '../../src/app/statistics';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import { looneyWerewolfBase } from '../../src/data/looney-werewolf';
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

// App examples of the reviewed two-Werewolf, one-Seer formula; not publisher preset tables.
const SEVEN = ['werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager', 'villager'];
const NINE = [
  'werewolf',
  'werewolf',
  'seer',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
  'villager',
];
const ELEVEN = [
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
];
const PDF_HASH = '8bcdfcfd56f84b05ede81b21625a9350682c55f75128b8187083f61d6e4e6d26';

function input(deck: readonly string[] = SEVEN, standard = true): CreateGameInput {
  const players = deck.map((_role, index) => ({
    id: `p${index + 1}`,
    name: `TEST_ONLY player ${index + 1}`,
  }));
  return {
    id: 'TEST_ONLY_looney_game',
    commandId: 'TEST_ONLY_create_looney',
    at: '2026-12-02T20:00:00.000Z',
    name: 'TEST_ONLY Looney table',
    scenario: structuredClone(looneyWerewolfBase),
    mode: standard ? 'standard' : 'custom',
    presetId: standard ? `example-${deck.length}` : null,
    players,
    seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    historyPolicy: 'budgeted-v1',
  };
}
function setup(deck: readonly string[] = SEVEN, standard = true): SetupInput {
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
function started(deck: readonly string[] = SEVEN): Session {
  const result = createGame(input(deck));
  if (result.status !== 'accepted') throw new Error(JSON.stringify(result));
  const session = { state: result.nextState, events: [...result.events] };
  act(session, { type: 'set-allocation', allocation: setup(deck).allocation, method: 'manual' });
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
function eliminate(session: Session, playerIds: readonly string[]): void {
  act(session, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_ruling_${session.state.revision + 1}`,
    issueCodes: [],
    reason: 'TEST_ONLY moderator records completed physical play under the manual app mapping',
    effects: playerIds.map((playerId) => ({ kind: 'set-status', playerId, status: 'eliminated' })),
    resolvesPhase: true,
  });
}
function next(session: Session, nextPhaseId: string): void {
  act(session, { type: 'announce-phase-result', text: 'TEST_ONLY announced result' });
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
    reason: 'TEST_ONLY moderator checked the side result and each surviving winner separately',
    ruleRefs: ['LWB-09', 'LWB-11', 'LWB-12'],
  };
}

describe('Looney Labs scoped manual base adaptation', () => {
  it('admits only a manual guide profile and leaves optional variants outside its definitions', () => {
    const validation = validateScenario(looneyWerewolfBase);
    expect(validation.valid).toBe(true);
    expect(validation.executable).toBe(false);
    expect(validation.unsupportedCapabilities).toEqual([]);
    expect(looneyWerewolfBase).toMatchObject({
      id: 'looney-werewolf-base',
      familyId: 'looney-werewolf',
      version: '1.0.0',
      execution: 'manual',
      initialPhaseId: 'night',
      winRules: [],
      provenance: { kind: 'adaptation', declaredRulesStatus: 'guide' },
    });
    expect(looneyWerewolfBase.roles.map((role) => role.id)).toEqual(['villager', 'werewolf', 'seer']);
    expect(looneyWerewolfBase.roles.flatMap((role) => role.abilities)).toEqual([]);
    expect(
      looneyWerewolfBase.phases.map((phase) => ({
        id: phase.id,
        resolution: phase.resolution,
        wakeOrder: phase.wakeOrder,
        next: phase.transitions.map((transition) => transition.to),
      })),
    ).toEqual([
      { id: 'night', resolution: 'manual', wakeOrder: ['werewolf', 'seer'], next: ['day'] },
      { id: 'day', resolution: 'manual', wakeOrder: [], next: ['night'] },
    ]);
    for (const phase of looneyWerewolfBase.phases) {
      expect(phase).not.toHaveProperty('voting');
      expect(phase).not.toHaveProperty('actorOrder');
      expect(phase.effectOrder).toEqual([]);
      expect(phase.requiresAnnouncement).toBe(true);
      expect(phaseSupport(looneyWerewolfBase, phase).status).toBe('ruling-required');
    }
    expect(looneyWerewolfBase).not.toHaveProperty('items');
    expect(looneyWerewolfBase).not.toHaveProperty('abilityOwnership');
  });

  it.each([
    ['example-7', SEVEN, 4],
    ['example-9', NINE, 6],
    ['example-11', ELEVEN, 8],
  ] as const)(
    'carries %s from the fresh catalog through setup and initial allocation',
    (presetId, deck, villagers) => {
      const bundled = projectScenarios.find(
        (scenario) => scenario.id === 'looney-werewolf-base' && scenario.version === '1.0.0',
      );
      expect(bundled).toBe(looneyWerewolfBase);
      const preset = bundled!.presets.find((entry) => entry.id === presetId)!;
      expect(preset.name.en).toContain('app example');
      expect(preset).toMatchObject({
        playerCount: deck.length,
        roles: [
          { roleId: 'werewolf', count: 2 },
          { roleId: 'seer', count: 1 },
          { roleId: 'villager', count: villagers },
        ],
      });
      const configuration = setup(deck);
      const allocation = makeAllocation(
        configuration.players,
        Object.fromEntries(preset.roles.map((entry) => [entry.roleId, entry.count])),
        'ordered',
      );
      expect(allocation.map((entry) => entry.roleId)).toEqual(deck);
      expect(validateSetup(bundled!, { ...configuration, allocation })).toEqual({ valid: true, issues: [] });
      const session = started(deck);
      expect(session.state.players).toHaveLength(deck.length);
      expect(session.state.players.map((player) => player.roleId)).toEqual(deck);
      expect(session.state.phase).toMatchObject({ phaseId: 'night', number: 1, resolved: false });
      expect(session.state.scenario.guide).toEqual(looneyWerewolfBase.guide);
      expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
    },
  );

  it.each([7, 8, 9, 10, 11, 12, 13])(
    'keeps %i dealt players inside both headcount readings without enabling a third Werewolf',
    (count) => {
      const deck = ['werewolf', 'werewolf', 'seer', ...Array<string>(count - 3).fill('villager')];
      expect(validateSetup(looneyWerewolfBase, setup(deck, false)).valid).toBe(true);
      expect(count).toBeGreaterThanOrEqual(7);
      expect(count + 1).toBeLessThanOrEqual(14);
      expect(deck.filter((role) => role === 'werewolf')).toHaveLength(2);
    },
  );

  it.each([
    ['six dealt players', ['werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager']],
    ['fourteen dealt players', ['werewolf', 'werewolf', 'seer', ...Array<string>(11).fill('villager')]],
    [
      'a third Werewolf',
      ['werewolf', 'werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager', 'villager'],
    ],
    [
      'a second Seer',
      ['werewolf', 'werewolf', 'seer', 'seer', 'villager', 'villager', 'villager', 'villager'],
    ],
    ['a missing Seer', ['werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager', 'villager']],
  ])('refuses %s under the declared app restrictions without mutating setup', (_label, deck) => {
    expect(validateSetup(looneyWerewolfBase, setup(deck, false)).issues).toContainEqual(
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

  it('keeps the count ambiguity, source pin and project instructions separate from publisher rules', () => {
    const sources = looneyWerewolfBase.provenance.sources;
    expect(sources.map((source) => source.id)).toEqual([
      'LWB-01',
      'LWB-02',
      'LWB-03',
      'LWB-04',
      'LWB-05',
      'LWB-06',
      'LWB-07',
      'LWB-08',
      'LWB-09',
      'LWB-10',
      'LWB-11',
      'LWB-12',
    ]);
    expect(JSON.stringify(sources)).toContain(PDF_HASH);
    for (const source of sources.slice(1, 10))
      expect(source.url?.split('#')[0]).toBe(
        'https://www.looneylabs.com/sites/default/files/literature/AYAW-Rules.pdf',
      );
    expect(new URL(sources[10].url!).pathname.replace(/\/$/, '')).toBe('/question/1048');
    expect(sources[11]).toMatchObject({ id: 'LWB-12', url: null });
    expect(looneyWerewolfBase.provenance.unresolved.join(' ')).toMatch(/moderator.*app profile/);
    expect(looneyWerewolfBase.provenance.unresolved.join(' ')).toContain('denominator');
    expect(looneyWerewolfBase.description.en).toContain('app profile covers 7 to 13 dealt players');
    for (const section of looneyWerewolfBase.guide!.sections) {
      expect(section.body.fa.trim()).not.toBe('');
      expect(section.body.en.trim()).not.toBe('');
      expect(section.ruleRefs.every((ref) => sources.some((source) => source.id === ref))).toBe(true);
    }
  });

  it('pins exact instructions independently of later library changes and package round trips', () => {
    const supplied = structuredClone(looneyWerewolfBase);
    const created = createGame({ ...input(), scenario: supplied });
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    const pinned = structuredClone(supplied);
    const [packaged] = parseScenarioPackage(exportScenarioPackage([supplied]));
    expect(packaged).toEqual(pinned);
    (supplied.guide!.sections[0].body as { en: string }).en = 'TEST_ONLY changed personal copy';
    expect(created.nextState.scenario).toEqual(pinned);
    expect(replayGame(null, created.events)).toEqual({ valid: true, state: created.nextState });
  });
});

describe('Looney manual source procedure and survivor outcomes', () => {
  it('keeps the private joint victim choice before the Seer turn and applies elimination only at dawn', () => {
    const session = started();
    act(session, {
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_night_note',
        text: 'TEST_ONLY_PRIVATE_SHARED_CHOICE p3; private Seer signal still before dawn',
      },
    });
    expect(session.state.players[2]).toMatchObject({ roleId: 'seer', status: 'alive' });
    expect(projectPrivateRole(session.state, 'p3')).toMatchObject({
      role: { name: { en: 'Seer' } },
      team: { en: 'Village' },
      abilities: [],
    });
    expect(session.state.intents).toEqual([]);
    expect(session.state.observations).toEqual([]);
    expect(session.state.resources).toEqual([]);
    expect(resolvePhasePreview(session.state).status).toBe('needs-ruling');
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'PHASE_NOT_RESOLVED');
    eliminate(session, ['p3']);
    expect(session.state.players[2]!.status).toBe('eliminated');
    expect(projectPublicGame(session.state).players[2]!.status).toBe('alive');
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'ANNOUNCEMENT_REQUIRED');
    expect(JSON.stringify(projectPublicGame(session.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|LWB-|guide|roleId|teamId|wakeOrder|observations/,
    );
    next(session, 'day');
    refused(session, { type: 'record-vote', voterId: 'p3', targetId: 'p1' }, 'VOTER_CANNOT_VOTE');
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('keeps vote tallies advisory rather than choosing an unspecified denominator or no-majority result', () => {
    const session = started();
    eliminate(session, ['p3']);
    next(session, 'day');
    for (const voterId of ['p4', 'p5', 'p6']) act(session, { type: 'record-vote', voterId, targetId: 'p1' });
    expect(session.state.votes).toHaveLength(3);
    expect(session.state.players[0]!.status).toBe('alive');
    expect(session.state.phase!.resolved).toBe(false);
    expect(projectPublicGame(session.state)).not.toHaveProperty('voting');
    expect(resolvePhasePreview(session.state).status).toBe('needs-ruling');
    act(session, { type: 'record-vote', voterId: 'p7', targetId: 'p1' });
    expect(session.state.players[0]!.status).toBe('alive');
    expect(session.state.lifecycle).toBe('active');
  });

  it('records a Village victory with only surviving people as individual winners, excluding the dead Seer', () => {
    const session = started();
    eliminate(session, ['p3']);
    next(session, 'day');
    eliminate(session, ['p1']);
    expect(living(session.state)).toEqual([1, 4]);
    next(session, 'night');
    eliminate(session, ['p4']);
    next(session, 'day');
    eliminate(session, ['p2']);
    expect(living(session.state)).toEqual([0, 3]);
    expect(evaluateWin(session.state)).toMatchObject({ status: 'needs-ruling' });
    const reviewed = winners('village', ['p5', 'p6', 'p7']);
    refused(
      session,
      { type: 'finish-game', outcome: { ...reviewed, basis: 'rule' } },
      'UNSUPPORTED_RULE_OUTCOME',
    );
    act(session, { type: 'finish-game', outcome: reviewed });
    expect(session.state.outcome).toEqual(reviewed);
    expect(projectPublicGame(session.state).outcome).toMatchObject({
      winnerTeamIds: ['village'],
      winnerPlayerIds: ['p5', 'p6', 'p7'],
    });
    const timeline = deriveTimeline(session.state, session.events, session.state.updatedAt);
    if (timeline.status !== 'known') throw new Error(JSON.stringify(timeline));
    const stats = aggregateStatistics([timeline.value]);
    expect(stats.players.find((player) => player.id === 'p3')).toMatchObject({
      winningTeamMembership: 1,
      explicitIndividualWins: 0,
    });
    expect(stats.players.find((player) => player.id === 'p4')).toMatchObject({
      winningTeamMembership: 1,
      explicitIndividualWins: 0,
    });
    for (const playerId of ['p5', 'p6', 'p7'])
      expect(stats.players.find((player) => player.id === playerId)).toMatchObject({
        explicitIndividualWins: 1,
      });
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it.each(['two against two', 'one against one'])(
    'records exact %s parity, the explicit terminal overrun and surviving Werewolf winners',
    (example) => {
      const session = started();
      eliminate(session, ['p3']);
      next(session, 'day');
      let remainingVillage: string[];
      let survivingWolves: string[];
      if (example === 'two against two') {
        eliminate(session, ['p4']);
        next(session, 'night');
        eliminate(session, ['p5']);
        expect(living(session.state)).toEqual([2, 2]);
        remainingVillage = ['p6', 'p7'];
        survivingWolves = ['p1', 'p2'];
      } else {
        eliminate(session, ['p1']);
        next(session, 'night');
        eliminate(session, ['p4']);
        next(session, 'day');
        eliminate(session, ['p5']);
        next(session, 'night');
        eliminate(session, ['p6']);
        expect(living(session.state)).toEqual([1, 1]);
        remainingVillage = ['p7'];
        survivingWolves = ['p2'];
      }
      expect(session.state.outcome).toBeNull();
      expect(evaluateWin(session.state)).toMatchObject({ status: 'needs-ruling' });
      // The moderator records the source's open overrun; the profile does not generate these changes.
      eliminate(session, remainingVillage);
      expect(living(session.state)).toEqual([survivingWolves.length, 0]);
      expect(session.state.lifecycle).toBe('active');
      act(session, { type: 'finish-game', outcome: winners('werewolves', survivingWolves) });
      expect(
        session.state.players.filter((player) => player.status === 'alive').map((player) => player.id),
      ).toEqual(survivingWolves);
      expect(session.state.outcome!.winnerPlayerIds).toEqual(survivingWolves);
      expect(
        projectPublicGame(session.state)
          .players.filter((player) => player.status === 'alive')
          .map((player) => player.id),
      ).toEqual(survivingWolves);
      expect(validateGameState(session.state).valid).toBe(true);
      expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
    },
  );
});

describe('Looney saved profile independence', () => {
  it('restores the exact manual profile, guide and private pending choice from encrypted gzip Backup without a source library', async () => {
    const callbacks = {
      validateDocument,
      validateEvent: validateStoredEvent,
      validateGameHistory: validateHistory,
    };
    const { store, name } = await makeStore(callbacks);
    const workspace = await store.createWorkspace({
      label: 'TEST_ONLY Looney workspace',
      protection: { mode: 'plain' },
    });
    const session = started();
    act(session, {
      type: 'set-note',
      note: { id: 'TEST_ONLY_saved_choice', text: 'TEST_ONLY_PRIVATE p3 chosen; no dawn result yet' },
    });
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
        passphrase: 'TEST_ONLY Looney portable phrase',
      },
    );
    const stage = await store.stageImport(backup, { passphrase: 'TEST_ONLY Looney portable phrase' });
    expect(stage.summary).toMatchObject({ version: 2, encrypted: true, compression: 'gzip', gameCount: 1 });
    const imported = await store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY Looney restored phrase' },
    });
    expect(imported[0]!.id).not.toBe(workspace.workspaceId);
    store.close();
    const reopened = (await makeStore({ ...callbacks, name })).store;
    const restored = await reopened.unlockWorkspace(imported[0]!.id, 'TEST_ONLY Looney restored phrase');
    const recovered = (await reopened.read<GameState>(restored, 'games', session.state.id))!.value;
    expect(recovered).toEqual(session.state);
    expect(await reopened.list(restored, 'scenarios')).toEqual([]);
    expect(replayGame(null, await readAllGameEvents(reopened, restored, recovered.id))).toEqual({
      valid: true,
      state: recovered,
    });
    expect(JSON.stringify(projectPublicGame(recovered))).not.toMatch(/TEST_ONLY_PRIVATE|LWB-|guide|Seer/);
    const resumed = { state: recovered, events: [] };
    eliminate(resumed, ['p3']);
    next(resumed, 'day');
    expect(resumed.state.phase!.phaseId).toBe('day');
    expect(resumed.state.scenario).toEqual(looneyWerewolfBase);
  });
});
