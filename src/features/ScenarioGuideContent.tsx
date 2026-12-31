import { useEffect, useRef, useState } from 'react';
import type { RuleSource, ScenarioGuideV1 } from '../domain/types';
import { Button, safeLink } from '../ui/components';
import { usePrefs } from '../ui/preferences';
import './scenario-guide-content.css';

const searchable = (value: string) =>
  value
    .normalize('NFKC')
    .replace(/[\u064b-\u065f\u0670]/gu, '')
    .replace(/[يى]/gu, 'ی')
    .replace(/ك/gu, 'ک')
    .replace(/[\u200c\u200d]/gu, ' ')
    .toLowerCase()
    .trim();

export function ScenarioGuideContent({
  guide,
  sources,
}: {
  guide: ScenarioGuideV1;
  sources: readonly RuleSource[];
}) {
  const { prefs, t } = usePrefs();
  const [query, setQuery] = useState('');
  const root = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const headings = useRef(new Map<string, HTMLHeadingElement>());
  const label = (value: { fa: string; en: string }) => value[prefs.language] || value.fa || value.en;
  const number = (value: number) =>
    new Intl.NumberFormat(prefs.digits === 'fa' ? 'fa-IR' : 'en-US', { useGrouping: false }).format(value);
  const byId = new Map(sources.map((source) => [source.id, source]));
  const terms = searchable(query).split(/\s+/u).filter(Boolean);
  const matching = guide.sections.filter((section) => {
    const content = searchable(`${label(section.title)} ${label(section.body)}`);
    return terms.every((term) => content.includes(term));
  });
  const matchedIds = new Set(matching.map((section) => section.id));
  const hasTools = guide.sections.length > 4;

  useEffect(() => {
    setQuery('');
    root.current?.querySelectorAll<HTMLDetailsElement>('details').forEach((details) => {
      details.open = false;
    });
  }, [guide, prefs.language]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let opened: HTMLDetailsElement[] = [];
    const beforePrint = () => {
      root.current?.querySelectorAll<HTMLDetailsElement>('.guide-sources:not([open])').forEach((details) => {
        details.open = true;
        opened.push(details);
      });
    };
    const afterPrint = () => {
      opened.forEach((details) => {
        details.open = false;
      });
      opened = [];
    };
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    return () => {
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
      afterPrint();
    };
  }, [guide]);

  const clearSearch = () => {
    setQuery('');
    searchInput.current?.focus();
  };
  const openSection = (id: string) => {
    const heading = headings.current.get(id);
    if (!heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  return (
    <section className="scenario-guide" aria-label={label(guide.title)} ref={root}>
      <h3>{label(guide.title)}</h3>
      {hasTools && (
        <div className="guide-reader-tools">
          <div className="guide-reader-search">
            <label className="field">
              <span>{t('جستجو در همین راهنما', 'Search this guide')}</span>
              <input
                type="search"
                value={query}
                ref={searchInput}
                maxLength={160}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('مثلا پزشک، رای یا پایان بازی', 'e.g. Doctor, voting or ending')}
              />
            </label>
            {query && (
              <Button type="button" variant="ghost" onClick={clearSearch}>
                {t('پاک کردن جستجو', 'Clear search')}
              </Button>
            )}
          </div>
          <p className="help-text" role="status" aria-live="polite" aria-atomic="true">
            {t(
              `${number(matching.length)} بخش از ${number(guide.sections.length)}`,
              `${number(matching.length)} of ${number(guide.sections.length)} sections`,
            )}
          </p>
          {matching.length > 0 ? (
            <details className="guide-contents">
              <summary>{t('فهرست بخش‌ها', 'Browse sections')}</summary>
              <nav aria-label={t('بخش‌های همین راهنما', 'Sections in this guide')}>
                <ol>
                  {matching.map((section) => (
                    <li key={section.id}>
                      <Button type="button" variant="ghost" onClick={() => openSection(section.id)}>
                        {label(section.title)}
                      </Button>
                    </li>
                  ))}
                </ol>
              </nav>
            </details>
          ) : (
            <div className="guide-reader-empty">
              <strong>{t('بخشی پیدا نشد', 'No matching section')}</strong>
              <p>
                {t('واژه دیگری را امتحان کن یا جستجو را پاک کن.', 'Try another word or clear the search.')}
              </p>
              <Button type="button" variant="secondary" onClick={clearSearch}>
                {t('نمایش همه بخش‌ها', 'Show all sections')}
              </Button>
            </div>
          )}
        </div>
      )}
      {guide.sections.map((section) => {
        const references = section.ruleRefs.flatMap((id) => {
          const source = byId.get(id);
          return source ? [source] : [];
        });
        return (
          <article
            className="builder-item guide-section"
            key={section.id}
            hidden={!matchedIds.has(section.id)}
          >
            <h4
              tabIndex={-1}
              ref={(element) => {
                if (element) headings.current.set(section.id, element);
                else headings.current.delete(section.id);
              }}
            >
              {label(section.title)}
            </h4>
            <p className="guide-section-body">{label(section.body)}</p>
            {references.length > 0 && (
              <details className="guide-sources">
                <summary>
                  {t('منابع این بخش', 'Sources for this section')} ({number(references.length)})
                </summary>
                <ul className="help-text">
                  {references.map((source) => {
                    const href = safeLink(source.url);
                    return (
                      <li key={source.id}>
                        {href ? (
                          <a href={href} target="_blank" rel="noopener noreferrer">
                            {source.title}
                          </a>
                        ) : (
                          source.title
                        )}
                        {source.locator?.trim() && (
                          <p className="guide-source-locator" dir="auto">
                            {source.locator}
                          </p>
                        )}
                        {source.accessedAt && (
                          <p className="guide-source-date">
                            {t('تاریخ دسترسی', 'Accessed')}: <bdi>{source.accessedAt}</bdi>
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </details>
            )}
          </article>
        );
      })}
    </section>
  );
}
