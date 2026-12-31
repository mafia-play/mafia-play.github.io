import { describe, expect, it } from 'vitest';
import { classic10Round } from '../../src/data/guides/classic10-round';
import { mafiaPlayClassic10, mafiaPlayClassic10Sources } from '../../src/data/scenarios/mafia-play-classic10';
import { createGame, executeCommand, projectPublicGame, replayGame } from '../../src/domain';
import type { GameCommand, GameEvent, GameState } from '../../src/domain';
import { envelope } from '../domain/fixtures';

describe('Classic10 complete-round teaching contract', () => {
  it('binds a bilingual narrative to the accepted manual table and existing source clauses', () => {
    expect(classic10Round.scenarioKey).toBe(`${mafiaPlayClassic10.id}@1.0.0`);
    expect(mafiaPlayClassic10.execution).toBe('manual');
    expect(classic10Round.steps.map((step) => step.id)).toEqual([
      'prepare',
      'recognition',
      'defense',
      'exit-ballot',
      'private-night',
      'dawn',
      'next-day',
    ]);
    const ids = new Set(mafiaPlayClassic10Sources.map((source) => source.id));
    for (const step of classic10Round.steps) {
      expect(step.title.fa.trim()).not.toBe('');
      expect(step.title.en.trim()).not.toBe('');
      expect(step.body.fa.trim()).not.toBe('');
      expect(step.body.en.trim()).not.toBe('');
      expect(step.ruleRefs.every((id) => ids.has(id))).toBe(true);
    }
    expect(classic10Round.steps[3].body.en).toContain(
      'single-target ballot does not replace a multiple-approval vote',
    );
    expect(classic10Round.steps[4].body.en).toContain('Don’s first inquiry is negative');
    expect(classic10Round.steps[5].body.en).toContain(
      'without naming Detective or sharing the inquiry answer',
    );
  });

  it('can be recorded and replayed without automatic ballots, powers or a premature public death', () => {
    const players = Array.from({ length: 10 }, (_, index) => ({
      id: `p${index + 1}`,
      name: `TEST_ONLY participant ${index + 1}`,
    }));
    const deck = [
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
    const created = createGame({
      id: 'TEST_ONLY_classic_round',
      commandId: 'TEST_ONLY_classic_round_create',
      at: '2026-12-31T14:00:00.000Z',
      name: 'TEST_ONLY teaching round',
      scenario: structuredClone(mafiaPlayClassic10),
      mode: 'standard',
      presetId: 'classic10',
      players,
      seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
      historyPolicy: 'budgeted-v1',
    });
    if (created.status !== 'accepted') throw new Error('TEST_ONLY creation refused');
    let state: GameState = created.nextState;
    const events: GameEvent[] = [...created.events];
    const act = (command: GameCommand) => {
      const result = executeCommand(state, envelope(state, command));
      if (result.status !== 'accepted')
        throw new Error(`TEST_ONLY command refused: ${JSON.stringify(result.issues)}`);
      state = result.nextState;
      events.push(...result.events);
    };
    const resolve = (effects: { kind: 'set-status'; playerId: string; status: 'eliminated' }[] = []) =>
      act({
        type: 'record-manual-ruling',
        rulingId: `TEST_ONLY_round_ruling_${state.revision}`,
        issueCodes: [],
        reason: 'TEST_ONLY complete physical choices under the accepted table',
        effects,
        resolvesPhase: true,
      });
    const announceAndAdvance = (nextPhaseId: string) => {
      act({ type: 'announce-phase-result', text: 'TEST_ONLY phase complete without an exit' });
      act({ type: 'advance-phase', nextPhaseId });
    };
    act({
      type: 'set-allocation',
      method: 'manual',
      allocation: players.map((player, index) => ({ playerId: player.id, roleId: deck[index] })),
    });
    act({ type: 'start-game' });
    expect(state.phase?.phaseId).toBe('intro-day');
    resolve();
    announceAndAdvance('recognition');
    resolve();
    announceAndAdvance('day');
    expect(state.players.filter((player) => player.status === 'alive')).toHaveLength(10);
    act({
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_day_tallies',
        text: 'TEST_ONLY_PRIVATE two defenders entered with four approvals each; eight eligible voters; exit totals three and two; threshold four; no exit',
      },
    });
    resolve();
    announceAndAdvance('night');
    act({
      type: 'set-note',
      note: {
        id: 'TEST_ONLY_night_choices',
        text: 'TEST_ONLY_SECRET_FIRST_DON_QUERY: Mafia target p5; Doctor saves p6, not self; Detective p5 queried Don p1 first and privately received negative before deaths; two Doctor self-saves remain',
      },
    });
    resolve([{ kind: 'set-status', playerId: 'p5', status: 'eliminated' }]);
    expect(state.players.find((player) => player.id === 'p5')?.status).toBe('eliminated');
    expect(projectPublicGame(state).players.find((player) => player.id === 'p5')?.status).toBe('alive');
    act({ type: 'announce-phase-result', text: 'TEST_ONLY participant 5 exits; Town' });
    expect(projectPublicGame(state).players.find((player) => player.id === 'p5')?.status).toBe('eliminated');
    const publicText = JSON.stringify(projectPublicGame(state));
    expect(publicText).not.toContain('TEST_ONLY_SECRET_FIRST_DON_QUERY');
    expect(publicText).not.toContain('TEST_ONLY_PRIVATE');
    act({ type: 'advance-phase', nextPhaseId: 'day' });
    expect(
      state.players.filter((player) => player.status === 'alive' && player.teamId === 'mafia'),
    ).toHaveLength(3);
    expect(
      state.players.filter((player) => player.status === 'alive' && player.teamId === 'town'),
    ).toHaveLength(6);
    expect(state.outcome).toBeNull();
    expect(state.lifecycle).toBe('active');
    expect(
      events.some(
        (event) =>
          event.type === 'vote.recorded' || event.type === 'phase.resolved' || event.type === 'game.finished',
      ),
    ).toBe(false);
    const replay = replayGame(null, events);
    expect(replay.valid).toBe(true);
    if (!replay.valid) throw new Error('TEST_ONLY completed round did not replay');
    expect(replay.state).toEqual(state);
  });
});
