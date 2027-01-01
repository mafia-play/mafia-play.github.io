import { useRef, useState } from 'react';
import { oneNightBaseGuideEntry } from '../data/guides/one-night-base-guide';
import { rofaghaCapoReferenceEntry } from '../data/guides/rofagha-capo-reference';
import { negotiationSourceReferenceEntry } from '../data/guides/negotiation-source-reference';
import { bazporsSourceReferenceEntry } from '../data/guides/bazpors-source-reference';
import { hannibalSourceReferenceEntry } from '../data/guides/hannibal-source-reference';
import { representativeSourceReferenceEntry } from '../data/guides/representative-source-reference';
import { cafeClassicSourceReferenceEntry } from '../data/guides/cafe-classic-source-reference';
import { zodiacSourceReferenceEntry } from '../data/guides/zodiac-source-reference';
import { mythic12SourceReferenceEntry } from '../data/guides/mythic12-source-reference';
import { godfatherNostradamusSourceReferenceEntry } from '../data/guides/godfather-nostradamus-source-reference';
import { maskedSourceReferenceEntry } from '../data/guides/masked-source-reference';
import { rangerSourceReferenceEntry } from '../data/guides/ranger-source-reference';
import { oneNightStarterGuideEntry } from '../data/one-night-guide';
import { Badge, Button } from '../ui/components';
import { usePrefs } from '../ui/preferences';
import { projectScenarios } from './catalog/builtins';
import { ScenarioGuideContent } from './ScenarioGuideContent';
import { scenarioSetupPath } from './setup/scenarioSetupIntent';
import './bundled-scenario-guides.css';

