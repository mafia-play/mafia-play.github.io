import { safeLink } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';
import { selectSourceWorkedExamples } from './sourceExamples';

export function SourceWorkedExamples({ scenarioId }: { scenarioId: string }) {
  const { t } = usePrefs();
  const examples = selectSourceWorkedExamples(scenarioId);
  if (examples.length === 0) return null;
  return (
    <section aria-label={t('مثال‌های قواعد منبع', 'Source rule examples')}>
      <h3>{t('مثال‌های قواعد منبع', 'Source rule examples')}</h3>
      <p className="field-hint">
        {t(
          'هر مثال به نسخه و شاهد خودش مربوط است. نتیجه آن را به نسخه دیگر منتقل نکن.',
          'Each example belongs to its stated source version. Keep that result within its source scope.',
        )}
      </p>
      {examples.map((example) => {
        const href = safeLink(example.source.url);
        return (
          <details key={example.id} className="question-review">
            <summary>{t(example.title.fa, example.title.en)}</summary>
            <p>{t(example.situation.fa, example.situation.en)}</p>
            <p>
              <strong>{t('نتیجه در این منبع:', 'Result in this source:')}</strong>{' '}
              {t(example.result.fa, example.result.en)}
            </p>
            <p className="field-hint">{t(example.limits.fa, example.limits.en)}</p>
            <p className="catalog-meta">
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {t('منبع و محل شاهد', 'Source and location')}
                </a>
              ) : (
                t('محل شاهد', 'Source location')
              )}{' '}
              <bdi>{example.source.locator}</bdi>
            </p>
          </details>
        );
      })}
    </section>
  );
}
