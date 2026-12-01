import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { run, started } from '../domain/fixtures';

const bridge = vi.hoisted(() => ({ app: {} as Record<string, any>, evaluation: null as any }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
vi.mock('../../src/app/useGameCalculation', () => ({
  useGameCalculation: () => ({ value: bridge.evaluation, loading: false }),
}));
import { FinishGameDialog } from '../../src/features/ModeratorControls';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  return [value, ...elements(value.props.children)];
}
const game = () =>
  run(started(), {
    type: 'finish-game',
    outcome: {
      kind: 'winners',
      winnerTeamIds: ['town'],
      winnerPlayerIds: [],
      basis: 'manual',
      reason: 'Original result',
      ruleRefs: [],
    },
  }).state;
const mounted: HookHarness<ReactNode>[] = [];
function mount(correction = true, current = game()) {
  const onClose = vi.fn();
  const runner = new HookHarness<ReactNode>(() => FinishGameDialog({ game: current, correction, onClose }));
  mounted.push(runner);
  runner.render();
  return { runner, onClose, current };
}
function submit(runner: HookHarness<ReactNode>) {
  return elements(runner.value).find((element) => element.props.children === 'Record correction')!;
}
beforeEach(() => {
  bridge.evaluation = null;
  bridge.app = { saving: false, command: vi.fn(async () => game()) };
});

function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}

describe('computed winner review', () => {
  it('shows computed team and individual names before sending the exact rule result', async () => {
    const base = started();
    const current = {
      ...base,
      scenario: {
        ...base.scenario,
        teams: base.scenario.teams.map((team) =>
          team.id === 'town' ? { ...team, name: { fa: 'تیم آزمایشی', en: '' } } : team,
        ),
      },
    };
    const outcome = {
      kind: 'winners',
      winnerTeamIds: ['town'],
      winnerPlayerIds: ['p2'],
      basis: 'rule',
      reason: 'rules:synthetic-players',
      ruleRefs: [],
    };
    bridge.evaluation = { status: 'resolved', outcome };
    const { runner, onClose } = mount(false, current);
    expect(text(runner.value)).toContain('Computed winners');
    expect(text(runner.value)).toContain('تیم آزمایشی');
    expect(text(runner.value)).toContain(current.players.find((player) => player.id === 'p2')!.name);
    expect(bridge.app.command).not.toHaveBeenCalled();
    elements(runner.value)
      .find((element) => element.props.children === 'Record rule-based result')!
      .props.onClick();
    await runner.settle();
    expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(current, { type: 'finish-game', outcome });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('explains an empty player selection without offering a rule result commit', () => {
    bridge.evaluation = {
      status: 'needs-ruling',
      issues: [{ code: 'WINNER_PLAYERS_EMPTY', severity: 'needs-ruling' }],
    };
    const { runner } = mount(false, started());
    expect(text(runner.value)).toContain('No player matches this winning rule');
    expect(text(runner.value)).not.toContain('Record rule-based result');
    expect(bridge.app.command).not.toHaveBeenCalled();
  });
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('final result correction form', () => {
  it('requires a fresh reason and retains the current winners for deliberate editing', () => {
    const { runner } = mount();
    expect(submit(runner).props.disabled).toBe(true);
    const checked = elements(runner.value).filter(
      (element) => element.type === 'input' && element.props.checked,
    );
    expect(checked).toHaveLength(1);
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('sends a compensating correction and closes only after the save succeeds', async () => {
    const { runner, onClose, current } = mount();
    elements(runner.value)
      .find((element) => element.type === 'textarea')!
      .props.onChange({ target: { value: 'Corrected after reviewing the vote' } });
    runner.render();
    expect(submit(runner).props.disabled).toBe(false);
    submit(runner).props.onClick();
    await runner.settle();
    expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(current, {
      type: 'correct-outcome',
      reason: 'Corrected after reviewing the vote',
      outcome: { ...current.outcome, reason: 'Corrected after reviewing the vote', ruleRefs: [] },
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('keeps the reason available when saving fails', async () => {
    bridge.app.command = vi.fn(async () => null);
    const { runner, onClose } = mount();
    elements(runner.value)
      .find((element) => element.type === 'textarea')!
      .props.onChange({ target: { value: 'Keep this private audit reason' } });
    runner.render();
    submit(runner).props.onClick();
    await runner.settle();
    expect(onClose).not.toHaveBeenCalled();
    expect(elements(runner.value).find((element) => element.type === 'textarea')!.props.value).toBe(
      'Keep this private audit reason',
    );
  });
});