const guides = [
  ...projectScenarios.flatMap((scenario) =>
    scenario.guide
      ? [
          {
            id: `${scenario.id}@${scenario.version}`,
            name: scenario.name,
            guide: scenario.guide,
            sources: scenario.provenance.sources,
            kind: 'manual' as const,
          },
        ]
      : [],
  ),
  ...[oneNightStarterGuideEntry, oneNightBaseGuideEntry].map((entry) => ({
    id: entry.id,
    name: entry.guide.title,
    guide: entry.guide,
    sources: entry.sources,
    kind: 'physical' as const,
  })),
  ...[
    {
      entry: rofaghaCapoReferenceEntry,
      label: { fa: 'مرجع نقش‌ها و روز اول', en: 'Role and day-one reference' },
      summary: {
        fa: 'نقش‌ها و روال روز اول را از همین منبع بخوان. پیش از اجرای یک بازی کامل، قواعد نامشخص رای‌گیری، شب و پایان بازی را روشن کن.',
        en: 'Read this source’s roles and day-one procedure. Before running a full game, settle its missing voting, night and ending rules.',
      },
    },
    {
      entry: negotiationSourceReferenceEntry,
      label: { fa: 'مرجع مذاکره', en: 'Negotiation source reference' },
      summary: {
        fa: 'برای بازی، یکی از دو نسخه ده‌نفره مافیابازی را با زره شب دلخواهت انتخاب کن. این مرجع، مثال‌ها و تفاوت منابع را برای مقایسه نگه می‌دارد؛ راهنمای همان بازی، قواعد میزت است.',
        en: 'To play, choose a Mafia Play ten-player table with your preferred night armor. This reference retains examples and source differences for comparison; follow the guide pinned to your game.',
      },
    },
    {
      entry: bazporsSourceReferenceEntry,
      label: { fa: 'مرجع بازپرس', en: 'Bazpors source reference' },
      summary: {
        fa: 'روال بازپرسی، رأی ویژه و توانایی ناتو و شیاد را با نام منبع بخوان. تفاوت روایت‌ها و مثال‌ها کنار قواعد آمده‌اند؛ این مرجع، سناریوی کامل برای تقسیم نقش نیست.',
        en: 'Read interrogation, its special vote, NATO and Shiad with each source named. Edition differences and examples stay beside the rules; this reference is not a complete scenario for dealing.',
      },
    },
    {
      entry: hannibalSourceReferenceEntry,
      label: { fa: 'مرجع هانیبال', en: 'Hannibal source reference' },
      summary: {
        fa: 'پیشنهاد ریاست، نقش طرفدار و برخوردهای توانایی‌ها را طبق درس ده‌نفره لجندری بخوان. مثال‌ها و مرزهای منبع روشن‌اند؛ این مرجع، سناریوی کامل برای تقسیم نقش نیست.',
        en: 'Read the opening offer, Fan and ability interactions from the Legendary ten-player lesson. Examples keep their source limits; this reference is not a complete scenario for dealing.',
      },
    },
    {
      entry: representativeSourceReferenceEntry,
      label: { fa: 'مرجع نماینده', en: 'Representative source reference' },
      summary: {
        fa: 'نقش‌ها، انتخاب نماینده و تفاوت قواعد را با ارجاع به صفحات کتاب رفقا بخوان. قواعد نامشخص رای و پایان بازی جدا آمده‌اند؛ این مرجع، سناریوی کامل برای تقسیم نقش نیست.',
        en: 'Read roles, Representative elections and rule differences with page references to the Rofagha book. Missing ballot and ending rules are listed separately; this reference is not a complete scenario for dealing.',
      },
    },
    {
      entry: cafeClassicSourceReferenceEntry,
      label: { fa: 'مرجع کلاسیک پیشرفته', en: 'Advanced Classic source reference' },
      summary: {
        fa: 'قواعد کتاب نسخه ۲ کافه مافیا و ترکیب جداگانه نوزده‌نفره را مقایسه کن. تفاوت ترکیب و سهم توانایی‌ها روشن است؛ این مرجع، سناریوی کامل برای تقسیم نقش نیست.',
        en: 'Compare the Cafe Mafia version 2 book with its separately posted nineteen-player roster. Deck and ability quotas retain their source limits; this reference is not a complete scenario for dealing.',
      },
    },
    {
      entry: zodiacSourceReferenceEntry,
      label: { fa: 'مرجع زودیاک', en: 'Zodiac source reference' },
      summary: {
        fa: 'بمب، تفنگ روز، اوشن و محافظ را با مثال‌های آموزش مافیا با شرلوک بخوان. جزئیات نامشخص جدا آمده‌اند؛ این مرجع، سناریوی کامل برای تقسیم نقش نیست.',
        en: 'Read bomb, day-gun, Ocean and Bodyguard cases from the Mafia ba Sherlock lesson. Missing clauses remain explicit; this reference is not a complete scenario for dealing.',
      },
    },
    {
      entry: mythic12SourceReferenceEntry,
      label: { fa: 'مرجع اساطیر ۱۲ نفره', en: 'Mythic12 source reference' },
      summary: {
        fa: 'قواعد آموزش مافیاتوب و اجرای لجندری را با نام هر منبع مقایسه کن. نجات، محافظ و تروریست مثال‌های جدا دارند؛ این مرجع، سناریوی کامل برای تقسیم نقش نیست.',
        en: 'Compare the MafiaTube lesson with the named Legendary match. Rescue, Bodyguard and Terrorist cases keep their source boundaries; this reference is not a complete scenario for dealing.',
      },
    },
    {
      entry: godfatherNostradamusSourceReferenceEntry,
      label: { fa: 'مرجع پدرخوانده نوستراداموس', en: 'Godfather Nostradamus source reference' },
      summary: {
        fa: 'انتخاب طرف نوستراداموس، نقش‌ها و پنج نوع کارت حرکت آخر را در درس مافیابازان بخوان. قواعد رأی و دیگر جزئیات نامشخص جدا آمده‌اند؛ این مرجع، سناریوی کامل برای تقسیم نقش نیست.',
        en: 'Read Nostradamus side choice, roles and five last-move card types from the mafia bazan lesson. Ballots and other missing clauses remain explicit; this reference is not a complete scenario for dealing.',
      },
    },
    {
      entry: maskedSourceReferenceEntry,
      label: { fa: 'مرجع نقابدار', en: 'Masked source reference' },
      summary: {
        fa: 'حق صحبت و رای رونانت، انتخاب تفنگ اونجر و روال شب را با نام هر آموزش بخوان. قواعد رای عادی و پایان بازی هنوز کامل نیستند.',
        en: 'Read Revenant’s day rights, Avenger’s gun and the night procedure with each lesson named. Ordinary ballots and game endings remain incomplete.',
      },
    },
    {
      entry: rangerSourceReferenceEntry,
      label: { fa: 'مرجع تکاور', en: 'Ranger source reference' },
      summary: {
        fa: 'شلیک واکنشی تکاور، حفاظت نگهبان و تفنگ‌های روز را با پاسخ‌های تاریخ‌دار نویسنده بخوان. اختلاف سهم پزشک و قواعد نامشخص رای و پایان بازی جدا آمده‌اند.',
        en: 'Read Ranger’s reaction shot, Guard protection and day guns with the author’s dated replies. Doctor-limit differences and missing ballot and ending rules stay explicit.',
      },
    },
  ].map(({ entry, label, summary }) => ({
    id: entry.id,
    name: entry.guide.title,
    guide: entry.guide,
    sources: entry.sources,
    kind: 'reference' as const,
    referenceLabel: label,
    referenceSummary: summary,
  })),
];

