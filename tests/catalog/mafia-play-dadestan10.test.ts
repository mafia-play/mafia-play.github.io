import { describe, expect, it } from 'vitest';
import { readAllGameEvents, validateHistory } from '../../src/app/history';
import { validateDocument, validateStoredEvent } from '../../src/app/validation';
import {
  mafiaPlayDadestan10 as profile,
  mafiaPlayDadestan10Guide as guide,
  mafiaPlayDadestan10Sources as sources,
} from '../../src/data/scenarios/mafia-play-dadestan10';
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
  'boss',
  'destroyer',
  'trickster',
  'detective',
  'guardian',
  'sniper',
  'doctor',
  'prosecutor',
  'citizen',
  'citizen',
];
const players = DECK.map((_role, index) => ({ id: `p${index + 1}`, name: `TEST_ONLY player ${index + 1}` }));
const allocation = players.map((player, index) => ({ playerId: player.id, roleId: DECK[index]! }));
const section = (id: string) => guide.sections.find((value) => value.id === id)!;
function input(): CreateGameInput {
  return {
    id: 'TEST_ONLY_dadestan_game',
    commandId: 'TEST_ONLY_dadestan_create',
    at: '2026-12-03T09:00:00.000Z',
    name: 'TEST_ONLY owner Dadsetan',
    scenario: structuredClone(profile),
    mode: 'standard',
    presetId: 'dadestan10',
    players,
    seats: players.map((p, i) => ({ playerId: p.id, number: i + 1 })),
    historyPolicy: 'budgeted-v1',
  };
}
function setup(): SetupInput {
  return { mode: 'standard', presetId: 'dadestan10', players, seats: input().seats, allocation };
}
interface Session {
  state: GameState;
  events: GameEvent[];
}
function act(s: Session, command: GameCommand) {
  const result = executeCommand(s.state, envelope(s.state, command));
  if (result.status !== 'accepted') throw Error(JSON.stringify(result));
  s.state = result.nextState;
  s.events.push(...result.events);
}
function ruling(
  s: Session,
  ids: string[] = [],
  reason = 'TEST_ONLY completed physical table procedure',
  resolvesPhase = true,
) {
  act(s, {
    type: 'record-manual-ruling',
    rulingId: `TEST_ONLY_ruling_${s.state.revision}`,
    issueCodes: [],
    reason,
    effects: ids.map((playerId) => ({ kind: 'set-status', playerId, status: 'eliminated' })),
    resolvesPhase,
  });
}
function note(s: Session, value: unknown) {
  act(s, {
    type: 'set-note',
    note: { id: 'TEST_ONLY_private_ledger', text: `TEST_ONLY_PRIVATE ${JSON.stringify(value)}` },
  });
}
function next(s: Session, phase: string) {
  act(s, { type: 'announce-phase-result', text: 'TEST_ONLY completed result; permitted teams only' });
  act(s, { type: 'advance-phase', nextPhaseId: phase });
}
function started(): Session {
  const result = createGame(input());
  if (result.status !== 'accepted') throw Error(JSON.stringify(result));
  const s = { state: result.nextState, events: [...result.events] };
  act(s, { type: 'set-allocation', allocation, method: 'manual' });
  act(s, { type: 'start-game' });
  return s;
}
function firstDay() {
  const s = started();
  ruling(s);
  next(s, 'recognition');
  ruling(s);
  next(s, 'first-day');
  return s;
}
function activeNight() {
  const s = firstDay();
  ruling(s);
  next(s, 'night');
  return s;
}
function counts(s: Session) {
  return ['mafia', 'town'].map(
    (team) => s.state.players.filter((p) => p.teamId === team && p.status === 'alive').length,
  );
}
function finish(s: Session, team: string | null, reason: string) {
  const outcome: GameOutcome = {
    kind: team ? 'winners' : 'draw',
    winnerTeamIds: team ? [team] : [],
    winnerPlayerIds: [],
    basis: 'manual',
    reason,
    ruleRefs: ['MPD-09', 'MPD-10'],
  };
  act(s, { type: 'finish-game', outcome });
  return outcome;
}
function replay(s: Session) {
  expect(replayGame(null, s.events)).toEqual({ valid: true, state: s.state });
}

