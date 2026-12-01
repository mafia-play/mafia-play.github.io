import type { ScenarioDefinition, WinRule } from '../../domain/types';
import { usePrefs } from '../../ui/preferences';
import { Choices } from './BuilderControls';

type Selector = NonNullable<WinRule['winnerPlayers']>;

export function changeWinPlayerSelector(
  scenario: ScenarioDefinition,
  ruleId: string,
  winnerPlayers: Selector | null,
): ScenarioDefinition {
  if (!scenario.winRules.some((rule) => rule.id === ruleId)) throw new Error('UNKNOWN_WIN_RULE');
  const winRules = scenario.winRules.map((rule) => {
    if (rule.id !== ruleId) return rule;
    const { winnerPlayers: _previous, ...rest } = rule;
    return winnerPlayers ? { ...rest, winnerPlayers } : rest;
  });
  const requiredCapabilities = winnerPlayers
    ? [...new Set([...scenario.requiredCapabilities, 'individual-winners.v1'])]
    : winRules.some((rule) => 'winnerPlayers' in rule)
      ? [...scenario.requiredCapabilities]
      : scenario.requiredCapabilities.filter((capability) => capability !== 'individual-winners.v1');
  return { ...scenario, winRules, requiredCapabilities };
}

export function WinPlayerSelectorEditor({
  scenario,
  ruleId,
  onChange,
}: {
  scenario: ScenarioDefinition;
  ruleId: string;
  onChange: (scenario: ScenarioDefinition) => void;
}) {
  const { t, prefs } = usePrefs();
  const rule = scenario.winRules.find((entry) => entry.id === ruleId);
  if (!rule) return null;
  const value = rule.winnerPlayers;
  const update = (next: Selector | null) => onChange(changeWinPlayerSelector(scenario, ruleId, next));
  return (
    <fieldset className="builder-item">
      <legend>{t('برندگان فردی این شرط', 'Individual winners for this condition')}</legend>
      <label className="builder-check">
        <input
          type="checkbox"
          checked={value !== undefined}
          onChange={(event) =>
            update(event.target.checked ? { roleIds: [], teamIds: null, statuses: [] } : null)
          }
        />
        {t('انتخاب برندگان فردی با فیلتر', 'Select individual winners with filters')}
      </label>
      {value && (
        <>
          <p className="field-hint">
            {t(
              'همه بازیکنان منطبق با این فیلترها، همراه تیم‌های انتخاب‌شده برنده‌اند. نقش، تیم و وضعیت فعلی در زمان بررسی شرط ملاک است. فیلترها هم‌زمان اعمال می‌شوند؛ نبود هیچ بازیکن منطبق به داوری نیاز دارد.',
              'Every player matching these filters wins alongside the selected teams. Current role, team and status at the checkpoint apply. All filters must match; no matching player requires a ruling.',
            )}
          </p>
          <Choices
            label={t('وضعیت‌های برندگان فردی', 'Individual winner statuses')}
            options={[
              { id: 'alive', label: t('زنده', 'Alive') },
              { id: 'eliminated', label: t('حذف‌شده', 'Eliminated') },
              { id: 'inactive', label: t('غیرفعال', 'Inactive') },
            ]}
            value={value.statuses}
            onChange={(statuses) => update({ ...value, statuses: statuses as Selector['statuses'] })}
          />
          {!value.statuses.length && (
            <p role="alert">{t('حداقل یک وضعیت را انتخاب کنید.', 'Select at least one status.')}</p>
          )}
          {(['roleIds', 'teamIds'] as const).map((filter) => (
            <div key={filter}>
              <label className="builder-check">
                <input
                  type="checkbox"
                  checked={value[filter] === null}
                  onChange={(event) => update({ ...value, [filter]: event.target.checked ? null : [] })}
                />
                {filter === 'roleIds'
                  ? t('هر نقش فعلی مجاز است', 'Allow any current role')
                  : t('هر تیم فعلی مجاز است', 'Allow any current team')}
              </label>
              {value[filter] !== null && (
                <>
                  <Choices
                    label={
                      filter === 'roleIds'
                        ? t('نقش‌های برندگان فردی', 'Individual winner roles')
                        : t('تیم‌های برندگان فردی', 'Individual winner teams')
                    }
                    options={(filter === 'roleIds' ? scenario.roles : scenario.teams).map((entry) => ({
                      id: entry.id,
                      label: entry.name[prefs.language] || entry.name.fa || entry.name.en || entry.id,
                    }))}
                    value={value[filter]}
                    onChange={(selected) => update({ ...value, [filter]: selected })}
                  />
                  {!value[filter].length && (
                    <p role="alert">
                      {t(
                        'حداقل یک مورد انتخاب کنید یا همه را مجاز کنید.',
                        'Select at least one item or allow all.',
                      )}
                    </p>
                  )}
                </>
              )}
            </div>
          ))}
        </>
      )}
      {!rule.winnerTeamIds.length && !value && (
        <p role="alert">
          {t(
            'حداقل یک تیم برنده یا فیلتر برندگان فردی لازم است.',
            'Select a winning team or define individual winner filters.',
          )}
        </p>
      )}
    </fieldset>
  );
}

export function WinPlayerSelectorSummary({
  value,
  scenario,
}: {
  value: Selector;
  scenario: ScenarioDefinition;
}) {
  const { t, prefs } = usePrefs();
  const labels = (
    ids: readonly string[],
    entries: ScenarioDefinition['roles'] | ScenarioDefinition['teams'],
  ) =>
    ids
      .map((id) => {
        const entry = entries.find((item) => item.id === id);
        return entry ? entry.name[prefs.language] || entry.name.fa || entry.name.en || id : id;
      })
      .join('، ');
  return (
    <p>
      {t('فیلتر برندگان فردی', 'Individual winner filters')}:{' '}
      {value.roleIds === null ? t('هر نقش', 'Any role') : labels(value.roleIds, scenario.roles)}
      {' · '}
      {value.teamIds === null ? t('هر تیم', 'Any team') : labels(value.teamIds, scenario.teams)}
      {' · '}
      {value.statuses
        .map(
          (status) =>
            ({
              alive: t('زنده', 'Alive'),
              eliminated: t('حذف‌شده', 'Eliminated'),
              inactive: t('غیرفعال', 'Inactive'),
            })[status],
        )
        .join('، ')}
    </p>
  );
}
