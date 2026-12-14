import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useApp } from '../app/AppProvider';
import { projectPrivateRole, projectPrivateObservation } from '../domain';
import type { GameState, PrivateRoleView, PrivateObservationView } from '../domain/types';
import { Button, Modal } from '../ui/components';
import { Icon } from '../ui/Icons';
import { RoleGlyph } from '../ui/RoleGlyph';
import { usePrefs } from '../ui/preferences';
import { roleOriginCaption } from '../ui/role-origin';

export function PrivateCards({ game, onClose }: { game: GameState; onClose: () => void }) {
  const { command, saving } = useApp();
  const { t, n, prefs } = usePrefs();
  const [index, setIndex] = useState(0),
    [card, setCard] = useState<PrivateRoleView | null>(null);
  const generation = useRef(0),
    mounted = useRef(true);
  const latestGame = useRef(game);
  const revealedAt = useRef<{ gameId: string; revision: number } | null>(null);
  latestGame.current = game;
  const visibleCard =
    revealedAt.current?.gameId === game.id && game.revision <= revealedAt.current.revision ? card : null;
  const seats = [...game.seats].sort((a, b) => a.number - b.number),
    seat = seats[index],
    player = game.players.find((p) => p.id === seat?.playerId);
  useEffect(() => {
    mounted.current = true;
    const conceal = () => {
      generation.current++;
      revealedAt.current = null;
      flushSync(() => setCard(null));
    };
    const visibility = () => {
      if (document.visibilityState !== 'visible') conceal();
    };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('blur', conceal);
    window.addEventListener('pagehide', conceal);
    window.addEventListener('pageshow', conceal);
    window.addEventListener('hashchange', conceal);
    return () => {
      mounted.current = false;
      generation.current++;
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('blur', conceal);
      window.removeEventListener('pagehide', conceal);
      window.removeEventListener('pageshow', conceal);
      window.removeEventListener('hashchange', conceal);
    };
  }, []);
  useEffect(() => {
    const shown = revealedAt.current;
    if (shown && (shown.gameId !== game.id || game.revision > shown.revision)) {
      generation.current++;
      revealedAt.current = null;
      setCard(null);
    }
  }, [game.id, game.revision]);
  const reveal = async () => {
    if (!player || card) return;
    const expected = ++generation.current;
    const updated = await command(game, { type: 'record-role-disclosure', playerId: player.id });
    if (
      updated &&
      mounted.current &&
      expected === generation.current &&
      updated.id === latestGame.current.id &&
      updated.revision >= latestGame.current.revision &&
      document.visibilityState === 'visible' &&
      document.hasFocus()
    ) {
      revealedAt.current = { gameId: updated.id, revision: updated.revision };
      setCard(projectPrivateRole(updated, player.id));
    }
  };
  const next = () => {
    generation.current++;
    revealedAt.current = null;
    setCard(null);
    setIndex((i) => (i + 1) % seats.length);
  };
  return (
    <Modal
      title={t('نمایش خصوصی کارت', 'Private role reveal')}
      onClose={() => {
        generation.current++;
        revealedAt.current = null;
        setCard(null);
        onClose();
      }}
    >
      <div className="private-card-flow">
        <div className="private-player">
          <span className="seat-number">{n(seat.number)}</span>
          <h3 dir="auto">{player?.name}</h3>
          <BadgeText>
            {n(index + 1)} / {n(seats.length)}
          </BadgeText>
        </div>
        {visibleCard ? (
          <div className="role-reveal">
            <div className="role-card-symbol">
              <RoleGlyph
                name={`${visibleCard.role?.name.fa || ''} ${visibleCard.role?.name.en || ''}`}
                iconId={visibleCard.role?.iconId}
                team={visibleCard.team?.en}
                versionKey={`${game.scenario.id}@${game.scenario.version}:${player?.roleId || ''}`}
                size={108}
              />
            </div>
            <span className="eyebrow">{visibleCard.team?.[prefs.language]}</span>
            <h2>{visibleCard.role?.name[prefs.language]}</h2>
            {roleOriginCaption(visibleCard.role?.origin, prefs.language)}
            <p>{visibleCard.role?.description[prefs.language]}</p>
            {visibleCard.abilities.length > 0 && (
              <div className="role-abilities">
                {visibleCard.abilities.map((ability, i) => (
                  <div key={i}>
                    <strong>{ability.name[prefs.language]}</strong>
                    <p>{ability.description[prefs.language]}</p>
                  </div>
                ))}
              </div>
            )}
            <Button
              autoFocus
              icon="lock"
              onClick={() => {
                generation.current++;
                revealedAt.current = null;
                setCard(null);
              }}
            >
              {t('پنهان کردن کارت', 'Hide card')}
            </Button>
          </div>
        ) : (
          <div className="card-back">
            <Icon name="mask" size={66} />
            <h2>{t('کارت فقط برای توست', 'This card is for you')}</h2>
            <p>
              {t(
                'گوشی را به بازیکن بالا بده. بعد از خواندن، کارت را پنهان کن.',
                'Pass the device to the player above. Hide the card when you have finished reading.',
              )}
            </p>
            <Button icon="eye" onClick={() => void reveal()} disabled={saving || !player?.roleId}>
              {t('نمایش نقش من', 'Reveal my role')}
            </Button>
          </div>
        )}
        <Button variant="secondary" icon="users" onClick={next} disabled={saving}>
          {t('پنهان کردن و بازیکن بعدی', 'Hide & next player')}
        </Button>
        <p className="help-text">
          {t(
            'این پوشش جلوی نگاه اتفاقی را می‌گیرد. روی دستگاه مشترک، ابزارهای توسعه، اسکرین‌شات یا دسترسی مالک دستگاه را مسدود نمی‌کند.',
            'This screen reduces accidental exposure. It cannot block developer tools, screenshots or access by the device owner.',
          )}
        </p>
      </div>
    </Modal>
  );
}
function BadgeText({ children }: { children: React.ReactNode }) {
  return <span className="muted">{children}</span>;
}

