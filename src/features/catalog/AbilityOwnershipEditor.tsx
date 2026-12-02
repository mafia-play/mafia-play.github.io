import type { ScenarioDefinition } from '../../domain/types';
import { usePrefs } from '../../ui/preferences';

export function changeAbilityOwnership(scenario: ScenarioDefinition, enabled: boolean): ScenarioDefinition {
  const { abilityOwnership: _prior, ...base } = scenario;
  const requiredCapabilities = scenario.requiredCapabilities.filter(
    (capability) => capability !== 'ability-ownership.v1',
  );
  return enabled
    ? {
        ...base,
        abilityOwnership: { version: 1, initial: 'role-abilities' },
        requiredCapabilities: [...requiredCapabilities, 'ability-ownership.v1'],
      }
    : { ...base, requiredCapabilities };
}

export function AbilityOwnershipEditor({
  value,
  onChange,
}: {
  value: ScenarioDefinition;
  onChange: (value: ScenarioDefinition) => void;
}) {
  const { t } = usePrefs();
  return (
    <details className="builder-section">
      <summary>{t('مالکیت مستقل توانایی‌ها', 'Independent ability ownership')}</summary>
      <div className="stack">
        <label className="check-field">
          <input
            type="checkbox"
            checked={!!value.abilityOwnership}
            onChange={(event) => onChange(changeAbilityOwnership(value, event.target.checked))}
          />
          {t(
            'انتقال صریح حق استفاده با حفظ مصرف و سابقه',
            'Explicit ability transfers with usage and history preserved',
          )}
        </label>
        <p className="help-text">
          {t(
            'در این حالت، تقسیم نقش پیش از شروع بازی، حق استفاده از توانایی‌های همان نقش را ایجاد می‌کند. پس از شروع، هویت نقش و مالکیت توانایی جدا هستند؛ تغییر نقش، حق تازه‌ای ایجاد یا حذف نمی‌کند. انتقال و ابطال با دلیل، پیش از ثبت تصمیم‌های مرحله انجام می‌شوند. مصرف، محدودیت تکرار و سابقه هدف‌ها با همان حق استفاده می‌مانند؛ صف معوق قبلی جابه‌جا نمی‌شود.',
            'In this mode, the setup allocation grants each role’s abilities. After starting, role identity and ability ownership are separate; changing a role does not create or remove grants. Reasoned transfers and revocations happen before phase decisions. Usage, repeat restrictions and target history stay with the same grant; earlier deferred jobs do not move.',
          )}
        </p>
        {!value.abilityOwnership && (
          <p>
            {t(
              'با این گزینه خاموش، همان وابستگی قبلی توانایی‌ها به نقش حفظ می‌شود.',
              'With this option off, abilities retain their existing link to roles.',
            )}
          </p>
        )}
        {value.abilityOwnership && (
          <p>
            {t(
              'این انتخاب برای نسخه سفارشی شماست و قانون انتقال هیچ سناریوی پژوهشی را تایید نمی‌کند.',
              'This is an explicit choice for your custom version and does not verify transfer rules of a researched scenario.',
            )}
          </p>
        )}
      </div>
    </details>
  );
}
