import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { run } from '../domain/fixtures';
import { decide } from '../domain/sequential-fixtures';
import { deferredGame } from '../domain/deferred-fixtures';
import { checkpointGame, eliminateForCheckpoint } from '../domain/win-checkpoint-fixtures';
import { GamePage } from '../../src/features/GamePage';
import { Button } from '../../src/ui/components';
import { FinishGameDialog } from '../../src/features/ModeratorControls';

const bridge = vi.hoisted(() => ({
  command: vi.fn(),
  saving: false,
  session: { workspaceId: 'TEST_ONLY_TRANSITIONS' },
}));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge }));
vi.mock('../../src/app/useModeratorNote', () => ({ useModeratorNote: () => ({ pending: false }) }));
vi.mock('../../src/features/PublicDisplay', () => ({ usePublicProjection: () => {} }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  return isValidElement<Props>(value) ? [value, ...elements(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join('').replace(/\s+/g, ' ').trim();
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
const mounted: HookHarness<ReactNode>[] = [];
function setup(required: boolean, announced = false, paused = false) {
  let state = deferredGame(undefined, {
    configure: (scenario) => ({
      ...scenario,
      phases: scenario.phases.map((phase) => ({ ...phase, requiresAnnouncement: required })),
    }),
  });
  state = decide(state, 'p1', 'later', ['p3']);
  state = run(state, { type: 'resolve-phase' }).state;
  if (announced)
    state = run(state, { type: 'announce-phase-result', text: 'TEST_ONLY public message' }).state;
  if (paused) state = run(state, { type: 'pause-game' }).state;
  const runner = new HookHarness<ReactNode>(() => GamePage({ game: state, navigate: vi.fn() }));
  mounted.push(runner);
  runner.render();
  return { runner, state };
}
beforeEach(() => bridge.command.mockReset());
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('phase entry controls and optional disclosure', () => {
  it('opens a private result review from an accepted checkpoint without submitting any command', () => {
    const game = eliminateForCheckpoint(checkpointGame());
    const runner = new HookHarness<ReactNode>(() => GamePage({ game, navigate: vi.fn() }));
    mounted.push(runner);
    runner.render();
    const review = elements(runner.value).find(
      (node) => node.type === Button && text(node) === 'Review victory after elimination',
    )!;
    expect(review).toBeDefined();
    review.props.onClick();
    runner.render();
    const dialog = elements(runner.value).find((node) => node.type === FinishGameDialog)!;
    expect(dialog.props.initialCheckpoint).toBe('after-elimination');
    expect(dialog.props.correction).toBe(false);
    expect(bridge.command).not.toHaveBeenCalled();
  });

  it('enters the due phase without forcing an optional public announcement', async () => {
    const { runner, state } = setup(false);
    const next = elements(runner.value).find(
      (node) => node.type === Button && text(node) === 'Advance to Day',
    )!;
    expect(next).toBeDefined();
    expect(text(runner.value)).toContain('Announce the result (optional)');
    expect(elements(runner.value).some((node) => text(node) === 'Announce result publicly')).toBe(true);
    next.props.onClick();
    expect(bridge.command).toHaveBeenCalledWith(state, { type: 'advance-phase', nextPhaseId: 'day' });
  });
  it('requires the declared announcement before exposing a required transition', () => {
    const { runner } = setup(true);
    expect(elements(runner.value).some((node) => text(node) === 'Advance to Day')).toBe(false);
    expect(elements(runner.value).some((node) => text(node) === 'Announce result publicly')).toBe(true);
  });
  it('offers the transition after the required announcement', () => {
    const { runner } = setup(true, true);
    expect(
      elements(runner.value).find((node) => node.type === Button && text(node) === 'Advance to Day')!.props
        .disabled,
    ).toBe(false);
  });
  it('disables optional phase entry while paused', () => {
    const { runner } = setup(false, false, true);
    expect(
      elements(runner.value).find((node) => node.type === Button && text(node) === 'Advance to Day')!.props
        .disabled,
    ).toBe(true);
  });
});
