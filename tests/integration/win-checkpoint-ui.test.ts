import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { evaluateWin } from '../../src/domain';
import type { GameState, WinCheckpoint } from '../../src/domain';
import { checkpointGame, eliminateForCheckpoint } from '../domain/win-checkpoint-fixtures';
import { run } from '../domain/fixtures';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ app: {} as Record<string, any> }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { FinishGameDialog } from '../../src/features/ModeratorControls';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
const mounted: HookHarness<ReactNode>[] = [];
function mount(
  game = eliminateForCheckpoint(checkpointGame()),
  initialCheckpoint: WinCheckpoint = 'after-elimination',
) {
  let current = game;
  const onClose = vi.fn();
  const runner = new HookHarness<ReactNode>(() =>
    FinishGameDialog({ game: current, initialCheckpoint, onClose }),
  );
  mounted.push(runner);
  runner.render();
  return {
    runner,
    onClose,
    update(next: GameState) {
      current = next;
      runner.render();
    },
    get current() {
      return current;
    },
    select(checkpoint: WinCheckpoint) {
      elements(runner.value)
        .find((node) => node.type === 'select')!
        .props.onChange({ target: { value: checkpoint } });
      runner.render();
    },
  };
}
function button(runner: HookHarness<ReactNode>, label: string) {
  return elements(runner.value).find(
    (node) => text(node) === label && typeof node.props.onClick === 'function',
  );
}
beforeEach(() => {
  bridge.app = {
    saving: false,
    session: { workspaceId: 'TEST_ONLY_win_checkpoint_dialog' },
    compute: vi.fn(async (_kind: string, payload: { state: GameState; checkpoint: WinCheckpoint }) =>
      evaluateWin(payload.state, payload.checkpoint),
    ),
    command: vi.fn(async () => ({})),
    report: vi.fn(),
  };
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('explicit checkpoint result review', () => {
  it('shows the selected result privately and commits its exact checkpoint proof only after confirmation', async () => {
    const fixture = mount();
    await fixture.runner.settle();
    expect(text(fixture.runner.value)).toContain('Computed winners');
    expect(bridge.app.command).not.toHaveBeenCalled();
    button(fixture.runner, 'Record rule-based result')!.props.onClick();
    await fixture.runner.settle();
    const result = evaluateWin(fixture.current, 'after-elimination');
    expect(result.status).toBe('resolved');
    if (result.status !== 'resolved') throw new Error('TEST_ONLY rule must resolve');
    expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(fixture.current, {
      type: 'finish-game',
      outcome: result.outcome,
      checkpoint: 'after-elimination',
      checkpointId: fixture.current.winCheckpoint!.id,
    });
    expect(fixture.onClose).toHaveBeenCalledOnce();
  });

  it('refuses an old preview after a replacement and requires review of the new window', async () => {
    const fixture = mount();
    await fixture.runner.settle();
    const next = run(fixture.current, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_next_window',
      issueCodes: [],
      reason: 'TEST_ONLY next elimination',
      effects: [{ kind: 'set-status', playerId: 'p3', status: 'eliminated' }],
      resolvesPhase: false,
    }).state;
    fixture.update(next);
    await fixture.runner.settle();
    expect(text(fixture.runner.value)).toContain('The victory checkpoint changed or expired');
    expect(button(fixture.runner, 'Record rule-based result')).toBeUndefined();
    expect(bridge.app.command).not.toHaveBeenCalled();
    button(fixture.runner, 'Review the current checkpoint')!.props.onClick();
    fixture.runner.render();
    await fixture.runner.settle();
    expect(button(fixture.runner, 'Record rule-based result')).toBeDefined();
    button(fixture.runner, 'Record rule-based result')!.props.onClick();
    await fixture.runner.settle();
    expect(bridge.app.command.mock.calls[0][1].checkpointId).toBe(next.winCheckpoint!.id);
  });

  it('removes a rule commit when the accepted player facts expire the window', async () => {
    const fixture = mount();
    await fixture.runner.settle();
    fixture.update(
      run(fixture.current, {
        type: 'record-manual-ruling',
        rulingId: 'TEST_ONLY_expire_window',
        issueCodes: [],
        reason: 'TEST_ONLY changed team',
        effects: [{ kind: 'set-team', playerId: 'p1', teamId: 'opposition' }],
        resolvesPhase: false,
      }).state,
    );
    await fixture.runner.settle();
    expect(fixture.current).not.toHaveProperty('winCheckpoint');
    expect(button(fixture.runner, 'Record rule-based result')).toBeUndefined();
    expect(button(fixture.runner, 'Review the current checkpoint')).toBeUndefined();
  });

  it('keeps a valid checkpoint through a note revision and recomputes the preview', async () => {
    const fixture = mount();
    await fixture.runner.settle();
    const id = fixture.current.winCheckpoint!.id;
    fixture.update(
      run(fixture.current, { type: 'set-note', note: { id: 'note', text: 'TEST_ONLY note' } }).state,
    );
    await fixture.runner.settle();
    expect(fixture.current.winCheckpoint!.id).toBe(id);
    expect(bridge.app.compute).toHaveBeenCalledTimes(2);
    expect(button(fixture.runner, 'Record rule-based result')).toBeDefined();
  });

  it('offers phase and elimination as separate explicit contexts without cross-context priority', async () => {
    const fixture = mount(eliminateForCheckpoint(checkpointGame(), true));
    await fixture.runner.settle();
    const offered = elements(fixture.runner.value).filter(
      (node) =>
        node.type === 'option' &&
        node.props.value !== 'manual' &&
        node.props.value !== 'winners' &&
        node.props.disabled === false,
    );
    expect(offered.map((node) => node.props.value)).toEqual(['after-elimination', 'after-phase']);
    fixture.select('after-phase');
    await fixture.runner.settle();
    expect(bridge.app.compute.mock.calls.at(-1)[1].checkpoint).toBe('after-phase');
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('preserves the legacy command shape for a deliberate manual result from a stale context', async () => {
    const fixture = mount(checkpointGame());
    await fixture.runner.settle();
    elements(fixture.runner.value)
      .find((node) => node.type === 'select' && node.props.value === 'winners')!
      .props.onChange({ target: { value: 'draw' } });
    elements(fixture.runner.value)
      .find((node) => node.type === 'textarea')!
      .props.onChange({ target: { value: 'TEST_ONLY moderator draw' } });
    fixture.runner.render();
    const save = button(fixture.runner, 'Record & finish game')!;
    expect(save.props.disabled).toBe(false);
    save.props.onClick();
    await fixture.runner.settle();
    expect(bridge.app.command.mock.calls[0][1]).toEqual({
      type: 'finish-game',
      outcome: {
        kind: 'draw',
        winnerTeamIds: [],
        winnerPlayerIds: [],
        basis: 'manual',
        reason: 'TEST_ONLY moderator draw',
        ruleRefs: [],
      },
    });
  });

  it('shows an ongoing result and disables checkpoint choices until their event exists', async () => {
    const initial = checkpointGame({
      winRules: [
        {
          ...checkpointGame().scenario.winRules[0],
          checkpoint: 'manual',
          when: { op: 'literal', value: false },
        },
        checkpointGame().scenario.winRules[1],
      ],
    });
    const fixture = mount(initial, 'manual');
    await fixture.runner.settle();
    expect(text(fixture.runner.value)).toContain('No victory rule matches this checkpoint');
    expect(
      elements(fixture.runner.value)
        .filter(
          (node) => node.type === 'option' && ['after-elimination', 'after-phase'].includes(node.props.value),
        )
        .every((node) => node.props.disabled),
    ).toBe(true);
    expect(button(fixture.runner, 'Record rule-based result')).toBeUndefined();
  });
});
