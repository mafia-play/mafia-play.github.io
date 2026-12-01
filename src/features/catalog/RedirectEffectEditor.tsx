import type { EffectDefinition, PlayerBinding, ScenarioDefinition } from '../../domain/types';
import { Field } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';

type RedirectEffect = Extract<EffectDefinition, { kind: 'redirect' }>;

function BindingEditor({
  value,
  onChange,
  label,
  minimumTargets,
}: {
  value: PlayerBinding;
  onChange: (value: PlayerBinding) => void;
  label: string;
  minimumTargets: number;
}) {
  const { t, n } = usePrefs();
  const invalid =
    value.kind === 'selected' &&
    (!Number.isSafeInteger(value.index) || value.index < 0 || value.index >= minimumTargets);
  return (
    <fieldset className="builder-item">
      <legend>{label}</legend>
      <Field label={t('بازیکن مربوط', 'Player binding')}>
        <select
          value={value.kind}
          onChange={(event) =>
            onChange(event.target.value === 'actor' ? { kind: 'actor' } : { kind: 'selected', index: 0 })
          }
        >
          <option value="actor">{t('اجراکننده توانایی', 'Ability actor')}</option>
          <option value="selected">{t('هدف بر اساس جای انتخاب', 'Selected target position')}</option>
        </select>
      </Field>
      {value.kind === 'selected' && (
        <Field label={t('جای هدف در انتخاب مرتب', 'Position in the ordered selection')}>
          <input
            type="number"
            min={1}
            max={Math.max(1, minimumTargets)}
            step={1}
            value={value.index + 1}
            aria-invalid={invalid || undefined}
            onChange={(event) => onChange({ kind: 'selected', index: Number(event.target.value) - 1 })}
          />
          <span className="help-text">
            {t(
              `حداقل تعداد هدف این توانایی ${n(minimumTargets)} است. جای انتخاب باید در این حداقل تضمین شده باشد.`,
              `This ability requires at least ${n(minimumTargets)} targets. The selected position must be guaranteed by that minimum.`,
            )}
          </span>
          {invalid && (
            <span role="alert">
              {t(
                'جای انتخاب را اصلاح کنید یا حداقل تعداد هدف توانایی را افزایش دهید.',
                'Correct the position or increase the ability’s minimum target count.',
              )}
            </span>
          )}
        </Field>
      )}
    </fieldset>
  );
}

export function RedirectEffectEditor({
  value,
  onChange,
  scenario,
  minimumTargets,
}: {
  value: RedirectEffect;
  onChange: (value: RedirectEffect) => void;
  scenario: ScenarioDefinition;
  minimumTargets: number;
}) {
  const { t, prefs } = usePrefs();
  return (
    <div className="stack">
      <p className="help-text">
        {t(
          'این نگاشت، هدف‌های انتخابی تصمیم‌های بعدی همین مرحله را عوض می‌کند. اثرهای مستقیم روی اجراکننده ثابت می‌مانند. توانایی دارای نگاشت تغییر هدف، خودش تغییر هدف نمی‌گیرد.',
          'This mapping changes selected targets of later intents in this phase. Actor effects stay on the actor. An ability that installs a redirect is itself exempt from redirection.',
        )}
      </p>
      <div className="builder-grid">
        <BindingEditor
          label={t('مبدا تغییر هدف', 'Redirect from')}
          value={value.from}
          onChange={(from) => onChange({ ...value, from })}
          minimumTargets={minimumTargets}
        />
        <BindingEditor
          label={t('مقصد تغییر هدف', 'Redirect to')}
          value={value.to}
          onChange={(to) => onChange({ ...value, to })}
          minimumTargets={minimumTargets}
        />
        <Field label={t('دامنه توانایی‌های تغییر هدف', 'Redirect ability scope')}>
          <select
            value={value.abilityIds === null ? 'all' : 'selected'}
            onChange={(event) => onChange({ ...value, abilityIds: event.target.value === 'all' ? null : [] })}
          >
            <option value="all">{t('تمام توانایی‌ها', 'All abilities')}</option>
            <option value="selected">{t('توانایی‌های مشخص', 'Selected abilities')}</option>
          </select>
        </Field>
        <Field label={t('ظرفیت نگاشت', 'Redirect capacity')}>
          <select
            value={value.limit}
            onChange={(event) => onChange({ ...value, limit: event.target.value as RedirectEffect['limit'] })}
          >
            <option value="one-intent">{t('یک تصمیم کامل', 'One complete intent')}</option>
            <option value="all-intents">{t('همه تصمیم‌های بعدی', 'All later intents')}</option>
          </select>
        </Field>
        <Field label={t('زنجیره تغییر هدف', 'Redirect chaining')}>
          <select
            value={value.chaining}
            onChange={(event) =>
              onChange({ ...value, chaining: event.target.value as RedirectEffect['chaining'] })
            }
          >
            <option value="single-hop">{t('پس از این نگاشت متوقف شود', 'Stop after this mapping')}</option>
            <option value="follow">
              {t('نگاشت مقصد را هم دنبال کند', 'Follow mappings at the destination')}
            </option>
          </select>
        </Field>
      </div>
      {value.abilityIds !== null && (
        <>
          <fieldset>
            <legend>{t('توانایی‌های مشمول نگاشت', 'Abilities covered by this redirect')}</legend>
            <div className="builder-choices">
              {scenario.roles.flatMap((role) =>
                role.abilities.map((ability) => (
                  <label key={ability.id}>
                    <input
                      type="checkbox"
                      checked={value.abilityIds!.includes(ability.id)}
                      onChange={(event) =>
                        onChange({
                          ...value,
                          abilityIds: event.target.checked
                            ? [...value.abilityIds!, ability.id]
                            : value.abilityIds!.filter((id) => id !== ability.id),
                        })
                      }
                    />
                    {role.name[prefs.language]}: {ability.name[prefs.language]}
                  </label>
                )),
              )}
            </div>
          </fieldset>
          {!value.abilityIds.length && (
            <p role="alert">
              {t(
                'حداقل یک توانایی انتخاب کنید یا همه را مجاز کنید.',
                'Select at least one ability or allow all.',
              )}
            </p>
          )}
        </>
      )}
      <p className="help-text">
        {t(
          'قدیمی‌ترین نگاشت منطبق اول اجرا می‌شود و تا پایان مرحله باقی می‌ماند، حتی اگر سازنده بمیرد. ظرفیت یک تصمیم، همه جایگاه‌های همان تصمیم را پوشش می‌دهد؛ مقصد نامعتبر هم آن ظرفیت را مصرف می‌کند. مقصد باید محدودیت‌های توانایی اصلی را رعایت کند. چرخه به داوری می‌رسد و هیچ نتیجه جزئی ثبت نمی‌شود.',
          'The earliest matching mapping applies first and lasts until the phase ends, even after its creator dies. One-intent capacity covers every slot of that intent and is spent even if its destination is invalid. Destinations must satisfy the original ability’s restrictions. A cycle requires a ruling with no partial result committed.',
        )}
      </p>
    </div>
  );
}
