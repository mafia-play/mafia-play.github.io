import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { HookHarness } from './hookHarness';
import { ownedGame, ownedUses } from './ability-ownership-fixture';
import { run } from '../domain/fixtures';
import type { GameState } from '../../src/domain';
import { AbilityOwnershipPanel } from '../../src/features/AbilityOwnershipPanel';
import { ManualRulingDialog, PhaseActions } from '../../src/features/ModeratorControls';
import { Button, Modal } from '../../src/ui/components';

const bridge = vi.hoisted(() => ({ command: vi.fn(), saving: false }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness').then((module) => module.mockReactHooks)),
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge }));
vi.mock('../../src/app/useGameCalculation', () => ({
  useGameCalculation: () => ({ value: null, loading: false }),
}));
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
  const parent = elements(runner.value).find((node) => node.props.label === label)!;
  return elements(parent).find((node) => ['input', 'select', 'textarea'].includes(String(node.type)))!;
}
function set(runner: HookHarness<ReactNode>, label: string, value: string | number) {
  field(runner, label).props.onChange({ target: { value } });
  runner.render();
}
let game: GameState;
const mounted: HookHarness<ReactNode>[] = [];
function mount(render: () => ReactNode) {
  const runner = new HookHarness(render);
  mounted.push(runner);
  runner.render();
  return runner;
}
function action(playerId: string) {
  const parent = mount(() => PhaseActions({ game, onRuling: vi.fn(), onObservation: vi.fn() }));
  const component = elements(parent.value).find((node) => node.props.player?.id === playerId)!;
  return mount(() => (component.type as (props: Props) => ReactNode)(component.props));
}
beforeEach(() => {
  game = ownedGame();
  bridge.command.mockReset();
  bridge.saving = false;
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('owned ability moderator controls', () => {
  it('shows a borrowed ability for a different role and binds both action and pass to its grant', () => {
    const grant = game.abilityOwnership!.grants.find((entry) => entry.ownerPlayerId === 'p1')!;
    game = run(game, {
      type: 'transfer-ability',
      abilityGrantId: grant.id,
      fromPlayerId: 'p1',
      toPlayerId: 'p3',
      reason: 'TEST_ONLY borrowed ability',
    }).state;
    expect(game.players.find((player) => player.id === 'p3')!.roleId).toBe('idle');
    const runner = action('p3');
    const label = elements(runner.value).find(
      (node) => node.type === 'label' && text(node).includes('Fixture player 4'),
    )!;
    elements(label)
      .find((node) => node.type === 'input')!
      .props.onChange({ target: { checked: true } });
    runner.render();
    button(runner, 'Record choice').props.onClick();
    expect(bridge.command).toHaveBeenLastCalledWith(game, {
      type: 'record-intent',
      intent: expect.objectContaining({
        actorPlayerId: 'p3',
        abilityId: 'inspect',
        abilityGrantId: grant.id,
        declaredTargets: ['p4'],
      }),
    });
    button(runner, 'Record an explicit pass').props.onClick();
    expect(bridge.command).toHaveBeenLastCalledWith(game, {
      type: 'record-intent',
      intent: expect.objectContaining({
        actorPlayerId: 'p3',
        abilityGrantId: grant.id,
        decision: 'pass',
        declaredTargets: [],
      }),
    });
  });

  it('distinguishes a revoked resource from a replacement grant for the same player and ability', () => {
    const first = game.abilityOwnership!.grants[0],
      second = game.abilityOwnership!.grants[1];
    game = run(game, {
      type: 'revoke-ability',
      abilityGrantId: first.id,
      ownerPlayerId: 'p1',
      reason: 'TEST_ONLY revoke first',
    }).state;
    game = run(game, {
      type: 'transfer-ability',
      abilityGrantId: second.id,
      fromPlayerId: 'p2',
      toPlayerId: 'p1',
      reason: 'TEST_ONLY replacement ownership',
    }).state;
    game = ownedUses(game, first.id, 3);
    game = ownedUses(game, second.id, 1);
    expect(text(action('p1').value)).toContain('1 / 3');
    const runner = mount(() => ManualRulingDialog({ game, onClose: vi.fn(), playerId: 'p1' }));
    set(runner, 'Change type', 'set-uses');
    const choices = elements(field(runner, 'Ability')).filter(
      (node) => node.type === 'option' && node.props.value,
    );
    expect(choices.map((node) => node.props.value)).toEqual([first.id, second.id]);
    expect(text(choices[0])).toContain('Revoked');
    expect(text(choices[1])).toContain('Active');
    set(runner, 'Ability', second.id);
    set(runner, 'Recorded uses', 2);
    set(runner, 'Reason (private)', 'TEST_ONLY correct replacement only');
    button(runner, 'Save ruling').props.onClick();
    expect(bridge.command).toHaveBeenLastCalledWith(
      game,
      expect.objectContaining({
        effects: [
          { kind: 'set-uses', playerId: 'p1', abilityId: 'inspect', abilityGrantId: second.id, uses: 2 },
        ],
      }),
    );
  });

  it('excludes duplicate recipients and preserves the exact grant and reason after a failed transfer save', async () => {
    const grant = game.abilityOwnership!.grants[0];
    game = ownedUses(game, grant.id, 1);
    const runner = mount(() => AbilityOwnershipPanel({ game }));
    button(runner, 'Transfer ability').props.onClick();
    runner.render();
    expect(
      elements(field(runner, 'Ability recipient'))
        .filter((node) => node.type === 'option')
        .map((node) => node.props.value),
    ).toEqual(['p3', 'p4']);
    set(runner, 'Ability recipient', 'p4');
    set(runner, 'Private ability change reason', 'TEST_ONLY transfer preserved uses');
    bridge.command.mockResolvedValueOnce(null);
    button(runner, 'Record ability ownership change').props.onClick();
    await runner.settle();
    expect(bridge.command).toHaveBeenCalledWith(game, {
      type: 'transfer-ability',
      abilityGrantId: grant.id,
      fromPlayerId: 'p1',
      toPlayerId: 'p4',
      reason: 'TEST_ONLY transfer preserved uses',
    });
    expect(field(runner, 'Private ability change reason').props.value).toBe(
      'TEST_ONLY transfer preserved uses',
    );
    expect(elements(runner.value).some((node) => node.type === Modal)).toBe(true);
  });

  it('requires review after a usage change and blocks transfer once any phase decision exists', () => {
    const grant = game.abilityOwnership!.grants[0];
    const runner = mount(() => AbilityOwnershipPanel({ game }));
    button(runner, 'Transfer ability').props.onClick();
    runner.render();
    set(runner, 'Private ability change reason', 'TEST_ONLY retained reason');
    game = ownedUses(game, grant.id, 1);
    runner.render();
    expect(button(runner, 'Record ability ownership change').props.disabled).toBe(true);
    expect(text(runner.value)).toContain('Ability ownership or usage changed.');
    button(runner, 'Record ability ownership change').props.onClick();
    expect(bridge.command).not.toHaveBeenCalled();
    elements(runner.value)
      .find((node) => node.type === Modal)!
      .props.onClose();
    runner.render();
    const at = new Date(Date.parse(game.updatedAt) + 1000).toISOString();
    game = run(game, {
      type: 'record-intent',
      intent: {
        id: 'TEST_ONLY_PENDING',
        phaseInstanceId: game.phase!.id,
        actorPlayerId: 'p2',
        abilityId: 'inspect',
        abilityGrantId: game.abilityOwnership!.grants[1].id,
        declaredTargets: ['p4'],
        submittedAt: at,
        ruleRefs: [],
      },
    }).state;
    runner.render();
    expect(button(runner, 'Transfer ability').props.disabled).toBe(true);
    expect(button(runner, 'Revoke ability grant').props.disabled).toBe(true);
  });
});
