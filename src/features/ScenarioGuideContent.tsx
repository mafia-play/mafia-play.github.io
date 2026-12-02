import type { RuleSource, ScenarioGuideV1 } from '../domain/types';
import { safeLink } from '../ui/components';
import { usePrefs } from '../ui/preferences';

export function ScenarioGuideContent({
  guide,
  sources,
}: {
  guide: ScenarioGuideV1;
  sources: readonly RuleSource[];
}) {
  const { prefs, t } = usePrefs();
  const label = (value: { fa: string; en: string }) => value[prefs.language] || value.fa || value.en;
  const byId = new Map(sources.map((source) => [source.id, source]));
  return (
    <section aria-label={label(guide.title)}>
      <h3>{label(guide.title)}</h3>
      {guide.sections.map((section) => (
        <article className="builder-item" key={section.id}>
          <h4>{label(section.title)}</h4>
          <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{label(section.body)}</p>
          {section.ruleRefs.length > 0 && (
            <p className="help-text">
              {t('منبع', 'Source')}:{' '}
              {section.ruleRefs.map((id, index) => {
                const source = byId.get(id);
                if (!source) return null;
                const href = safeLink(source.url);
                return (
                  <span key={id}>
                    {index > 0 && ' · '}
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {source.title}
                      </a>
                    ) : (
                      source.title
                    )}
                  </span>
                );
              })}
            </p>
          )}
        </article>
      ))}
    </section>
  );
}
