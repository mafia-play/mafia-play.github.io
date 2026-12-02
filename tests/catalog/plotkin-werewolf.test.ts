import { describe, expect, it } from 'vitest';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import { plotkinWerewolfBase } from '../../src/data/plotkin-werewolf';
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

// Literal decks follow the reviewed base composition, with the moderator outside the roster.
const SIX = ['werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager'];
const EIGHT = ['werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager', 'villager', 'villager'];
const TEN = [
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
];
const profile = () => structuredClone(plotkinWerewolfBase);
function input(deck: readonly string[], standard = true): CreateGameInput {
  const players = deck.map((_role, index) => ({
    id: `p${index + 1}`,
    name: `TEST_ONLY player ${index + 1}`,
  }));
  return {
    id: 'TEST_ONLY_plotkin_game',
    commandId: 'TEST_ONLY_create_plotkin',
    at: '2026-12-02T19:00:00.000Z',
    name: 'TEST_ONLY Plotkin table',
    scenario: profile(),
    mode: standard ? 'standard' : 'custom',
    presetId: standard ? `base-${deck.length}` : null,
    players,
    seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    historyPolicy: 'budgeted-v1',
  };
}
function setup(deck: readonly string[], standard = true): SetupInput {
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
function started(deck: readonly string[] = SIX): Session {
  const created = createGame(input(deck));
  if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
  const session = { state: created.nextState, events: [...created.events] };
  act(session, { type: 'set-allocation', allocation: setup(deck).allocation, method: 'manual' });
  act(session, { type: 'start-game' });
  return session;
}
function refused(session: Session, command: GameCommand, code: string): void {
  const before = structuredClone(session.state);
  const result = executeCommand(session.state, envelope(session.state, command));
  expect(result.status).not.toBe('accepted');
  if (result.status === 'accepted') throw new Error('TEST_ONLY expected atomic refusal');
  expect(result.issues).toContainEqual(expect.objectContaining({ code }));
  expect(result).not.toHaveProperty('events');
  expect(session.state).toEqual(before);
}
function eliminate(session: Session, playerId: string): void {
  act(session, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_ruling_${session.state.revision + 1}`,
    issueCodes: [],
    reason: 'TEST_ONLY moderator records the completed physical source procedure',
    effects: [{ kind: 'set-status', playerId, status: 'eliminated' }],
    resolvesPhase: true,
  });
}
function announceAndAdvance(session: Session, nextPhaseId: string): void {
  act(session, { type: 'announce-phase-result', text: 'TEST_ONLY announced elimination' });
  act(session, { type: 'advance-phase', nextPhaseId });
}
function countLiving(state: GameState): [number, number] {
  return [
    state.players.filter((player) => player.status === 'alive' && player.teamId === 'werewolves').length,
    state.players.filter((player) => player.status === 'alive' && player.teamId === 'humans').length,
  ];
}
function outcome(teamId: string): GameOutcome {
  return {
    kind: 'winners',
    winnerTeamIds: [teamId],
    winnerPlayerIds: [],
    basis: 'manual',
    reason: 'TEST_ONLY moderator checked the base ending condition after elimination',
    ruleRefs: ['PLB-09'],
  };
}

describe('Plotkin base profile and source scope', () => {
  it('admits a sourced manual profile without claiming automatic rules', () => {
    const validated = validateScenario(profile());
    expect(validated.valid).toBe(true);
    expect(validated.executable).toBe(false);
    expect(validated.unsupportedCapabilities).toEqual([]);
    expect(plotkinWerewolfBase).toMatchObject({
      id: 'plotkin-werewolf-base',
      version: '1.0.0',
      execution: 'manual',
      initialPhaseId: 'night',
      provenance: { kind: 'adaptation', declaredRulesStatus: 'guide' },
      winRules: [],
    });
    expect(plotkinWerewolfBase.roles.map((role) => role.id)).toEqual(['villager', 'werewolf', 'seer']);
    expect(plotkinWerewolfBase.teams.map((team) => team.id)).toEqual(['humans', 'werewolves']);
    expect(plotkinWerewolfBase.roles.flatMap((role) => role.abilities)).toEqual([]);
    expect(
      plotkinWerewolfBase.phases.map((phase) => ({
        id: phase.id,
        resolution: phase.resolution,
        wakeOrder: phase.wakeOrder,
        next: phase.transitions.map((transition) => transition.to),
      })),
    ).toEqual([
      { id: 'night', resolution: 'manual', wakeOrder: ['werewolf', 'seer'], next: ['day'] },
      { id: 'day', resolution: 'manual', wakeOrder: [], next: ['night'] },
    ]);
    for (const phase of plotkinWerewolfBase.phases) {
      expect(phase).not.toHaveProperty('voting');
      expect(phase.effectOrder).toEqual([]);
      expect(phaseSupport(plotkinWerewolfBase, phase).status).toBe('ruling-required');
    }
  });

  it.each([
    ['base-6', SIX, 3],
    ['base-8', EIGHT, 5],
    ['base-10', TEN, 7],
  ] as const)('deals %s without counting the separate moderator', (presetId, deck, villagers) => {
    expect(plotkinWerewolfBase.presets.find((preset) => preset.id === presetId)).toMatchObject({
      playerCount: deck.length,
      roles: [
        { roleId: 'werewolf', count: 2 },
        { roleId: 'seer', count: 1 },
        { roleId: 'villager', count: villagers },
      ],
    });
    expect(validateSetup(plotkinWerewolfBase, setup(deck))).toEqual({ valid: true, issues: [] });
    const session = started(deck);
    expect(session.state.players).toHaveLength(deck.length);
    expect(countLiving(session.state)).toEqual([2, deck.length - 2]);
    expect(session.state.phase).toMatchObject({ phaseId: 'night', number: 1, resolved: false });
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it.each([
    ['fewer than six', ['werewolf', 'werewolf', 'seer', 'villager', 'villager']],
    ['missing Werewolf', ['werewolf', 'seer', 'villager', 'villager', 'villager', 'villager']],
    ['third Werewolf', ['werewolf', 'werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager']],
    ['second Seer', ['werewolf', 'werewolf', 'seer', 'seer', 'villager', 'villager', 'villager']],
    ['missing Seer', ['werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager']],
  ])('rejects a custom dealt deck with %s', (_label, deck) => {
    const checked = validateSetup(plotkinWerewolfBase, setup(deck, false));
    expect(checked.valid).toBe(false);
    expect(checked.issues).toContainEqual(expect.objectContaining({ code: 'ROLE_COPY_LIMIT' }));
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

  it('allows an even total group as a recommendation choice, with no invented upper limit', () => {
    const seven = [...SIX, 'villager'];
    expect(validateSetup(plotkinWerewolfBase, setup(seven, false)).valid).toBe(true);
    expect(plotkinWerewolfBase.roles.find((role) => role.id === 'villager')!.maxCopies).toBeNull();
    const wrongPreset = { ...setup(EIGHT), presetId: 'base-6' };
    expect(validateSetup(plotkinWerewolfBase, wrongPreset).issues).toContainEqual(
      expect.objectContaining({ code: 'PRESET_SIZE_MISMATCH' }),
    );
  });

  it('ships bounded bilingual source instructions and identifies project instructions separately', () => {
    const guide = plotkinWerewolfBase.guide!;
    expect(guide.version).toBe(1);
    expect(guide.sections).toHaveLength(13);
    const sources = plotkinWerewolfBase.provenance.sources;
    expect(sources.map((source) => source.id)).toEqual([
      'PLB-01',
      'PLB-02',
      'PLB-03',
      'PLB-04',
      'PLB-05',
      'PLB-06',
      'PLB-07',
      'PLB-08',
      'PLB-09',
      'PLB-10',
      'PLB-11',
      'PLB-12',
    ]);
    for (const section of guide.sections) {
      expect(section.title.fa.trim()).not.toBe('');
      expect(section.title.en.trim()).not.toBe('');
      expect(section.body.fa.trim()).not.toBe('');
      expect(section.body.en.trim()).not.toBe('');
      expect(section.ruleRefs.every((ref) => sources.some((source) => source.id === ref))).toBe(true);
    }
    for (const source of sources.slice(0, 11)) {
      expect(source.url?.split('#')[0]).toBe('https://eblong.com/zarf/werewolf.html');
      expect(source.url).not.toContain('#variations');
      expect(source.accessedAt).toBe('2026-12-02T18:22:56.000Z');
    }
    expect(sources[11]).toMatchObject({ id: 'PLB-12', url: null });
    const section = (id: string) => guide.sections.find((entry) => entry.id === id)!.body.en;
    expect(section('scope')).toContain('Possible Variations');
    expect(section('scope')).toContain('excluded');
    expect(section('day')).toContain('four of six or three of five');
    expect(section('winning')).toContain('two against two and one against one');
    expect(section('winning')).toContain('equality');
    expect(section('unknowns')).toContain('self-voting, formal abstention');
    expect(section('unknowns')).toContain('local rules before play');
    expect(section('app')).toContain('no automatic in-app observation');
  });

  it('round trips the pinned guide and cannot retarget an existing game through a later source edit', () => {
    const definition = profile();
    const created = createGame({ ...input(SIX), scenario: definition });
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    const original = structuredClone(definition);
    const [packaged] = parseScenarioPackage(exportScenarioPackage([definition]));
    expect(packaged).toEqual(original);
    (definition.guide!.sections[0].body as { en: string }).en = 'TEST_ONLY later library instructions';
    (definition.provenance.sources[0] as { locator: string }).locator = 'TEST_ONLY later source locator';
    expect(created.nextState.scenario).toEqual(original);
    expect(replayGame(null, created.events)).toEqual({ valid: true, state: created.nextState });
  });
});

describe('Plotkin manual source sequence', () => {
  it('keeps a chosen Seer alive through the private inquiry and waits for an explicit dawn ruling', () => {
    const session = started();
    act(session, {
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_night_choice',
        text: 'TEST_ONLY_SHARED_VICTIM_p3_PRIVATE_SEER_ANSWER_p1_IS_WOLF',
      },
    });
    expect(session.state.players[2]).toMatchObject({ roleId: 'seer', status: 'alive' });
    expect(session.state.intents).toEqual([]);
    expect(session.state.observations).toEqual([]);
    expect(session.state.resources).toEqual([]);
    expect(resolvePhasePreview(session.state).status).toBe('needs-ruling');
    const before = structuredClone(session.state);
    expect(executeCommand(session.state, envelope(session.state, { type: 'resolve-phase' })).status).toBe(
      'needs-ruling',
    );
    expect(session.state).toEqual(before);
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'PHASE_NOT_RESOLVED');
    eliminate(session, 'p3');
    expect(session.state.players[2]!.status).toBe('eliminated');
    expect(session.state.observations).toEqual([]);
    expect(projectPublicGame(session.state).players[2]!.status).toBe('alive');
    refused(session, { type: 'advance-phase', nextPhaseId: 'day' }, 'ANNOUNCEMENT_REQUIRED');
    const publicText = JSON.stringify(projectPublicGame(session.state));
    expect(publicText).not.toMatch(
      /TEST_ONLY_SHARED|PRIVATE_SEER|PLB-|guide|wakeOrder|roleId|teamId|observations/,
    );
    announceAndAdvance(session, 'day');
    expect(projectPublicGame(session.state).players[2]!.status).toBe('eliminated');
    expect(projectPrivateRole(session.state, 'p3')).toMatchObject({
      role: { name: { en: 'Seer' } },
      team: { en: 'Humans' },
      abilities: [],
    });
    refused(session, { type: 'record-vote', voterId: 'p3', targetId: 'p1' }, 'VOTER_CANNOT_VOTE');
    expect(validateGameState(session.state).valid).toBe(true);
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it('records a tally without inventing a configured majority, tie or runoff adjudicator', () => {
    const session = started();
    eliminate(session, 'p3');
    announceAndAdvance(session, 'day');
    for (const voterId of ['p4', 'p5']) act(session, { type: 'record-vote', voterId, targetId: 'p1' });
    expect(session.state.votes).toHaveLength(2);
    expect(session.state.players[0]!.status).toBe('alive');
    expect(session.state.phase!.resolved).toBe(false);
    act(session, { type: 'record-vote', voterId: 'p6', targetId: 'p1' });
    expect(session.state.votes).toHaveLength(3);
    expect(session.state.players[0]!.status).toBe('alive');
    expect(projectPublicGame(session.state)).not.toHaveProperty('voting');
    eliminate(session, 'p1');
    expect(countLiving(session.state)).toEqual([1, 3]);
    expect(session.state.phase!.resolved).toBe(true);
    expect(session.state.lifecycle).toBe('active');
    expect(evaluateWin(session.state)).toMatchObject({ status: 'needs-ruling' });
  });

  it('replays the eight-player worked sequence with a targeted Seer inquiry before the second dawn', () => {
    const session = started(EIGHT);
    eliminate(session, 'p4');
    expect(countLiving(session.state)).toEqual([2, 5]);
    announceAndAdvance(session, 'day');
    for (const voterId of ['p3', 'p5', 'p6', 'p7'])
      act(session, { type: 'record-vote', voterId, targetId: 'p1' });
    eliminate(session, 'p1');
    expect(countLiving(session.state)).toEqual([1, 5]);
    announceAndAdvance(session, 'night');
    act(session, {
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_second_night',
        text: 'TEST_ONLY p2 chose p3; physical private inquiry precedes dawn',
      },
    });
    expect(session.state.players[2]!.status).toBe('alive');
    eliminate(session, 'p3');
    expect(countLiving(session.state)).toEqual([1, 4]);
    announceAndAdvance(session, 'day');
    for (const voterId of ['p5', 'p6', 'p7']) act(session, { type: 'record-vote', voterId, targetId: 'p2' });
    eliminate(session, 'p2');
    expect(countLiving(session.state)).toEqual([0, 4]);
    expect(evaluateWin(session.state)).toMatchObject({ status: 'needs-ruling' });
    refused(
      session,
      { type: 'finish-game', outcome: { ...outcome('humans'), basis: 'rule' } },
      'UNSUPPORTED_RULE_OUTCOME',
    );
    act(session, { type: 'finish-game', outcome: outcome('humans') });
    expect(session.state.lifecycle).toBe('finished');
    expect(projectPublicGame(session.state).outcome).toEqual({
      kind: 'winners',
      winnerTeamIds: ['humans'],
      winnerPlayerIds: [],
      winnerTeamNames: [{ fa: 'انسان‌ها', en: 'Humans' }],
    });
    expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
  });

  it.each(['two against two', 'one against one'])(
    'records %s as a reviewed manual Werewolf win',
    (example) => {
      const session = started();
      if (example === 'two against two') {
        eliminate(session, 'p4');
        announceAndAdvance(session, 'day');
        eliminate(session, 'p3');
        expect(countLiving(session.state)).toEqual([2, 2]);
      } else {
        eliminate(session, 'p3');
        announceAndAdvance(session, 'day');
        eliminate(session, 'p1');
        announceAndAdvance(session, 'night');
        eliminate(session, 'p4');
        announceAndAdvance(session, 'day');
        eliminate(session, 'p5');
        expect(countLiving(session.state)).toEqual([1, 1]);
      }
      expect(evaluateWin(session.state)).toMatchObject({ status: 'needs-ruling' });
      expect(session.state.outcome).toBeNull();
      act(session, { type: 'finish-game', outcome: outcome('werewolves') });
      expect(session.state.outcome).toEqual(outcome('werewolves'));
      expect(replayGame(null, session.events)).toEqual({ valid: true, state: session.state });
    },
  );
});

describe('Plotkin pinned rules in local storage', () => {
  it('keeps one stale writer out and restores the exact guide, private notes and journal from encrypted compressed Backup', async () => {
    const callbacks = {
      validateDocument,
      validateEvent: validateStoredEvent,
      validateGameHistory: validateHistory,
    };
    const first = await makeStore(callbacks);
    const second = await makeStore({ ...callbacks, name: first.name });
    const a = await first.store.createWorkspace({
      label: 'TEST_ONLY Plotkin workspace',
      protection: { mode: 'plain' },
    });
    const b = await second.store.unlockWorkspace(a.workspaceId);
    const session = started();
    act(session, {
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_portable_choice',
        text: 'TEST_ONLY_PRIVATE p3 selected; Seer answer stays private',
      },
    });
    eliminate(session, 'p3');
    let prior: GameState | null = null;
    for (const event of session.events) {
      const replayed = replayGame(prior, [event]);
      if (!replayed.valid || !replayed.state) throw new Error('TEST_ONLY single-command replay failed');
      await first.store.commitGame(a, {
        gameId: replayed.state.id,
        expectedRevision: prior?.revision ?? null,
        commitId: event.commandId,
        snapshot: replayed.state,
        events: [event],
      });
      prior = replayed.state;
    }
    const requests = [
      envelope(
        session.state,
        { type: 'set-note', note: { id: 'TEST_ONLY_competing', text: 'TEST_ONLY left note' } },
        '-left',
      ),
      envelope(
        session.state,
        { type: 'set-note', note: { id: 'TEST_ONLY_competing', text: 'TEST_ONLY right note' } },
        '-right',
      ),
    ];
    const planned = requests.map((request) => executeCommand(session.state, request));
    const saved = await Promise.allSettled(
      planned.map((result, index) => {
        if (result.status !== 'accepted') throw new Error('TEST_ONLY competing note refused');
        return (index === 0 ? first.store : second.store).commitGame(index === 0 ? a : b, {
          gameId: session.state.id,
          expectedRevision: session.state.revision,
          commitId: requests[index]!.commandId,
          snapshot: result.nextState,
          events: result.events,
        });
      }),
    );
    expect(saved.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(saved.find((result) => result.status === 'rejected')).toMatchObject({
      reason: { code: 'REVISION_CONFLICT' },
    });
    const original = (await first.store.read<GameState>(a, 'games', session.state.id))!.value;
    const journal = await readAllGameEvents(first.store, a, original.id);
    expect(replayGame(null, journal)).toEqual({ valid: true, state: original });
    const backup = await first.store.exportBackup(
      { kind: 'game', session: a, gameId: original.id },
      {
        compression: 'gzip',
        passphrase: 'TEST_ONLY Plotkin portable phrase',
      },
    );
    const staged = await first.store.stageImport(backup, { passphrase: 'TEST_ONLY Plotkin portable phrase' });
    expect(staged.summary).toMatchObject({ version: 2, encrypted: true, compression: 'gzip', gameCount: 1 });
    const restored = await first.store.restoreImport(staged, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY Plotkin restored phrase' },
    });
    expect(restored[0]!.id).not.toBe(a.workspaceId);
    first.store.close();
    second.store.close();
    const reopened = (await makeStore({ ...callbacks, name: first.name })).store;
    const imported = await reopened.unlockWorkspace(restored[0]!.id, 'TEST_ONLY Plotkin restored phrase');
    const recovered = (await reopened.read<GameState>(imported, 'games', original.id))!.value;
    expect(recovered).toEqual(original);
    expect(recovered.scenario.guide).toEqual(plotkinWerewolfBase.guide);
    expect(await reopened.list(imported, 'scenarios')).toEqual([]);
    expect(replayGame(null, await readAllGameEvents(reopened, imported, recovered.id))).toEqual({
      valid: true,
      state: original,
    });
    const resumed = { state: recovered, events: [] };
    announceAndAdvance(resumed, 'day');
    expect(resumed.state.phase!.phaseId).toBe('day');
    expect(resumed.state.scenario.guide).toEqual(plotkinWerewolfBase.guide);
    expect(JSON.stringify(projectPublicGame(recovered))).not.toMatch(/TEST_ONLY_PRIVATE|PLB-|guide|Seer/);
  });
});
