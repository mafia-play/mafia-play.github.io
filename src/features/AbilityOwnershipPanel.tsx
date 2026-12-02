import { useEffect, useState } from 'react';
import { useApp } from '../app/AppProvider';
import { usesAbilityOwnership } from '../domain';
import type { AbilityGrant, AbilityResource, GameState } from '../domain/types';
import { Badge, Button, Field, Modal } from '../ui/components';
import { usePrefs } from '../ui/preferences';

type Selection = { kind: 'transfer' | 'revoke'; grant: AbilityGrant; resource: AbilityResource };

export function AbilityOwnershipPanel({ game }: { game: GameState }) {
  const app = useApp();
  const { t, n, prefs } = usePrefs();
  const [selection, setSelection] = useState<Selection | null>(null);
  const [recipient, setRecipient] = useState('');
  const [reason, setReason] = useState('');
  useEffect(() => {
    setSelection(null);
    setReason('');
  }, [game.id]);
  const grants = game.abilityOwnership?.grants ?? [];
  if (!usesAbilityOwnership(game) && !grants.length) return null;
  const capabilities = game.scenario.requiredCapabilities.includes('ability-ownership.v1');
  const intake =
    capabilities &&
    ['active', 'paused'].includes(game.lifecycle) &&
    !!game.phase &&
    !game.phase.resolved &&
    !game.intents.length &&
    !game.phaseResolution &&
    !(game.voting && game.voting.closedAt === null);
  const abilities = new Map(
    game.scenario.roles.flatMap((role) => role.abilities).map((ability) => [ability.id, ability]),
  );
  const players = new Map(game.players.map((player) => [player.id, player]));
  const resources = new Map(
    game.resources
      .filter((resource) => resource.abilityGrantId)
      .map((resource) => [resource.abilityGrantId!, resource]),
  );
  const ownersByAbility = new Map<string, Set<string>>();
  for (const grant of grants) {
    if (grant.state !== 'active') continue;
    if (!ownersByAbility.has(grant.abilityId)) ownersByAbility.set(grant.abilityId, new Set());
    ownersByAbility.get(grant.abilityId)!.add(grant.ownerPlayerId);
  }
  const localName = (value: { fa: string; en: string } | undefined, fallback: string) =>
    value?.[prefs.language] || value?.fa || value?.en || fallback;
  const abilityName = (id: string) => localName(abilities.get(id)?.name, id);
  const playerName = (id: string) => players.get(id)?.name || id;
  const resourceOf = (grant: AbilityGrant) => {
    const resource = resources.get(grant.id);
    return resource?.playerId === grant.ownerPlayerId && resource.abilityId === grant.abilityId
      ? resource
      : undefined;
  };
  const currentGrant = selection ? grants.find((grant) => grant.id === selection.grant.id) : undefined;
  const currentResource = currentGrant ? resourceOf(currentGrant) : undefined;
  const stale =
    !!selection &&
    (!currentGrant ||
      currentGrant.ownerPlayerId !== selection.grant.ownerPlayerId ||
      currentGrant.updatedSequence !== selection.grant.updatedSequence ||
      currentGrant.state !== 'active' ||
      !currentResource ||
      currentResource.uses !== selection.resource.uses ||
      JSON.stringify(currentResource.targetHistory) !== JSON.stringify(selection.resource.targetHistory));
  const eligible = selection
    ? game.players.filter(
        (player) =>
          player.id !== selection.grant.ownerPlayerId &&
          !ownersByAbility.get(selection.grant.abilityId)?.has(player.id),
      )
    : [];
  const begin = (grant: AbilityGrant, kind: Selection['kind']) => {
    const resource = resourceOf(grant);
    if (!resource) return;
    setSelection({ kind, grant, resource });
    setRecipient(
      game.players.find(
        (player) =>
          player.id !== grant.ownerPlayerId && !ownersByAbility.get(grant.abilityId)?.has(player.id),
      )?.id ?? '',
    );
  };
  const invalid =
    !selection ||
    !intake ||
    app.saving ||
    stale ||
    !reason.trim() ||
    reason.length > 5000 ||
    (selection.kind === 'transfer' && !eligible.some((player) => player.id === recipient));
  const save = async () => {
    if (!selection || invalid) return;
    const next = await app.command(
      game,
      selection.kind === 'transfer'
        ? {
            type: 'transfer-ability',
            abilityGrantId: selection.grant.id,
            fromPlayerId: selection.grant.ownerPlayerId,
            toPlayerId: recipient,
            reason,
          }
        : {
            type: 'revoke-ability',
            abilityGrantId: selection.grant.id,
            ownerPlayerId: selection.grant.ownerPlayerId,
            reason,
          },
    );
    if (next) {
      setSelection(null);
      setReason('');
    }
  };
  const description = (grant: AbilityGrant) => (
    <span>
      {abilityName(grant.abilityId)} · <bdi>{playerName(grant.ownerPlayerId)}</bdi> ·{' '}
      {t('تخصیص', 'Allocation')} {n(grant.createdSequence)} · {t('دارنده اولیه', 'Initial owner')}:{' '}
      <bdi>{playerName(grant.initialOwnerPlayerId)}</bdi> · {t('توانایی شماره', 'Ability number')}{' '}
      {n(
        (game.scenario.roles
          .find((role) => role.id === grant.sourceRoleId)
          ?.abilities.findIndex((ability) => ability.id === grant.abilityId) ?? -1) + 1,
      )}
    </span>
  );
  const renderGrants = (values: readonly AbilityGrant[]) => (
    <ul className="stack-tight">
      {values.map((grant) => {
        const resource = resourceOf(grant),
          ability = abilities.get(grant.abilityId);
        return (
          <li key={grant.id}>
            {description(grant)}{' '}
            <Badge>{grant.state === 'active' ? t('فعال', 'Active') : t('باطل‌شده', 'Revoked')}</Badge>
            <p>
              {t('مصرف ثبت‌شده', 'Recorded uses')}: {n(resource?.uses ?? 0)} /{' '}
              {ability?.maxUses === null ? t('بدون سقف', 'Unlimited') : n(ability?.maxUses ?? 0)}
            </p>
            {!!resource?.targetHistory.length && (
              <details>
                <summary>
                  {t('سابقه هدف‌های همین توانایی', 'Target history for this grant')} ·{' '}
                  {n(resource.targetHistory.length)}
                </summary>
                <ol>
                  {resource.targetHistory.map((entry, index) => (
                    <li key={index}>
                      {entry.playerIds.map(playerName).join('، ') || t('بدون هدف', 'No target')}
                    </li>
                  ))}
                </ol>
              </details>
            )}
            {grant.state === 'active' && (
              <div className="actions">
                <Button
                  variant="secondary"
                  disabled={
                    !intake ||
                    app.saving ||
                    !resource ||
                    (ownersByAbility.get(grant.abilityId)?.size ?? 0) >= players.size
                  }
                  onClick={() => begin(grant, 'transfer')}
                >
                  {t('انتقال توانایی', 'Transfer ability')}
                </Button>
                <Button
                  variant="ghost"
                  disabled={!intake || app.saving || !resource}
                  onClick={() => begin(grant, 'revoke')}
                >
                  {t('ابطال حق استفاده', 'Revoke ability grant')}
                </Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
  return (
    <section className="panel stack" aria-label={t('مالکیت خصوصی توانایی‌ها', 'Private ability ownership')}>
      <div className="section-heading">
        <h2>{t('مالکیت توانایی‌ها', 'Ability ownership')}</h2>
        <Badge>
          {n(grants.filter((grant) => grant.state === 'active').length)} {t('فعال', 'active')}
        </Badge>
      </div>
      <p className="help-text">
        {t(
          'هویت نقش و حق استفاده جدا هستند. انتقال، همان حق استفاده را با مصرف و سابقه هدف‌ها جابه‌جا می‌کند؛ صف معوق قبلی به عامل اولیه وابسته می‌ماند. ابطال، سابقه را نگه می‌دارد و حق تازه‌ای ایجاد نمی‌کند.',
          'Role identity and ability ownership are separate. Transfer moves the same grant with its usage and target history; earlier deferred jobs remain bound to their original source. Revocation retains history and does not create a replacement grant.',
        )}
      </p>
      {!intake && (
        <p>
          {t(
            'انتقال و ابطال فقط در بازی فعال یا متوقف، پیش از تصمیم‌های مرحله و رای‌گیری باز، در دسترس‌اند. مرحله حل‌شده باید ابتدا به مرحله بعد برود.',
            'Transfer and revocation are available in active or paused games before phase decisions or an open ballot. A resolved phase must advance first.',
          )}
        </p>
      )}
      {!capabilities && (
        <p role="alert">
          {t(
            'نسخه سناریوی بازی، قرارداد انتقال توانایی را اعلام نکرده است.',
            'This game’s scenario version does not declare ability transfers.',
          )}
        </p>
      )}
      {!grants.length && (
        <p>
          {t(
            'حق استفاده‌ای تخصیص داده نشده است. تخصیص کامل نقش‌ها پیش از شروع، توانایی‌های اولیه را تعیین می‌کند.',
            'No grants have been allocated. A full setup role allocation determines the initial abilities.',
          )}
        </p>
      )}
      {!!grants.length && (
        <details>
          <summary>{t('توانایی‌های فعلی بازیکنان', 'Players’ current ability grants')}</summary>
          {renderGrants(grants.filter((grant) => grant.state === 'active'))}
        </details>
      )}
      {grants.some((grant) => grant.state === 'revoked') && (
        <details>
          <summary>{t('حق‌های باطل‌شده و سابقه آن‌ها', 'Revoked grants and their history')}</summary>
          {renderGrants(grants.filter((grant) => grant.state === 'revoked'))}
        </details>
      )}
      {selection && (
        <Modal
          title={
            selection.kind === 'transfer'
              ? t('انتقال توانایی', 'Transfer ability')
              : t('ابطال حق استفاده', 'Revoke ability grant')
          }
          onClose={() => setSelection(null)}
        >
          <p>{description(selection.grant)}</p>
          <p>
            {t('مصرف ثبت‌شده', 'Recorded uses')}: {n(selection.resource.uses)} ·{' '}
            {n(selection.resource.targetHistory.length)} {t('انتخاب پیشین هدف', 'previous target selections')}
          </p>
          {stale && (
            <p role="alert">
              {t(
                'مالکیت یا مصرف توانایی تغییر کرده است. پنجره را ببند و وضعیت تازه را بررسی کن؛ دلیل حفظ می‌شود.',
                'Ability ownership or usage changed. Close this dialog and review the current state; your reason is retained.',
              )}
            </p>
          )}
          {selection.kind === 'transfer' && (
            <Field label={t('گیرنده توانایی', 'Ability recipient')}>
              <select value={recipient} onChange={(event) => setRecipient(event.target.value)}>
                {eligible.map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {selection.kind === 'revoke' && (
            <p>
              {t(
                'این حق استفاده دوباره فعال نمی‌شود؛ بازگردانی پیش از افشا طبق قواعد تاریخچه ممکن است.',
                'This grant cannot be reactivated; undisclosed Undo remains subject to the history rules.',
              )}
            </p>
          )}
          <Field label={t('دلیل خصوصی تغییر توانایی', 'Private ability change reason')}>
            <textarea value={reason} maxLength={5000} onChange={(event) => setReason(event.target.value)} />
          </Field>
          <Button disabled={invalid} onClick={() => void save()}>
            {t('ثبت تغییر مالکیت توانایی', 'Record ability ownership change')}
          </Button>
        </Modal>
      )}
    </section>
  );
}
