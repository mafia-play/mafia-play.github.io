import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import type { GameState } from '../../src/domain';
import { assigned, run } from '../domain/fixtures';
import { HookHarness } from './hookHarness';

const bridge = vi.hoisted(() => ({ app: {} as Record<string, any>, language: 'en' }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: bridge.language },
    t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en),
    n: String,
  }),
}));
import { AllocationCorrectionDialog } from '../../src/features/AllocationCorrectionDialog';

type Props = Record<string, any>;
const mounted: HookHarness<ReactNode>[] = [];
function nodes(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  return isValidElement<Props>(value) ? [value, ...nodes(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ');
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function field(runner: HookHarness<ReactNode>, label: string) {
  const parent = nodes(runner.value).find((node) => node.props.label === label)!;
  return nodes(parent.props.children).find((node) => ['select', 'textarea'].includes(String(node.type)))!;
}
function submit(runner: HookHarness<ReactNode>) {
  return nodes(runner.value).find((node) => node.props.children === 'Record correction')!;
}
function change(runner: HookHarness<ReactNode>, label: string, value: string) {
  field(runner, label).props.onChange({ target: { value } });
  runner.render();
}
function acknowledge(runner: HookHarness<ReactNode>, checked = true) {
  nodes(runner.value)
    .find((node) => node.type === 'input' && node.props.type === 'checkbox')!
    .props.onChange({ target: { checked } });
  runner.render();
}
const disclosed = () => run(assigned(), { type: 'record-role-disclosure', playerId: 'p1' }).state;
function mount(game = disclosed()) {
  const context = { game },
    onClose = vi.fn();
  const runner = new HookHarness<ReactNode>(() =>
    AllocationCorrectionDialog({ game: context.game, onClose }),
  );
  mounted.push(runner);
  runner.render();
  return { runner, context, onClose };
}
function prepare(runner: HookHarness<ReactNode>) {
  change(runner, 'First player', 'p1');
  change(runner, 'Swap with', 'p4');
  change(runner, 'Correction reason, moderator only', '  TEST_ONLY assignment correction  ');
  acknowledge(runner);
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((finish) => {
    resolve = finish;
  });
  return { promise, resolve };
}
beforeEach(() => {
  bridge.language = 'en';
  bridge.app = {
    store: {},
    session: { workspaceId: 'TEST_ONLY_correction' },
    saving: false,
    report: vi.fn(),
    command: vi.fn(async () => null),
  };
});
afterEach(() => mounted.splice(0).forEach((runner) => runner.unmount()));

describe('disclosed deal correction form', () => {
  it('requires a pair, a reason and acknowledgment before any command', () => {
    const { runner, onClose } = mount();
    expect(text(runner.value)).toContain('Earlier cards and their reveal history remain recorded');
    expect(submit(runner).props.disabled).toBe(true);
    change(runner, 'First player', 'p1');
    change(runner, 'Swap with', 'p4');
    expect(text(runner.value)).toContain('Review the swap');
    change(runner, 'Correction reason, moderator only', '  ');
    acknowledge(runner);
    expect(submit(runner).props.disabled).toBe(true);
    change(runner, 'Correction reason, moderator only', 'TEST_ONLY correction');
    expect(submit(runner).props.disabled).toBe(true);
    acknowledge(runner);
    expect(submit(runner).props.disabled).toBe(false);
    expect(bridge.app.command).not.toHaveBeenCalled();
    nodes(runner.value)
      .find((node) => node.props.children === 'Cancel')!
      .props.onClick();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('commits the complete preserved deck once and closes only after confirmation', async () => {
    const request = deferred<GameState | null>();
    bridge.app.command.mockReturnValue(request.promise);
    const { runner, context, onClose } = mount();
    const original = context.game;
    prepare(runner);
    const click = submit(runner).props.onClick;
    click();
    click();
    runner.render();
    expect(bridge.app.command).toHaveBeenCalledExactlyOnceWith(original, {
      type: 'correct-allocation',
      reason: 'TEST_ONLY assignment correction',
      allocation: [
        { playerId: 'p1', roleId: 'opponent' },
        { playerId: 'p2', roleId: 'ordinary' },
        { playerId: 'p3', roleId: 'ordinary' },
        { playerId: 'p4', roleId: 'observer' },
      ],
    });
    expect(onClose).not.toHaveBeenCalled();
    context.game = { ...original, revision: original.revision + 1 };
    runner.render();
    request.resolve(context.game);
    await runner.settle();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('refuses equal-role cards and resets acknowledgment when the pair changes', () => {
    const { runner } = mount();
    prepare(runner);
    change(runner, 'First player', 'p2');
    expect(submit(runner).props.disabled).toBe(true);
    change(runner, 'Swap with', 'p3');
    acknowledge(runner);
    expect(text(runner.value)).toContain('Choose two cards with different roles');
    expect(submit(runner).props.disabled).toBe(true);
    change(runner, 'First player', 'p3');
    expect(field(runner, 'Swap with').props.value).toBe('');
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it.each(['pair', 'reason', 'acknowledgment'] as const)(
    'refuses an old ready handler after the %s changes',
    async (kind) => {
      const { runner } = mount();
      prepare(runner);
      const retained = submit(runner).props.onClick;
      if (kind === 'pair') change(runner, 'Swap with', 'p2');
      if (kind === 'reason') change(runner, 'Correction reason, moderator only', 'TEST_ONLY newer reason');
      if (kind === 'acknowledgment') acknowledge(runner, false);
      retained();
      await runner.settle();
      expect(bridge.app.command).not.toHaveBeenCalled();
    },
  );

  it('invalidates an old proposal synchronously before the next render', async () => {
    const { runner } = mount();
    prepare(runner);
    const retained = submit(runner).props.onClick;
    field(runner, 'Correction reason, moderator only').props.onChange({
      target: { value: 'TEST_ONLY changed before rendering' },
    });
    retained();
    await runner.settle();
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it.each(['revision', 'session', 'store', 'game', 'lifecycle'] as const)(
    'conceals the old proposal and refuses a retained handler after %s changes',
    async (kind) => {
      const { runner, context } = mount();
      prepare(runner);
      const retained = submit(runner).props.onClick;
      if (kind === 'revision') context.game = { ...context.game, revision: context.game.revision + 1 };
      if (kind === 'session') bridge.app.session = { workspaceId: 'TEST_ONLY_other_workspace' };
      if (kind === 'store') bridge.app.store = {};
      if (kind === 'game') context.game = { ...context.game, id: 'TEST_ONLY_other_game' };
      if (kind === 'lifecycle') context.game = run(context.game, { type: 'start-game' }).state;
      runner.render();
      expect(text(runner.value)).toContain('The game changed or is no longer eligible');
      expect(text(runner.value)).not.toContain('SECRET_');
      retained();
      await runner.settle();
      expect(bridge.app.command).not.toHaveBeenCalled();
    },
  );

  it.each(['unmount', 'session', 'newer-game'] as const)(
    'ignores a pending success after %s replaces its view',
    async (kind) => {
      const request = deferred<GameState | null>();
      bridge.app.command.mockReturnValue(request.promise);
      const { runner, context, onClose } = mount();
      prepare(runner);
      submit(runner).props.onClick();
      const updated = { ...context.game, revision: context.game.revision + 1 };
      if (kind === 'unmount') runner.unmount();
      else {
        if (kind === 'session') bridge.app.session = { workspaceId: 'TEST_ONLY_other_workspace' };
        if (kind === 'newer-game') context.game = { ...context.game, revision: context.game.revision + 2 };
        runner.render();
      }
      request.resolve(updated);
      await runner.settle();
      expect(onClose).not.toHaveBeenCalled();
      expect(bridge.app.command).toHaveBeenCalledOnce();
    },
  );

  it('retains the reason and choices on an unconfirmed save', async () => {
    const { runner, onClose } = mount();
    prepare(runner);
    submit(runner).props.onClick();
    await runner.settle();
    expect(text(runner.value)).toContain('The correction was not confirmed');
    expect(field(runner, 'First player').props.value).toBe('p1');
    expect(field(runner, 'Swap with').props.value).toBe('p4');
    expect(field(runner, 'Correction reason, moderator only').props.value).toContain('TEST_ONLY assignment');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('reports a rejected command without an unhandled form promise', async () => {
    const error = new Error('TEST_ONLY transport failure');
    bridge.app.command.mockRejectedValue(error);
    const { runner, onClose } = mount();
    prepare(runner);
    submit(runner).props.onClick();
    await runner.settle();
    expect(bridge.app.report).toHaveBeenCalledExactlyOnceWith(error);
    expect(text(runner.value)).toContain('The correction was not confirmed');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('refuses a retained action while another save is active', async () => {
    const { runner } = mount();
    prepare(runner);
    const retained = submit(runner).props.onClick;
    bridge.app.saving = true;
    runner.render();
    expect(submit(runner).props.disabled).toBe(true);
    retained();
    await runner.settle();
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('does not offer correction before the first card disclosure', () => {
    const { runner } = mount(assigned());
    expect(text(runner.value)).toContain('no longer eligible');
    expect(text(runner.value)).not.toContain('SECRET_');
    expect(bridge.app.command).not.toHaveBeenCalled();
  });

  it('presents the correction instructions and controls in Persian', () => {
    bridge.language = 'fa';
    const { runner } = mount();
    expect(text(runner.value)).toContain('کارت‌های قبلی و سابقه نمایش آن‌ها پاک نمی‌شوند');
    expect(nodes(runner.value).some((node) => node.props.label === 'بازیکن اول')).toBe(true);
    expect(nodes(runner.value).some((node) => node.props.children === 'ثبت اصلاح')).toBe(true);
    expect(text(runner.value)).not.toContain('Earlier cards');
  });
});
