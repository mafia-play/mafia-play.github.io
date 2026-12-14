import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HookHarness } from './hookHarness';
import { originGame } from '../domain/composition-origin-fixtures';
import { roleOrigin } from '../../src/domain';
import { roleOriginCaption, roleOriginText } from '../../src/ui/role-origin';
import { envelope, run } from '../domain/fixtures';
import { executeCommand, type GameCommand, type GameState } from '../../src/domain';

const bridge = vi.hoisted(() => ({ app: {} as Record<string, any> }));

vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/app/AppProvider', () => ({ useApp: () => bridge.app }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ prefs: { language: 'en' }, t: (_fa: string, en: string) => en, n: String }),
}));
import { PrintCards } from '../../src/features/PrivateCards';
import { Button } from '../../src/ui/components';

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
beforeEach(() => {
  bridge.app = {
    store: {},
    session: { workspaceId: 'TEST_ONLY_print_origin' },
    saving: false,
    report: vi.fn(),
  };
  vi.useFakeTimers();
  vi.stubGlobal('document', { body: { dataset: {} } });
  vi.stubGlobal('window', Object.assign(new EventTarget(), { print: vi.fn() }));
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('private print origin captions', () => {
  it('renders both role origins only after the requested private print release is saved', async () => {
    let game = originGame();
    bridge.app.command = vi.fn(async (state: GameState, command: GameCommand) => {
      game = run(state, command).state;
      return game;
    });
    const runner = new HookHarness(() => PrintCards({ game, onClose: vi.fn() }));
    mounted.push(runner);
    runner.render();
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_');
    const open = () => elements(runner.value).find((node) => node.type === Button)!;
    expect(open().props.disabled).toBe(true);
    elements(runner.value)
      .find((node) => node.props.type === 'checkbox')!
      .props.onChange({ target: { checked: true } });
    runner.render();
    expect(open().props.disabled).toBe(false);
    expect(text(runner.value)).not.toContain('TEST_ONLY_source_');
    open().props.onClick();
    await runner.settle();
    expect(bridge.app.command).toHaveBeenCalledTimes(2);
    expect(game.disclosures.map((entry) => entry.factId)).toEqual(['p1', 'p2']);
    expect(executeCommand(game, envelope(game, { type: 'undo-command' }))).toMatchObject({
      status: 'rejected',
      issues: [{ code: 'NOTHING_TO_UNDO' }],
    });
    expect(
      executeCommand(
        game,
        envelope(game, {
          type: 'set-allocation',
          method: 'manual',
          allocation: [
            { playerId: 'p1', roleId: 'b-citizen' },
            { playerId: 'p2', roleId: 'a-citizen' },
          ],
        }),
      ),
    ).toMatchObject({ status: 'rejected', issues: [{ code: 'SETUP_LOCKED' }] });
    const deck = elements(runner.value).find((node) => node.props.className === 'print-deck')!;
    expect(text(deck)).toContain('TEST_ONLY_source_a');
    expect(text(deck)).toContain('TEST_ONLY_source_b');
    expect(elements(deck).filter((node) => node.props.className === 'print-role')).toHaveLength(2);
    expect(elements(deck).filter((node) => node.props.className === 'role-origin-caption')).toHaveLength(2);
    expect(text(deck)).not.toMatch(/sha256|derivations|sourceHash|lineage/);
  });

  it('formats localized plain text without markup, links or certification claims', () => {
    const origin = roleOrigin(originGame().scenario, 'a-citizen')!;
    expect(roleOriginText(origin, 'fa')).toBe('منبع مشترک · TEST_ONLY_source_a · 1.0.0 · citizen');
    const malicious = { ...origin, name: { fa: '', en: '<img src=x onerror=alert(1)>' } };
    const markup = renderToStaticMarkup(roleOriginCaption(malicious, 'en'));
    expect(markup).toContain('&lt;img');
    expect(markup).not.toContain('<img');
    expect(markup).not.toContain('href=');
    expect(markup).not.toMatch(/official|certified|verified/);
    expect(roleOriginCaption(null, 'en')).toBeNull();
    expect(renderToStaticMarkup(roleOriginCaption({ ...origin, kind: 'custom' }, 'en'))).toContain(
      'Custom definition:',
    );
  });
});
