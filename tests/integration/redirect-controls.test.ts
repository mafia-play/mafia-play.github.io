import { afterEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import type { GameState } from '../../src/domain';
import { run } from '../domain/fixtures';
import { decide } from '../domain/sequential-fixtures';
import { redirectionGame, redirectInstaller } from '../domain/redirection-fixtures';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ command: vi.fn() }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({
  useApp: () => ({ saving: false, command: bridge.command }),
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ t: (_fa: string, en: string) => en, n: String, prefs: { language: 'en' } }),
}));
vi.mock('../../src/app/useGameCalculation', () => ({
  useGameCalculation: () => ({ loading: false, value: null, error: null }),
}));
import { PhaseActions } from '../../src/features/ModeratorControls';

type Props = Record<string, any>;
function elements(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!isValidElement<Props>(value)) return [];
  return [value, ...elements(value.props.children)];
}
function text(value: ReactNode): string {
  if (Array.isArray(value)) return value.map(text).join('');
  if (isValidElement<Props>(value)) return text(value.props.children);
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}
const mounted: HookHarness<ReactNode>[] = [];
function mount(game: GameState, actor?: string) {
  const parent = new HookHarness<ReactNode>(() =>
    PhaseActions({ game, onRuling: vi.fn(), onObservation: vi.fn() }),
  );
  mounted.push(parent);
  parent.render();
  if (!actor) return parent;
  const action = elements(parent.value).find((element) => element.props.player?.id === actor)!;
  const child = new HookHarness<ReactNode>(() => (action.type as (props: Props) => ReactNode)(action.props));
  mounted.push(child);
  child.render();
  return child;
}
function choose(runner: HookHarness<ReactNode>, name: string) {
  const label = elements(runner.value).find(
    (element) => element.type === 'label' && text(element).includes(name),
  )!;
  elements(label)
    .find((element) => element.type === 'input')!
    .props.onChange({ target: { checked: true } });
  runner.render();
}
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  bridge.command.mockReset();
});

describe('redirect moderator controls', () => {
  it('shows and edits target positions before recording the exact ordered declaration', () => {
    const game = redirectionGame([redirectInstaller()]);
    const runner = mount(game, 'p1');
    choose(runner, 'Fixture player 6');
    choose(runner, 'Fixture player 7');
    const move = elements(runner.value).find(
      (element) => element.props['aria-label'] === 'Move target earlier: Fixture player 7',
    )!;
    move.props.onClick();
    runner.render();
    const order = elements(runner.value).find(
      (element) => element.props['aria-label'] === 'Selected target order',
    )!;
    expect(text(order).indexOf('Fixture player 7')).toBeLessThan(text(order).indexOf('Fixture player 6'));
    expect(text(runner.value).replace(/\s+/g, ' ')).toContain(
      'Redirect from Fixture player 7 to Fixture player 6',
    );
    elements(runner.value)
      .find((element) => element.props.children === 'Record choice')!
      .props.onClick();
    expect(bridge.command).toHaveBeenCalledExactlyOnceWith(
      game,
      expect.objectContaining({
        type: 'record-intent',
        intent: expect.objectContaining({ abilityId: 'route', declaredTargets: ['p7', 'p6'] }),
      }),
    );
  });

  it('explains actor bindings without treating the actor as a selected slot', () => {
    const game = redirectionGame([redirectInstaller('cover', { to: { kind: 'actor' } }, { min: 1, max: 1 })]);
    const runner = mount(game, 'p1');
    choose(runner, 'Fixture player 6');
    expect(text(runner.value).replace(/\s+/g, ' ')).toContain(
      'Redirect from Fixture player 6 to Fixture player 1',
    );
    expect(elements(runner.value).filter((element) => element.type === 'ol')[0].props.children).toHaveLength(
      1,
    );
  });

  it('names both endpoints and chained steps in the recorded private resolution', () => {
    let game = redirectionGame([
      redirectInstaller(),
      { id: 'attack', effects: [{ kind: 'eliminate', target: 'selected' }] },
    ]);
    game = decide(game, 'p1', 'route', ['p6', 'p7']);
    game = decide(game, 'p2', 'attack', ['p6']);
    game = run(game, { type: 'resolve-phase' }).state;
    const runner = mount(game);
    const descriptions = elements(runner.value)
      .filter((element) => typeof element.type === 'function' && element.props.effect)
      .map((element) =>
        text((element.type as (props: Props) => ReactNode)(element.props)).replace(/\s+/g, ' '),
      );
    expect(
      descriptions.some((description) => description.includes('from Fixture player 6 to Fixture player 7')),
    ).toBe(true);
    expect(
      descriptions.some((description) =>
        description.includes('Target position 1: from Fixture player 6 to Fixture player 7'),
      ),
    ).toBe(true);
    expect(
      descriptions.some((description) =>
        description.includes('Fixture player 7: The living player was eliminated.'),
      ),
    ).toBe(true);
  });
});
