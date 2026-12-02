import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { run } from '../domain/fixtures';
import { deferredGame } from '../domain/deferred-fixtures';
import type { GameState } from '../../src/domain';
import { ItemInventoryPanel } from '../../src/features/ItemInventoryPanel';
import { Button, Modal } from '../../src/ui/components';

const bridge = vi.hoisted(() => ({ command: vi.fn(), saving: false }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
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
  if (Array.isArray(value)) return value.map(text).join(' ').replace(/\s+/g, ' ').trim();
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function button(runner: HookHarness<ReactNode>, label: string) {
  return elements(runner.value).find((node) => node.type === Button && text(node) === label)!;
}
function field(runner: HookHarness<ReactNode>, label: string) {
  const wrapper = elements(runner.value).find((node) => node.props.label === label)!;
  return elements(wrapper).find(
    (node) => node.type === 'select' || node.type === 'input' || node.type === 'textarea',
  )!;
}
function set(runner: HookHarness<ReactNode>, label: string, value: string | number) {
  field(runner, label).props.onChange({ target: { value } });
  runner.render();
}
let game: GameState;
const mounted: HookHarness<ReactNode>[] = [];
function mount() {
  const runner = new HookHarness<ReactNode>(() => ItemInventoryPanel({ game }));
  mounted.push(runner);
  runner.render();
  return runner;
}
function withStock() {
  game = run(game, {
    type: 'create-item',
    itemId: 'token',
    ownerPlayerId: 'p1',
    quantity: 5,
    reason: 'TEST_ONLY stock',
  }).state;
  game = run(game, {
    type: 'consume-item',
    itemInstanceId: game.inventory!.lots[0].id,
    ownerPlayerId: 'p1',
    quantity: 2,
    reason: 'TEST_ONLY use two',
  }).state;
}
beforeEach(() => {
  bridge.command.mockReset();
  bridge.saving = false;
  game = deferredGame(undefined, {
    configure: (scenario) => ({
      ...scenario,
      requiredCapabilities: [...scenario.requiredCapabilities, 'item-ownership.v1'],
      items: {
        version: 1,
        definitions: [
          {
            id: 'token',
            name: { fa: 'ژتون', en: 'Token' },
            description: { fa: 'ساختگی', en: 'Test only' },
            ruleRefs: [],
          },
        ],
      },
    }),
  });
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('private item inventory controls', () => {
  it('moves the whole remaining lot with its exact owner and retains a reason after failed persistence', async () => {
    withStock();
    const runner = mount();
    expect(text(runner.value)).toContain('Remaining : 3 / 5');
    button(runner, 'Transfer').props.onClick();
    runner.render();
    expect(text(runner.value)).toContain('The whole remainder moves');
    expect(elements(runner.value).filter((node) => node.type === 'input')).toHaveLength(0);
    set(runner, 'Recipient', 'p3');
    set(runner, 'Private inventory reason', 'TEST_ONLY hand over remainder');
    bridge.command.mockResolvedValueOnce(null);
    button(runner, 'Record inventory change').props.onClick();
    await runner.settle();
    expect(bridge.command).toHaveBeenCalledWith(game, {
      type: 'transfer-item',
      itemInstanceId: game.inventory!.lots[0].id,
      fromPlayerId: 'p1',
      toPlayerId: 'p3',
      reason: 'TEST_ONLY hand over remainder',
    });
    expect(field(runner, 'Private inventory reason').props.value).toBe('TEST_ONLY hand over remainder');
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Record inventory change').props.onClick();
    await runner.settle();
    expect(elements(runner.value).some((node) => node.type === Modal)).toBe(false);
  });
  it('blocks stale quantity or owner changes instead of silently transferring a different remainder', () => {
    withStock();
    const runner = mount();
    button(runner, 'Transfer').props.onClick();
    runner.render();
    set(runner, 'Private inventory reason', 'TEST_ONLY retained text');
    game = run(game, {
      type: 'consume-item',
      itemInstanceId: game.inventory!.lots[0].id,
      ownerPlayerId: 'p1',
      quantity: 1,
      reason: 'TEST_ONLY competing use',
    }).state;
    runner.render();
    expect(button(runner, 'Record inventory change').props.disabled).toBe(true);
    expect(text(runner.value)).toContain('The lot changed.');
    button(runner, 'Record inventory change').props.onClick();
    expect(bridge.command).not.toHaveBeenCalled();
    expect(field(runner, 'Private inventory reason').props.value).toBe('TEST_ONLY retained text');
  });
  it('bounds consumption and requires a private reason before recording the owner-specific amount', async () => {
    withStock();
    const runner = mount();
    button(runner, 'Consume').props.onClick();
    runner.render();
    set(runner, 'Private inventory reason', 'TEST_ONLY consume remainder');
    for (const value of [0, 1.5, 4]) {
      set(runner, 'Quantity', value);
      expect(field(runner, 'Quantity').props['aria-invalid']).toBe(true);
      expect(button(runner, 'Record inventory change').props.disabled).toBe(true);
    }
    set(runner, 'Quantity', 3);
    bridge.command.mockResolvedValueOnce(game);
    button(runner, 'Record inventory change').props.onClick();
    await runner.settle();
    expect(bridge.command).toHaveBeenCalledWith(game, {
      type: 'consume-item',
      itemInstanceId: game.inventory!.lots[0].id,
      ownerPlayerId: 'p1',
      quantity: 3,
      reason: 'TEST_ONLY consume remainder',
    });
  });
  it('retains inactive entries without mutation controls and never infers an item registry from a capability', () => {
    withStock();
    game = run(game, {
      type: 'revoke-item',
      itemInstanceId: game.inventory!.lots[0].id,
      ownerPlayerId: 'p1',
      reason: 'TEST_ONLY revoke',
    }).state;
    const runner = mount();
    expect(text(runner.value)).toContain('Remaining : 3 / 5');
    expect(text(runner.value)).toContain('Revoked');
    expect(button(runner, 'Transfer')).toBeUndefined();
    expect(button(runner, 'Consume')).toBeUndefined();
    game = { ...game, lifecycle: 'finished' };
    runner.render();
    expect(button(runner, 'Create an item lot')).toBeUndefined();
    const { items: _registry, ...scenario } = game.scenario;
    game = { ...game, scenario, inventory: undefined };
    runner.render();
    expect(runner.value).toBeNull();
  });
});
