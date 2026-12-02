import type { EffectDefinition, PlayerStatus, ScenarioDefinition } from '../../domain/types';
import { Field } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';

export type DeferredEffect = Extract<EffectDefinition, { kind: 'defer' }>;

export function createDeferredEffect(): DeferredEffect {
  return {
    kind: 'defer',
    target: 'selected',
    afterTransitions: 1,
    sourcePolicy: { statuses: ['alive'], mayAct: 'required', role: 'unchanged', team: 'unchanged' },
    targetPolicy: { statuses: ['alive'], mayBeTargeted: 'required', teamIds: null },
    effect: { kind: 'eliminate' },
  };
}

function StatusChoices({
  value,
  onChange,
  label,
}: {
  value: readonly PlayerStatus[];
  onChange: (value: readonly PlayerStatus[]) => void;
  label: string;
}) {
  const { t } = usePrefs();
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="builder-choices">
        {(['alive', 'eliminated', 'inactive'] as const).map((status) => (
          <label key={status}>
            <input
              type="checkbox"
              checked={value.includes(status)}
              onChange={(event) =>
                onChange(
                  event.target.checked ? [...value, status] : value.filter((entry) => entry !== status),
                )
              }
            />
            {
              {
                alive: t('زنده', 'Alive'),
                eliminated: t('حذف‌شده', 'Eliminated'),
                inactive: t('غیرفعال', 'Inactive'),
              }[status]
            }
          </label>
        ))}
      </div>
      {!value.length && (
        <p role="alert">{t('حداقل یک وضعیت را انتخاب کنید.', 'Select at least one status.')}</p>
      )}
    </fieldset>
  );
}

