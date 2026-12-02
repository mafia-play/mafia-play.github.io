import type { GameState } from '../domain/types';
import { Modal, safeLink } from '../ui/components';
import { usePrefs } from '../ui/preferences';
import { ScenarioGuideContent } from './ScenarioGuideContent';

export function PinnedScenarioGuide({ game, onClose }: { game: GameState; onClose: () => void }) {
  const { t, prefs, n } = usePrefs();
  const scenario = game.scenario;
  const label = (value: { fa: string; en: string }) => value[prefs.language] || value.fa || value.en;
  return (
    <Modal title={t('قواعد ذخیره‌شده این بازی', 'This game’s saved rules')} onClose={onClose} wide>
      <h3>
        <bdi>{label(scenario.name)}</bdi> · <bdi>{scenario.version}</bdi>
      </h3>
      <p>{label(scenario.description)}</p>
      <p className="help-text">
        {t(
          'این همان نسخه‌ای است که هنگام ساخت بازی ذخیره شد. ویرایش کتابخانه آن را عوض نمی‌کند. قواعد نوشته‌نشده به تصمیم صریح گرداننده نیاز دارند.',
          'This is the version saved when the game was created. Library edits do not replace it. Missing rules require an explicit moderator decision.',
        )}
      </p>
      {scenario.guide && (
        <ScenarioGuideContent guide={scenario.guide} sources={scenario.provenance.sources} />
      )}
      {scenario.provenance.unresolved.length > 0 && (
        <section>
          <h3>{t('قواعد نیازمند بررسی', 'Rules requiring review')}</h3>
          <ul>
            {scenario.provenance.unresolved.map((question, index) => (
              <li key={index}>{question}</li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3>{t('مراحل', 'Phases')}</h3>
        {scenario.phases.map((phase) => (
          <article className="builder-item" key={phase.id}>
            <h4>{label(phase.name)}</h4>
            <p>
              {t('ترتیب بیداری', 'Wake order')}:{' '}
              {phase.wakeOrder
                .map((id) => label(scenario.roles.find((role) => role.id === id)!.name))
                .join(' / ') || t('تعیین نشده', 'Not specified')}
            </p>
            <p>
              {phase.voting
                ? t(
                    'از کنترل‌های رای‌گیری برای باز کردن، بررسی و بستن هر دور استفاده کن. بستن رای‌گیری، نتیجه مرحله را ثبت می‌کند.',
                    'Use voting controls to open, review and close each round. Closing the ballot records the phase result.',
                  )
                : phase.resolution === 'manual'
                  ? t(
                      'تصمیم مرحله با داوری دستی ثبت می‌شود.',
                      'Record the phase decision through a manual ruling.',
                    )
                  : phase.resolution === 'simultaneous'
                    ? t(
                        'اجرای هم‌زمان خودکار پشتیبانی نمی‌شود؛ داوری دستی لازم است.',
                        'Automatic simultaneous resolution is unsupported; a manual ruling is required.',
                      )
                    : t(
                        'پیش‌نمایش اجرا را پیش از تایید بررسی کن.',
                        'Review the resolution preview before confirmation.',
                      )}
            </p>
            <p>
              {phase.requiresAnnouncement
                ? t(
                    'پیش از رفتن به مرحله بعد، اعلان نتیجه لازم است.',
                    'Announce the result before advancing.',
                  )
                : t('اعلان نتیجه این مرحله اختیاری است.', 'Announcing this phase’s result is optional.')}
            </p>
          </article>
        ))}
      </section>
      <section>
        <h3>{t('نقش‌ها و توانایی‌ها', 'Roles and abilities')}</h3>
        {scenario.roles.map((role) => (
          <details className="builder-item" key={role.id}>
            <summary>{label(role.name)}</summary>
            <p>{label(role.description)}</p>
            <p>
              {t('تیم', 'Team')}: {label(scenario.teams.find((team) => team.id === role.teamId)!.name)}
            </p>
            <p>
              {t('تعداد مجاز', 'Allowed copies')}: {n(role.minCopies)} {t('تا', 'to')}{' '}
              {role.maxCopies === null ? t('نامحدود', 'unlimited') : n(role.maxCopies)}
            </p>
            {role.abilities.map((ability) => (
              <article key={ability.id}>
                <h4>{label(ability.name)}</h4>
                <p>{label(ability.description)}</p>
                <p>
                  {t('هدف‌ها', 'Targets')}: {n(ability.targets.min)} {t('تا', 'to')} {n(ability.targets.max)}.{' '}
                  {t('حد استفاده', 'Use limit')}:{' '}
                  {ability.maxUses === null ? t('نامحدود', 'Unlimited') : n(ability.maxUses)}
                </p>
                <p>
                  {t('مراحل مجاز', 'Allowed phases')}:{' '}
                  {ability.phaseIds
                    .map((id) => label(scenario.phases.find((phase) => phase.id === id)!.name))
                    .join(' / ')}
                </p>
                {ability.effects.map((effect, index) =>
                  effect.kind === 'manual' ? <p key={index}>{label(effect.instruction)}</p> : null,
                )}
              </article>
            ))}
          </details>
        ))}
      </section>
      {scenario.winRules.length === 0 && (
        <p>
          {t(
            'نتیجه نهایی را گرداننده همراه دلیل ثبت می‌کند.',
            'The moderator records the final result with a reason.',
          )}
        </p>
      )}
      <section>
        <h3>{t('منابع این نسخه', 'This version’s sources')}</h3>
        {scenario.provenance.sources.map((source) => {
          const href = safeLink(source.url);
          return (
            <p key={source.id}>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {source.title}
                </a>
              ) : (
                source.title
              )}
            </p>
          );
        })}
        <p className="help-text">
          {t(
            'متن ذخیره‌شده آفلاین است. باز کردن پیوند منبع به اینترنت نیاز دارد.',
            'The saved text works offline. Opening a source link needs internet access.',
          )}
        </p>
      </section>
    </Modal>
  );
}
