import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../app/AppProvider';
import { downloadBlob } from '../../app/utilities';
import { Button, Modal } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';
import {
  copyReviewedSetup,
  prepareSetupRecovery,
  SetupRecoveryError,
  validRecoveryCandidate,
  type SetupDraft,
  type SetupRecoveryContext,
  type SetupRecoveryDraft,
  type SetupRecoveryReview,
} from './setupRecovery';

export function SetupDraftRecovery({
  draftId,
  legacyId,
  originKey,
  draft,
  onBusyChange,
  parentBusy = false,
  isParentBusy,
}: {
  draftId: string;
  legacyId: string;
  originKey: string;
  draft: SetupRecoveryDraft;
  onBusyChange: (busy: boolean) => void;
  parentBusy?: boolean;
  isParentBusy?: () => boolean;
}) {
  const { store, session } = useApp();
  const { t, n } = usePrefs();
  const context = useMemo(
    () => (store && session ? { store, session, draftId, legacyId, originKey } : null),
    [store, session, draftId, legacyId, originKey],
  );
  const latest = useRef({ context, draft, onBusyChange, parentBusy, isParentBusy });
  latest.current = { context, draft, onBusyChange, parentBusy, isParentBusy };
  const alive = useRef(true);
  const inFlight = useRef(false);
  const [view, setView] = useState<{
    context: typeof context;
    status: 'checking' | 'missing' | 'available' | 'invalid' | 'unavailable';
    review: SetupRecoveryReview | null;
    error: string;
    busy: boolean;
    saved: 'adopted' | 'kept-edits' | null;
  }>({ context, status: 'checking', review: null, error: '', busy: false, saved: null });
  const current = (captured: SetupRecoveryContext) => alive.current && latest.current.context === captured;
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    inFlight.current = false;
    onBusyChange(false);
    setView({ context, status: 'checking', review: null, error: '', busy: false, saved: null });
    if (context)
      void context.store
        .read<unknown>(context.session, 'settings', context.legacyId)
        .then((record) => {
          if (active && current(context))
            setView((old) => ({
              ...old,
              context,
              status: !record ? 'missing' : validRecoveryCandidate(record.value) ? 'available' : 'invalid',
            }));
        })
        .catch(() => {
          if (active && current(context)) setView((old) => ({ ...old, context, status: 'unavailable' }));
        });
    return () => {
      active = false;
    };
    // Context owns this read; changing labels or callbacks does not reload private data.
  }, [context]);
  const visible = view.context === context ? view : null;
  if (!context || !visible || ['checking', 'missing'].includes(visible.status)) return null;
  const parentRunning = () => latest.current.parentBusy || latest.current.isParentBusy?.() === true;
  const parentBlocked = parentRunning();
  const message = (caught: unknown) =>
    caught instanceof SetupRecoveryError ? caught.code : 'storage-failed';
  const run = async (copy: boolean) => {
    if (inFlight.current || parentRunning() || !draft.ready || draft.conflict) return;
    const captured = context;
    inFlight.current = true;
    latest.current.onBusyChange(true);
    setView((old) => ({ ...old, busy: true, error: '', saved: null }));
    const readCurrent = () => (current(captured) && !parentRunning() ? latest.current.draft : null);
    try {
      if (!copy) {
        const review = await prepareSetupRecovery(captured, readCurrent);
        if (current(captured)) setView((old) => ({ ...old, review, status: 'available' }));
      } else if (visible.review) {
        const result = await copyReviewedSetup(captured, visible.review, readCurrent);
        if (current(captured))
          setView((old) =>
            result.status === 'saved'
              ? { ...old, review: null, saved: result.adopted ? 'adopted' : 'kept-edits' }
              : { ...old, error: result.status === 'stale' ? 'target-changed' : result.status },
          );
      }
    } catch (caught) {
      if (current(captured)) setView((old) => ({ ...old, error: message(caught) }));
    } finally {
      if (current(captured)) {
        inFlight.current = false;
        latest.current.onBusyChange(false);
        setView((old) => ({ ...old, busy: false }));
      }
    }
  };
  const downloadCurrent = () =>
    downloadBlob(
      new Blob([JSON.stringify(draft.value, null, 2)], { type: 'application/json' }),
      'mafia-play-setup-draft.json',
    );
  const reload = async () => {
    if (inFlight.current || parentRunning() || draft.pending) return;
    const captured = context;
    inFlight.current = true;
    latest.current.onBusyChange(true);
    setView((old) => ({ ...old, busy: true }));
    try {
      await draft.reload();
      if (current(captured)) setView((old) => ({ ...old, review: null, error: '', saved: null }));
    } catch {
      if (current(captured)) setView((old) => ({ ...old, error: 'storage-failed' }));
    } finally {
      if (current(captured)) {
        inFlight.current = false;
        latest.current.onBusyChange(false);
        setView((old) => ({ ...old, busy: false }));
      }
    }
  };
  const errorText =
    visible.error === 'source-changed'
      ? t(
          'نسخه قدیمی پس از پیش‌نمایش تغییر کرد. دوباره آن را بررسی کن.',
          'The older draft changed after review. Review it again.',
        )
      : ['target-changed', 'stale'].includes(visible.error)
        ? t(
            'ورودی یا نسخه ذخیره‌شده مقصد تغییر کرد. متن فعلی حفظ شد؛ پیش از کپی دوباره بررسی کن.',
            'Current input or the saved destination changed. Your input is retained; review again before copying.',
          )
        : visible.error === 'invalid-source' || visible.error === 'missing-source'
          ? t(
              'پیش‌نویس قدیمی قابل استفاده نیست. نسخه اصلی تغییر نکرده است.',
              'The older draft cannot be used. Its original record is unchanged.',
            )
          : t(
              'کپی ثبت نشد. ورودی فعلی و نسخه قدیمی حفظ شدند. خطای ذخیره را بررسی کن.',
              'The copy was not saved. Current input and the older record are retained. Review the storage problem.',
            );
  return (
    <section
      className="panel setup-draft-recovery"
      aria-label={t('بازیابی پیش‌نویس قدیمی', 'Older setup recovery')}
    >
      <h2>{t('پیش‌نویس قدیمی', 'Older setup draft')}</h2>
      <p>
        {t(
          'این پیش‌نویس قدیمی ممکن است برای بازی یا ترکیب دیگری باشد. پیش از کپی، محتوای آن را بررسی کن؛ داده خودکار وارد این فرم نمی‌شود.',
          'This older draft may belong to another game or saved composition. Review its contents before copying; it is never loaded automatically.',
        )}
      </p>
      <Button
        variant="secondary"
        disabled={visible.busy || parentBlocked || !draft.ready || draft.conflict}
        onClick={() => void run(false)}
      >
        {t('بررسی پیش‌نویس قدیمی', 'Review older setup')}
      </Button>
      {visible.status !== 'available' && (
        <p>
          {visible.status === 'invalid'
            ? t(
                'داده قدیمی با قالب آماده‌سازی سازگار نیست و بدون تغییر حفظ شده است.',
                'The older data is not a valid setup draft and has been retained unchanged.',
              )
            : t(
                'خواندن پیش‌نویس قدیمی ممکن نشد. آماده‌سازی فعلی قابل ادامه است.',
                'The older draft could not be read. You can continue the current setup.',
              )}
        </p>
      )}
      {visible.saved && (
        <p role="status">
          {visible.saved === 'adopted'
            ? t(
                'نسخه بررسی‌شده در این فرم کپی شد. پیش‌نویس قدیمی همچنان نگه‌داشته شده است.',
                'The reviewed version was copied into this form. The older draft is still retained.',
              )
            : t(
                'کپی بررسی‌شده ثبت شد؛ ویرایش جدیدتر تو در فرم حفظ شد.',
                'The reviewed copy was saved; your newer local edits were kept in the form.',
              )}
        </p>
      )}
      {visible.error && <p role="alert">{errorText}</p>}
      {!visible.review && (draft.conflict || visible.error === 'target-changed') && (
        <>
          <p>
            {t(
              'بارگذاری مقصد ذخیره‌شده، ورودی فعلی فرم را جایگزین می‌کند. اگر لازم است، اول آن را دانلود کن.',
              'Reloading the saved destination replaces current input. Download that input first if you need to keep it.',
            )}
          </p>
          <div className="actions">
            <Button variant="ghost" onClick={downloadCurrent}>
              {t('دانلود ورودی فعلی', 'Download current input')}
            </Button>
            <Button
              variant="secondary"
              disabled={visible.busy || parentBlocked || draft.pending}
              onClick={() => void reload()}
            >
              {t('جایگزینی فرم با مقصد ذخیره‌شده', 'Replace form with saved destination')}
            </Button>
          </div>
        </>
      )}
      {visible.review && (
        <Modal
          title={t('بررسی کپی پیش‌نویس', 'Review setup draft copy')}
          onClose={() => {
            if (!visible.busy) setView((old) => ({ ...old, review: null, error: '' }));
          }}
          wide
        >
          <p>
            {t(
              'مبدا این داده قدیمی قطعی نیست و ممکن است برای بازی یا ترکیب دیگری ذخیره شده باشد. فقط نسخه‌ای را که در زیر می‌بینی کپی می‌کنی؛ رکورد قدیمی حذف یا جایگزین نمی‌شود.',
              'The older data may have been saved for another game or favorite. You are copying only the reviewed version below. The older record is neither deleted nor replaced.',
            )}
          </p>
          <h3>
            {t('نسخه قدیمی بررسی‌شده', 'Reviewed older version')} · {n(visible.review.source.revision)}
          </h3>
          <DraftSummary value={visible.review.source.value} />
          <h3>{t('مقصد فعلی این فرم', 'Current destination of this form')}</h3>
          <p>
            {visible.review.destination.revision === null
              ? t('هنوز رکوردی برای مقصد ذخیره نشده است.', 'No destination record has been saved yet.')
              : `${t('نسخه ذخیره‌شده', 'Saved revision')}: ${n(visible.review.destination.revision)}`}
          </p>
          <DraftSummary value={visible.review.destination.value} />
          <p>
            {t(
              'ممکن است نسخه قدیمی پس از آخرین بررسی تغییر کند. کپی، همان نسخه بررسی‌شده است؛ ادعای انتقال هم‌زمان تازه‌ترین داده نیست.',
              'The older record can change after its final check. This copies the reviewed version and does not promise an atomic copy of the latest source.',
            )}
          </p>
          {visible.error && <p role="alert">{errorText}</p>}
          <div className="actions">
            <Button
              disabled={visible.busy || parentBlocked || draft.pending || draft.conflict}
              onClick={() => void run(true)}
            >
              {t('کپی نسخه بررسی‌شده در این فرم', 'Copy reviewed version into this setup')}
            </Button>
            <Button
              variant="secondary"
              disabled={visible.busy || parentBlocked}
              onClick={() => void run(false)}
            >
              {t('بررسی دوباره نسخه‌ها', 'Review versions again')}
            </Button>
            <Button variant="ghost" onClick={downloadCurrent}>
              {t('دانلود ورودی فعلی', 'Download current input')}
            </Button>
            {(draft.conflict || visible.error === 'target-changed') && (
              <Button
                variant="secondary"
                disabled={visible.busy || parentBlocked || draft.pending}
                onClick={() => void reload()}
              >
                {t('جایگزینی فرم با مقصد ذخیره‌شده', 'Replace form with saved destination')}
              </Button>
            )}
          </div>
          {(draft.conflict || visible.error === 'target-changed') && (
            <p>
              {t(
                'بارگذاری مقصد ذخیره‌شده، ورودی فعلی فرم را جایگزین می‌کند. اگر لازم است، اول آن را دانلود کن.',
                'Reloading the saved destination replaces current input. Download that input first if you need to keep it.',
              )}
            </p>
          )}
        </Modal>
      )}
    </section>
  );
}