export function DeferredEffectEditor({
  value,
  onChange,
  scenario,
}: {
  value: DeferredEffect;
  onChange: (value: DeferredEffect) => void;
  scenario: ScenarioDefinition;
}) {
  const { t, prefs } = usePrefs();
  const delayInvalid =
    !Number.isSafeInteger(value.afterTransitions) ||
    value.afterTransitions < 1 ||
    value.afterTransitions > 100;
  return (
    <div className="stack">
      <p className="help-text">
        {t(
          'اثر هنگام ورود به مرحله آینده و پیش از ثبت تصمیم‌های آن اجرا می‌شود. تعداد انتقال، تعداد روز یا شب نیست. هدف‌ها هنگام زمان‌بندی ثابت می‌شوند؛ مصرف موفق یعنی ثبت اثر در صف و دوباره مصرف نمی‌شود.',
          'The effect runs on entering a future phase, before its decisions are collected. Transitions are not days or nights. Recipients freeze when scheduled; success usage means queued and is not charged again.',
        )}
      </p>
      <div className="builder-grid">
        <Field label={t('گیرنده اثر معوق', 'Deferred effect recipient')}>
          <select
            value={value.target}
            onChange={(event) =>
              onChange({ ...value, target: event.target.value as DeferredEffect['target'] })
            }
          >
            <option value="selected">{t('هدف انتخابی', 'Selected target')}</option>
            <option value="actor">{t('اجراکننده', 'Actor')}</option>
          </select>
        </Field>
        <Field label={t('تعداد انتقال تا اجرا', 'Transitions before execution')}>
          <input
            type="number"
            min={1}
            max={100}
            step={1}
            value={value.afterTransitions}
            aria-invalid={delayInvalid || undefined}
            onChange={(event) => onChange({ ...value, afterTransitions: Number(event.target.value) })}
          />
          {delayInvalid && (
            <span role="alert">
              {t('یک عدد صحیح از ۱ تا ۱۰۰ لازم است.', 'Enter an integer from 1 to 100.')}
            </span>
          )}
        </Field>
        <Field label={t('اثر هنگام رسیدن موعد', 'Effect at the due boundary')}>
          <select
            value={value.effect.kind}
            onChange={(event) => {
              const kind = event.target.value;
              const effect: DeferredEffect['effect'] =
                kind === 'change-team'
                  ? { kind, teamId: scenario.teams[0]?.id ?? 'team' }
                  : kind === 'observe'
                    ? { kind, observation: 'team' }
                    : { kind: kind as 'eliminate' | 'revive' };
              onChange({ ...value, effect });
            }}
          >
            <option value="eliminate">{t('حذف', 'Eliminate')}</option>
            <option value="revive">{t('احیا', 'Revive')}</option>
            <option value="change-team">{t('تغییر تیم', 'Change team')}</option>
            <option value="observe">{t('مشاهده خصوصی', 'Private observation')}</option>
          </select>
        </Field>
        {value.effect.kind === 'change-team' && (
          <Field label={t('تیم آینده هدف', 'Target team at execution')}>
            <select
              value={value.effect.teamId}
              onChange={(event) =>
                onChange({ ...value, effect: { kind: 'change-team', teamId: event.target.value } })
              }
            >
              {scenario.teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name[prefs.language] || team.name.fa || team.name.en || team.id}
                </option>
              ))}
            </select>
          </Field>
        )}
        {value.effect.kind === 'observe' && (
          <Field label={t('دانسته هنگام اجرا', 'Observation at execution')}>
            <select
              value={value.effect.observation}
              onChange={(event) =>
                onChange({
                  ...value,
                  effect: { kind: 'observe', observation: event.target.value as 'team' | 'role' | 'status' },
                })
              }
            >
              <option value="team">{t('تیم', 'Team')}</option>
              <option value="role">{t('نقش', 'Role')}</option>
              <option value="status">{t('وضعیت', 'Status')}</option>
            </select>
          </Field>
        )}
      </div>
      <fieldset className="builder-item">
        <legend>{t('شرایط عامل در زمان اجرا', 'Source conditions at execution')}</legend>
        <StatusChoices
          label={t('وضعیت‌های مجاز عامل', 'Allowed source statuses')}
          value={value.sourcePolicy.statuses}
          onChange={(statuses) => onChange({ ...value, sourcePolicy: { ...value.sourcePolicy, statuses } })}
        />
        <label className="builder-check">
          <input
            type="checkbox"
            checked={value.sourcePolicy.mayAct === 'required'}
            onChange={(event) =>
              onChange({
                ...value,
                sourcePolicy: {
                  ...value.sourcePolicy,
                  mayAct: event.target.checked ? 'required' : 'ignored',
                },
              })
            }
          />
          {t('عامل همچنان حق اقدام داشته باشد', 'Require the source to retain the right to act')}
        </label>
        <div className="builder-grid">
          {(['role', 'team'] as const).map((field) => (
            <Field
              key={field}
              label={field === 'role' ? t('نقش عامل', 'Source role') : t('تیم عامل', 'Source team')}
            >
              <select
                value={value.sourcePolicy[field]}
                onChange={(event) =>
                  onChange({
                    ...value,
                    sourcePolicy: {
                      ...value.sourcePolicy,
                      [field]: event.target.value as 'unchanged' | 'any',
                    },
                  })
                }
              >
                <option value="unchanged">
                  {t('همان زمان زمان‌بندی باشد', 'Unchanged since scheduling')}
                </option>
                <option value="any">{t('تغییر مجاز است', 'Changes are allowed')}</option>
              </select>
            </Field>
          ))}
        </div>
      </fieldset>
      <fieldset className="builder-item">
        <legend>{t('شرایط هدف در زمان اجرا', 'Target conditions at execution')}</legend>
        <StatusChoices
          label={t('وضعیت‌های مجاز هدف هنگام اجرا', 'Allowed target statuses at execution')}
          value={value.targetPolicy.statuses}
          onChange={(statuses) => onChange({ ...value, targetPolicy: { ...value.targetPolicy, statuses } })}
        />
        <label className="builder-check">
          <input
            type="checkbox"
            checked={value.targetPolicy.mayBeTargeted === 'required'}
            onChange={(event) =>
              onChange({
                ...value,
                targetPolicy: {
                  ...value.targetPolicy,
                  mayBeTargeted: event.target.checked ? 'required' : 'ignored',
                },
              })
            }
          />
          {t('هدف همچنان حق هدف‌شدن داشته باشد', 'Require the target to retain the right to be targeted')}
        </label>
        <label className="builder-check">
          <input
            type="checkbox"
            checked={value.targetPolicy.teamIds === null}
            onChange={(event) =>
              onChange({
                ...value,
                targetPolicy: { ...value.targetPolicy, teamIds: event.target.checked ? null : [] },
              })
            }
          />
          {t('هدف در زمان اجرا از هر تیم مجاز است', 'Allow any target team at execution')}
        </label>
        {value.targetPolicy.teamIds !== null && (
          <fieldset>
            <legend>{t('تیم‌های مجاز هدف هنگام اجرا', 'Allowed target teams at execution')}</legend>
            <div className="builder-choices">
              {scenario.teams.map((team) => (
                <label key={team.id}>
                  <input
                    type="checkbox"
                    checked={value.targetPolicy.teamIds!.includes(team.id)}
                    onChange={(event) =>
                      onChange({
                        ...value,
                        targetPolicy: {
                          ...value.targetPolicy,
                          teamIds: event.target.checked
                            ? [...value.targetPolicy.teamIds!, team.id]
                            : value.targetPolicy.teamIds!.filter((id) => id !== team.id),
                        },
                      })
                    }
                  />
                  {team.name[prefs.language] || team.name.fa || team.name.en || team.id}
                </label>
              ))}
            </div>
            {!value.targetPolicy.teamIds.length && (
              <p role="alert">
                {t('حداقل یک تیم انتخاب کنید یا همه را مجاز کنید.', 'Select at least one team or allow all.')}
              </p>
            )}
          </fieldset>
        )}
      </fieldset>
      <p className="help-text">
        {t(
          'شرط نامعتبر عامل، اثر را لغو می‌کند؛ شرط نامعتبر هدف، اجرا را نامعتبر ثبت می‌کند. حفاظت، بلاک و تغییر هدف مرحله مقصد این اثر ورودی را عوض نمی‌کنند. توانایی منتقل‌شده هم صف قبلی را جابه‌جا نمی‌کند. مقادیر اولیه قانون هیچ سناریوی بیرونی نیستند.',
          'A failed source condition cancels the job; a failed target condition records an invalid execution. Destination-phase protection, blocking and redirection do not change entry effects. Moving an ability does not move its queued jobs. Defaults are not rules of an external scenario.',
        )}
      </p>
    </div>
  );
}

export function DeferredEffectSummary({ value }: { value: DeferredEffect }) {
  const { t, n } = usePrefs();
  const effect = {
    eliminate: t('حذف', 'Eliminate'),
    revive: t('احیا', 'Revive'),
    'change-team': t('تغییر تیم', 'Change team'),
    observe: t('مشاهده خصوصی', 'Private observation'),
  }[value.effect.kind];
  return (
    <p>
      {t('اثر معوق', 'Deferred effect')}: {effect} · {n(value.afterTransitions)}{' '}
      {t(
        'انتقال بعد، هنگام ورود به مرحله و پیش از تصمیم‌ها',
        'transitions later, on phase entry before decisions',
      )}
    </p>
  );
}
