import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { run } from '../domain/fixtures';
import { decide } from '../domain/sequential-fixtures';
import { deferredDefinition, deferredGame } from '../domain/deferred-fixtures';
import type { GameState } from '../../src/domain';
import { DeferredEffectsPanel, DeferredJobDescription } from '../../src/features/DeferredEffectsPanel';
import { Button, Modal } from '../../src/ui/components';

const bridge = vi.hoisted(() => ({ command: vi.fn(), saving: false }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: 'en' },
    t: (_fa: string, en: string) => en,
    n: String,
    date: String,
  }),
}));

type Props = Record<string, any>;
function elements(value: ReactNode, expand = false): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap((entry) => elements(entry, expand));
  if (!isValidElement<Props>(value)) return [];
  const children =
    expand && typeof value.type === 'function' && value.type !== Modal
      ? (value.type as (props: Props) => ReactNode)(value.props)
      : value.props.children;
  return [value, ...elements(children, expand)];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ').replace(/\s+/g, ' ').trim();
  if (!isValidElement<Props>(value)) return '';
  if (typeof value.type === 'function' && value.type !== Modal)
    return text((value.type as (props: Props) => ReactNode)(value.props));
  return text(value.props.children);
}
function queued() {
  let state = deferredGame([
    {
      id: 'later',
      effects: [
        deferredDefinition({ effect: { kind: 'change-team', teamId: 'town' } }),
        deferredDefinition({ effect: { kind: 'change-team', teamId: 'independent' } }),
        deferredDefinition({ effect: { kind: 'observe', observation: 'role' } }),
      ],
    },
  ]);
  state = decide(state, 'p1', 'later', ['p3']);
  return run(state, { type: 'resolve-phase' }).state;
}
const mounted: HookHarness<ReactNode>[] = [];
let game: GameState;
let onObservation = vi.fn<(id: string) => void>();
function mount() {
  const runner = new HookHarness<ReactNode>(() => DeferredEffectsPanel({ game, onObservation }));
  mounted.push(runner);
  runner.render();
  return runner;
}
function button(runner: HookHarness<ReactNode>, label: string) {
  return elements(runner.value).find((node) => node.type === Button && text(node) === label)!;
}
function select(runner: HookHarness<ReactNode>, index: number) {
  elements(runner.value)
    .filter((node) => node.type === 'input')
    [index].props.onChange({ target: { checked: true } });
  runner.render();
}
function reason(runner: HookHarness<ReactNode>, value: string) {
  elements(runner.value)
    .find((node) => node.type === 'textarea')!
    .props.onChange({ target: { value } });
  runner.render();
}
beforeEach(() => {
  bridge.command.mockReset();
  bridge.saving = false;
  game = queued();
  onObservation = vi.fn<(id: string) => void>();
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('private deferred queue controls', () => {
  it('distinguishes payloads and exposes pinned conditions before a reasoned batch cancellation', async () => {
    const runner = mount();
    const descriptions = elements(runner.value)
      .filter((node) => node.type === DeferredJobDescription)
      .map(text);
    expect(descriptions[0]).toContain('later · Effect 1');
    expect(descriptions[0]).toContain('Destination team : Team A');
    expect(descriptions[1]).toContain('Destination team : Team C');
    expect(descriptions[2]).toContain('Fact : Role');
    const policies = elements(runner.value, true).filter(
      (node) => node.type === 'summary' && text(node) === 'Execution conditions for this effect',
    );
    expect(policies).toHaveLength(3);
    expect(text(runner.value)).toContain('The source team must match its captured team.');
    select(runner, 0);
    select(runner, 2);
    button(runner, 'Cancel selected effects with a reason').props.onClick();
    runner.render();
    expect(button(runner, 'Record cancellation').props.disabled).toBe(true);
    reason(runner, 'TEST_ONLY clear two delayed jobs');
    bridge.command.mockResolvedValueOnce(null);
    await button(runner, 'Record cancellation').props.onClick();
    await runner.settle();
    expect(bridge.command).toHaveBeenCalledWith(game, {
      type: 'cancel-deferred-effects',
      deferredIds: [game.deferredEffects![0].id, game.deferredEffects![2].id],
      reason: 'TEST_ONLY clear two delayed jobs',
    });
    expect(elements(runner.value).find((node) => node.type === 'textarea')!.props.value).toBe(
      'TEST_ONLY clear two delayed jobs',
    );
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Record cancellation').props.onClick();
    await runner.settle();
    expect(elements(runner.value).some((node) => node.type === Modal)).toBe(false);
  });

  it('does not silently cancel a subset after a queue change and retains the written reason', () => {
    const runner = mount();
    select(runner, 0);
    select(runner, 1);
    button(runner, 'Cancel selected effects with a reason').props.onClick();
    runner.render();
    reason(runner, 'TEST_ONLY retain this reason');
    game = run(game, {
      type: 'cancel-deferred-effects',
      deferredIds: [game.deferredEffects![0].id],
      reason: 'TEST_ONLY another accepted cancellation',
    }).state;
    runner.render();
    expect(button(runner, 'Record cancellation').props.disabled).toBe(true);
    expect(text(runner.value)).toContain('The queue changed.');
    button(runner, 'Record cancellation').props.onClick();
    expect(bridge.command).not.toHaveBeenCalled();
    elements(runner.value)
      .find((node) => node.type === Modal)!
      .props.onClose();
    runner.render();
    button(runner, 'Cancel selected effects with a reason').props.onClick();
    runner.render();
    expect(elements(runner.value).find((node) => node.type === 'textarea')!.props.value).toBe(
      'TEST_ONLY retain this reason',
    );
  });

  it('keeps observation facts outside collapsed results and uses the separate private screen', () => {
    game = run(game, { type: 'advance-phase', nextPhaseId: 'day' }).state;
    const runner = mount();
    const boundary = elements(runner.value).find(
      (node) => node.type === 'details' && text(node).includes('Effects on entering this phase'),
    )!;
    expect(boundary.props.open).toBeUndefined();
    expect(text(runner.value)).not.toContain('SECRET_IDLE');
    const show = elements(runner.value, true).find(
      (node) => node.type === Button && text(node) === 'Show observation privately',
    )!;
    expect(onObservation).not.toHaveBeenCalled();
    show.props.onClick();
    expect(onObservation).toHaveBeenCalledWith(game.deferredResolution!.boundary!.effects[2].observationId);
    expect(bridge.command).not.toHaveBeenCalled();
  });

  it('allows paused cancellations and makes terminal queues read-only without carrying dialogs across games', () => {
    game = run(game, { type: 'pause-game' }).state;
    const runner = mount();
    select(runner, 0);
    expect(button(runner, 'Cancel selected effects with a reason').props.disabled).toBe(false);
    button(runner, 'Cancel selected effects with a reason').props.onClick();
    runner.render();
    reason(runner, 'TEST_ONLY private reason for first game');
    game = { ...game, id: 'TEST_ONLY_DIFFERENT_GAME' };
    runner.render();
    expect(elements(runner.value).some((node) => node.type === Modal)).toBe(false);
    game = { ...game, lifecycle: 'finished' };
    runner.render();
    expect(
      elements(runner.value)
        .filter((node) => node.type === 'input')
        .every((node) => node.props.disabled),
    ).toBe(true);
    expect(button(runner, 'Cancel selected effects with a reason')).toBeUndefined();
    expect(text(runner.value)).toContain('Finished or archived games do not execute remaining jobs.');
  });
});