describe('Mafia Play Dadsetan10 selected manual table', () => {
  it('admits the complete fixed manual definition without automatic links, ballots or wins', () => {
    expect(validateScenario(profile)).toMatchObject({
      valid: true,
      executable: false,
      unsupportedCapabilities: [],
    });
    expect(profile).toMatchObject({
      id: 'mafia-play-dadestan10',
      familyId: 'mafia-play-dadestan10',
      version: '1.0.0',
      execution: 'manual',
      winRules: [],
      provenance: { kind: 'adaptation', declaredRulesStatus: 'guide', unresolved: [] },
    });
    expect(profile.roles.flatMap((role) => role.abilities)).toEqual([]);
    for (const phase of profile.phases) {
      expect(phase.resolution).toBe('manual');
      expect(phase.effectOrder).toEqual([]);
      expect(phase).not.toHaveProperty('voting');
      expect(phaseSupport(profile, phase).status).toBe('ruling-required');
    }
    expect(JSON.stringify(profile)).not.toMatch(
      /target class still awaits|not ready to start|DAD-NATO-TARGET|تایید نهایی نشده/,
    );
  });
  it('deals the independent nine role types as ten actual players with no moderator card', () => {
    expect(profile.presets[0]).toMatchObject({ id: 'dadestan10', playerCount: 10 });
    expect(profile.roles).toHaveLength(9);
    expect(validateSetup(profile, setup()).valid).toBe(true);
    const s = started();
    expect(s.state.players.map((p) => p.roleId)).toEqual(DECK);
    expect(counts(s)).toEqual([3, 7]);
    expect(projectPrivateRole(s.state, 'p2')).toMatchObject({
      role: { name: { en: 'Destroyer' } },
      abilities: [],
    });
    expect(projectPrivateRole(s.state, 'p9')).toMatchObject({
      role: { name: { en: 'Ordinary Town' } },
      abilities: [],
    });
    replay(s);
  });
  it('rejects changed Standard counts and a second special role even in Custom mode', () => {
    expect(validateSetup(profile, { ...setup(), allocation: allocation.slice(0, 9) }).valid).toBe(false);
    expect(
      validateSetup(profile, {
        ...setup(),
        mode: 'custom',
        presetId: null,
        allocation: allocation.map((p, i) => (i === 9 ? { ...p, roleId: 'destroyer' } : p)),
      }).valid,
    ).toBe(false);
  });
  it('pins bounded bilingual instructions and the exact native source without inventing an edition', () => {
    expect(guide.sections).toHaveLength(22);
    expect(new Set(guide.sections.map((s) => s.id)).size).toBe(22);
    expect(sources).toHaveLength(10);
    for (const value of guide.sections)
      for (const lang of ['fa', 'en'] as const) {
        expect(value.body[lang].trim()).not.toBe('');
        expect(value.body[lang].length).toBeLessThanOrEqual(20000);
        expect(value.ruleRefs.every((id) => sources.some((s) => s.id === id))).toBe(true);
      }
    expect(sources.find((s) => s.id === 'MPD-02')).toMatchObject({
      url: 'https://www.youtube.com/watch?v=HiJRI7zdJJ4',
      accessedAt: null,
    });
    const native = sources.find((s) => s.id === 'MPD-02')!.locator!;
    expect(native).toContain('45 Persian');
    expect(native).toContain('6441 bytes');
    expect(native).toContain('bd6e84707bae64f0f07025227b42b8f8288a190d741070cd2d4f15b1138e91e3');
    expect(native).toContain('No independent audio verification');
    expect(section('destroyer-link').body.en).toContain('explicit table choice');
    expect(sources.slice(2).every((s) => s.url === null && s.locator!.includes('2026-12-03'))).toBe(true);
  });
  it('keeps introductions and recognition powerless and the Prosecutor phase one-time', () => {
    const s = started();
    expect(s.state.phase!.phaseId).toBe('intro-day');
    ruling(s);
    next(s, 'recognition');
    expect(s.state.resources).toEqual([]);
    expect(s.state.observations).toEqual([]);
    ruling(s);
    next(s, 'first-day');
    expect(profile.phases.find((p) => p.id === 'first-day')!.wakeOrder).toEqual(['prosecutor', 'trickster']);
    ruling(s);
    next(s, 'night');
    ruling(s);
    next(s, 'day');
    expect(profile.phases.find((p) => p.id === 'day')!.transitions.map((t) => t.to)).toEqual(['night']);
    expect(counts(s)).toEqual([3, 7]);
    expect(section('opening').body.en).toContain('do not repeat introductions or recognition');
    replay(s);
  });
  it('states the additional Town-only guess after Mafia selection without copying the source next-day limit', () => {
    const body = section('destroyer-guess').body.en;
    expect(body).toContain('additional to the joint Mafia shot');
    expect(body).toContain('alone after the shot choice');
    expect(body).toContain('living Town player');
    expect(body).toContain('including ordinary Town');
    expect(body).toContain('Mafia, self and eliminated targets are not');
    expect(body).toContain('or pass');
    expect(body).toContain('another attempt is possible on a later night');
    expect(section('destroyer-link').body.en).toContain('does not expire after the next day');
    expect(section('destroyer-link').body.en).toContain('Any day-caused exit, not only a vote');
    expect(section('destroyer-link').body.fa).toContain('حتی اگر خبر آن صبح گفته شود');
  });
  it('preserves a confirmed link through a later day and no new guess while armed', () => {
    const s = activeNight();
    note(s, {
      night: 1,
      mafia: 'pass',
      guess: ['p9', 'citizen'],
      link: { actor: 'p2', target: 'p9', state: 'armed' },
    });
    ruling(s);
    next(s, 'day');
    ruling(s);
    next(s, 'night');
    note(s, {
      night: 2,
      link: { actor: 'p2', target: 'p9', state: 'armed' },
      destroyer: 'no new guess while armed',
    });
    ruling(s);
    next(s, 'day');
    expect(counts(s)).toEqual([3, 7]);
    ruling(s, ['p2', 'p9'], 'TEST_ONLY day3 actor exit triggers the persistent pair before any result');
    expect(counts(s)).toEqual([2, 6]);
    expect(s.state.players.find((p) => p.id === 'p2')!.status).toBe('eliminated');
    expect(s.state.players.find((p) => p.id === 'p9')!.status).toBe('eliminated');
    expect(s.state.lifecycle).toBe('active');
    expect(s.state).not.toHaveProperty('deferredEffects');
    expect(s.state.intents).toEqual([]);
    replay(s);
  });
  it.each(['p2', 'p9'])(
    'retains an explicit canceled link when %s dies at night without a day-trigger exit',
    (victim) => {
      const s = activeNight();
      note(s, { link: { actor: 'p2', target: 'p9', state: 'armed' }, guessNight: 1 });
      ruling(s);
      next(s, 'day');
      ruling(s);
      next(s, 'night');
      note(s, {
        link: { actor: 'p2', target: 'p9', state: 'canceled' },
        cause:
          victim === 'p2' ? 'actor night death, even though announced morning' : 'target earlier night death',
      });
      ruling(s, [victim]);
      const survivor = victim === 'p2' ? 'p9' : 'p2';
      expect(s.state.players.find((p) => p.id === survivor)!.status).toBe('alive');
      expect(section('destroyer-link').body.en).toContain('even when announced in the morning');
      expect(section('destroyer-link').body.en).toContain('target dying earlier also cancels');
      replay(s);
    },
  );
  it('keeps a refused refuge spent while the recipient still acts', () => {
    const s = activeNight();
    note(s, { guardianOffersLeft: 0, offer: 'p7', accepted: false, doctor: 'self', selfUsesLeft: 1 });
    ruling(s);
    expect(s.state.notes[0]!.text).toContain('"guardianOffersLeft":0');
    expect(s.state.notes[0]!.text).toContain('"accepted":false');
    expect(section('guardian').body.en).toContain('even if refused');
    expect(section('guardian').body.en).toContain('no second offer');
    expect(counts(s)).toEqual([3, 7]);
    replay(s);
  });
  it('cancels a sheltered Boss team shot while keeping a separate legal Destroyer turn and positive inverted inquiry', () => {
    const s = activeNight();
    note(s, {
      refuge: { target: 'p1', accepted: true },
      teamShot: 'canceled with no transfer',
      inversion: 'p1',
      guess: ['p9', 'citizen'],
      link: 'armed',
      query: 'p1',
      answer: 'positive',
    });
    ruling(s);
    expect(counts(s)).toEqual([3, 7]);
    expect(section('boss').body.en).toContain('cancel the entire team shot');
    expect(section('boss').body.en).toContain('does not by itself cancel Destroyer');
    expect(section('inquiries').body.en).toContain('Boss positive');
    expect(section('inquiries').body.en).toContain('counter does not apply');
    act(s, { type: 'announce-phase-result', text: 'TEST_ONLY no night victim' });
    expect(JSON.stringify(projectPublicGame(s.state))).not.toMatch(
      /positive|refuge|inversion|TEST_ONLY_PRIVATE|MPD-/,
    );
    replay(s);
  });
  it('prevents all Mafia and Sniper hits on the protected target without refunding a fired Sniper shot', () => {
    const s = activeNight();
    note(s, { mafiaTarget: 'p9', sniperTarget: 'p9', doctorTarget: 'p9', sniperShotsLeft: 0 });
    ruling(s);
    expect(s.state.players.find((p) => p.id === 'p9')!.status).toBe('alive');
    expect(section('doctor').body.en).toContain('every Mafia and Sniper shot');
    expect(section('sniper').body.en).toContain('spent even against immune Boss or a protected target');
    replay(s);
  });
  it('distinguishes a shelter-suppressed shot from an unsuccessfully fired shot at Boss', () => {
    const s = activeNight();
    note(s, { refuge: { target: 'p6', accepted: true }, sniperAction: 'none', sniperShotsLeft: 1 });
    ruling(s);
    next(s, 'day');
    ruling(s);
    next(s, 'night');
    note(s, { sniperTarget: 'p1', sniperShotsLeft: 0, bossImmune: true, guardianOffersLeft: 0 });
    ruling(s);
    expect(s.state.players.find((p) => p.id === 'p1')!.status).toBe('alive');
    expect(section('sniper').body.en).toContain('no shot is fired and it remains available');
    replay(s);
  });
  it('keeps collected Doctor protection, Sniper fire and Trickster inversion despite same-night actor deaths', () => {
    const s = activeNight();
    note(s, {
      mafiaTarget: 'p7',
      doctorTarget: 'p9',
      sniperTarget: 'p3',
      inversion: 'p1',
      query: 'p1',
      answerDeliveredBeforeDeaths: 'positive',
      sniperShotsLeft: 0,
    });
    ruling(
      s,
      ['p7', 'p3'],
      'TEST_ONLY all chosen actions collected before final Doctor and Trickster deaths',
    );
    expect(counts(s)).toEqual([2, 6]);
    expect(s.state.players.find((p) => p.id === 'p6')!.status).toBe('alive');
    expect(section('night-order').body.en).toContain('Same-night death does not cancel');
    expect(section('inquiries').body.en).toContain('before final deaths');
    replay(s);
  });
  it('keeps amnesty and Prosecutor cancellation separate from ordinary qualification', () => {
    const s = firstDay();
    note(s, {
      prosecutor: 'p9',
      amnesty: 'p9',
      normalApprovals: { p9: 4, p10: 4 },
      finalDefenders: ['p9', 'p10'],
      publicProsecutorLabel: null,
      eligibleVoters: 8,
      threshold: 4,
    });
    ruling(s);
    expect(section('amnesty').body.en).toContain('independently earned normal entry, they still defend');
    expect(section('prosecutor').body.en).toContain('normal qualifier receives no Prosecutor label');
    expect(section('amnesty').body.en).toContain('Count each actual defense appearance once');
    expect(section('amnesty').body.en).toContain('derive exit-voter rights');
    replay(s);
  });
  it('states nonself Prosecutor eligibility and keeps a first-day pass closed on later days', () => {
    const body = section('prosecutor').body;
    expect(body.en).toContain('one other living player or passes');
    expect(body.en).toContain('Self-targeting is forbidden');
    expect(body.en).toContain('no forced target or later retry');
    expect(body.fa).toContain('یک زنده غیر از خود');
    expect(body.fa).toContain('فرصت تازه در روزهای بعد نمی‌دهد');
    const card = profile.roles.find((role) => role.id === 'prosecutor')!;
    expect(card.description.en).toContain('one other living player or pass');
    expect(card.description.en).toContain('passing grants no later retry');
    expect(sources.find((source) => source.id === 'MPD-08')!.locator).toContain(
      'living nonself target or passes',
    );
    const s = firstDay();
    note(s, { prosecutor: 'pass', forcedTarget: null, prosecutorOpportunity: 'closed', amnesty: 'p9' });
    ruling(s);
    next(s, 'night');
    ruling(s);
    next(s, 'day');
    expect(profile.phases.find((phase) => phase.id === 'day')!.wakeOrder).toEqual([]);
    expect(s.state.notes[0]!.text).toContain('"prosecutorOpportunity":"closed"');
    expect(counts(s)).toEqual([3, 7]);
    replay(s);
  });
  it('limits the public label to a still-forced candidate without exposing a canceled or normal target', () => {
    const body = section('prosecutor').body.en;
    expect(body).toContain('once and never repeat');
    expect(body).toContain('Only in that forced-only case');
    const s = firstDay();
    note(s, { prosecutor: 'p9', amnesty: 'p10', normalApprovals: { p9: 3 }, forcedEntrySurvives: true });
    ruling(s);
    act(s, { type: 'announce-phase-result', text: 'TEST_ONLY p9 entered at Prosecutor request; no exit' });
    expect(projectPublicGame(s.state).announcement).toContain('p9 entered');
    expect(projectPublicGame(s.state).announcement).not.toContain('p10');
    expect(JSON.stringify(projectPublicGame(s.state))).not.toMatch(
      /amnesty|forcedEntrySurvives|TEST_ONLY_PRIVATE|MPD-/,
    );
    replay(s);
  });
  it('retains manual approval rights, eligible denominator and maximum-history ties', () => {
    expect(section('ballots').body.en).toContain('Ten living require 4 approvals');
    expect(section('ballots').body.en).toContain('With one or two defenders');
    expect(section('ballots').body.en).toContain('With more than two');
    expect(section('ballots').body.en).toContain('abstentions do not reduce');
    expect(section('history-ties').body.en).toContain('never substitute a lower-vote candidate');
    expect(section('first-day-example').body.en).toContain('eight may vote and the exit threshold is four');
    const s = firstDay();
    note(s, {
      voters: 8,
      threshold: 4,
      approvals: { p9: 4, p10: 4 },
      historyIncludingToday: { p9: 3, p10: 2 },
    });
    ruling(s, ['p9']);
    expect(counts(s)).toEqual([3, 6]);
    expect(s.state.votes).toEqual([]);
    replay(s);
  });
  it('finishes Mafia after a legal two-hit night passes equality to superiority', () => {
    const s = firstDay();
    ruling(s, ['p8']);
    next(s, 'night');
    ruling(s, ['p10']);
    next(s, 'day');
    ruling(s, ['p9']);
    next(s, 'night');
    expect(counts(s)).toEqual([3, 4]);
    note(s, {
      mafiaTarget: 'p4',
      sniperTarget: 'p5',
      doctorTarget: 'p6',
      sniperShotsLeft: 0,
      queryDeliveredBeforeDeath: 'negative Boss',
    });
    ruling(s, ['p4', 'p5']);
    expect(counts(s)).toEqual([3, 2]);
    expect(evaluateWin(s.state).status).toBe('needs-ruling');
    finish(s, 'mafia', 'TEST_ONLY two Town shots complete; M3 > T2 under selected owner rule');
    expect(s.state.outcome!.winnerTeamIds).toEqual(['mafia']);
    expect(section('endings').body.en).toContain('equal to or greater than living Town');
    replay(s);
  });
  it('finishes Town only after the armed final Mafia and its Town target both leave', () => {
    const s = firstDay();
    ruling(s, ['p1']);
    next(s, 'night');
    ruling(s);
    next(s, 'day');
    ruling(s, ['p3']);
    next(s, 'night');
    note(s, { link: { actor: 'p2', target: 'p9', state: 'armed' }, cause: 'correct citizen guess' });
    ruling(s);
    next(s, 'day');
    ruling(s, ['p2', 'p9']);
    expect(counts(s)).toEqual([0, 6]);
    finish(s, 'town', 'TEST_ONLY final Mafia day exit and linked target resolved before Town finish');
    expect(s.state.outcome!.winnerPlayerIds).toEqual([]);
    replay(s);
  });
  it('records the selected zero-team draw after the full pair in an explicitly staged exceptional position', () => {
    const s = firstDay();
    ruling(
      s,
      ['p1', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p10'],
      'TEST_ONLY synthetic correction position, not an ordinary multi-exit ballot',
      false,
    );
    expect(counts(s)).toEqual([1, 1]);
    note(s, {
      link: { actor: 'p2', target: 'p9', state: 'armed' },
      cause: 'TEST_ONLY exceptional day-caused pair',
    });
    ruling(s, ['p2', 'p9']);
    expect(counts(s)).toEqual([0, 0]);
    finish(s, null, 'TEST_ONLY both last teams leave together; draw before zero-Mafia Town condition');
    expect(s.state.outcome).toMatchObject({ kind: 'draw', winnerTeamIds: [], winnerPlayerIds: [] });
    replay(s);
  });
  it('requires explicit manual results and preserves the original state on unsupported automatic finish', () => {
    const s = activeNight(),
      before = structuredClone(s.state);
    expect(resolvePhasePreview(s.state).status).toBe('needs-ruling');
    const outcome: GameOutcome = {
      kind: 'winners',
      winnerTeamIds: ['mafia'],
      winnerPlayerIds: [],
      basis: 'rule',
      reason: 'TEST_ONLY refused automation',
      ruleRefs: ['MPD-09'],
    };
    const result = executeCommand(s.state, envelope(s.state, { type: 'finish-game', outcome }));
    expect(result.status).not.toBe('accepted');
    expect(result).not.toHaveProperty('events');
    expect(s.state).toEqual(before);
  });
  it('pins source/guide packages and keeps private facts outside the public projection', () => {
    const supplied = structuredClone(profile),
      expected = structuredClone(profile);
    expect(parseScenarioPackage(exportScenarioPackage([supplied]))).toEqual([expected]);
    const created = createGame({ ...input(), scenario: supplied });
    if (created.status !== 'accepted') throw Error(JSON.stringify(created));
    (supplied.guide!.sections[0]!.body as { en: string }).en = 'TEST_ONLY changed later guide';
    expect(created.nextState.scenario).toEqual(expected);
    const s = activeNight();
    note(s, { query: 'positive', link: { actor: 'p2', target: 'p9' }, guardianOffersLeft: 0 });
    ruling(s, ['p4']);
    act(s, { type: 'announce-phase-result', text: 'TEST_ONLY p4 exits; Town' });
    expect(JSON.stringify(projectPublicGame(s.state))).not.toMatch(
      /TEST_ONLY_PRIVATE|positive|guardianOffersLeft|"link"|roleId|MPD-|guide|source/,
    );
    expect(section('dawn').body.en).toContain('disclose team only');
    replay(s);
  });
  it('restores the exact persistent-link ledger, selected rules and full replay from encrypted gzip Backup', async () => {
    const callbacks = {
      validateDocument,
      validateEvent: validateStoredEvent,
      validateGameHistory: validateHistory,
    };
    const { store, name } = await makeStore(callbacks);
    const workspace = await store.createWorkspace({
      label: 'TEST_ONLY Dadsetan',
      protection: { mode: 'plain' },
    });
    const s = activeNight();
    note(s, {
      link: { actor: 'p2', target: 'p9', state: 'armed' },
      guessNight: 1,
      guardianOffersLeft: 0,
      selfSavesLeft: 1,
      sniperShotsLeft: 1,
    });
    ruling(s);
    let previous: GameState | null = null;
    for (const event of s.events) {
      const result = replayGame(previous, [event]);
      if (!result.valid || !result.state) throw Error('TEST_ONLY invalid history');
      await store.commitGame(workspace, {
        gameId: result.state.id,
        expectedRevision: previous?.revision ?? null,
        commitId: event.commandId,
        snapshot: result.state,
        events: [event],
      });
      previous = result.state;
    }
    const backup = await store.exportBackup(
      { kind: 'game', session: workspace, gameId: s.state.id },
      { compression: 'gzip', passphrase: 'TEST_ONLY portable Dadsetan phrase' },
    );
    const stage = await store.stageImport(backup, { passphrase: 'TEST_ONLY portable Dadsetan phrase' });
    expect(stage.summary).toMatchObject({ version: 2, encrypted: true, compression: 'gzip', gameCount: 1 });
    const [restored] = await store.restoreImport(stage, {
      protection: { mode: 'encrypted', passphrase: 'TEST_ONLY restored Dadsetan phrase' },
    });
    store.close();
    const reopened = (await makeStore({ ...callbacks, name })).store,
      imported = await reopened.unlockWorkspace(restored!.id, 'TEST_ONLY restored Dadsetan phrase');
    const recovered = (await reopened.read<GameState>(imported, 'games', s.state.id))!.value;
    expect(recovered).toEqual(s.state);
    expect(recovered.scenario.guide).toEqual(guide);
    expect(recovered.notes[0]!.text).toContain('"state":"armed"');
    expect(await reopened.list(imported, 'scenarios')).toEqual([]);
    expect(replayGame(null, await readAllGameEvents(reopened, imported, recovered.id))).toEqual({
      valid: true,
      state: recovered,
    });
    expect(JSON.stringify(projectPublicGame(recovered))).not.toContain('TEST_ONLY_PRIVATE');
    const resumed = { state: recovered, events: [] };
    next(resumed, 'day');
    ruling(resumed);
    next(resumed, 'night');
    expect(resumed.state.notes).toEqual(recovered.notes);
    expect(validateGameState(resumed.state).valid).toBe(true);
  });
});
