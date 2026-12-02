import { useEffect, useState } from 'react';
import { useApp } from '../app/AppProvider';
import type { GameCommand, GameState, ItemLot } from '../domain/types';
import { Badge, Button, Field, Modal } from '../ui/components';
import { engineMessage } from '../ui/engineMessages';
import { usePrefs } from '../ui/preferences';

type Operation = { kind: 'create' } | { kind: 'transfer' | 'consume' | 'revoke'; lot: ItemLot };

export function ItemInventoryPanel({ game }: { game: GameState }) {
  const app = useApp();
  const { t, n, prefs } = usePrefs();
  const registry = game.scenario.items;
  const lots = game.inventory?.lots ?? [];
  const editable =
    ['active', 'paused'].includes(game.lifecycle) &&
    !!registry &&
    game.scenario.requiredCapabilities.includes('item-ownership.v1');
  const [operation, setOperation] = useState<Operation | null>(null);
  const [itemId, setItemId] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  useEffect(() => {
    setOperation(null);
    setReason('');
  }, [game.id]);
  if (!registry && !lots.length) return null;
  const localName = (value: { fa: string; en: string } | undefined, fallback: string) =>
    value?.[prefs.language] || value?.fa || value?.en || fallback;
  const itemName = (id: string) => localName(registry?.definitions.find((item) => item.id === id)?.name, id);
  const playerName = (id: string) => game.players.find((player) => player.id === id)?.name || id;
  const titles = {
    create: t('ثبت موجودی تازه', 'Create an item lot'),
    transfer: t('انتقال موجودی آیتم', 'Transfer an item lot'),
    consume: t('ثبت مصرف آیتم', 'Record item consumption'),
    revoke: t('ابطال موجودی آیتم', 'Revoke an item lot'),
  };
  const begin = (next: Operation) => {
    setOperation(next);
    setQuantity(1);
    setPlayerId(
      next.kind === 'create'
        ? (game.players[0]?.id ?? '')
        : (game.players.find((player) => player.id !== next.lot.ownerPlayerId)?.id ?? ''),
    );
    setItemId(registry?.definitions[0]?.id ?? '');
  };
  const original = operation && operation.kind !== 'create' ? operation.lot : null;
  const current = original ? lots.find((lot) => lot.id === original.id) : null;
  const stale =
    !!original &&
    (!current ||
      current.updatedSequence !== original.updatedSequence ||
      current.ownerPlayerId !== original.ownerPlayerId ||
      current.quantity !== original.quantity ||
      current.state !== 'held');
  const quantityInvalid =
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > (operation?.kind === 'consume' ? (original?.quantity ?? 0) : 10000);
  const needsQuantity = operation?.kind === 'create' || operation?.kind === 'consume';
  const needsPlayer = operation?.kind === 'create' || operation?.kind === 'transfer';
  const invalid =
    !editable ||
    stale ||
    app.saving ||
    !reason.trim() ||
    reason.length > 5000 ||
    (needsQuantity && quantityInvalid) ||
    (needsPlayer && !game.players.some((player) => player.id === playerId)) ||
    (operation?.kind === 'create' &&
      (!registry?.definitions.some((item) => item.id === itemId) || lots.length >= 1000)) ||
    (operation?.kind === 'transfer' && playerId === original?.ownerPlayerId);
  const save = async () => {
    if (!operation || invalid) return;
    let command: GameCommand;
    if (operation.kind === 'create')
      command = { type: 'create-item', itemId, ownerPlayerId: playerId, quantity, reason };
    else if (operation.kind === 'transfer')
      command = {
        type: 'transfer-item',
        itemInstanceId: operation.lot.id,
        fromPlayerId: operation.lot.ownerPlayerId,
        toPlayerId: playerId,
        reason,
      };
    else if (operation.kind === 'consume')
      command = {
        type: 'consume-item',
        itemInstanceId: operation.lot.id,
        ownerPlayerId: operation.lot.ownerPlayerId,
        quantity,
        reason,
      };
    else
      command = {
        type: 'revoke-item',
        itemInstanceId: operation.lot.id,
        ownerPlayerId: operation.lot.ownerPlayerId,
        reason,
      };
    if (await app.command(game, command)) {
      setOperation(null);
      setReason('');
    }
  };
  const lotDescription = (lot: ItemLot) => (
    <span>
      {itemName(lot.itemId)} · <bdi>{playerName(lot.ownerPlayerId)}</bdi> · {t('باقی‌مانده', 'Remaining')}:{' '}
      {n(lot.quantity)} / {n(lot.createdQuantity)} · {t('ثبت', 'Entry')} {n(lot.createdSequence)}
    </span>
  );
  const renderLots = (values: readonly ItemLot[]) => (
    <ul className="stack-tight">
      {values.map((lot) => (
        <li key={lot.id}>
          {lotDescription(lot)}{' '}
          <Badge>
            {
              {
                held: t('در اختیار', 'Held'),
                consumed: t('مصرف‌شده', 'Consumed'),
                revoked: t('باطل‌شده', 'Revoked'),
              }[lot.state]
            }
          </Badge>
          {lot.state === 'held' && editable && (
            <div className="actions">
              <Button
                variant="secondary"
                disabled={app.saving || game.players.length < 2}
                onClick={() => begin({ kind: 'transfer', lot })}
              >
                {t('انتقال', 'Transfer')}
              </Button>
              <Button
                variant="secondary"
                disabled={app.saving}
                onClick={() => begin({ kind: 'consume', lot })}
              >
                {t('مصرف', 'Consume')}
              </Button>
              <Button variant="ghost" disabled={app.saving} onClick={() => begin({ kind: 'revoke', lot })}>
                {t('ابطال', 'Revoke')}
              </Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <section className="panel stack" aria-label={t('موجودی خصوصی آیتم‌ها', 'Private item inventory')}>
      <div className="section-heading">
        <h2>{t('موجودی آیتم‌ها', 'Item inventory')}</h2>
        <Badge>
          {n(lots.filter((lot) => lot.state === 'held').length)} {t('در اختیار', 'held')}
        </Badge>
      </div>
      <p className="help-text">
        {t(
          'موجودی و دلیل تغییرها فقط برای گرداننده است. انتقال، کل مقدار باقی‌مانده همان ثبت را جابه‌جا می‌کند. آیتم به‌تنهایی توانایی نمی‌دهد؛ حذف یا تغییر نقش، موجودی را خودکار تغییر نمی‌دهد.',
          'Inventory and change reasons are for the moderator. A transfer moves the whole remainder of one lot. Items do not grant abilities by themselves; elimination or role changes do not change inventory automatically.',
        )}
      </p>
      {registry && !game.scenario.requiredCapabilities.includes('item-ownership.v1') && (
        <p role="alert">{engineMessage('ITEM_CAPABILITY_REQUIRED', prefs.language)}</p>
      )}
      {game.lifecycle === 'setup' && (
        <p>
          {t(
            'ثبت و انتقال موجودی پس از شروع بازی در دسترس است.',
            'Create or transfer inventory after starting the game.',
          )}
        </p>
      )}
      {editable && (
        <Button
          variant="secondary"
          disabled={app.saving || !registry?.definitions.length || lots.length >= 1000}
          onClick={() => begin({ kind: 'create' })}
        >
          {t('ثبت موجودی تازه', 'Create an item lot')}
        </Button>
      )}
      {!registry?.definitions.length && (
        <p>
          {t(
            'برای ثبت موجودی، نوع آیتم باید در نسخه سناریوی همین بازی تعریف شده باشد.',
            'An item type must be defined in this game’s pinned scenario version before creating a lot.',
          )}
        </p>
      )}
      {lots.length >= 1000 && (
        <p role="alert">
          {t(
            'سقف ۱۰۰۰ ثبت شامل مصرف‌شده و باطل‌شده پر شده است.',
            'The 1000-entry limit includes consumed and revoked lots.',
          )}
        </p>
      )}
      {!!lots.length && (
        <details>
          <summary>{t('موجودی در اختیار بازیکنان', 'Lots held by players')}</summary>
          {renderLots(lots.filter((lot) => lot.state === 'held'))}
        </details>
      )}
      {lots.some((lot) => lot.state !== 'held') && (
        <details>
          <summary>{t('ثبت‌های مصرف‌شده و باطل‌شده', 'Consumed and revoked entries')}</summary>
          {renderLots(lots.filter((lot) => lot.state !== 'held'))}
        </details>
      )}
      {operation && (
        <Modal title={titles[operation.kind]} onClose={() => setOperation(null)}>
          {original && <p>{lotDescription(original)}</p>}
          {operation.kind === 'transfer' && (
            <p>
              {t(
                'کل باقی‌مانده منتقل می‌شود؛ ثبت تازه یا مصرف دوباره ساخته نمی‌شود.',
                'The whole remainder moves; this creates no new lot or additional consumption.',
              )}
            </p>
          )}
          {operation.kind === 'revoke' && (
            <p>
              {t(
                'این ثبت با مقدار باقی‌مانده نگه داشته می‌شود و دیگر قابل مصرف یا انتقال نیست.',
                'This entry retains its remaining amount and can no longer be consumed or transferred.',
              )}
            </p>
          )}
          {stale && (
            <p role="alert">
              {t(
                'موجودی تغییر کرده است. پنجره را ببند و ثبت فعلی را دوباره بررسی کن؛ دلیل حفظ می‌شود.',
                'The lot changed. Close this dialog and review the current entry; your reason is retained.',
              )}
            </p>
          )}
          {operation.kind === 'create' && (
            <Field label={t('نوع آیتم', 'Item type')}>
              <select value={itemId} onChange={(event) => setItemId(event.target.value)}>
                {registry?.definitions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {localName(item.name, item.id)}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {needsPlayer && (
            <Field
              label={
                operation.kind === 'create'
                  ? t('دارنده اولیه', 'Initial owner')
                  : t('گیرنده موجودی', 'Recipient')
              }
            >
              <select value={playerId} onChange={(event) => setPlayerId(event.target.value)}>
                {game.players
                  .filter((player) => operation.kind !== 'transfer' || player.id !== original?.ownerPlayerId)
                  .map((player) => (
                    <option key={player.id} value={player.id}>
                      {player.name}
                    </option>
                  ))}
              </select>
            </Field>
          )}
          {needsQuantity && (
            <Field label={t('مقدار', 'Quantity')}>
              <input
                type="number"
                min={1}
                max={operation.kind === 'consume' ? original?.quantity : 10000}
                step={1}
                value={quantity}
                aria-invalid={quantityInvalid || undefined}
                onChange={(event) => setQuantity(Number(event.target.value))}
              />
              {quantityInvalid && (
                <span role="alert">
                  {t(
                    'مقدار باید عدد صحیح مثبت و در محدوده باشد.',
                    'Enter a positive integer within the available range.',
                  )}
                </span>
              )}
            </Field>
          )}
          <Field label={t('دلیل خصوصی تغییر موجودی', 'Private inventory reason')}>
            <textarea value={reason} maxLength={5000} onChange={(event) => setReason(event.target.value)} />
          </Field>
          <Button disabled={invalid} onClick={() => void save()}>
            {t('ثبت تغییر موجودی', 'Record inventory change')}
          </Button>
        </Modal>
      )}
    </section>
  );
}
