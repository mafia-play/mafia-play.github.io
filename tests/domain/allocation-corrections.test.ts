import { describe, expect, it } from 'vitest';
import {
  createGame,
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  validateEvent,
  validateGameState,
} from '../../src/domain';
import type { AllocationEntry, GameCommand, GameEvent, GameMode, GameState } from '../../src/domain';
import { clone, createInput, envelope, run } from './fixtures';

const reason = 'TEST_ONLY explicit correction after the wrong card was shown';

function setup(mode: GameMode = 'custom', owned = false, count = 4) {
  const input = createInput(count);
  const created = createGame({
    ...input,
    mode,
    presetId: mode === 'standard' ? 'four' : null,
    scenario: owned
      ? {
          ...input.scenario,
          requiredCapabilities: [...input.scenario.requiredCapabilities, 'ability-ownership.v1'],
          abilityOwnership: { version: 1, initial: 'role-abilities' },
        }
      : input.scenario,
  });
  if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
  const initial = run(created.nextState, {
    type: 'set-allocation',
    method: 'ordered',
    allocation: input.players.map((player, index) => ({
      playerId: player.id,
      roleId: index === 0 ? 'observer' : index === count - 1 ? 'opponent' : 'ordinary',
    })),
  });
  const revealed = run(initial.state, { type: 'record-role-disclosure', playerId: 'p1' });
  return {
    state: revealed.state,
    initial: initial.state,
    events: [...created.events, initial.event, revealed.event],
  };
}

function allocation(state: GameState): AllocationEntry[] {
  return state.players.map((player) => ({ playerId: player.id, roleId: player.roleId! }));
}

function swapped(state: GameState, first = 'p1', second = 'p4'): AllocationEntry[] {
  const a = state.players.find((player) => player.id === first)!.roleId!;
  const b = state.players.find((player) => player.id === second)!.roleId!;
  return allocation(state).map((entry) => ({
    ...entry,
    roleId: entry.playerId === first ? b : entry.playerId === second ? a : entry.roleId,
  }));
}

function correct(state: GameState, entries = swapped(state)) {
  return run(state, { type: 'correct-allocation', allocation: entries, reason });
}

