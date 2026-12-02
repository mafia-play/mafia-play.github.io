import { useEffect, useState } from 'react';
import { useApp } from '../app/AppProvider';
import type { DeferredEffectResult, GameState, PendingDeferredEffect } from '../domain/types';
import { Badge, Button, Field, Modal } from '../ui/components';
import { engineMessage } from '../ui/engineMessages';
import { usePrefs } from '../ui/preferences';

export function DeferredJobDescription({ game, job }: { game: GameState; job: PendingDeferredEffect }) {
  const { t, n, prefs } = usePrefs();
  const ability = game.scenario.roles
    .flatMap((role) => role.abilities)
    .find((entry) => entry.id === job.abilityId);
  const definition = ability?.effects[job.effectIndex];
  const name = (id: string) => game.players.find((player) => player.id === id)?.name || id;
  const kind = definition?.kind === 'defer' ? definition.effect.kind : null;
  const localName = (value: { fa: string; en: string } | undefined, fallback: string) =>
    value?.[prefs.language] || value?.fa || value?.en || fallback;
  const payload = definition?.kind === 'defer' ? definition.effect : null;
  const label =
    kind &&
    {
      eliminate: t('حذف', 'Eliminate'),
      revive: t('احیا', 'Revive'),
      'change-team': t('تغییر تیم', 'Change team'),
      observe: t('مشاهده خصوصی', 'Private observation'),
    }[kind];
  return (
    <span>
      {localName(ability?.name, job.abilityId)} · {t('اثر', 'Effect')} {n(job.effectIndex + 1)} ·{' '}
      {label || t('اثر معوق', 'Deferred effect')}: <bdi>{name(job.sourcePlayerId)}</bdi> {t('روی', 'on')}{' '}
      <bdi>{name(job.targetPlayerId)}</bdi> · {t('ورود به مرحله', 'Entry to phase')} {n(job.duePhaseNumber)}
      {payload?.kind === 'change-team' && (
        <>
          {' '}
          · {t('تیم مقصد', 'Destination team')}:{' '}
          {localName(game.scenario.teams.find((team) => team.id === payload.teamId)?.name, payload.teamId)}
        </>
      )}
      {payload?.kind === 'observe' && (
        <>
          {' '}
          · {t('دانسته', 'Fact')}:{' '}
          {
            { team: t('تیم', 'Team'), role: t('نقش', 'Role'), status: t('وضعیت', 'Status') }[
              payload.observation
            ]
          }
        </>
      )}
    </span>
  );
}

function DeferredJobPolicy({ game, job }: { game: GameState; job: PendingDeferredEffect }) {
  const { t, prefs, n } = usePrefs();
  const definition = game.scenario.roles
    .flatMap((role) => role.abilities)
    .find((ability) => ability.id === job.abilityId)?.effects[job.effectIndex];
  if (definition?.kind !== 'defer') return null;
  const statusNames = {
    alive: t('زنده', 'Alive'),
    eliminated: t('حذف‌شده', 'Eliminated'),
    inactive: t('غیرفعال', 'Inactive'),
  };
  const teamName = (id: string) => {
    const team = game.scenario.teams.find((entry) => entry.id === id);
    return team?.name[prefs.language] || team?.name.fa || team?.name.en || id;
  };
  return (
    <details>
      <summary>{t('شرایط اجرای این اثر', 'Execution conditions for this effect')}</summary>
      <p>
        {t('وضعیت عامل', 'Source status')}:{' '}
        {definition.sourcePolicy.statuses.map((status) => statusNames[status]).join(', ')}.{' '}
        {definition.sourcePolicy.mayAct === 'required'
          ? t('حق اقدام لازم است.', 'The right to act is required.')
          : t('حق اقدام بررسی نمی‌شود.', 'The right to act is ignored.')}
        <br />
        {definition.sourcePolicy.role === 'unchanged'
          ? t('نقش عامل باید همان زمان ثبت باشد.', 'The source role must match its captured role.')
          : t('تغییر نقش عامل مجاز است.', 'The source role may change.')}
        <br />
        {definition.sourcePolicy.team === 'unchanged'
          ? t('تیم عامل باید همان زمان ثبت باشد.', 'The source team must match its captured team.')
          : t('تغییر تیم عامل مجاز است.', 'The source team may change.')}
      </p>
      <p>
        {t('وضعیت هدف', 'Target status')}:{' '}
        {definition.targetPolicy.statuses.map((status) => statusNames[status]).join(', ')}.{' '}
        {definition.targetPolicy.mayBeTargeted === 'required'
          ? t('حق هدف‌شدن لازم است.', 'The right to be targeted is required.')
          : t('حق هدف‌شدن بررسی نمی‌شود.', 'The right to be targeted is ignored.')}
        <br />
        {t('تیم‌های مجاز هدف', 'Allowed target teams')}:{' '}
        {definition.targetPolicy.teamIds?.map(teamName).join(', ') || t('همه تیم‌ها', 'Any team')}
      </p>
      <p>
        {t('ثبت در مرحله', 'Scheduled in phase')} {n(job.scheduledPhaseNumber)}.{' '}
        {t(
          'نقض شرط عامل، لغو است؛ نقض شرط هدف، اجرای نامعتبر است.',
          'A failed source condition cancels the job; a failed target condition records an invalid execution.',
        )}
      </p>
    </details>
  );
}

