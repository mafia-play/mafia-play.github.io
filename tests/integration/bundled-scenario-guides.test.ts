import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { oneNightBaseGuideEntry } from '../../src/data/guides/one-night-base-guide';
import { rofaghaCapoReferenceEntry } from '../../src/data/guides/rofagha-capo-reference';
import { negotiationSourceReferenceEntry } from '../../src/data/guides/negotiation-source-reference';
import { oneNightStarterGuideEntry } from '../../src/data/one-night-guide';
import { mafiaPersianRussianBase } from '../../src/data/scenarios/mafia-persian-russian';
import { mafiaPlayClassic10 } from '../../src/data/scenarios/mafia-play-classic10';
import { mafiaPlayJester6Night, mafiaPlayJester6AnyVote } from '../../src/data/scenarios/mafia-play-jester6';
import { mafiaPlayDadestan10 } from '../../src/data/scenarios/mafia-play-dadestan10';
import { BundledScenarioGuides } from '../../src/features/BundledScenarioGuides';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { Button } from '../../src/ui/components';
import { HookHarness } from './hookHarness';

const locale = vi.hoisted(() => ({ language: 'en' as 'en' | 'fa' }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: locale.language },
    t: (fa: string, en: string) => (locale.language === 'fa' ? fa : en),
  }),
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
function mount() {
  const navigate = vi.fn();
  const runner = new HookHarness(() => BundledScenarioGuides({ navigate }));
  runner.render();
  const choose = (title: string) => {
    const button = elements(runner.value).find((node) => node.type === Button && text(node) === title);
    if (!button) throw new Error('Guide choice missing');
    button.props.onClick();
    runner.render();
  };
  const content = () => elements(runner.value).find((node) => node.type === ScenarioGuideContent)!;
  return { runner, navigate, choose, content };
}
function renderGuide(props: Record<string, any>) {
  const reader = new HookHarness(() =>
    ScenarioGuideContent(props as Parameters<typeof ScenarioGuideContent>[0]),
  );
  reader.render();
  const html = renderToStaticMarkup(reader.value);
  reader.unmount();
  return html;
}

beforeEach(() => {
  locale.language = 'en';
});