describe('explicit setup allocation corrections after role disclosure', () => {
  it.each([
    ['standard', false],
    ['custom', false],
    ['distributor', false],
    ['standard', true],
    ['custom', true],
    ['distributor', true],
  ] as const)('corrects the same %s deck with owned mode %s without new disclosure', (mode, owned) => {
    const base = setup(mode, owned);
    const inputBytes = JSON.stringify(base.state);
    const originalDisclosures = clone(base.state.disclosures);
    const publicBefore = projectPublicGame(base.state);
    const result = correct(base.state, swapped(base.state).reverse());
    expect(JSON.stringify(base.state)).toBe(inputBytes);
    expect(result.event.type).toBe('setup.allocation-corrected');
    expect(result.event.disclosure).toEqual({ audience: 'moderator' });
    expect(result.event.payload.previousAllocation).toEqual([
      { playerId: 'p1', roleId: 'observer' },
      { playerId: 'p2', roleId: 'ordinary' },
      { playerId: 'p3', roleId: 'ordinary' },
      { playerId: 'p4', roleId: 'opponent' },
    ]);
    expect(result.event.payload.previousAllocationMethod).toBe('ordered');
    expect(result.event.payload.disclosures).toEqual([]);
    expect(result.state.disclosures).toEqual(originalDisclosures);
    expect(result.state.players[0]).toEqual({
      ...base.state.players[0],
      initialRoleId: 'opponent',
      roleId: 'opponent',
      initialTeamId: 'opposition',
      teamId: 'opposition',
    });
    expect(result.state.players[3]).toEqual({
      ...base.state.players[3],
      initialRoleId: 'observer',
      roleId: 'observer',
      initialTeamId: 'town',
      teamId: 'town',
    });
    expect(result.state.seats).toEqual(base.state.seats);
    expect(result.state.scenario).toEqual(base.state.scenario);
    expect(result.state.allocationMethod).toBe('manual');
    expect(projectPublicGame(result.state)).toEqual(publicBefore);
    expect(JSON.stringify(projectPublicGame(result.state))).not.toContain(reason);
    expect(result.state.undoStack).toEqual([]);
    expect(result.state.redoStack).toEqual([]);
    expect(executeCommand(result.state, envelope(result.state, { type: 'undo-command' }))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'NOTHING_TO_UNDO' }],
    });
    expect(executeCommand(result.state, envelope(result.state, { type: 'redo-command' }))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'NOTHING_TO_REDO' }],
    });
    expect(result.state.resources).toEqual([
      {
        playerId: 'p4',
        abilityId: 'inspect',
        uses: 0,
        targetHistory: [],
        ...(owned ? { abilityGrantId: 'ability:4:0' } : {}),
      },
    ]);
    if (owned) {
      expect(result.state.abilityOwnership?.grants).toEqual([
        {
          id: 'ability:4:0',
          abilityId: 'inspect',
          ownerPlayerId: 'p4',
          initialOwnerPlayerId: 'p4',
          sourceRoleId: 'observer',
          state: 'active',
          createdSequence: 4,
          updatedSequence: 4,
          createdAt: result.event.at,
          updatedAt: result.event.at,
        },
      ]);
    } else expect(result.state).not.toHaveProperty('abilityOwnership');
    expect(validateEvent(result.event).valid).toBe(true);
    expect(validateGameState(result.state).valid).toBe(true);
    expect(replayGame(null, [...base.events, result.event])).toEqual({ valid: true, state: result.state });
  });

  it('keeps every earlier shown role in its own journal position and records each new reveal separately', () => {
    const base = setup('custom', true);
    const first = correct(base.state);
    expect(first.state.disclosures).toHaveLength(1);
    const newReveal = run(first.state, { type: 'record-role-disclosure', playerId: 'p1' });
    const second = correct(newReveal.state, swapped(newReveal.state, 'p1', 'p2'));
    expect(second.state.disclosures).toEqual(newReveal.state.disclosures);
    const finalReveal = run(second.state, { type: 'record-role-disclosure', playerId: 'p1' });
    expect(finalReveal.state.disclosures.map((entry) => entry.sequence)).toEqual([3, 5, 7]);
    const events = [...base.events, first.event, newReveal.event, second.event, finalReveal.event];
    const shown = events.filter((event) => event.type === 'role.disclosed');
    expect(shown.map((event) => (event.payload.position as unknown as GameState).players[0].roleId)).toEqual([
      'observer',
      'opponent',
      'ordinary',
    ]);
    expect(first.event.payload.previousAllocationMethod).toBe('ordered');
    expect(second.event.payload.previousAllocationMethod).toBe('manual');
    expect(finalReveal.state.disclosures[0]).toEqual(base.state.disclosures[0]);
    expect(projectPrivateRole(finalReveal.state, 'p1')?.role?.name.en).toBe('SECRET_ORDINARY_ROLE');
    expect(projectPrivateRole(finalReveal.state, 'p1')?.abilities).toEqual([]);
    expect(JSON.stringify(projectPrivateRole(finalReveal.state, 'p1'))).not.toContain('SECRET_INSPECT');
    expect(replayGame(null, events)).toEqual({ valid: true, state: finalReveal.state });
  });

  it('does not make the ordinary setup allocation command bypass an existing reveal', () => {
    const { state } = setup();
    expect(
      executeCommand(
        state,
        envelope(state, {
          type: 'set-allocation',
          method: 'manual',
          allocation: swapped(state),
        }),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'SETUP_LOCKED' }] });
  });

  it('requires dealt cards and a previous role disclosure', () => {
    const { initial } = setup();
    expect(
      executeCommand(
        initial,
        envelope(initial, {
          type: 'correct-allocation',
          allocation: swapped(initial),
          reason,
        }),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'ROLE_DISCLOSURE_REQUIRED' }] });
    const created = createGame(createInput());
    if (created.status !== 'accepted') throw new Error('Synthetic creation failed');
    expect(
      executeCommand(
        created.nextState,
        envelope(created.nextState, {
          type: 'correct-allocation',
          allocation: allocation(initial),
          reason,
        }),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'ALLOCATION_REQUIRED' }] });
  });

  it.each([
    [
      'blank reason',
      (state: GameState) => ({ type: 'correct-allocation', allocation: swapped(state), reason: '   ' }),
    ],
    [
      'partial allocation',
      (state: GameState) => ({ type: 'correct-allocation', allocation: swapped(state).slice(1), reason }),
    ],
    [
      'duplicate player',
      (state: GameState) => ({
        type: 'correct-allocation',
        allocation: [...swapped(state).slice(1), swapped(state)[1]],
        reason,
      }),
    ],
    [
      'unknown player',
      (state: GameState) => ({
        type: 'correct-allocation',
        allocation: swapped(state).map((x, i) => (i === 0 ? { ...x, playerId: 'missing' } : x)),
        reason,
      }),
    ],
    [
      'unknown role',
      (state: GameState) => ({
        type: 'correct-allocation',
        allocation: swapped(state).map((x, i) => (i === 0 ? { ...x, roleId: 'missing' } : x)),
        reason,
      }),
    ],
    [
      'changed deck',
      (state: GameState) => ({
        type: 'correct-allocation',
        allocation: swapped(state).map((x, i) => (i === 1 ? { ...x, roleId: 'observer' } : x)),
        reason,
      }),
    ],
    [
      'unchanged reversed map',
      (state: GameState) => ({ type: 'correct-allocation', allocation: allocation(state).reverse(), reason }),
    ],
    [
      'same-role swap',
      (state: GameState) => ({ type: 'correct-allocation', allocation: swapped(state, 'p2', 'p3'), reason }),
    ],
  ] as const)('rejects %s without mutation', (_name, makeCommand) => {
    const { state } = setup();
    const before = JSON.stringify(state);
    expect(executeCommand(state, envelope(state, makeCommand(state) as GameCommand)).status).toBe('rejected');
    expect(JSON.stringify(state)).toBe(before);
  });

  it('refuses a stale correction after an unrelated accepted edit', () => {
    const { state } = setup();
    const pending = envelope(state, { type: 'correct-allocation', allocation: swapped(state), reason });
    const newer = run(state, {
      type: 'set-note',
      note: { id: 'later-note', text: 'TEST_ONLY retained' },
    }).state;
    expect(executeCommand(newer, pending)).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'STALE_REVISION' }],
    });
  });

  it.each(['active', 'paused', 'finished', 'archived'] as const)('refuses a %s game', (lifecycle) => {
    let { state } = setup();
    if (lifecycle !== 'archived') state = run(state, { type: 'start-game' }).state;
    if (lifecycle === 'paused') state = run(state, { type: 'pause-game' }).state;
    if (lifecycle === 'finished')
      state = run(state, {
        type: 'finish-game',
        outcome: {
          kind: 'draw',
          winnerTeamIds: [],
          winnerPlayerIds: [],
          basis: 'manual',
          reason: 'TEST_ONLY finish',
          ruleRefs: [],
        },
      }).state;
    if (lifecycle === 'archived') state = run(state, { type: 'archive-game' }).state;
    expect(
      executeCommand(
        state,
        envelope(state, {
          type: 'correct-allocation',
          allocation: swapped(state),
          reason,
        }),
      ).status,
    ).toBe('rejected');
  });

  it.each(['uses', 'history'] as const)(
    'refuses setup with recorded resource %s instead of refilling it',
    (kind) => {
      const state = clone(setup().state);
      const changed = {
        ...state,
        resources: state.resources.map((resource) => ({
          ...resource,
          uses: kind === 'uses' ? 1 : 0,
          targetHistory: kind === 'history' ? [{ phaseInstanceId: 'phase:1', playerIds: ['p2'] }] : [],
        })),
      };
      expect(
        executeCommand(
          changed,
          envelope(changed, {
            type: 'correct-allocation',
            allocation: swapped(changed),
            reason,
          }),
        ).status,
      ).toBe('rejected');
    },
  );

  it('refuses altered setup ownership rather than restoring a spent or transferred grant', () => {
    const { state } = setup('custom', true);
    const changed = clone(state) as any;
    changed.abilityOwnership.grants[0].ownerPlayerId = 'p2';
    changed.resources[0].playerId = 'p2';
    expect(
      executeCommand(
        changed,
        envelope(changed, {
          type: 'correct-allocation',
          allocation: swapped(changed),
          reason,
        }),
      ).status,
    ).toBe('rejected');
  });

  it('preserves a nonstandard custom deck rather than replacing it with its scenario preset', () => {
    const initial = setup().initial;
    const custom = run(initial, {
      type: 'set-allocation',
      method: 'manual',
      allocation: [
        { playerId: 'p1', roleId: 'observer' },
        { playerId: 'p2', roleId: 'observer' },
        { playerId: 'p3', roleId: 'ordinary' },
        { playerId: 'p4', roleId: 'opponent' },
      ],
    }).state;
    const shown = run(custom, { type: 'record-role-disclosure', playerId: 'p2' }).state;
    const result = correct(shown);
    expect(result.state.players.filter((p) => p.initialRoleId === 'observer')).toHaveLength(2);
    expect(result.state.resources.map((x) => x.playerId)).toEqual(['p2', 'p4']);
  });
});

