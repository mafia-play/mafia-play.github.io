import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { oneNightBaseGuideEntry } from '../../src/data/guides/one-night-base-guide';
import { rofaghaCapoReferenceEntry } from '../../src/data/guides/rofagha-capo-reference';
import { negotiationSourceReferenceEntry } from '../../src/data/guides/negotiation-source-reference';
import { bazporsSourceReferenceEntry } from '../../src/data/guides/bazpors-source-reference';
import { hannibalSourceReferenceEntry } from '../../src/data/guides/hannibal-source-reference';
import { representativeSourceReferenceEntry } from '../../src/data/guides/representative-source-reference';
import { cafeClassicSourceReferenceEntry } from '../../src/data/guides/cafe-classic-source-reference';
import { zodiacSourceReferenceEntry } from '../../src/data/guides/zodiac-source-reference';
import { mythic12SourceReferenceEntry } from '../../src/data/guides/mythic12-source-reference';
import { godfatherNostradamusSourceReferenceEntry } from '../../src/data/guides/godfather-nostradamus-source-reference';
import { maskedSourceReferenceEntry } from '../../src/data/guides/masked-source-reference';
import { rangerSourceReferenceEntry } from '../../src/data/guides/ranger-source-reference';
import { oneNightStarterGuideEntry } from '../../src/data/one-night-guide';
import { plotkinWerewolfBase } from '../../src/data/plotkin-werewolf';
import { looneyWerewolfBase } from '../../src/data/looney-werewolf';
import { looneyWerewolfThreeWolves } from '../../src/data/scenarios/looney-werewolf-three-wolves';
import { mafiaPersianRussianBase } from '../../src/data/scenarios/mafia-persian-russian';
import { mafiaPlayClassic10 } from '../../src/data/scenarios/mafia-play-classic10';
import { mafiaPlayJester6Night, mafiaPlayJester6AnyVote } from '../../src/data/scenarios/mafia-play-jester6';
import { mafiaPlayDadestan10 } from '../../src/data/scenarios/mafia-play-dadestan10';
import {
  mafiaPlayNegotiation10Once,
  mafiaPlayNegotiation10Unlimited,
} from '../../src/data/scenarios/mafia-play-negotiation10';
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
function relatedActions(value: ReactNode) {
  return elements(value).find((node) => node.props.className === 'guide-related-actions');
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
  it.each(['en', 'fa'] as const)(
    'offers the three-Wolf guide as its own playable choice (%s)',
    (language) => {
      locale.language = language;
      const view = mount();
      view.choose(looneyWerewolfThreeWolves.name[language]);
      expect(view.content().props.guide).toBe(looneyWerewolfThreeWolves.guide);
      expect(view.content().props.sources).toBe(looneyWerewolfThreeWolves.provenance.sources);
      expect(relatedActions(view.runner.value)).toBeUndefined();
      const markup = renderGuide(view.content().props);
      const round = looneyWerewolfThreeWolves.guide!.sections.find(
        (section) => section.id === 'complete-round',
      )!;
      expect(markup).toContain(round.title[language]);
      expect(markup).toContain(round.body[language].split('\n')[0]);
      const setupLabel = language === 'en' ? 'Set up a game' : 'آماده‌سازی بازی';
      elements(view.runner.value)
        .find((node) => node.type === Button && text(node) === setupLabel)!
        .props.onClick();
      expect(view.navigate).toHaveBeenCalledExactlyOnceWith(
        '/new?scenario=looney-werewolf-three-wolves%401.0.0',
      );
      view.choose(looneyWerewolfBase.name[language]);
      expect(view.content().props.guide).toBe(looneyWerewolfBase.guide);
      expect(view.content().props.guide).not.toBe(looneyWerewolfThreeWolves.guide);
    },
  );

  it.each([
    zodiacSourceReferenceEntry,
    mythic12SourceReferenceEntry,
    godfatherNostradamusSourceReferenceEntry,
    maskedSourceReferenceEntry,
    rangerSourceReferenceEntry,
  ])('retains the $id lesson through language changes without enabling setup', (entry) => {
    const view = mount();
    view.choose(entry.guide.title.en);
    for (const language of ['en', 'fa'] as const) {
      locale.language = language;
      view.runner.render();
      expect(view.content().props.guide).toBe(entry.guide);
      expect(view.content().props.sources).toBe(entry.sources);
      expect(relatedActions(view.runner.value)).toBeUndefined();
      expect(view.navigate).not.toHaveBeenCalled();
      expect(text(view.runner.value)).not.toContain(language === 'fa' ? 'آماده‌سازی بازی' : 'Set up a game');
      const selected = elements(view.runner.value).filter((node) => node.props['aria-pressed'] === true);
      expect(selected).toHaveLength(1);
      expect(text(selected[0])).toBe(entry.guide.title[language]);
      const markup = renderGuide(view.content().props);
      const scope = entry.guide.sections[0]!;
      expect(markup).toContain(scope.title[language]);
      expect(markup).toContain(scope.body[language].split('\n')[0]);
      expect(markup).not.toContain(scope.title[language === 'fa' ? 'en' : 'fa']);
    }
  });

  it.each([
    ['en', representativeSourceReferenceEntry],
    ['fa', representativeSourceReferenceEntry],
    ['en', cafeClassicSourceReferenceEntry],
    ['fa', cafeClassicSourceReferenceEntry],
  ] as const)('opens the newly read publisher reference without dealing (%s)', (language, entry) => {
    locale.language = language;
    const view = mount();
    view.choose(entry.guide.title[language]);
    expect(view.content().props.guide).toBe(entry.guide);
    expect(view.content().props.sources).toBe(entry.sources);
    expect(relatedActions(view.runner.value)).toBeUndefined();
    expect(view.navigate).not.toHaveBeenCalled();
    expect(text(view.runner.value)).not.toContain(language === 'fa' ? 'آماده‌سازی بازی' : 'Set up a game');
    const markup = renderGuide(view.content().props);
    const scope = entry.guide.sections[0]!;
    expect(markup).toContain(scope.title[language]);
    expect(markup).toContain(scope.body[language].split('\n')[0]);
    expect(markup).not.toContain(scope.title[language === 'fa' ? 'en' : 'fa']);
  });

  it.each(['en', 'fa'] as const)(
    'opens the bounded Hannibal lesson without a dealing action (%s)',
    (language) => {
      locale.language = language;
      const view = mount();
      view.choose(hannibalSourceReferenceEntry.guide.title[language]);
      expect(view.content().props.guide).toBe(hannibalSourceReferenceEntry.guide);
      expect(view.content().props.sources).toBe(hannibalSourceReferenceEntry.sources);
      expect(relatedActions(view.runner.value)).toBeUndefined();
      expect(view.navigate).not.toHaveBeenCalled();
      const body = text(view.runner.value);
      expect(body).toContain(language === 'fa' ? 'مرجع هانیبال' : 'Hannibal source reference');
      expect(body).not.toContain(language === 'fa' ? 'آماده‌سازی بازی' : 'Set up a game');
      const markup = renderGuide(view.content().props);
      const scope = hannibalSourceReferenceEntry.guide.sections[0]!;
      expect(markup).toContain(scope.title[language]);
      expect(markup).toContain(scope.body[language].split('\n')[0]);
      expect(markup).not.toContain(scope.title[language === 'fa' ? 'en' : 'fa']);
    },
  );

  it.each(['en', 'fa'] as const)(
    'opens the Bazpors source reference without a dealing action (%s)',
    (language) => {
      locale.language = language;
      const view = mount();
      view.choose(bazporsSourceReferenceEntry.guide.title[language]);
      expect(view.content().props.guide).toBe(bazporsSourceReferenceEntry.guide);
      expect(view.content().props.sources).toBe(bazporsSourceReferenceEntry.sources);
      expect(relatedActions(view.runner.value)).toBeUndefined();
      expect(view.navigate).not.toHaveBeenCalled();
      const body = text(view.runner.value);
      expect(body).toContain(language === 'fa' ? 'مرجع بازپرس' : 'Bazpors source reference');
      expect(body).not.toContain(language === 'fa' ? 'آماده‌سازی بازی' : 'Set up a game');
      const markup = renderGuide(view.content().props);
      const voters = bazporsSourceReferenceEntry.guide.sections.find(
        (section) => section.id === 'special-voters',
      )!;
      expect(markup).toContain(voters.title[language]);
      expect(markup).toContain(voters.body[language].split('\n')[0]);
      expect(markup).not.toContain(voters.title[language === 'fa' ? 'en' : 'fa']);
    },
  );

  it('retains thirteen known choices in their support groups while allowing more source references', () => {
    const view = mount();
    const options = elements(view.runner.value).filter(
      (node) => node.props.className === 'guide-choice-options',
    );
    expect(options).toHaveLength(3);
    const groups = options.map((group) =>
      elements(group.props.children)
        .filter((node) => node.type === Button)
        .map(text),
    );
    const previousManual = [
      plotkinWerewolfBase,
      looneyWerewolfBase,
      mafiaPersianRussianBase,
      mafiaPlayClassic10,
      mafiaPlayJester6Night,
      mafiaPlayJester6AnyVote,
      mafiaPlayDadestan10,
    ];
    const expected = [
      [...previousManual, mafiaPlayNegotiation10Once, mafiaPlayNegotiation10Unlimited].map(
        (profile) => profile.name.en,
      ),
      [oneNightStarterGuideEntry.guide.title.en, oneNightBaseGuideEntry.guide.title.en],
      [rofaghaCapoReferenceEntry.guide.title.en, negotiationSourceReferenceEntry.guide.title.en],
    ];
    expect(expected.map((group) => group.length)).toEqual([9, 2, 2]);
    for (const [index, names] of expected.entries())
      for (const name of names) {
        expect(groups[index]!.filter((value) => value === name)).toHaveLength(1);
        expect(groups.filter((_group, other) => other !== index).flat()).not.toContain(name);
      }
    const known = new Set(expected.flat());
    expect(known.size).toBe(13);
    expect(groups.flat().filter((name) => known.has(name))).toHaveLength(13);
  });

  it('opens the source comparison and routes both related Negotiation tables in both languages', () => {
    const view = mount();
    view.choose(negotiationSourceReferenceEntry.guide.title.en);
    expect(view.content().props.guide).toBe(negotiationSourceReferenceEntry.guide);
    expect(text(view.runner.value)).toContain('Negotiation source reference');
    expect(text(view.runner.value)).toContain('choose a Mafia Play ten-player table');
    expect(text(view.runner.value)).not.toContain('Set up a game');
    expect(text(view.runner.value)).not.toContain('day-one procedure');
    const markup = renderGuide(view.content().props);
    expect(markup).toContain('convert tonight, recognize next night');
    expect(markup).toContain('two-living-Mafia requirement');
    const actions = relatedActions(view.runner.value)!;
    expect(actions.props.role).toBe('group');
    expect(actions.props['aria-label']).toBe('Set up Negotiation');
    const buttons = elements(actions.props.children).filter((node) => node.type === Button);
    expect(buttons.map(text)).toEqual([
      mafiaPlayNegotiation10Once.name.en,
      mafiaPlayNegotiation10Unlimited.name.en,
    ]);
    for (const button of buttons) button.props.onClick();
    expect(view.navigate.mock.calls).toEqual([
      ['/new?scenario=mafia-play-negotiation10-once%401.0.0'],
      ['/new?scenario=mafia-play-negotiation10-unlimited%401.0.0'],
    ]);
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(negotiationSourceReferenceEntry.guide);
    expect(text(view.runner.value)).toContain('مرجع مذاکره');
    expect(text(view.runner.value)).toContain('یکی از دو نسخه ده‌نفره مافیابازی');
    expect(text(view.runner.value)).not.toContain('آماده‌سازی بازی');
    const translatedActions = relatedActions(view.runner.value)!;
    expect(translatedActions.props['aria-label']).toBe('آماده‌سازی مذاکره');
    const translated = elements(translatedActions.props.children).filter((node) => node.type === Button);
    expect(translated.map(text)).toEqual([
      mafiaPlayNegotiation10Once.name.fa,
      mafiaPlayNegotiation10Unlimited.name.fa,
    ]);
    view.navigate.mockClear();
    for (const button of translated) button.props.onClick();
    expect(view.navigate.mock.calls).toEqual([
      ['/new?scenario=mafia-play-negotiation10-once%401.0.0'],
      ['/new?scenario=mafia-play-negotiation10-unlimited%401.0.0'],
    ]);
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

  it.each([
    {
      mode: 'once',
      profile: mafiaPlayNegotiation10Once,
      route: '/new?scenario=mafia-play-negotiation10-once%401.0.0',
    },
    {
      mode: 'unlimited',
      profile: mafiaPlayNegotiation10Unlimited,
      route: '/new?scenario=mafia-play-negotiation10-unlimited%401.0.0',
    },
  ])(
    'offers the $mode Negotiation guide and exact setup route across language changes',
    ({ profile, route }) => {
      const view = mount();
      view.choose(profile.name.en);
      expect(view.content().props.guide).toBe(profile.guide);
      expect(view.content().props.sources).toBe(profile.provenance.sources);
      expect(view.content().props.guide.sections).toHaveLength(24);
      expect(text(view.runner.value)).toContain('Manual moderation');
      expect(relatedActions(view.runner.value)).toBeUndefined();
      elements(view.runner.value)
        .find((node) => node.type === Button && text(node) === 'Set up a game')!
        .props.onClick();
      expect(view.navigate).toHaveBeenCalledExactlyOnceWith(route);
      locale.language = 'fa';
      view.runner.render();
      expect(view.content().props.guide).toBe(profile.guide);
      const selected = elements(view.runner.value).filter((node) => node.props['aria-pressed'] === true);
      expect(selected).toHaveLength(1);
      expect(text(selected[0])).toBe(profile.name.fa);
      view.navigate.mockClear();
      elements(view.runner.value)
        .find((node) => node.type === Button && text(node) === 'آماده‌سازی بازی')!
        .props.onClick();
      expect(view.navigate).toHaveBeenCalledExactlyOnceWith(route);
    },
  );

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
    expect(relatedActions(view.runner.value)).toBeUndefined();
    expect(view.navigate).not.toHaveBeenCalled();
    locale.language = 'fa';
    view.runner.render();
    expect(view.content().props.guide).toBe(rofaghaCapoReferenceEntry.guide);
    expect(text(view.runner.value)).toContain('مرجع نقش‌ها و روز اول');
    expect(text(view.runner.value)).toContain('قواعد نامشخص رای‌گیری، شب و پایان بازی');
    expect(relatedActions(view.runner.value)).toBeUndefined();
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
    expect(relatedActions(view.runner.value)).toBeUndefined();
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
    expect(text(view.runner.value)).not.toContain('Set up a game');
    expect(relatedActions(view.runner.value)).toBeUndefined();
    expect(view.navigate).not.toHaveBeenCalled();
  });
});