export function PrivateObservation({
  game,
  observationId,
  onClose,
}: {
  game: GameState;
  observationId: string;
  onClose: () => void;
}) {
  const app = useApp();
  const { t, prefs } = usePrefs();
  const observation = game.observations.find((value) => value.id === observationId);
  const [view, setView] = useState<PrivateObservationView | null>(null),
    generation = useRef(0),
    mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const hide = () => {
      generation.current++;
      flushSync(() => setView(null));
    };
    const visibility = () => {
      if (document.visibilityState !== 'visible') hide();
    };
    window.addEventListener('blur', hide);
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', hide);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      mounted.current = false;
      generation.current++;
      window.removeEventListener('blur', hide);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', hide);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  const reveal = async () => {
    if (!observation) return;
    const token = ++generation.current;
    const updated = await app.command(game, { type: 'record-observation-disclosure', observationId });
    if (
      updated &&
      mounted.current &&
      token === generation.current &&
      document.visibilityState === 'visible' &&
      document.hasFocus()
    )
      setView(projectPrivateObservation(updated, observationId, observation.playerId));
  };
  const factText = view?.fact
    ? view.fact.kind === 'status'
      ? {
          alive: t('زنده', 'Alive'),
          eliminated: t('حذف‌شده', 'Eliminated'),
          inactive: t('غیرفعال', 'Inactive'),
        }[view.fact.status]
      : view.fact.label[prefs.language]
    : view?.text;
  return (
    <Modal title={t('پاسخ خصوصی توانایی', 'Private ability result')} onClose={onClose}>
      <div className="private-card-flow">
        {view ? (
          <div className="role-reveal">
            <Icon name="detective" size={62} />
            <h2>{view.playerName}</h2>
            <p>
              {t('درباره', 'About')}: <bdi>{view.subjectPlayerName}</bdi>
            </p>
            <strong className="observation-fact">{factText}</strong>
            <p className="help-text">
              {t(
                'این پاسخ مربوط به لحظه ثبت مشاهده است، نه وضعیت تازه هدف.',
                'This answer records the observation time, not the target’s current state.',
              )}
            </p>
            <Button
              autoFocus
              icon="lock"
              onClick={() => {
                generation.current++;
                setView(null);
              }}
            >
              {t('پنهان کردن پاسخ', 'Hide result')}
            </Button>
          </div>
        ) : (
          <div className="card-back">
            <Icon name="lock" size={52} />
            <h2>{game.players.find((player) => player.id === observation?.playerId)?.name}</h2>
            <p>{t('این پاسخ فقط برای بازیکن بالا است.', 'This result is only for the player above.')}</p>
            <Button disabled={app.saving || !observation} icon="eye" onClick={() => void reveal()}>
              {t('نمایش پاسخ من', 'Reveal my result')}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function PrintCards({ game, onClose }: { game: GameState; onClose: () => void }) {
  const app = useApp();
  const { t, prefs, n } = usePrefs();
  type Scope = { store: typeof app.store; session: typeof app.session; gameId: string; revision: number };
  type Prepared = {
    scope: Scope;
    generation: number;
    scenarioKey: string;
    cards: readonly { seat: number; roleId: string; view: PrivateRoleView }[];
  };
  type Preparation = {
    scope: Scope;
    generation: number;
    initial: GameState;
    revisions: Set<number>;
    awaitingRevision?: number;
  };
  const [approval, setApproval] = useState<Scope | null>(null),
    [preparing, setPreparing] = useState(false),
    [prepared, setPrepared] = useState<Prepared | null>(null),
    [failed, setFailed] = useState(false);
  const latest = useRef({ store: app.store, session: app.session, game, saving: app.saving }),
    active = useRef<Preparation | null>(null),
    generation = useRef(0),
    mounted = useRef(true);
  latest.current = { store: app.store, session: app.session, game, saving: app.saving };
  const currentScope: Scope = {
    store: app.store,
    session: app.session,
    gameId: game.id,
    revision: game.revision,
  };
  const sameIdentity = (scope: Scope) =>
    Boolean(scope.store && scope.session) &&
    scope.store === latest.current.store &&
    scope.session === latest.current.session &&
    scope.gameId === latest.current.game.id;
  const exactScope = (scope: Scope) => sameIdentity(scope) && scope.revision === latest.current.game.revision;
  const sameDeal = (before: GameState, after: GameState) =>
    before.scenario.id === after.scenario.id &&
    before.scenario.version === after.scenario.version &&
    before.players.length === after.players.length &&
    before.seats.length === after.seats.length &&
    before.players.every((player, index) => {
      const other = after.players[index];
      return (
        player.id === other.id &&
        player.name === other.name &&
        player.roleId === other.roleId &&
        player.initialRoleId === other.initialRoleId &&
        player.teamId === other.teamId &&
        player.initialTeamId === other.initialTeamId &&
        player.status === other.status &&
        player.rights.maySpeak === other.rights.maySpeak &&
        player.rights.mayVote === other.rights.mayVote &&
        player.rights.mayAct === other.rights.mayAct &&
        player.rights.mayBeTargeted === other.rights.mayBeTargeted
      );
    }) &&
    before.seats.every(
      (seat, index) =>
        seat.playerId === after.seats[index].playerId && seat.number === after.seats[index].number,
    );
  const eligible =
    ['setup', 'active', 'paused'].includes(game.lifecycle) &&
    game.allocationMethod !== 'unassigned' &&
    game.players.every((player) => player.roleId !== null);
  const visible =
    prepared && exactScope(prepared.scope) && prepared.generation === generation.current ? prepared : null;
  const allowed = Boolean(approval && exactScope(approval));
  const renderGeneration = generation.current;
  useEffect(() => {
    mounted.current = true;
    const after = () => {
      generation.current++;
      active.current = null;
      setPreparing(false);
      setPrepared(null);
      setApproval(null);
      delete document.body.dataset.print;
    };
    window.addEventListener('afterprint', after);
    return () => {
      mounted.current = false;
      generation.current++;
      active.current = null;
      window.removeEventListener('afterprint', after);
      delete document.body.dataset.print;
    };
  }, []);
  useEffect(() => {
    if (approval && !exactScope(approval)) setApproval(null);
    if (prepared && !exactScope(prepared.scope)) setPrepared(null);
    const request = active.current;
    if (
      request &&
      (!sameIdentity(request.scope) ||
        !sameDeal(request.initial, game) ||
        (!request.revisions.has(game.revision) && request.awaitingRevision !== game.revision))
    ) {
      generation.current++;
      active.current = null;
      setPreparing(false);
      setFailed(false);
    }
  }, [app.store, app.session, game.id, game.revision]);
  useEffect(() => {
    if (!visible) return;
    document.body.dataset.print = 'roles';
    const handle = setTimeout(() => {
      if (!mounted.current || visible.generation !== generation.current || !exactScope(visible.scope)) return;
      try {
        window.print();
      } catch (error) {
        if (mounted.current && exactScope(visible.scope)) {
          app.report(error);
          setFailed(true);
          setPrepared(null);
          setApproval(null);
          delete document.body.dataset.print;
        }
      }
    }, 100);
    return () => {
      clearTimeout(handle);
      delete document.body.dataset.print;
    };
  }, [visible]);
  const prepare = async () => {
    if (
      !eligible ||
      !allowed ||
      latest.current.saving ||
      active.current ||
      !mounted.current ||
      renderGeneration !== generation.current ||
      !exactScope(currentScope)
    )
      return;
    const request: Preparation = {
      scope: currentScope,
      generation: ++generation.current,
      initial: game,
      revisions: new Set([game.revision]),
    };
    active.current = request;
    setPreparing(true);
    setPrepared(null);
    setFailed(false);
    const current = () =>
      mounted.current &&
      active.current === request &&
      request.generation === generation.current &&
      sameIdentity(request.scope);
    let snapshot = game;
    try {
      for (const seat of game.seats) {
        if (!current() || !request.revisions.has(latest.current.game.revision)) return;
        request.awaitingRevision = snapshot.revision + 1;
        const updated = await app.command(snapshot, {
          type: 'record-role-disclosure',
          playerId: seat.playerId,
        });
        if (!current()) return;
        const fact = updated?.disclosures.at(-1);
        if (
          !updated ||
          updated.id !== game.id ||
          updated.revision !== snapshot.revision + 1 ||
          updated.lastSequence !== snapshot.lastSequence + 1 ||
          !sameDeal(game, updated) ||
          updated.disclosures.length !== snapshot.disclosures.length + 1 ||
          fact?.kind !== 'role' ||
          fact.factId !== seat.playerId ||
          fact.audience.audience !== 'player' ||
          fact.audience.playerId !== seat.playerId ||
          fact.sequence !== updated.lastSequence
        ) {
          setFailed(true);
          return;
        }
        request.revisions.add(updated.revision);
        delete request.awaitingRevision;
        if (!request.revisions.has(latest.current.game.revision)) {
          setFailed(true);
          return;
        }
        snapshot = updated;
      }
      if (!current()) return;
      const finalScope = { ...request.scope, revision: snapshot.revision };
      setApproval(finalScope);
      setPrepared({
        scope: finalScope,
        generation: request.generation,
        scenarioKey: `${snapshot.scenario.id}@${snapshot.scenario.version}`,
        cards: snapshot.seats.map((seat) => ({
          seat: seat.number,
          roleId: snapshot.players.find((player) => player.id === seat.playerId)!.roleId!,
          view: projectPrivateRole(snapshot, seat.playerId)!,
        })),
      });
    } catch (error) {
      if (current()) {
        app.report(error);
        setFailed(true);
      }
    } finally {
      if (active.current === request) {
        active.current = null;
        if (mounted.current && sameIdentity(request.scope)) setPreparing(false);
      }
    }
  };
  return (
    <>
      <Modal title={t('چاپ محرمانه کارت‌ها', 'Print private role cards')} onClose={onClose}>
        <p>
          {t(
            'خروجی چاپ شامل نقش تمام بازیکنان است. فقط آن را در اختیار گرداننده قرار بده. فایل PDF تولیدشده خارج از حفاظت این برنامه است.',
            'The printout contains every player’s role. Keep it with the moderator. A saved PDF is outside this app’s protection.',
          )}
        </p>
        <p className="help-text">
          {t(
            'پیش از باز شدن چاپ، نمایش هر کارت ثبت و بازگردانی تقسیم قفل می‌شود. لغو پنجره چاپ این سابقه را پاک نمی‌کند.',
            'Preparing print records each card release and locks deal undo. Canceling the print dialog does not erase those records.',
          )}
        </p>
        {!eligible && (
          <p role="alert">
            {t(
              'برای چاپ، همه نقش‌ها باید مشخص و بازی در آماده‌سازی، اجرا یا توقف باشد.',
              'Printing requires assigned roles and a game in setup, active play or pause.',
            )}
          </p>
        )}
        <label className="check-field">
          <input
            type="checkbox"
            checked={allowed}
            disabled={preparing || !eligible || app.saving}
            onChange={(event) => {
              if (active.current || latest.current.saving || !mounted.current || !exactScope(currentScope))
                return;
              generation.current++;
              setPrepared(null);
              setFailed(false);
              setApproval(event.target.checked ? currentScope : null);
            }}
          />
          {t('از محرمانه بودن تمام کارت‌ها آگاهم.', 'I understand that every card is confidential.')}
        </label>
        {failed && (
          <p role="alert">
            {t(
              'آماده‌سازی چاپ تایید نشد. پیش از تلاش دوباره، تقسیم فعلی و پیام خطا را بررسی کن.',
              'Print preparation was not confirmed. Review the current deal and error before trying again.',
            )}
          </p>
        )}
        <Button
          disabled={!eligible || !allowed || preparing || Boolean(visible) || app.saving}
          icon="file"
          onClick={() => void prepare()}
        >
          {preparing ? t('در حال آماده‌سازی…', 'Preparing cards…') : t('باز کردن چاپ', 'Open print dialog')}
        </Button>
      </Modal>
      {visible && (
        <div className="print-deck">
          {visible.cards.map(({ seat, roleId, view }) => (
            <article className="print-role" key={view.playerId}>
              <span>
                {t('صندلی', 'Seat')} {n(seat)}
              </span>
              <h3 dir="auto">{view.playerName}</h3>
              <RoleGlyph
                name={`${view.role?.name.fa || ''} ${view.role?.name.en || ''}`}
                iconId={view.role?.iconId}
                team={view.team?.en}
                versionKey={`${visible.scenarioKey}:${roleId}`}
                size={64}
              />
              <h2>{view.role?.name[prefs.language]}</h2>
              {roleOriginCaption(view.role?.origin, prefs.language)}
              <strong>{view.team?.[prefs.language]}</strong>
              <p>{view.role?.description[prefs.language]}</p>
              {view.abilities.map((ability, index) => (
                <p key={index}>
                  <b>{ability.name[prefs.language]}</b> {ability.description[prefs.language]}
                </p>
              ))}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
