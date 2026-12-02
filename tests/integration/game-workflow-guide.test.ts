import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import {
  deriveGameWorkflow,
  GameWorkflowGuide,
  type GameWorkflowTarget,
} from '../../src/features/GameWorkflowGuide';
import { UsageModePicker } from '../../src/ui/UsageModePicker';
import { SettingsPage } from '../../src/features/SettingsPage';
import { isUsageMode, type UsageMode } from '../../src/ui/preferences';
import { Button } from '../../src/ui/components';
import { assigned, clone, makeGame, run, started } from '../domain/fixtures';
import { decide, dslGame } from '../domain/sequential-fixtures';
import { ownedGame, ownedIntent } from '../domain/ability-ownership-fixtures';
import { votingGame, votingStage } from '../domain/voting-fixtures';
import { checkpointGame, eliminateForCheckpoint } from '../domain/win-checkpoint-fixtures';
import type { GameState } from '../../src/domain';

const bridge = vi.hoisted(() => ({
  mode: 'expert',
  language: 'en',
  setPrefs: vi.fn(),
  app: { store: null, report: vi.fn() },
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/ui/preferences', async () => ({
  ...(await vi.importActual<typeof import('../../src/ui/preferences')>('../../src/ui/preferences')),
  usePrefs: () => ({
    prefs: { usageMode: bridge.mode, language: bridge.language },
    setPrefs: bridge.setPrefs,
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    n: String,
  }),
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/offline/client', () => ({ getOfflineStatus: async () => ({ state: 'ready' }) }));
type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ').replace(/\s+/g, ' ').trim();
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function guide(game: GameState, mode: UsageMode) {
  bridge.mode = mode;
  const onOpen = vi.fn<(target: GameWorkflowTarget) => void>();
  const runner = new HookHarness(() => GameWorkflowGuide({ game, onOpen }));
  runner.render();
  return { runner, onOpen };
}
beforeEach(() => {
  bridge.mode = 'expert';
  bridge.language = 'en';
  bridge.setPrefs.mockReset();
});

describe('same-state use mode picker and workflow', () => {
  it('offers three labelled keyboard-native options and ignores a forged option value', () => {
    const tree = UsageModePicker({ compact: true });
    const field = elements(tree).find((node) => node.props.label === 'Use mode')!;
    const select = elements(field).find((node) => node.type === 'select')!;
    expect(select.props.value).toBe('expert');
    expect(
      elements(select)
        .filter((node) => node.type === 'option')
        .map((node) => [node.props.value, text(node)]),
    ).toEqual([
      ['quick', 'Quick'],
      ['beginner', 'Beginner'],
      ['expert', 'Expert'],
    ]);
    select.props.onChange({ target: { value: 'beginner' } });
    expect(bridge.setPrefs).toHaveBeenCalledExactlyOnceWith({ usageMode: 'beginner' });
    select.props.onChange({ target: { value: 'public' } });
    expect(bridge.setPrefs).toHaveBeenCalledTimes(1);
    expect(isUsageMode('public')).toBe(false);
  });

  it('renders Persian mode labels without embedding presentation preferences into game data', () => {
    bridge.language = 'fa';
    const tree = UsageModePicker({});
    expect(text(tree)).toContain('سریع');
    expect(text(tree)).toContain('مبتدی');
    expect(text(tree)).toContain('پیشرفته');
    expect(text(tree)).not.toContain('Quick');
  });

  it('adds the appearance mode choice while preserving the committed license links', () => {
    const runner = new HookHarness(() => SettingsPage({ initialTab: 'display' }));
    runner.render();
    expect(elements(runner.value).filter((node) => node.type === UsageModePicker)).toHaveLength(1);
    expect(
      elements(runner.value)
        .filter((node) => node.type === 'a' && String(node.props.href).startsWith('./licenses/'))
        .map((node) => node.props.href),
    ).toEqual(['./licenses/LICENSE', './licenses/THIRD-PARTY-NOTICES.txt', './licenses/COPYRIGHT.md']);
    runner.unmount();
  });

  it('shows Quick next action, adds Beginner explanations and links, and leaves Expert direct controls alone', () => {
    const state = started();
    const quick = guide(state, 'quick');
    expect(text(quick.runner.value)).toContain('Quick guide');
    expect(text(quick.runner.value)).not.toContain('Learn the workflow');
    const beginner = guide(state, 'beginner');
    expect(text(beginner.runner.value)).toContain('Beginner guide');
    expect(text(beginner.runner.value)).toContain('Wake order differs from effect order');
    const version = elements(beginner.runner.value).find(
      (node) => node.type === Button && text(node) === 'This version’s guide',
    )!;
    version.props.onClick();
    expect(beginner.onOpen).toHaveBeenCalledExactlyOnceWith({ kind: 'scenario-guide' });
    const learning = elements(beginner.runner.value).find(
      (node) => node.type === Button && text(node) === 'Learn the workflow',
    )!;
    learning.props.onClick();
    expect(beginner.onOpen).toHaveBeenLastCalledWith({ kind: 'learning' });
    expect(guide(state, 'expert').runner.value).toBeNull();
  });

  it('only requests existing destinations and never mutates or reveals game data in any mode', () => {
    const state = started();
    const before = clone(state);
    for (const mode of ['quick', 'beginner', 'expert'] as const) {
      const current = guide(state, mode);
      for (const button of elements(current.runner.value).filter((node) => node.type === Button))
        button.props.onClick();
      expect(state).toEqual(before);
      expect(text(current.runner.value)).not.toMatch(
        /SECRET_|Fixture player|TEST_ONLY_PRIVATE|intent:|ability:/,
      );
      expect(current.onOpen.mock.calls.flatMap(([target]) => Object.keys(target))).not.toContain('command');
    }
  });
});

describe('workflow follows saved domain state instead of a separate step counter', () => {
  it('distinguishes unassigned setup, private reveals and a separately chosen start', () => {
    expect(deriveGameWorkflow(makeGame())).toMatchObject({
      stage: 'setup',
      rolesAssigned: false,
      primary: { kind: 'table' },
    });
    let state = assigned();
    expect(deriveGameWorkflow(state)).toMatchObject({ primary: { kind: 'cards' }, undisclosedCards: 4 });
    for (const player of state.players)
      state = run(state, { type: 'record-role-disclosure', playerId: player.id }).state;
    expect(deriveGameWorkflow(state)).toMatchObject({
      stage: 'setup',
      primary: { kind: 'phase-controls' },
      undisclosedCards: 0,
    });
    expect(state.lifecycle).toBe('setup');
  });

  it('counts current act/pass decisions and excludes exhausted or ineligible actors', () => {
    let state = dslGame(
      [
        {
          id: 'inspect',
          effects: [{ kind: 'observe', target: 'selected', observation: 'status' }],
          maxUses: 1,
          consumeOn: 'submission',
        },
      ],
      {
        count: 4,
        allocation: ['role-inspect', 'role-inspect', 'idle', 'idle'],
      },
    );
    expect(deriveGameWorkflow(state)).toMatchObject({
      availableActionDecisions: 2,
      missingActionDecisions: 2,
      recordedActionDecisions: 0,
    });
    state = decide(state, 'p1', 'inspect', ['p4']);
    expect(deriveGameWorkflow(state)).toMatchObject({
      availableActionDecisions: 2,
      missingActionDecisions: 1,
      recordedActionDecisions: 1,
    });
    state = decide(state, 'p2', 'inspect', [], 'pass');
    expect(deriveGameWorkflow(state)).toMatchObject({
      missingActionDecisions: 0,
      recordedActionDecisions: 2,
    });
    let other = dslGame([
      {
        id: 'inspect',
        effects: [{ kind: 'observe', target: 'selected', observation: 'status' }],
        maxUses: 1,
      },
    ]);
    other = run(other, {
      type: 'record-manual-ruling',
      rulingId: 'uses',
      issueCodes: [],
      reason: 'TEST_ONLY prior use',
      resolvesPhase: false,
      effects: [{ kind: 'set-uses', playerId: 'p1', abilityId: 'inspect', uses: 1 }],
    }).state;
    expect(deriveGameWorkflow(other).missingActionDecisions).toBe(0);
    let ineligible = dslGame(
      [{ id: 'inspect', effects: [{ kind: 'observe', target: 'selected', observation: 'status' }] }],
      {
        count: 4,
        allocation: ['role-inspect', 'role-inspect', 'idle', 'idle'],
      },
    );
    ineligible = run(ineligible, {
      type: 'record-manual-ruling',
      rulingId: 'rights',
      issueCodes: [],
      reason: 'TEST_ONLY actor eligibility',
      resolvesPhase: false,
      effects: [
        { kind: 'set-status', playerId: 'p1', status: 'eliminated' },
        {
          kind: 'set-rights',
          playerId: 'p2',
          rights: { maySpeak: true, mayVote: true, mayAct: false, mayBeTargeted: true },
        },
      ],
    }).state;
    expect(deriveGameWorkflow(ineligible)).toMatchObject({
      availableActionDecisions: 0,
      missingActionDecisions: 0,
    });
  });

  it('follows borrowed grants and preserves their exact act/pass bindings after a role change', () => {
    let state = ownedGame(
      [{ id: 'power', effects: [{ kind: 'observe', target: 'selected', observation: 'status' }] }],
      { count: 4 },
    );
    const grant = state.abilityOwnership!.grants[0]!;
    state = run(state, {
      type: 'transfer-ability',
      abilityGrantId: grant.id,
      fromPlayerId: 'p1',
      toPlayerId: 'p3',
      reason: 'TEST_ONLY borrowed grant',
    }).state;
    expect(state.players[2]!.roleId).toBe('idle');
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'identity',
      issueCodes: [],
      reason: 'TEST_ONLY identity change',
      resolvesPhase: false,
      effects: [{ kind: 'set-role', playerId: 'p3', roleId: 'role-power' }],
    }).state;
    expect(deriveGameWorkflow(state).missingActionDecisions).toBe(1);
    const intent = ownedIntent(state, 'p3', 'power', [], 'pass');
    state = run(state, { type: 'record-intent', intent }, intent.submittedAt).state;
    expect(deriveGameWorkflow(state)).toMatchObject({
      availableActionDecisions: 1,
      missingActionDecisions: 0,
      recordedActionDecisions: 1,
    });
    let revoked = ownedGame(undefined, { count: 4 });
    revoked = run(revoked, {
      type: 'revoke-ability',
      abilityGrantId: revoked.abilityOwnership!.grants[0]!.id,
      ownerPlayerId: 'p1',
      reason: 'TEST_ONLY revoked grant',
    }).state;
    expect(deriveGameWorkflow(revoked)).toMatchObject({
      availableActionDecisions: 0,
      missingActionDecisions: 0,
    });
  });

  it.each(['opening', 'closing'] as const)(
    'uses %s eligibility for missing configured ballots',
    (eligibilityMoment) => {
      let state = votingGame(4, [
        votingStage({ eligibilityMoment, minimumBallots: 2, visibility: 'moderator' }),
      ]);
      state = run(state, { type: 'open-vote', stageId: 'decision', candidateIds: ['p4'] }).state;
      state = run(state, { type: 'record-vote', voterId: 'p1', targetId: 'p4' }).state;
      state = run(state, {
        type: 'record-manual-ruling',
        rulingId: 'vote-right',
        issueCodes: [],
        reason: 'TEST_ONLY explicit voting right change',
        resolvesPhase: false,
        effects: [
          {
            kind: 'set-rights',
            playerId: 'p2',
            rights: { maySpeak: true, mayVote: false, mayAct: true, mayBeTargeted: true },
          },
        ],
      }).state;
      expect(deriveGameWorkflow(state)).toMatchObject({
        stage: 'voting',
        eligibleVoters: eligibilityMoment === 'opening' ? 4 : 3,
        recordedBallots: 1,
        missingBallots: eligibilityMoment === 'opening' ? 3 : 2,
        minimumBallotsRemaining: 1,
      });
    },
  );

  it('does not invent a voter denominator for manual unconfigured voting or treat a closed stage as complete', () => {
    let state = started();
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'resolve',
      issueCodes: [],
      reason: 'TEST_ONLY resolve',
      resolvesPhase: true,
      effects: [],
    }).state;
    state = run(state, { type: 'announce-phase-result', text: 'TEST_ONLY announced' }).state;
    state = run(state, { type: 'advance-phase', nextPhaseId: 'day' }).state;
    state = run(state, { type: 'record-vote', voterId: 'p1', targetId: 'p2' }).state;
    expect(deriveGameWorkflow(state)).toMatchObject({
      needsManualReview: true,
      eligibleVoters: null,
      missingBallots: null,
    });
    let staged = votingGame(4, [
      votingStage({ id: 'screen' }),
      votingStage({ candidateSource: 'previous-selected' }),
    ]);
    staged = run(staged, { type: 'open-vote', stageId: 'screen', candidateIds: ['p4'] }).state;
    for (const player of staged.players)
      staged = run(staged, { type: 'record-vote', voterId: player.id, targetId: 'p4' }).state;
    staged = run(staged, { type: 'close-vote' }).state;
    expect(deriveGameWorkflow(staged)).toMatchObject({
      stage: 'voting',
      primary: { kind: 'voting' },
      eligibleVoters: null,
    });
  });

  it('distinguishes unsupported manual review, real announcement requirements and actual phase advancement', () => {
    const manual = started();
    expect(deriveGameWorkflow(manual).needsManualReview).toBe(true);
    const simultaneous = {
      ...manual,
      scenario: {
        ...manual.scenario,
        execution: 'assisted' as const,
        phases: manual.scenario.phases.map((phase) => ({ ...phase, resolution: 'simultaneous' as const })),
      },
    };
    expect(deriveGameWorkflow(simultaneous)).toMatchObject({ simultaneous: true, needsManualReview: true });
    const unknown = dslGame(
      [{ id: 'inspect', effects: [{ kind: 'observe', target: 'selected', observation: 'status' }] }],
      {
        configure: (scenario) => ({
          ...scenario,
          requiredCapabilities: [...scenario.requiredCapabilities, 'unknown-test.v1'],
        }),
      },
    );
    expect(deriveGameWorkflow(unknown).needsManualReview).toBe(true);
    let state = run(manual, {
      type: 'record-manual-ruling',
      rulingId: 'resolve',
      issueCodes: [],
      reason: 'TEST_ONLY resolve',
      resolvesPhase: true,
      effects: [],
    }).state;
    expect(deriveGameWorkflow(state)).toMatchObject({
      stage: 'announcement',
      primary: { kind: 'phase-controls' },
    });
    state = run(state, { type: 'announce-phase-result', text: 'TEST_ONLY announce' }).state;
    expect(deriveGameWorkflow(state).stage).toBe('transition');
    state = run(state, { type: 'pause-game' }).state;
    expect(deriveGameWorkflow(state).stage).toBe('paused');
    state = run(state, { type: 'archive-game' }).state;
    expect(deriveGameWorkflow(state)).toMatchObject({
      stage: 'archived',
      primary: { kind: 'history' },
      reviewCheckpoints: [],
    });
  });

  it('keeps both checkpoint review contexts separate and never computes or records a winner', () => {
    const state = eliminateForCheckpoint(checkpointGame(), true);
    const before = clone(state);
    const current = guide(state, 'beginner');
    const buttons = elements(current.runner.value).filter(
      (node) => node.type === Button && text(node).startsWith('Review victory after'),
    );
    expect(buttons).toHaveLength(2);
    buttons.forEach((button) => button.props.onClick());
    expect(current.onOpen.mock.calls).toEqual([
      [{ kind: 'finish', checkpoint: 'after-elimination' }],
      [{ kind: 'finish', checkpoint: 'after-phase' }],
    ]);
    expect(state).toEqual(before);
    expect(state.outcome).toBeNull();
  });
});