function DeferredResults({
  game,
  results,
  onObservation,
}: {
  game: GameState;
  results: readonly DeferredEffectResult[];
  onObservation: (id: string) => void;
}) {
  const { t, prefs } = usePrefs();
  return (
    <ol className="stack-tight">
      {results.map((result) => (
        <li key={result.job.id}>
          <DeferredJobDescription game={game} job={result.job} />{' '}
          <Badge
            tone={result.status === 'applied' ? 'good' : result.status === 'invalid' ? 'warn' : 'neutral'}
          >
            {
              {
                applied: t('اجرا شد', 'Applied'),
                'no-op': t('بدون تغییر', 'No change'),
                cancelled: t('لغو شد', 'Cancelled'),
                invalid: t('نامعتبر', 'Invalid'),
              }[result.status]
            }
          </Badge>
          <p>{engineMessage(result.explanationKey, prefs.language)}</p>
          <DeferredJobPolicy game={game} job={result.job} />
          {result.observationId && (
            <Button variant="secondary" onClick={() => onObservation(result.observationId!)}>
              {t('نمایش خصوصی پاسخ', 'Show observation privately')}
            </Button>
          )}
        </li>
      ))}
    </ol>
  );
}

export function DeferredEffectsPanel({
  game,
  onObservation,
}: {
  game: GameState;
  onObservation: (id: string) => void;
}) {
  const app = useApp();
  const { t, n, date } = usePrefs();
  const [selected, setSelected] = useState<string[]>([]);
  const [cancellingIds, setCancellingIds] = useState<string[] | null>(null);
  const [reason, setReason] = useState('');
  const queue = game.deferredEffects ?? [];
  const resolution = game.deferredResolution;
  const editable = game.lifecycle === 'active' || game.lifecycle === 'paused';
  const available = selected.filter((id) => queue.some((job) => job.id === id));
  const stale = !!cancellingIds?.some((id) => !queue.some((job) => job.id === id));
  useEffect(() => {
    setSelected([]);
    setCancellingIds(null);
    setReason('');
  }, [game.id]);
  useEffect(() => {
    setSelected((ids) => ids.filter((id) => queue.some((job) => job.id === id)));
  }, [game.id, game.revision]);
  if (!queue.length && !resolution) return null;
  const cancel = async () => {
    if (!cancellingIds || !editable || stale || !reason.trim() || app.saving) return;
    const next = await app.command(game, {
      type: 'cancel-deferred-effects',
      deferredIds: cancellingIds,
      reason,
    });
    if (next) {
      setSelected([]);
      setCancellingIds(null);
      setReason('');
    }
  };
  return (
    <section className="panel stack" aria-label={t('اثرهای معوق خصوصی', 'Private deferred effects')}>
      <div className="section-heading">
        <h2>{t('اثرهای معوق', 'Deferred effects')}</h2>
        <Badge>
          {n(queue.length)} {t('در انتظار', 'pending')}
        </Badge>
      </div>
      <p className="help-text">
        {t(
          'این صف خصوصی است. هر اثر در موعد خود، هنگام ورود به مرحله و پیش از تصمیم‌های تازه بررسی می‌شود. هدف ثابت است؛ انتقال توانایی، صف قبلی را جابه‌جا نمی‌کند. لغو، مصرف توانایی را برنمی‌گرداند.',
          'This queue is private. Each due effect is checked on phase entry before new decisions. Recipients stay fixed; moving an ability does not move earlier jobs. Cancellation does not refund ability usage.',
        )}
      </p>
      {!editable && queue.length > 0 && (
        <p>
          {t(
            'بازی پایان‌یافته یا آرشیوشده، صف باقی‌مانده را اجرا نمی‌کند.',
            'Finished or archived games do not execute remaining jobs.',
          )}
        </p>
      )}
      {queue.length > 0 && (
        <details open>
          <summary>{t('صف انتظار و موعد اجرا', 'Pending queue and due phases')}</summary>
          <ul className="stack-tight">
            {queue.map((job) => (
              <li key={job.id}>
                <label className="check-field">
                  <input
                    type="checkbox"
                    checked={available.includes(job.id)}
                    disabled={!editable || app.saving}
                    onChange={(event) =>
                      setSelected((ids) =>
                        event.target.checked ? [...ids, job.id] : ids.filter((id) => id !== job.id),
                      )
                    }
                  />
                  <DeferredJobDescription game={game} job={job} />
                </label>
                <small>
                  {n(Math.max(0, job.duePhaseNumber - (game.phase?.number ?? job.scheduledPhaseNumber)))}{' '}
                  {t('انتقال مرحله باقی مانده', 'phase transitions remaining')}
                </small>
                <DeferredJobPolicy game={game} job={job} />
              </li>
            ))}
          </ul>
          {editable && (
            <Button
              variant="secondary"
              disabled={app.saving || !available.length}
              onClick={() => setCancellingIds([...available])}
            >
              {t('لغو اثرهای انتخاب‌شده با دلیل', 'Cancel selected effects with a reason')}
            </Button>
          )}
        </details>
      )}
      {resolution?.boundary && (
        <details>
          <summary>{t('نتیجه اثرها در ورود به این مرحله', 'Effects on entering this phase')}</summary>
          <p>{date(resolution.boundary.at)}</p>
          <DeferredResults game={game} results={resolution.boundary.effects} onObservation={onObservation} />
        </details>
      )}
      {!!resolution?.cancellations.length && (
        <details>
          <summary>{t('لغوهای ثبت‌شده در این مرحله', 'Cancellations recorded in this phase')}</summary>
          {resolution.cancellations.map((group, index) => (
            <div key={index}>
              <p>
                {date(group.at)} · <span dir="auto">{group.reason}</span>
              </p>
              <DeferredResults game={game} results={group.effects} onObservation={onObservation} />
            </div>
          ))}
        </details>
      )}
      {resolution && (
        <p className="help-text">
          {t(
            'نتیجه مرحله‌های قبلی در تاریخچه کامل بازی می‌ماند.',
            'Earlier phase results remain in the full game history.',
          )}
        </p>
      )}
      {cancellingIds && (
        <Modal title={t('لغو اثرهای معوق', 'Cancel deferred effects')} onClose={() => setCancellingIds(null)}>
          <p>
            {t(
              'اثرهای زیر از صف برداشته می‌شوند. دلیل در تاریخچه خصوصی می‌ماند و مصرف توانایی برنمی‌گردد.',
              'These effects will leave the queue. The reason stays in private history and ability usage is not refunded.',
            )}
          </p>
          <ul>
            {cancellingIds.map((id) => {
              const job = queue.find((entry) => entry.id === id);
              return (
                <li key={id}>
                  {job ? (
                    <>
                      <DeferredJobDescription game={game} job={job} />
                      <DeferredJobPolicy game={game} job={job} />
                    </>
                  ) : (
                    t('اثر دیگر در صف نیست.', 'The effect is no longer pending.')
                  )}
                </li>
              );
            })}
          </ul>
          {stale && (
            <p role="alert">
              {t(
                'صف تغییر کرده است. پنجره را ببند و انتخاب‌ها را دوباره بررسی کن؛ دلیل نوشته‌شده حفظ می‌شود.',
                'The queue changed. Close this dialog and review the selection; your reason is retained.',
              )}
            </p>
          )}
          <Field label={t('دلیل خصوصی لغو', 'Private cancellation reason')}>
            <textarea value={reason} maxLength={5000} onChange={(event) => setReason(event.target.value)} />
          </Field>
          <Button
            disabled={app.saving || !editable || stale || !reason.trim() || reason.length > 5000}
            onClick={() => void cancel()}
          >
            {t('ثبت لغو', 'Record cancellation')}
          </Button>
        </Modal>
      )}
    </section>
  );
}
