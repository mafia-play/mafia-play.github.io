import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { ClassicRoundLesson } from '../../src/features/ClassicRoundLesson';
import { LearningPage } from '../../src/features/LearningPage';
import { Button } from '../../src/ui/components';
import * as builtins from '../../src/features/catalog/builtins';
import { HookHarness } from './hookHarness';

const locale = vi.hoisted(() => ({ language: 'en' }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: locale.language },
    t: (fa: string, en: string) => (locale.language === 'fa' ? fa : en),
    n: (value: number) => String(value),
  }),
}));

type Props = Record<string, any>;
function nodes(value: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  return isValidElement<Props>(value) ? [value, ...nodes(value.props.children)] : [];
}
function text(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(text).join(' ').replace(/\s+/gu, ' ').trim();
  return isValidElement<Props>(value) ? text(value.props.children) : '';
}
function mount() {
  const navigate = vi.fn();
  const runner = new HookHarness(() => ClassicRoundLesson({ navigate }));
  runner.render();
  const all = () => nodes(runner.value);
  const button = (label: string) => {
    const found = all().find((node) => node.type === Button && text(node) === label);
    if (!found) throw new Error(`TEST_ONLY missing lesson action: ${label}`);
    return found;
  };
  const click = (label: string) => {
    const target = button(label);
    expect(target.props.disabled).not.toBe(true);
    target.props.onClick();
    runner.render();
  };
  return { runner, all, navigate, button, click, content: () => text(runner.value) };
}

beforeEach(() => {
  locale.language = 'en';
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('Classic10 teaching navigation', () => {
  it('walks through the complete day/night sequence without navigating or mutating rules', () => {
    const original = JSON.stringify(builtins.projectScenarios);
    const view = mount();
    expect(view.button('Previous step').props.disabled).toBe(true);
    const headings: string[] = [];
    for (let index = 0; index < 7; index++) {
      headings.push(text(view.all().find((node) => node.type === 'h3')));
      if (index < 6) view.click('Next step');
    }
    expect(headings).toEqual([
      '1. Choose roles before creating the game',
      '2. Introductions, then recognition only',
      '3. Two players enter defense',
      '4. No one leaves this day',
      '5. Collect the night choices privately',
      '6. Record the result, then announce it',
      '7. Continue with the correct remaining state',
    ]);
    expect(view.content()).toContain('three Mafia and six Town remain alive');
    expect(view.navigate).not.toHaveBeenCalled();
    expect(JSON.stringify(builtins.projectScenarios)).toBe(original);
    view.click('Read again');
    expect(view.content()).toContain('Step 1 of 7');
    expect(view.button('Previous step').props.disabled).toBe(true);
  });

  it('keeps the selected step when changing language and allows going back', () => {
    const view = mount();
    view.click('Next step');
    view.click('Next step');
    locale.language = 'fa';
    view.runner.render();
    expect(view.content()).toContain('۳. دو نفر وارد دفاع می‌شوند');
    expect(view.content()).toContain('گام 3 از 7');
    view.click('گام قبل');
    expect(view.content()).toContain('۲. معارفه، سپس فقط شناسایی');
  });

  it('focuses the new heading only after a reader changes steps', () => {
    const view = mount();
    const heading = view.all().find((node) => node.type === 'h3')!;
    const focus = vi.fn();
    heading.props.ref.current = { focus };
    expect(focus).not.toHaveBeenCalled();
    view.click('Next step');
    expect(focus).toHaveBeenCalledOnce();
    expect(view.all().find((node) => node.type === 'h3')!.props.tabIndex).toBe(-1);
    expect(view.all().find((node) => node.props.role === 'status')!.props['aria-live']).toBe('polite');
  });

  it('opens only the exact example version through the normal setup intent', () => {
    const view = mount();
    view.click('Set up this Classic table');
    expect(view.navigate).toHaveBeenCalledExactlyOnceWith('/new?scenario=mafia-play-classic10%401.0.0');
    const link = view.all().find((node) => node.type === 'a')!;
    expect(link.props.href).toBe(
      'https://github.com/mafia-play/mafia-play.github.io/blob/5d71013038c134f2de5df9ab9e506e268647b073/docs/classic10-table-rules.md',
    );
    expect(link.props.rel).toBe('noreferrer');
  });

  it('does not substitute a different rules version when this exact version is absent', () => {
    vi.spyOn(builtins, 'findProjectScenario').mockReturnValue(undefined);
    const view = mount();
    expect(view.content()).toContain('This example’s exact version is unavailable for setup.');
    expect(
      view.all().some((node) => node.type === Button && text(node) === 'Set up this Classic table'),
    ).toBe(false);
    expect(view.navigate).not.toHaveBeenCalled();
  });

  it('is available from Learn alongside the existing lessons', () => {
    const navigate = vi.fn();
    const runner = new HookHarness(() => LearningPage({ navigate }));
    runner.render();
    const action = nodes(runner.value).find(
      (node) => node.type === 'button' && text(node) === 'Follow a Classic10 round',
    )!;
    expect(action).toBeDefined();
    action.props.onClick();
    runner.render();
    const all = nodes(runner.value);
    expect(all.filter((node) => node.type === ClassicRoundLesson)).toHaveLength(1);
    expect(all.some((node) => node.type === 'h2' && text(node) === 'Follow a Classic10 round')).toBe(true);
    expect(
      all.some((node) => node.type === 'button' && text(node) === 'Choose a scenario and each player’s role'),
    ).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });
});
