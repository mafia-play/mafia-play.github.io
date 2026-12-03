import type { LocalizedText, RoleDefinition, ScenarioDefinition } from '../../domain/types';
import { usePrefs } from '../../ui/preferences';

export function RoleAbilityPreview({
  role,
  scenario,
  describe = false,
}: {
  role: RoleDefinition;
  scenario: ScenarioDefinition;
  describe?: boolean;
}) {
  const { t, n, prefs } = usePrefs();
  const label = (value: LocalizedText, fallback = '') =>
    value[prefs.language] || value.fa || value.en || fallback;
  return (
    <details className="role-ability-preview">
      <summary>{t('توانایی‌ها و روش اجرای نقش', 'Abilities and role actions')}</summary>
      {describe && <p>{label(role.description)}</p>}
      <p className="help-text">
        {t(
          'با انتخاب این نقش برای یک بازیکن، توانایی‌های همین نسخه به او تعلق می‌گیرد.',
          'Assigning this role to a player includes its abilities from this version.',
        )}
      </p>
      {role.abilities.length === 0 ? (
        <p>
          {t(
            'برای کارهای این نقش، متن نقش و راهنمای سناریو را دنبال کن. نتیجه‌های لازم را گرداننده ثبت می‌کند.',
            'Follow the role description and scenario guide for its actions. The moderator records any required outcomes.',
          )}
        </p>
      ) : (
        <ul className="ability-preview-list">
          {role.abilities.map((ability) => (
            <li key={ability.id}>
              <strong>{label(ability.name, ability.id)}</strong>
              <p>{label(ability.description)}</p>
              <dl>
                <div>
                  <dt>{t('زمان استفاده', 'Available during')}</dt>
                  <dd>
                    {ability.phaseIds
                      .map((id) => {
                        const phase = scenario.phases.find((entry) => entry.id === id);
                        return phase ? label(phase.name, id) : id;
                      })
                      .join(t('، ', ', '))}
                  </dd>
                </div>
                <div>
                  <dt>{t('سقف استفاده در بازی', 'Use limit per game')}</dt>
                  <dd>{ability.maxUses === null ? t('بدون سقف کلی', 'No total cap') : n(ability.maxUses)}</dd>
                </div>
                <div>
                  <dt>{t('تعداد هدف', 'Targets')}</dt>
                  <dd>
                    {n(ability.targets.min)} {t('تا', 'to')} {n(ability.targets.max)}
                  </dd>
                </div>
                <div>
                  <dt>{t('وضعیت هدف', 'Target status')}</dt>
                  <dd>
                    {ability.targets.statuses
                      .map((status) =>
                        status === 'alive'
                          ? t('زنده', 'Alive')
                          : status === 'eliminated'
                            ? t('حذف‌شده', 'Eliminated')
                            : t('غیرفعال', 'Inactive'),
                      )
                      .join(t('، ', ', '))}
                  </dd>
                </div>
                <div>
                  <dt>{t('تیم هدف', 'Target team')}</dt>
                  <dd>
                    {ability.targets.teams === null
                      ? t('هر تیم', 'Any team')
                      : ability.targets.teams
                          .map((id) => {
                            const team = scenario.teams.find((entry) => entry.id === id);
                            return team ? label(team.name, id) : id;
                          })
                          .join(t('، ', ', ')) || t('هیچ تیمی', 'No team')}
                  </dd>
                </div>
                <div>
                  <dt>{t('هدف یکسان در یک اقدام', 'Same target within one action')}</dt>
                  <dd>{ability.targets.unique ? t('ممنوع', 'Not allowed') : t('مجاز', 'Allowed')}</dd>
                </div>
                <div>
                  <dt>{t('انتخاب خود', 'Self-target')}</dt>
                  <dd>
                    {ability.targets.self === 'only'
                      ? t('فقط خود', 'Self only')
                      : ability.targets.self === 'forbidden'
                        ? t('ممنوع', 'Not allowed')
                        : t('مجاز', 'Allowed')}
                  </dd>
                </div>
                <div>
                  <dt>{t('هدف تکراری', 'Repeated target')}</dt>
                  <dd>
                    {ability.targets.repeat === 'never'
                      ? t('ممنوع', 'Never')
                      : ability.targets.repeat === 'not-consecutive'
                        ? t('در دو نوبت پشت سر هم ممنوع', 'Not on consecutive uses')
                        : t('مجاز', 'Allowed')}
                  </dd>
                </div>
                <div>
                  <dt>{t('بررسی وضعیت و تیم هدف', 'Status and team check')}</dt>
                  <dd>
                    {ability.targets.recheck === 'submission'
                      ? t('هنگام ثبت اقدام', 'When the action is recorded')
                      : ability.targets.recheck === 'resolution'
                        ? t('هنگام حل مرحله', 'When the phase resolves')
                        : t('هنگام ثبت و حل مرحله', 'When recorded and when the phase resolves')}
                  </dd>
                </div>
                <div>
                  <dt>{t('زمان مصرف استفاده', 'When a use is spent')}</dt>
                  <dd>
                    {ability.consumeOn === 'submission'
                      ? t('هنگام ثبت اقدام', 'When the action is recorded')
                      : ability.consumeOn === 'attempt'
                        ? t('هنگام تلاش برای اجرا', 'When the action is attempted')
                        : ability.consumeOn === 'success'
                          ? t('پس از اجرای موفق', 'After a successful action')
                          : t('با ثبت داوری گرداننده', 'By a moderator ruling')}
                  </dd>
                </div>
              </dl>
              {ability.effects
                .filter((effect) => effect.kind === 'manual')
                .map((effect, index) => (
                  <p key={index}>{label(effect.instruction)}</p>
                ))}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
