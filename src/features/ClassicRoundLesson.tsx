import { useEffect, useRef, useState } from 'react';
import { classic10Round } from '../data/guides/classic10-round';
import { Button, safeLink } from '../ui/components';
import { usePrefs } from '../ui/preferences';
import { findProjectScenario } from './catalog/builtins';
import { scenarioSetupPath } from './setup/scenarioSetupIntent';

export function ClassicRoundLesson({ navigate }: { navigate: (path: string) => void }) {
  const { t, n } = usePrefs();
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const step = classic10Round.steps[index];
  const scenario = findProjectScenario(classic10Round.scenarioKey);
  const changeStep = (next: number) => {
    moved.current = true;
    setIndex(next);
  };
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [index]);
  return (
    <>
      <p>{t(classic10Round.scope.fa, classic10Round.scope.en)}</p>
      <p role="status" aria-live="polite">
        {t('گام', 'Step')} {n(index + 1)} {t('از', 'of')} {n(classic10Round.steps.length)}
      </p>
      <section aria-labelledby="classic-round-step">
        <h3 id="classic-round-step" tabIndex={-1} ref={heading}>
          {t(step.title.fa, step.title.en)}
        </h3>
        {t(step.body.fa, step.body.en)
          .split('\n')
          .map((paragraph, paragraphIndex) => (
            <p key={paragraphIndex}>{paragraph}</p>
          ))}
      </section>
      <nav className="actions" aria-label={t('گام‌های مثال کلاسیک', 'Classic example steps')}>
        <Button variant="secondary" disabled={index === 0} onClick={() => changeStep(index - 1)}>
          {t('گام قبل', 'Previous step')}
        </Button>
        {index < classic10Round.steps.length - 1 ? (
          <Button onClick={() => changeStep(index + 1)}>{t('گام بعد', 'Next step')}</Button>
        ) : (
          <Button onClick={() => changeStep(0)}>{t('از ابتدا بخوان', 'Read again')}</Button>
        )}
      </nav>
      <details>
        <summary>{t('نسخه و قواعد این مثال', 'Version and rules for this example')}</summary>
        <p>{t('کلاسیک ۱۰نفره مافیابازی، نسخه ۱.۰.۰', 'Mafia Play Classic10, version 1.0.0')}</p>
        <a href={safeLink(classic10Round.source.url)} target="_blank" rel="noreferrer">
          {t(classic10Round.source.title.fa, classic10Round.source.title.en)}
        </a>
      </details>
      {scenario ? (
        <div className="actions">
          <Button onClick={() => navigate(scenarioSetupPath(classic10Round.scenarioKey))}>
            {t('همین کلاسیک را آماده کن', 'Set up this Classic table')}
          </Button>
        </div>
      ) : (
        <p>
          {t(
            'نسخه همین مثال برای آماده‌سازی در دسترس نیست.',
            'This example’s exact version is unavailable for setup.',
          )}
        </p>
      )}
    </>
  );
}
