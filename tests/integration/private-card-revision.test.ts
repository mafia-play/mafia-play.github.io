import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { ownedGame } from './ability-ownership-fixture';
import { run } from '../domain/fixtures';
import type { GameState } from '../../src/domain';
import { PrivateCards } from '../../src/features/PrivateCards';
import { Button } from '../../src/ui/components';
import { originGame } from '../domain/composition-origin-fixtures';

const bridge = vi.hoisted(() => ({ command: vi.fn(), saving: false }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness').then((module) => module.mockReactHooks)),
}));
vi.mock('react-dom', () => ({ flushSync: (run: () => void) => run() }));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge }));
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
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function button(runner: HookHarness<ReactNode>, label: string) {
  return elements(runner.value).find((node) => node.type === Button && text(node) === label)!;
}
let game: GameState;
const mounted: HookHarness<ReactNode>[] = [];
function mount(frames?: ReactNode[]) {
  const runner = new HookHarness(() => {
    const tree = PrivateCards({ game, onClose: vi.fn() });
    frames?.push(tree);
    return tree;
  });
  mounted.push(runner);
  runner.render();
  return runner;
}
beforeEach(() => {
  game = ownedGame();
  bridge.command.mockReset();
  vi.stubGlobal(
    'document',
    Object.assign(new EventTarget(), { visibilityState: 'visible', hasFocus: () => true }),
  );
  vi.stubGlobal('window', new EventTarget());
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.unstubAllGlobals();
});

describe('private role card revision concealment', () => {
  it('shows only the accepted current role origin and conceals it on hide, next and blur', async () => {
    game = originGame();
    const runner = mount();
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_');
    game = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Reveal my role').props.onClick();
    await runner.settle();
    expect(text(runner.value)).toContain('TEST_ONLY_source_a');
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_b');
    button(runner, 'Hide card').props.onClick();
    runner.render();
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_');
    game = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Reveal my role').props.onClick();
    await runner.settle();
    button(runner, 'Hide & next player').props.onClick();
    runner.render();
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_');
    game = run(game, { type: 'record-role-disclosure', playerId: 'p2' }).state;
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Reveal my role').props.onClick();
    await runner.settle();
    expect(text(runner.value)).toContain('TEST_ONLY_source_b');
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_a');
    window.dispatchEvent(new Event('blur'));
    runner.render();
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_');
  });

  it('removes origin text on the first frame after an external role change', async () => {
    game = originGame();
    const frames: ReactNode[] = [];
    const runner = mount(frames);
    game = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Reveal my role').props.onClick();
    await runner.settle();
    expect(text(runner.value)).toContain('TEST_ONLY_source_a');
    game = run(game, { type: 'start-game' }).state;
    game = run(game, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_role_origin_change',
      reason: 'TEST_ONLY changed role',
      issueCodes: [],
      effects: [{ kind: 'set-role', playerId: 'p1', roleId: 'b-citizen' }],
      resolvesPhase: false,
    }).state;
    const before = frames.length;
    runner.render();
    for (const frame of frames.slice(before)) expect(text(frame)).not.toContain('TEST_ONLY_source_');
  });

  it('does not expose an origin from a delayed reveal older than the visible game revision', async () => {
    game = originGame();
    const runner = mount();
    const old = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    let release!: (value: GameState) => void;
    bridge.command.mockReturnValueOnce(
      new Promise<GameState>((resolve) => {
        release = resolve;
      }),
    );
    button(runner, 'Reveal my role').props.onClick();
    game = run(old, { type: 'rename-game', name: 'TEST_ONLY newer origin revision' }).state;
    runner.render();
    release(old);
    await runner.settle();
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_');
  });
  it('omits the stale card from the first render before passive cleanup runs', async () => {
    const frames: ReactNode[] = [];
    const runner = mount(frames);
    game = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Reveal my role').props.onClick();
    await runner.settle();
    expect(text(runner.value)).toContain('Synthetic action');
    game = run(game, {
      type: 'transfer-ability',
      abilityGrantId: game.abilityOwnership!.grants[0].id,
      fromPlayerId: 'p1',
      toPlayerId: 'p3',
      reason: 'TEST_ONLY first-frame transfer',
    }).state;
    const before = frames.length;
    runner.render();
    expect(frames.length).toBeGreaterThan(before);
    for (const frame of frames.slice(before)) expect(text(frame)).not.toContain('Synthetic action');
  });

  it('keeps its own accepted reveal visible and conceals an externally transferred ability until another reveal', async () => {
    const runner = mount();
    const disclosed = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    bridge.command.mockResolvedValueOnce(disclosed);
    button(runner, 'Reveal my role').props.onClick();
    await runner.settle();
    expect(button(runner, 'Hide card')).toBeDefined();
    game = disclosed;
    runner.render();
    expect(button(runner, 'Hide card')).toBeDefined();
    game = run(game, {
      type: 'transfer-ability',
      abilityGrantId: game.abilityOwnership!.grants[0].id,
      fromPlayerId: 'p1',
      toPlayerId: 'p3',
      reason: 'TEST_ONLY external transfer',
    }).state;
    runner.render();
    expect(button(runner, 'Hide card')).toBeUndefined();
    expect(button(runner, 'Reveal my role')).toBeDefined();
    expect(text(runner.value)).not.toContain('Synthetic action');
    const revealedAgain = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    bridge.command.mockResolvedValueOnce(revealedAgain);
    button(runner, 'Reveal my role').props.onClick();
    await runner.settle();
    expect(button(runner, 'Hide card')).toBeDefined();
    expect(text(runner.value)).not.toContain('Synthetic action');
    expect(bridge.command).toHaveBeenCalledTimes(2);
  });
  it('does not reveal a delayed accepted response older than an externally newer game revision', async () => {
    let release!: (value: GameState) => void;
    const runner = mount();
    const old = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    bridge.command.mockReturnValueOnce(
      new Promise<GameState>((resolve) => {
        release = resolve;
      }),
    );
    button(runner, 'Reveal my role').props.onClick();
    game = run(old, { type: 'rename-game', name: 'TEST_ONLY newer revision' }).state;
    runner.render();
    release(old);
    await runner.settle();
    expect(button(runner, 'Hide card')).toBeUndefined();
    expect(text(runner.value)).not.toContain('Synthetic action');
  });
  it('clears the displayed revision on manual hide so its next accepted reveal is not mistaken for an external edit', async () => {
    const runner = mount();
    game = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Reveal my role').props.onClick();
    await runner.settle();
    button(runner, 'Hide card').props.onClick();
    runner.render();
    const next = run(game, { type: 'record-role-disclosure', playerId: 'p1' }).state;
    let release!: (value: GameState) => void;
    bridge.command.mockReturnValueOnce(
      new Promise<GameState>((resolve) => {
        release = resolve;
      }),
    );
    button(runner, 'Reveal my role').props.onClick();
    game = next;
    runner.render();
    release(next);
    await runner.settle();
    expect(button(runner, 'Hide card')).toBeDefined();
  });
});
