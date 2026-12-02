import { useRef } from 'react';
import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';
import { Button } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';
import { Choices, LocalizedFields } from './BuilderControls';

export function ScenarioGuideEditor({
  guide,
  sources,
  onChange,
}: {
  guide: ScenarioGuideV1 | undefined;
  sources: readonly RuleSource[];
  onChange: (guide: ScenarioGuideV1 | undefined) => void;
}) {
  const { t, n } = usePrefs();
  const ordinal = useRef(0);
  const newSection = (): ScenarioGuideV1['sections'][number] => {
    const ids = new Set(guide?.sections.map((section) => section.id));
    let id: string;
    do id = `guide-section-${++ordinal.current}`;
    while (ids.has(id));
    return {
      id,
      title: { fa: 'بخش تازه', en: 'New section' },
      body: { fa: '', en: '' },
      ruleRefs: [],
    };
  };
  const updateSection = (index: number, section: ScenarioGuideV1['sections'][number]) => {
    if (guide)
      onChange({ ...guide, sections: guide.sections.map((entry, i) => (i === index ? section : entry)) });
  };

  return (
    <div className="stack">
      <p className="help-text">
        {t(
          'راهنمای این نسخه همراه بازی و Backup ذخیره می‌شود. با تغییر نقش‌ها یا قواعد، متن راهنما را هم بازبینی کنید. این نوشته‌ها به‌تنهایی قاعده خودکار یا تایید منبع ایجاد نمی‌کنند.',
          'This version’s guide is saved with the game and Backup. Review its instructions when changing roles or rules. Guide text does not create automatic rules or certify a source.',
        )}
      </p>
      {!guide ? (
        <Button
          type="button"
          variant="secondary"
          onClick={() =>
            onChange({
              version: 1,
              title: { fa: 'راهنمای بازی', en: 'Game guide' },
              sections: [newSection()],
            })
          }
        >
          {t('افزودن راهنمای این نسخه', 'Add a guide for this version')}
        </Button>
      ) : (
        <>
          <LocalizedFields
            label={['عنوان راهنما', 'Guide title']}
            value={guide.title}
            onChange={(title) => onChange({ ...guide, title })}
          />
          {guide.sections.map((section, index) => {
            const missing = section.ruleRefs.filter((id) => !sources.some((source) => source.id === id));
            return (
              <fieldset className="builder-item" key={section.id}>
                <legend>
                  {t('بخش راهنما', 'Guide section')} {n(index + 1)}
                </legend>
                <p className="catalog-meta">
                  <bdi>{section.id}</bdi>
                </p>
                <LocalizedFields
                  label={['عنوان بخش', 'Section title']}
                  value={section.title}
                  onChange={(title) => updateSection(index, { ...section, title })}
                />
                <LocalizedFields
                  label={['متن بخش', 'Section text']}
                  value={section.body}
                  long
                  onChange={(body) => updateSection(index, { ...section, body })}
                />
                {missing.length > 0 && (
                  <p role="alert" className="help-text">
                    {t(
                      'این ارجاع‌ها منبعی ندارند؛ منبع را برگردانید یا ارجاع را بردارید:',
                      'These references have no source; restore the source or remove the reference:',
                    )}{' '}
                    <bdi>{missing.join(', ')}</bdi>
                  </p>
                )}
                <Choices
                  label={t('منابع این بخش', 'Section sources')}
                  options={[
                    ...sources.map((source) => ({ id: source.id, label: `${source.title} (${source.id})` })),
                    ...missing.map((id) => ({ id, label: `${t('منبع ناموجود', 'Missing source')} (${id})` })),
                  ]}
                  value={section.ruleRefs}
                  onChange={(ruleRefs) => updateSection(index, { ...section, ruleRefs })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  disabled={guide.sections.length <= 1}
                  aria-label={`${t('حذف بخش راهنما', 'Remove guide section')} ${n(index + 1)} (${section.id})`}
                  onClick={() => {
                    if (guide.sections.length > 1)
                      onChange({ ...guide, sections: guide.sections.filter((_entry, i) => i !== index) });
                  }}
                >
                  {t('حذف بخش', 'Remove section')}
                </Button>
              </fieldset>
            );
          })}
          <div className="actions">
            <Button
              type="button"
              variant="secondary"
              disabled={guide.sections.length >= 24}
              onClick={() => {
                if (guide.sections.length < 24)
                  onChange({ ...guide, sections: [...guide.sections, newSection()] });
              }}
            >
              {t('افزودن بخش راهنما', 'Add guide section')}
            </Button>
            <Button type="button" variant="danger" onClick={() => onChange(undefined)}>
              {t('حذف کامل راهنما', 'Remove the whole guide')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
