import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { RuleSource, ScenarioGuideV1 } from '../../src/domain/types';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { Button } from '../../src/ui/components';
import { HookHarness } from './hookHarness';

const locale = vi.hoisted(() => ({ language: 'en' as 'en' | 'fa', digits: 'en' as 'en' | 'fa' }));
vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: locale,
    t: (fa: string, en: string) => (locale.language === 'fa' ? fa : en),
  }),
}));

const source: RuleSource = {
  id: 'source',
  title: 'Chosen table reference',
  url: 'https://example.com/rules',
  locator: 'Selected clauses',
  accessedAt: null,
};
const guide: ScenarioGuideV1 = {
  version: 1,
  title: { en: 'Selected table guide', fa: 'راهنمای میز انتخابی' },
  sections: [
    [
      'preparation',
      'Preparation',
      'آماده‌سازی',
      'Review the deck before starting.',
      'ترکیب را پیش از شروع بررسی کن.',
    ],
    [
      'doctor',
      'Doctor at night',
      'پزشک در شب',
      'Doctor chooses one save each night.',
      'پزشک هر شب یک نجات انتخاب می‌کند.',
    ],
    [
      'ordinary',
      'Ordinary night',
      'شب عادی',
      'Ordinary Town has no night power.',
      'شهروند ساده توانایی شب ندارد.',
    ],
    ['ballot', 'Voting', 'رای‌گیری', 'Count votes before any exit.', 'پیش از خروج، رای‌ها شمرده شوند.'],
    [
      'ending',
      'Ending',
      'پایان',
      'Complete every effect before checking victory.',
      'پس از همه اثرها، برد بررسی شود.',
    ],
    [
      'privacy',
      'Private choices',
      'انتخاب خصوصی',
      'Private notes stay with the moderator.',
      'یادداشت خصوصی نزد گرداننده می‌ماند.',
    ],
  ].map(([id, enTitle, faTitle, en, fa]) => ({
    id,
    title: { en: enTitle, fa: faTitle },
    body: { en, fa },
    ruleRefs: ['source'],
  })),
};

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
function mount(initialGuide = guide, sources: readonly RuleSource[] = [source]) {
  let currentGuide = initialGuide;
  const runner = new HookHarness(() => ScenarioGuideContent({ guide: currentGuide, sources }));
  runner.render();
  const all = () => elements(runner.value);
  const articles = () => all().filter((node) => node.type === 'article');
  const visible = () => articles().filter((node) => !node.props.hidden);
  const input = () => all().find((node) => node.type === 'input')!;
  const query = (value: string) => {
    input().props.onChange({ target: { value } });
    runner.render();
  };
  const click = (label: string) => {
    const button = all().find((node) => node.type === Button && text(node) === label);
    if (!button) throw new Error('Reader action missing');
    button.props.onClick();
    runner.render();
  };
  return {
    runner,
    all,
    articles,
    visible,
    input,
    query,
    click,
    changeGuide(next: ScenarioGuideV1) {
      currentGuide = next;
      runner.render();
    },
  };
}

beforeEach(() => {
  locale.language = 'en';
  locale.digits = 'en';
});
afterEach(() => vi.unstubAllGlobals());