describe('private allocation-correction event proof', () => {
  it.each([
    'missing-map',
    'duplicate-player',
    'foreign-player',
    'wrong-method',
    'automatic-disclosure',
    'blank-reason',
    'wrong-event-type',
  ] as const)('rejects %s', (kind) => {
    const event = clone(correct(setup().state).event) as any;
    if (kind === 'missing-map') delete event.payload.previousAllocation;
    if (kind === 'duplicate-player')
      event.payload.previousAllocation[0] = event.payload.previousAllocation[1];
    if (kind === 'foreign-player') event.payload.previousAllocation[0].playerId = 'missing';
    if (kind === 'wrong-method') event.payload.previousAllocationMethod = 'unassigned';
    if (kind === 'automatic-disclosure')
      event.payload.disclosures.push({
        id: event.id,
        kind: 'role',
        audience: { audience: 'player', playerId: 'p1' },
        factId: 'p1',
        at: event.at,
        sequence: event.sequence,
      });
    if (kind === 'blank-reason') event.payload.command.reason = '   ';
    if (kind === 'wrong-event-type') event.type = 'setup.allocation-set';
    expect(validateEvent(event).valid).toBe(false);
  });

  it('forbids the new proof fields on an ordinary allocation event', () => {
    const { events } = setup();
    const event = clone(events[1]) as any;
    event.payload.previousAllocation = event.payload.command.allocation;
    event.payload.previousAllocationMethod = 'manual';
    expect(validateEvent(event).valid).toBe(false);
  });

  it.each(['previous-method', 'same-deck-previous-map'] as const)(
    'binds a plausible %s to the real earlier state through replay',
    (kind) => {
      const base = setup();
      const event = clone(correct(base.state).event) as any;
      if (kind === 'previous-method') event.payload.previousAllocationMethod = 'manual';
      else {
        event.payload.previousAllocation[0].roleId = 'ordinary';
        event.payload.previousAllocation[1].roleId = 'observer';
      }
      expect(validateEvent(event).valid).toBe(true);
      expect(replayGame(base.state, [event as GameEvent])).toMatchObject({
        valid: false,
        issues: [{ code: 'REPLAY_RESULT_MISMATCH' }],
      });
    },
  );
});