export function BundledScenarioGuides({ navigate }: { navigate: (path: string) => void }) {
  const { t, prefs } = usePrefs();
  const [selected, setSelected] = useState(guides[0].id);
  const chooserRef = useRef<HTMLDetailsElement>(null);
  const chooserSummaryRef = useRef<HTMLElement>(null);
  const current = guides.find((entry) => entry.id === selected) || guides[0];
  const relatedScenarios =
    current.kind === 'reference' && current.id === negotiationSourceReferenceEntry.id
      ? projectScenarios.filter((scenario) => scenario.familyId === 'mafia-play-negotiation10')
      : [];
  const label = (value: { fa: string; en: string }) => value[prefs.language] || value.fa || value.en;
  return (
    <section className="panel" aria-label={t('راهنمای سناریوها', 'Scenario guides')}>
      <h2>{t('قواعد میزت را بخوان', 'Read the rules for your table')}</h2>
      <p>
        {t(
          'نسخه دلخواه را انتخاب کن. راهنماهای همراه برنامه بدون اینترنت خوانده می‌شوند؛ پیوندهای منبع به اینترنت نیاز دارند.',
          'Choose an edition. The bundled guides work offline; source links need internet access.',
        )}
      </p>
      <details className="guide-chooser" ref={chooserRef}>
        <summary ref={chooserSummaryRef}>
          <span>{t('راهنمای انتخابی', 'Selected guide')}</span>
          <strong>{label(current.name)}</strong>
          <small>{t('تغییر راهنما', 'Change guide')}</small>
        </summary>
        <div className="guide-choice-groups">
          {(['manual', 'physical', 'reference'] as const).map((kind) => (
            <section key={kind}>
              <h3>
                {kind === 'manual'
                  ? t('سناریوهای بازی', 'Game scenarios')
                  : kind === 'physical'
                    ? t('راهنمای کارت‌های فیزیکی', 'Physical-card guides')
                    : t('مرجع منابع', 'Source references')}
              </h3>
              <div className="guide-choice-options">
                {guides
                  .filter((entry) => entry.kind === kind)
                  .map((entry) => (
                    <Button
                      key={entry.id}
                      variant={entry.id === current.id ? 'secondary' : 'ghost'}
                      aria-pressed={entry.id === current.id}
                      type="button"
                      onClick={() => {
                        setSelected(entry.id);
                        if (chooserRef.current) chooserRef.current.open = false;
                        chooserSummaryRef.current?.focus({ preventScroll: true });
                      }}
                    >
                      {label(entry.name)}
                    </Button>
                  ))}
              </div>
            </section>
          ))}
        </div>
      </details>
      <p>
        <Badge>
          {current.kind === 'reference'
            ? t(current.referenceLabel.fa, current.referenceLabel.en)
            : current.kind === 'physical'
              ? t('بازی با کارت فیزیکی', 'Physical-card play')
              : t('گردانندگی دستی', 'Manual moderation')}
        </Badge>
      </p>
      {current.kind === 'reference' ? (
        <>
          <p>{t(current.referenceSummary.fa, current.referenceSummary.en)}</p>
          {relatedScenarios.length > 0 && (
            <div
              className="guide-related-actions"
              role="group"
              aria-label={t('آماده‌سازی مذاکره', 'Set up Negotiation')}
            >
              {relatedScenarios.map((scenario) => (
                <Button
                  key={scenario.id}
                  icon="plus"
                  onClick={() => navigate(scenarioSetupPath(`${scenario.id}@${scenario.version}`))}
                >
                  {label(scenario.name)}
                </Button>
              ))}
            </div>
          )}
        </>
      ) : current.kind === 'physical' ? (
        <p>
          {t(
            'کارت‌های بازیکنان و سه کارت مرکز را روی میز بچین. این راهنما برای اجرای بازی با کارت فیزیکی است.',
            'Prepare the player cards and three center cards on the table. This guide supports play with physical cards.',
          )}
        </p>
      ) : (
        <>
          <p>
            {t(
              'در آماده‌سازی، این سناریو و تعداد بازیکنان را انتخاب کن. گرداننده جداست و در فهرست بازیکنان قرار نمی‌گیرد.',
              'In setup, select this scenario and a player preset. Keep the separate moderator outside the player list.',
            )}
          </p>
          <Button icon="plus" onClick={() => navigate(scenarioSetupPath(current.id))}>
            {t('آماده‌سازی بازی', 'Set up a game')}
          </Button>
        </>
      )}
      <ScenarioGuideContent guide={current.guide} sources={current.sources} />
    </section>
  );
}
