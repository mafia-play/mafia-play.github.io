import type { PlayerInput, ScenarioDefinition } from '../../domain/types';
import { roleOrigin } from '../../domain/composition';
import { roleControlText } from '../../ui/role-origin';
import { Button, Field } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';
import type { ManualRoleAssignment } from './manualAllocation';
import type { ManualAssignmentDraft } from './manualAssignmentDraft';
import { RoleAbilityPreview } from './RoleAbilityPreview';

export function ManualAssignmentEditor({
  scenario,
  players,
  counts,
  snapshot,
  current,
  disabled,
  complete,
  onChange,
  onRestart,
  onFill,
  onReview,
}: {
  scenario: ScenarioDefinition;
  players: readonly PlayerInput[];
  counts: Readonly<Record<string, number>>;
  snapshot: ManualAssignmentDraft | undefined;
  current: boolean;
  disabled: boolean;
  complete: boolean;
  onChange: (assignments: ManualRoleAssignment[]) => void;
  onRestart: () => void;
  onFill: () => void;
  onReview?: () => void;
}) {
  const { t, n, prefs } = usePrefs();
  const selected = new Map(snapshot?.assignments.map((entry) => [entry.playerId, entry.roleId]) || []);
  const used = new Map<string, number>();
  for (const entry of snapshot?.assignments || [])
    if (entry.roleId) used.set(entry.roleId, (used.get(entry.roleId) || 0) + 1);
  const chosen = players.filter((player) => !!selected.get(player.id)).length;
  const roles = new Map(scenario.roles.map((role) => [role.id, role]));
  const roleOptions = scenario.roles.map((role) => ({
    role,
    label: roleControlText(
      role.name[prefs.language] || role.name.fa || role.name.en || role.id,
      roleOrigin(scenario, role.id),
      role.id,
      prefs.language,
    ),
  }));
  const copies = (roleId: string) => (Object.hasOwn(counts, roleId) ? counts[roleId] : 0);
  return (
    <div className="manual-assignment-editor">
      <p>
        {t(
          'این بخش فقط برای گرداننده است. برای هر نام یک نقش انتخاب کن؛ توانایی‌های همان نقش همراهش خواهد بود.',
          'This section is private to the moderator. Choose a role for each name; its abilities go with it.',
        )}
      </p>
      {!current ? (
        <div className="notice notice-warn" role="status">
          <p>
            {t(
              'سناریو، ترکیب یا فهرست بازیکنان عوض شده است. انتخاب‌های قبلی برای بررسی حفظ شده‌اند. تخصیص را مرور کن یا انتخاب تازه را شروع کن.',
              'The scenario, deck or roster changed. Earlier choices are retained for review. Review them or start new assignments.',
            )}
          </p>
          {onReview && (
            <details className="manual-choice-review">
              <summary>
                {t('مرور انتخاب‌های قبلی با قواعد فعلی', 'Review earlier choices with the current rules')}
              </summary>
              <p>
                {t(
                  'نقش هر نام و توانایی‌های نسخه فعلی را بررسی کن. تایید این فهرست، فقط همین انتخاب‌ها را نگه می‌دارد؛ جای خالی را پر نمی‌کند.',
                  'Check each name’s role and the current version’s abilities. Confirming keeps only these choices; it does not fill empty seats.',
                )}
              </p>
              <div className="manual-assignment-list">
                {players.map((player, index) => {
                  const roleId = selected.get(player.id);
                  const role = roleId ? roles.get(roleId) : undefined;
                  return (
                    <div className="manual-assignment-row" key={player.id}>
                      <strong>
                        <bdi>
                          {n(index + 1)}. {player.name}
                        </bdi>
                      </strong>
                      <p>
                        {role
                          ? roleControlText(
                              role.name[prefs.language] || role.name.fa || role.name.en || role.id,
                              roleOrigin(scenario, role.id),
                              role.id,
                              prefs.language,
                            )
                          : t('هنوز انتخاب نشده', 'Not chosen yet')}
                      </p>
                      {role && <RoleAbilityPreview role={role} scenario={scenario} describe />}
                    </div>
                  );
                })}
              </div>
              <Button disabled={disabled} onClick={onReview}>
                {t('نگه داشتن این انتخاب‌ها با قواعد فعلی', 'Keep these choices with the current rules')}
              </Button>
            </details>
          )}
          <Button variant="secondary" disabled={disabled} onClick={onRestart}>
            {t('شروع تخصیص برای ترکیب فعلی', 'Start assignments for this deck')}
          </Button>
        </div>
      ) : (
        <>
          <p role="status">
            {complete
              ? t(
                  'نقش همه بازیکنان با ترکیب انتخابی هماهنگ است.',
                  'Every player has a role and the assignments match the selected deck.',
                )
              : t(
                  `${n(chosen)} از ${n(players.length)} بازیکن نقش دارد. تعداد هر نقش باید با کارت‌های انتخابی برابر باشد.`,
                  `${chosen} of ${players.length} players have a role. Each role total must match the selected cards.`,
                )}
          </p>
          <div className="manual-assignment-list">
            {players.map((player, index) => {
              const roleId = selected.get(player.id) || '';
              const role = roles.get(roleId);
              return (
                <div className="manual-assignment-row" key={player.id}>
                  <Field label={`${n(index + 1)}. ${player.name}`}>
                    <select
                      aria-label={`${t('نقش برای', 'Role for')} ${player.name} (${t('صندلی', 'seat')} ${index + 1})`}
                      value={roleId}
                      disabled={disabled}
                      onChange={(event) => {
                        if (disabled || !current) return;
                        const next = event.target.value;
                        if (
                          next &&
                          (!roles.has(next) ||
                            copies(next) - (used.get(next) || 0) + (roleId === next ? 1 : 0) <= 0)
                        )
                          return;
                        onChange([
                          ...(snapshot?.assignments || []).filter((entry) => entry.playerId !== player.id),
                          { playerId: player.id, roleId: next || null },
                        ]);
                      }}
                    >
                      <option value="">{t('هنوز انتخاب نشده', 'Not chosen yet')}</option>
                      {roleId && !role && (
                        <option value={roleId} disabled>
                          {t('نقش نسخه قبلی', 'Role from an earlier version')}: {roleId}
                        </option>
                      )}
                      {roleOptions
                        .filter(({ role: entry }) => copies(entry.id) > 0 || entry.id === roleId)
                        .map(({ role: entry, label }) => {
                          const available =
                            copies(entry.id) - (used.get(entry.id) || 0) + (roleId === entry.id ? 1 : 0);
                          return (
                            <option key={entry.id} value={entry.id} disabled={available <= 0}>
                              {label} · {n(Math.max(0, available))} {t('کارت قابل انتخاب', 'available')}
                            </option>
                          );
                        })}
                    </select>
                  </Field>
                  {role && <RoleAbilityPreview role={role} scenario={scenario} describe />}
                </div>
              );
            })}
          </div>
          <div className="actions">
            <Button variant="secondary" disabled={disabled || complete} onClick={onFill}>
              {t('تکمیل جای خالی با کارت‌های باقی‌مانده', 'Fill empty seats from remaining cards')}
            </Button>
            <Button variant="ghost" disabled={disabled || !snapshot?.assignments.length} onClick={onRestart}>
              {t('شروع دوباره انتخاب نقش‌ها', 'Start role choices again')}
            </Button>
          </div>
          <p className="help-text">
            {t(
              'برای جابه‌جا کردن یک نقش، اول انتخاب آن را برای دارنده فعلی پاک کن. تکمیل جای خالی، انتخاب‌های قبلی را تغییر نمی‌دهد.',
              'To move a role, clear it from its current holder first. Filling empty seats keeps your existing choices.',
            )}
          </p>
        </>
      )}
    </div>
  );
}
