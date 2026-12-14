import { useEffect, useRef, useState } from 'react';
import { useApp } from '../app/AppProvider';
import { swapAllocation } from '../app/setup';
import type { GameState } from '../domain/types';
import { Button, Field, Modal } from '../ui/components';
import { usePrefs } from '../ui/preferences';
import './allocation-correction.css';

export function AllocationCorrectionDialog({ game, onClose }: { game: GameState; onClose: () => void }) {
  const app = useApp();
  const { t, n, prefs } = usePrefs();
  const [first, setFirst] = useState(''),
    [second, setSecond] = useState(''),
    [reason, setReason] = useState(''),
    [acknowledged, setAcknowledged] = useState(false),
    [pending, setPending] = useState(false),
    [failed, setFailed] = useState(false);
  const opened = useRef({ store: app.store, session: app.session, gameId: game.id, revision: game.revision }),
    latest = useRef({ store: app.store, session: app.session, game, saving: app.saving }),
    mounted = useRef(true),
    submitting = useRef(false),
    formGeneration = useRef(0);
  const renderedGeneration = formGeneration.current;
  latest.current = { store: app.store, session: app.session, game, saving: app.saving };
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const sameScope = () =>
    opened.current.store === latest.current.store &&
    opened.current.session === latest.current.session &&
    opened.current.gameId === latest.current.game.id;
  const eligible =
    game.lifecycle === 'setup' &&
    game.allocationMethod !== 'unassigned' &&
    game.players.every((player) => player.roleId !== null) &&
    game.disclosures.some((entry) => entry.kind === 'role');
  const stale = !sameScope() || opened.current.revision !== game.revision || !eligible;
  const roleName = (roleId: string | null) => {
    const role = game.scenario.roles.find((entry) => entry.id === roleId);
    return role?.name[prefs.language] || role?.name.fa || role?.name.en || t('بدون نقش', 'Unassigned');
  };
  const players = [...game.seats]
    .sort((a, b) => a.number - b.number)
    .map((seat) => ({
      seat: seat.number,
      player: game.players.find((entry) => entry.id === seat.playerId)!,
    }));
  const firstPlayer = game.players.find((player) => player.id === first),
    secondPlayer = game.players.find((player) => player.id === second);
  const changed = Boolean(
    firstPlayer && secondPlayer && first !== second && firstPlayer.roleId !== secondPlayer.roleId,
  );
  const ready = changed && Boolean(reason.trim()) && acknowledged && !stale;
  const busy = pending || app.saving;
  const submit = async () => {
    if (
      !ready ||
      renderedGeneration !== formGeneration.current ||
      submitting.current ||
      latest.current.saving ||
      !mounted.current ||
      !sameScope() ||
      latest.current.game.revision !== opened.current.revision
    )
      return;
    submitting.current = true;
    setPending(true);
    setFailed(false);
    try {
      const updated = await app.command(game, {
        type: 'correct-allocation',
        allocation: swapAllocation(game.players, first, second),
        reason: reason.trim(),
      });
      if (!mounted.current || !sameScope()) return;
      if (
        updated &&
        updated.id === latest.current.game.id &&
        updated.revision >= latest.current.game.revision
      )
        onClose();
      else setFailed(true);
    } catch (error) {
      if (mounted.current && sameScope()) {
        app.report(error);
        setFailed(true);
      }
    } finally {
      submitting.current = false;
      if (mounted.current && sameScope()) setPending(false);
    }
  };
  return (
    <Modal title={t('اصلاح نقش‌های تقسیم‌شده', 'Correct dealt roles')} onClose={onClose}>
      {stale ? (
        <p role="alert">
          {t(
            'وضعیت بازی تغییر کرده یا دیگر قابل اصلاح نیست. این پنجره را ببند و تقسیم فعلی را بررسی کن.',
            'The game changed or is no longer eligible. Close this window and review the current deal.',
          )}
        </p>
      ) : (
        <>
          <p>
            {t(
              'پیش از شروع بازی می‌توانی خطای تخصیص را با تعویض کارت دو نفر اصلاح کنی. ترکیب نقش‌ها و صندلی‌ها حفظ می‌شود.',
              'Before starting, correct an assignment error by swapping two players’ cards. The deck and seating stay the same.',
            )}
          </p>
          <p className="allocation-correction-notice">
            {t(
              'کارت‌های قبلی و سابقه نمایش آن‌ها پاک نمی‌شوند. این اصلاح برگشت عادی ندارد؛ کارت جدید افراد تغییرکرده را دوباره خصوصی نشان بده.',
              'Earlier cards and their reveal history remain recorded. This correction cannot be undone normally; show each affected player their new card privately.',
            )}
          </p>
          <div className="form-grid">
            <Field label={t('بازیکن اول', 'First player')}>
              <select
                value={first}
                disabled={busy}
                onChange={(event) => {
                  formGeneration.current++;
                  setFirst(event.target.value);
                  if (event.target.value === second) setSecond('');
                  setAcknowledged(false);
                  setFailed(false);
                }}
              >
                <option value="">{t('انتخاب بازیکن', 'Choose a player')}</option>
                {players.map(({ seat, player }) => (
                  <option key={player.id} value={player.id}>
                    {n(seat)}. {player.name} · {roleName(player.roleId)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t('تعویض با', 'Swap with')}>
              <select
                value={second}
                disabled={busy || !first}
                onChange={(event) => {
                  formGeneration.current++;
                  setSecond(event.target.value);
                  setAcknowledged(false);
                  setFailed(false);
                }}
              >
                <option value="">{t('انتخاب بازیکن دیگر', 'Choose another player')}</option>
                {players
                  .filter(({ player }) => player.id !== first)
                  .map(({ seat, player }) => (
                    <option key={player.id} value={player.id}>
                      {n(seat)}. {player.name} · {roleName(player.roleId)}
                    </option>
                  ))}
              </select>
            </Field>
          </div>
          {changed && firstPlayer && secondPlayer && (
            <div className="allocation-correction-preview">
              <table>
                <caption>{t('بررسی تعویض', 'Review the swap')}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t('بازیکن', 'Player')}</th>
                    <th scope="col">{t('کارت فعلی', 'Current card')}</th>
                    <th scope="col">{t('کارت اصلاح‌شده', 'Corrected card')}</th>
                  </tr>
                </thead>
                <tbody>
                  {[firstPlayer, secondPlayer].map((player, index) => (
                    <tr key={player.id}>
                      <th scope="row">
                        <bdi>{player.name}</bdi>
                      </th>
                      <td>{roleName(player.roleId)}</td>
                      <td>
                        <strong>{roleName(index === 0 ? secondPlayer.roleId : firstPlayer.roleId)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {first && second && !changed && (
            <p role="status">
              {t('دو کارت با نقش متفاوت انتخاب کن.', 'Choose two cards with different roles.')}
            </p>
          )}
          <Field label={t('دلیل اصلاح، فقط برای گرداننده', 'Correction reason, moderator only')}>
            <textarea
              value={reason}
              maxLength={2000}
              disabled={busy}
              onChange={(event) => {
                formGeneration.current++;
                setReason(event.target.value);
                setAcknowledged(false);
                setFailed(false);
              }}
            />
          </Field>
          <label className="check">
            <input
              type="checkbox"
              checked={acknowledged}
              disabled={busy}
              onChange={(event) => {
                formGeneration.current++;
                setAcknowledged(event.target.checked);
              }}
            />
            {t(
              'می‌دانم کارت قبلی از حافظه بازیکنان پاک نمی‌شود و باید کارت‌های اصلاح‌شده را خصوصی نشان بدهم.',
              'I understand that earlier cards cannot be unseen and the corrected cards need a new private reveal.',
            )}
          </label>
          {failed && (
            <p role="alert">
              {t(
                'ثبت اصلاح تایید نشد. پیش از تلاش دوباره، وضعیت فعلی بازی و پیام خطا را بررسی کن.',
                'The correction was not confirmed. Review the current game and error before trying again.',
              )}
            </p>
          )}
          <div className="actions">
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              {t('انصراف', 'Cancel')}
            </Button>
            <Button icon="edit" onClick={() => void submit()} disabled={busy || !ready}>
              {pending ? t('در حال ثبت…', 'Recording…') : t('ثبت اصلاح', 'Record correction')}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