describe('bundled guide choices', () => {
  it('opens the Negotiation reference in both languages without offering game setup', () => {
    const view = mount();
    view.choose(negotiationSourceReferenceEntry.guide.title.en);
    expect(view.content().props.guide).toBe(negotiationSourceReferenceEntry.guide);
    expect(text(view.runner.value)).toContain('Negotiation source reference');
    expect(text(view.runner.value)).not.toContain('Set up a game');
    expect(text(view.runner.value)).not.toContain('day-one procedure');
    const markup = renderGuide(view.content().props);
    expect(markup).toContain('convert tonight, recognize next night');
    expect(markup).toContain('two-living-Mafia requirement');
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(negotiationSourceReferenceEntry.guide);
    expect(text(view.runner.value)).toContain('مرجع مذاکره');
    expect(text(view.runner.value)).not.toContain('آماده‌سازی بازی');
    expect(view.navigate).not.toHaveBeenCalled();
  });
  it('offers the Dadsetan table guide and retains its explicit choices in both languages', () => {
    const view = mount();
    view.choose(mafiaPlayDadestan10.name.en);
    expect(view.content().props.guide).toBe(mafiaPlayDadestan10.guide);
    expect(view.content().props.sources).toBe(mafiaPlayDadestan10.provenance.sources);
    expect(view.content().props.guide.sections).toHaveLength(22);
    expect(text(view.runner.value)).toContain('Set up a game');
    const markup = renderGuide(view.content().props);
    expect(markup).toContain('one other living player or pass');
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(mafiaPlayDadestan10.guide);
    const selected = elements(view.runner.value).find((node) => node.props['aria-pressed'] === true)!;
    expect(text(selected)).toBe(mafiaPlayDadestan10.name.fa);
    expect(text(view.runner.value)).toContain('آماده‌سازی بازی');
  });

  it('keeps the two Jester guides distinct while switching variants and language', () => {
    const view = mount();
    view.choose(mafiaPlayJester6Night.name.en);
    expect(view.content().props.guide).toBe(mafiaPlayJester6Night.guide);
    view.choose(mafiaPlayJester6AnyVote.name.en);
    expect(view.content().props.guide).toBe(mafiaPlayJester6AnyVote.guide);
    expect(view.content().props.guide).not.toBe(mafiaPlayJester6Night.guide);
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(mafiaPlayJester6AnyVote.guide);
    const selected = elements(view.runner.value).find((node) => node.props['aria-pressed'] === true)!;
    expect(text(selected)).toBe(mafiaPlayJester6AnyVote.name.fa);
    view.choose(mafiaPlayJester6Night.name.fa);
    expect(view.content().props.guide).toBe(mafiaPlayJester6Night.guide);
    expect(text(view.runner.value)).toContain('آماده‌سازی بازی');
  });

  it('offers the selected Classic table guide in both languages', () => {
    const view = mount();
    view.choose(mafiaPlayClassic10.name.en);
    expect(view.content().props.guide).toBe(mafiaPlayClassic10.guide);
    expect(view.content().props.sources).toBe(mafiaPlayClassic10.provenance.sources);
    expect(text(view.runner.value)).toContain('Manual moderation');
    expect(text(view.runner.value)).toContain('Set up a game');
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(mafiaPlayClassic10.guide);
    const selected = elements(view.runner.value).find((node) => node.props['aria-pressed'] === true)!;
    expect(text(selected)).toBe(mafiaPlayClassic10.name.fa);
  });

  it('opens the Capo source reference without presenting a complete playable profile', () => {
    const view = mount();
    view.choose(rofaghaCapoReferenceEntry.guide.title.en);
    expect(view.content().props.guide).toBe(rofaghaCapoReferenceEntry.guide);
    expect(view.content().props.sources).toBe(rofaghaCapoReferenceEntry.sources);
    expect(text(view.runner.value)).toContain('Role and day-one reference');
    expect(text(view.runner.value)).toContain('missing voting, night and ending rules');
    expect(text(view.runner.value)).not.toContain('Set up a game');
    expect(text(view.runner.value)).not.toContain('three center cards');
    expect(text(view.runner.value)).not.toContain('Manual moderation');
    expect(view.navigate).not.toHaveBeenCalled();
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(rofaghaCapoReferenceEntry.guide);
    expect(text(view.runner.value)).toContain('مرجع نقش‌ها و روز اول');
    expect(text(view.runner.value)).toContain('قواعد نامشخص رای‌گیری، شب و پایان بازی');
    const selected = elements(view.runner.value).filter((node) => node.props['aria-pressed'] === true);
    expect(selected).toHaveLength(1);
    expect(text(selected[0])).toBe(rofaghaCapoReferenceEntry.guide.title.fa);
  });

  it('offers the Russian manual guide and retains it across a language change', () => {
    const view = mount();
    view.choose(mafiaPersianRussianBase.name.en);
    expect(view.content().props.guide).toBe(mafiaPersianRussianBase.guide);
    expect(text(view.runner.value)).toContain('Manual moderation');
    expect(text(view.runner.value)).toContain('separate moderator outside the player list');
    expect(text(view.runner.value)).not.toContain('three center cards');
    const setup = elements(view.runner.value).find(
      (node) => node.type === Button && text(node) === 'Set up a game',
    )!;
    setup.props.onClick();
    expect(view.navigate).toHaveBeenCalledExactlyOnceWith('/new?scenario=mafia-persian-russian-base%401.0.0');
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(mafiaPersianRussianBase.guide);
    expect(text(view.runner.value)).toContain('گردانندگی دستی');
    expect(elements(view.runner.value).filter((node) => node.props['aria-pressed'] === true)).toHaveLength(1);
  });

  it('opens the additional base-role guide as physical-card play without a setup action', () => {
    const view = mount();
    view.choose('One Night Ultimate Werewolf: additional base roles');
    expect(view.content().props.guide).toBe(oneNightBaseGuideEntry.guide);
    expect(text(view.runner.value)).toContain('Physical-card play');
    expect(text(view.runner.value)).toContain('three center cards');
    expect(text(view.runner.value)).not.toContain('Set up a game');
    expect(view.navigate).not.toHaveBeenCalled();
    const selected = elements(view.runner.value).filter((node) => node.props['aria-pressed'] === true);
    expect(selected).toHaveLength(1);
    expect(text(selected[0])).toBe('One Night Ultimate Werewolf: additional base roles');
  });

  it('keeps the selected profile when the interface language changes', () => {
    const view = mount();
    view.choose('One Night Ultimate Werewolf: additional base roles');
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(oneNightBaseGuideEntry.guide);
    expect(text(view.runner.value)).toContain('بازی با کارت فیزیکی');
    const selected = elements(view.runner.value).find((node) => node.props['aria-pressed'] === true)!;
    expect(text(selected)).toBe(oneNightBaseGuideEntry.guide.title.fa);
    const html = renderGuide(view.content().props);
    expect(html).toContain(oneNightBaseGuideEntry.guide.sections[0].title.fa);
    expect(html).not.toContain(oneNightBaseGuideEntry.guide.sections[0].title.en);
  });

  it('returns to the original starter rules without replacing that guide', () => {
    const view = mount();
    view.choose('One Night Ultimate Werewolf: additional base roles');
    view.choose('One Night Ultimate Werewolf: starter decks');
    expect(view.content().props.guide).toBe(oneNightStarterGuideEntry.guide);
    expect(view.content().props.guide.sections).toHaveLength(22);
    expect(view.content().props.sources).toBe(oneNightStarterGuideEntry.sources);
    expect(view.navigate).not.toHaveBeenCalled();
  });
});