function DraftSummary({ value }: { value: SetupDraft }) {
  const { t, n } = usePrefs();
  const [expanded, setExpanded] = useState(false);
  const roles = Object.entries(value.counts);
  return (
    <div>
      <p>
        <bdi>{value.name}</bdi> · <bdi>{value.scenarioKey}</bdi>
      </p>
      <p>
        {t('حالت اجرا', 'Game mode')}:{' '}
        {value.mode === 'distributor'
          ? t('تقسیم نقش', 'Role distributor')
          : value.mode === 'standard'
            ? t('ترکیب آماده', 'Scenario preset')
            : t('ترکیب شخصی', 'Custom composition')}
        . {t('روش تقسیم', 'Dealing method')}:{' '}
        {value.method === 'ordered' ? t('به ترتیب صندلی‌ها', 'In seat order') : t('تصادفی', 'Random')}.{' '}
        {n(value.players.length)} {t('بازیکن', 'players')}.
      </p>
      {value.favoriteId && (
        <p>
          {t('ترکیب ذخیره‌شده مرتبط', 'Referenced favorite')}: <bdi>{value.favoriteId}</bdi> ·{' '}
          {value.favoriteRevision === undefined || value.favoriteRevision === null
            ? t('نسخه مشخص نیست', 'Revision not recorded')
            : n(value.favoriteRevision)}
        </p>
      )}
      <details open={expanded} onToggle={(event) => setExpanded(event.currentTarget.open)}>
        <summary>{t('بازیکنان و تعداد نقش‌ها', 'Players and role counts')}</summary>
        {expanded && (
          <>
            <ol>
              {value.players.map((player, index) => (
                <li key={`${index}:${player.id}`}>
                  <bdi>{player.name}</bdi>
                </li>
              ))}
            </ol>
            <ul>
              {roles.slice(0, 500).map(([id, count]) => (
                <li key={id}>
                  <bdi>{id}</bdi>: {n(count)}
                </li>
              ))}
            </ul>
            {roles.length > 500 && (
              <p>
                {t(
                  'فهرست نمایش به ۵۰۰ نوع نقش محدود است؛ داده کامل هنگام کپی حفظ می‌شود.',
                  'This display is limited to 500 role kinds; copying retains the complete data.',
                )}
              </p>
            )}
          </>
        )}
      </details>
    </div>
  );
}