describe('interactive scenario guide reader', () => {
  it.each(['en', 'fa'] as const)('shows exact source locators and supplied access dates (%s)', (language) => {
    locale.language = language;
    const locator = 'Pages 4-5; 15:23-15:31\nPreserved caption text, not verified audio.';
    const dated = { ...source, locator, accessedAt: '2026-12-01' };
    const original = structuredClone(dated);
    const view = mount(guide, [dated]);
    const disclosure = view.all().find((node) => node.props.className === 'guide-sources')!;
    expect(disclosure.props.open).toBeUndefined();
    const location = elements(disclosure).find((node) => node.props.className === 'guide-source-locator')!;
    expect(text(location)).toBe(locator);
    expect(location.props.dir).toBe('auto');
    const date = elements(disclosure).find((node) => node.props.className === 'guide-source-date')!;
    expect(text(date)).toContain(language === 'fa' ? 'تاریخ دسترسی' : 'Accessed');
    expect(text(date)).toContain('2026-12-01');
    expect(elements(date).find((node) => node.type === 'bdi')!.props.children).toBe('2026-12-01');
    expect(dated).toEqual(original);
  });

  it('keeps source metadata inert and omits dates or locators that were not supplied', () => {
    const hostile = {
      ...source,
      locator: '<img src=x onerror=alert(1)>\njavascript:alert(2)',
      accessedAt: '<script>alert(3)</script>',
    };
    const view = mount(guide, [hostile]);
    const html = renderToStaticMarkup(view.runner.value);
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('&lt;script&gt;alert(3)&lt;/script&gt;');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script');
    expect(view.all().filter((node) => node.type === 'a')).toHaveLength(guide.sections.length);
    const undated = mount(guide, [{ ...source, locator: '   ', accessedAt: null }]);
    expect(undated.all().some((node) => node.props.className === 'guide-source-locator')).toBe(false);
    expect(undated.all().some((node) => node.props.className === 'guide-source-date')).toBe(false);
    const withoutLocation = mount(guide, [{ ...source, locator: null, accessedAt: null }]);
    expect(withoutLocation.all().some((node) => node.props.className === 'guide-source-locator')).toBe(false);
  });

  it('finds terms across the title and body while keeping the entire guide available', () => {
    const view = mount();
    view.query('doctor SAVE');
    expect(view.visible()).toHaveLength(1);
    expect(text(view.visible()[0])).toContain('Doctor at night');
    expect(text(view.runner.value)).toContain('1 of 6 sections');
    const contents = view.all().find((node) => node.type === 'nav')!;
    expect(elements(contents).filter((node) => node.type === Button)).toHaveLength(1);
    expect(view.articles()).toHaveLength(6);
    expect(view.articles().filter((node) => node.props.hidden)).toHaveLength(5);
    for (const section of guide.sections) expect(text(view.runner.value)).toContain(section.body.en);
  });

  it('matches Persian letter forms and diacritics using the displayed language', () => {
    locale.language = 'fa';
    locale.digits = 'fa';
    const view = mount();
    view.query('پزشك نَجات');
    expect(view.visible()).toHaveLength(1);
    expect(text(view.visible()[0])).toContain('پزشک در شب');
    expect(text(view.runner.value)).toContain('۱ بخش از ۶');
    view.query('doctor');
    expect(view.visible()).toHaveLength(0);
  });

  it('shows a recoverable empty result and returns focus to the cleared search', () => {
    const view = mount();
    const focus = vi.fn();
    view.input().props.ref.current = { focus };
    view.query('no matching phrase');
    expect(view.visible()).toHaveLength(0);
    expect(text(view.runner.value)).toContain('No matching section');
    expect(view.all().some((node) => node.type === 'nav')).toBe(false);
    view.click('Show all sections');
    expect(view.input().props.value).toBe('');
    expect(view.visible()).toHaveLength(6);
    expect(focus).toHaveBeenCalledOnce();
  });

  it('clears the previous guide search and source disclosure state on a new guide', () => {
    const view = mount();
    const details = { open: true };
    view.runner.value.props.ref.current = { querySelectorAll: () => [details] };
    view.query('doctor');
    const next = {
      ...structuredClone(guide),
      title: { fa: 'میز دوم', en: 'Second table' },
      sections: guide.sections.slice(2),
    };
    view.changeGuide(next);
    expect(view.input()).toBeUndefined();
    expect(view.visible()).toHaveLength(4);
    expect(text(view.runner.value)).not.toContain('Doctor chooses one save');
    expect(details.open).toBe(false);
  });

  it('resets filtering when language changes without altering source text', () => {
    const view = mount();
    view.query('doctor');
    locale.language = 'fa';
    view.runner.render();
    expect(view.input().props.value).toBe('');
    expect(view.visible()).toHaveLength(6);
    const html = renderToStaticMarkup(view.runner.value);
    expect(html).toContain('پزشک هر شب یک نجات');
    expect(html).not.toContain('Doctor chooses one save');
    expect(html).toContain('Chosen table reference');
  });

  it('keeps searches and section focus within their own reader without changing the route', () => {
    const location = Object.freeze({ hash: '#/game/saved' });
    vi.stubGlobal('window', Object.assign(new EventTarget(), { location }));
    const first = mount(),
      second = mount();
    first.query('doctor');
    expect(second.input().props.value).toBe('');
    const firstHeading = first.all().find((node) => node.type === 'h4' && text(node) === 'Doctor at night')!;
    const secondHeading = second
      .all()
      .find((node) => node.type === 'h4' && text(node) === 'Doctor at night')!;
    const firstNode = { focus: vi.fn(), scrollIntoView: vi.fn() };
    const secondNode = { focus: vi.fn(), scrollIntoView: vi.fn() };
    firstHeading.props.ref(firstNode);
    secondHeading.props.ref(secondNode);
    first.click('Doctor at night');
    expect(firstNode.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(firstNode.scrollIntoView).toHaveBeenCalledExactlyOnceWith({ behavior: 'auto', block: 'start' });
    expect(secondNode.focus).not.toHaveBeenCalled();
    expect(location.hash).toBe('#/game/saved');
    expect(
      first
        .all()
        .filter((node) => node.type === Button)
        .every((node) => !node.props.href && node.props.type === 'button'),
    ).toBe(true);
  });

  it('temporarily opens only collapsed source disclosures for printing and restores them', () => {
    const printWindow = Object.assign(new EventTarget(), { location: { hash: '#/learn' } });
    vi.stubGlobal('window', printWindow);
    const view = mount();
    const collapsed = { open: false },
      alreadyOpen = { open: true };
    const selector = vi.fn((value: string) =>
      value === '.guide-sources:not([open])' ? [collapsed, alreadyOpen].filter((node) => !node.open) : [],
    );
    view.runner.value.props.ref.current = { querySelectorAll: selector };
    view.query('doctor');
    printWindow.dispatchEvent(new Event('beforeprint'));
    expect(collapsed.open).toBe(true);
    expect(alreadyOpen.open).toBe(true);
    printWindow.dispatchEvent(new Event('beforeprint'));
    printWindow.dispatchEvent(new Event('afterprint'));
    expect(collapsed.open).toBe(false);
    expect(alreadyOpen.open).toBe(true);
    expect(view.input().props.value).toBe('doctor');
    expect(view.articles()).toHaveLength(6);
    expect(printWindow.location.hash).toBe('#/learn');
  });

  it('removes print listeners and restores a temporary disclosure on unmount', () => {
    const printWindow = new EventTarget();
    vi.stubGlobal('window', printWindow);
    const view = mount();
    const disclosure = { open: false };
    const querySelectorAll = vi.fn(() => (disclosure.open ? [] : [disclosure]));
    view.runner.value.props.ref.current = { querySelectorAll };
    printWindow.dispatchEvent(new Event('beforeprint'));
    expect(disclosure.open).toBe(true);
    view.runner.unmount();
    expect(disclosure.open).toBe(false);
    querySelectorAll.mockClear();
    printWindow.dispatchEvent(new Event('beforeprint'));
    expect(querySelectorAll).not.toHaveBeenCalled();
  });

  it('preserves inert source and rule text while hiding repeated source lists by default', () => {
    const original = structuredClone(guide);
    const hostile = structuredClone(guide);
    (hostile.sections[0].body as { en: string }).en = '<script>alert(1)</script>';
    const view = mount(hostile, [{ ...source, url: 'javascript:alert(2)' }]);
    view.query('script');
    const html = renderToStaticMarkup(view.runner.value);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('href=');
    expect(
      view
        .all()
        .filter((node) => node.props.className === 'guide-sources')
        .every((node) => node.props.open === undefined),
    ).toBe(true);
    expect(guide).toEqual(original);
    expect(hostile.sections[0].body.en).toBe('<script>alert(1)</script>');
  });

  it('leaves short guides readable without unnecessary search or contents controls', () => {
    const view = mount({ ...guide, sections: guide.sections.slice(0, 1) });
    expect(view.all().some((node) => node.type === 'input')).toBe(false);
    expect(view.all().some((node) => node.type === 'nav')).toBe(false);
    expect(view.visible()).toHaveLength(1);
    expect(text(view.runner.value)).toContain('Review the deck before starting.');
  });
});
