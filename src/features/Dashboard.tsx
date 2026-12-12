import { useMemo, useState } from 'react';
import { useApp } from '../app/AppProvider';
import type { GameState } from '../domain/types';
import { Badge, Button, Confirm, Empty, Field, Modal, PageTitle, Search } from '../ui/components';
import { Icon } from '../ui/Icons';
import { TableScene } from '../ui/TableScene';
import { usePrefs } from '../ui/preferences';
import { matchesSearch } from '../ui/search';
import { TaskLauncher } from './TaskLauncher';
import './dashboard.css';

export function Dashboard({ navigate }: { navigate: (path: string) => void }) {
  const app = useApp();
  const { t, n, date, prefs } = usePrefs();
  const [query, setQuery] = useState(''),
    [filter, setFilter] = useState('all'),
    [removing, setRemoving] = useState<GameState | null>(null),
    [editing, setEditing] = useState<GameState | null>(null),
    [name, setName] = useState(''),
    [category, setCategory] = useState('');
  const live = app.games.filter((g) => ['active', 'paused', 'setup'].includes(g.lifecycle));
  const finished = app.games.filter((g) => g.outcome !== null);
  const recentGame = [...live].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const games = useMemo(
    () =>
      app.games.filter(
        (g) =>
          (filter === 'archived' ? g.lifecycle === 'archived' : g.lifecycle !== 'archived') &&
          (filter === 'all' || filter === 'archived' || g.lifecycle === filter) &&
          matchesSearch(query, g.name, g.category || '', g.scenario.name.fa, g.scenario.name.en),
      ),
    [app.games, filter, query],
  );
  const hasFilters = Boolean(query || filter !== 'all');
  const clearFilters = () => {
    setQuery('');
    setFilter('all');
  };
  const status = (game: GameState) =>
    ({
      setup: t('آماده‌سازی', 'Setup'),
      active: t('در حال بازی', 'In progress'),
      paused: t('متوقف', 'Paused'),
      finished: t('پایان‌یافته', 'Finished'),
      archived: t('آرشیو', 'Archived'),
    })[game.lifecycle];
  const edit = async () => {
    if (!editing) return;
    let updated = editing;
    if (name !== editing.name) {
      const result = await app.command(updated, { type: 'rename-game', name });
      if (!result) return;
      updated = result;
    }
    if ((category.trim() || null) !== updated.category) {
      const result = await app.command(updated, { type: 'set-category', category: category.trim() || null });
      if (!result) return;
    }
    setEditing(null);
  };
  return (
    <>
      <section className="lobby-hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="tiny-diamond" />
            {t('همراه گرداننده', 'Your moderator companion')}
          </div>
          <h1>{t('اتاق بازی', 'The game room')}</h1>
          <p>
            {t(
              'میز را آماده کن و هر دور را همین‌جا پیش ببر. بازی‌ها روی همین دستگاه می‌مانند.',
              'Prepare the table, then keep every round in one place. Your games stay on this device.',
            )}
          </p>
          <div className="actions">
            {recentGame && (
              <Button icon="play" onClick={() => navigate(`/game/${recentGame.id}`)}>
                {t('ادامه بازی اخیر', 'Continue last game')}
              </Button>
            )}
            <Button
              variant={recentGame ? 'secondary' : 'primary'}
              icon="plus"
              onClick={() => navigate('/new')}
            >
              {t('بازی جدید', 'New game')}
            </Button>
            {!recentGame && (
              <Button variant="secondary" icon="book" onClick={() => navigate('/learn')}>
                {t('راهنمای شروع', 'Getting started')}
              </Button>
            )}
            <Button variant="ghost" icon="cards" onClick={() => navigate('/scenarios')}>
              {t('انتخاب سناریو', 'Explore scenarios')}
            </Button>
          </div>
          {recentGame && (
            <p className="lobby-resume">
              {t('آخرین بازی', 'Last game')}: <bdi>{recentGame.name}</bdi>
            </p>
          )}
        </div>
        <div className="hero-table" aria-hidden="true">
          <span className="hero-table-imprint">MAFIA PLAY</span>
          <TableScene />
          <span className="hero-table-caption">
            {t('هر بازی، یک روایت تازه', 'A new story at every table')}
          </span>
        </div>
      </section>
      <details className="panel dashboard-workflows">
        <summary>
          <Icon name="spark" size={21} />
          <span>
            <strong>{t('روش‌های دیگر شروع', 'Other ways to start')}</strong>
            <span className="dashboard-workflow-hint">
              {t('تقسیم نقش، سناریوسازی و آموزش', 'Role dealing, Builder and learning')}
            </span>
          </span>
          <Icon name="plus" size={18} className="dashboard-workflow-toggle" />
        </summary>
        <TaskLauncher navigate={navigate} />
      </details>
      <dl className="dashboard-ledger" aria-label={t('خلاصه مجموعه', 'Collection summary')}>
        <div>
          <dt>{t('بازی در جریان', 'Open games')}</dt>
          <dd>{n(live.length)}</dd>
        </div>
        <div>
          <dt>{t('بازی پایان‌یافته', 'Finished games')}</dt>
          <dd>{n(finished.length)}</dd>
        </div>
        <div>
          <dt>{t('گروه بازیکنان', 'Player groups')}</dt>
          <dd>{n(app.groups.length)}</dd>
        </div>
        <div>
          <dt>{t('سناریوی شخصی', 'Personal scenarios')}</dt>
          <dd>{n(app.scenarios.length)}</dd>
        </div>
      </dl>
      <PageTitle
        level={2}
        title={t('بازی‌های من', 'My games')}
        description={t(
          'برای ورود به پنل گرداننده، یک بازی را باز کن.',
          'Open a game to enter its moderator dashboard.',
        )}
        actions={
          <Button variant="ghost" icon="upload" onClick={() => navigate('/settings/backup')}>
            {t('بازیابی پشتیبان', 'Restore backup')}
          </Button>
        }
      />
      <div className="toolbar">
        <div className="segmented" aria-label={t('فیلتر بازی‌ها', 'Game filter')}>
          {[
            ['all', t('همه', 'All')],
            ['active', t('در جریان', 'Live')],
            ['paused', t('متوقف', 'Paused')],
            ['setup', t('آماده‌سازی', 'Setup')],
            ['finished', t('پایان‌یافته', 'Finished')],
            ['archived', t('آرشیو', 'Archive')],
          ].map(([value, label]) => (
            <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {label}
            </button>
          ))}
        </div>
        <Search
          value={query}
          onChange={setQuery}
          placeholder={t('نام بازی یا سناریو…', 'Search games or scenarios…')}
        />
        {hasFilters && games.length > 0 && (
          <Button variant="ghost" onClick={clearFilters}>
            {t('پاک کردن جست‌وجو و فیلتر', 'Clear search and filters')}
          </Button>
        )}
      </div>
      {hasFilters && (
        <p className="dashboard-search-results" role="status">
          {n(games.length)} {t('بازی در این فهرست', 'games in this list')}
        </p>
      )}
      {games.length ? (
        <div className="game-grid">
          {games.map((game) => (
            <article
              className={`game-card phase-${game.scenario.phases.find((p) => p.id === game.phase?.phaseId)?.kind || 'setup'}`}
              key={game.id}
            >
              <div className="game-card-top">
                <span className="game-emblem">
                  <Icon
                    name={
                      game.phase &&
                      game.scenario.phases.find((p) => p.id === game.phase?.phaseId)?.kind === 'night'
                        ? 'moon'
                        : 'mask'
                    }
                    size={28}
                  />
                </span>
                <Badge
                  tone={
                    game.lifecycle === 'active' ? 'good' : game.lifecycle === 'paused' ? 'warn' : 'neutral'
                  }
                >
                  {status(game)}
                </Badge>
              </div>
              <h2>
                <button className="text-button" onClick={() => navigate(`/game/${game.id}`)}>
                  {game.name}
                </button>
              </h2>
              <p className="muted">
                {game.scenario.name[prefs.language]} · {n(game.players.length)} {t('نفر', 'players')}
              </p>
              <div className="game-meta">
                {game.category && <Badge>{game.category}</Badge>}
                <span>{date(game.updatedAt)}</span>
              </div>
              <div className="card-divider" />
              <div className="game-card-actions">
                <Button
                  variant="secondary"
                  icon={game.lifecycle === 'finished' ? 'chart' : 'play'}
                  onClick={() => navigate(`/game/${game.id}`)}
                >
                  {game.lifecycle === 'finished'
                    ? t('گزارش بازی', 'Game report')
                    : game.lifecycle === 'setup'
                      ? t('آماده‌سازی بازی', 'Prepare game')
                      : t('ادامه بازی', 'Continue game')}
                </Button>
                <details className="menu">
                  <summary className="icon-button" aria-label={t('گزینه‌های بازی', 'Game options')}>
                    <Icon name="settings" size={19} />
                  </summary>
                  <div className="menu-items">
                    <button
                      onClick={() => {
                        setEditing(game);
                        setName(game.name);
                        setCategory(game.category || '');
                      }}
                    >
                      {t('نام و دسته', 'Name & category')}
                    </button>
                    <button onClick={() => navigate(`/new?copy=${encodeURIComponent(game.id)}`)}>
                      {t('کپی تنظیمات', 'Copy setup')}
                    </button>
                    <button
                      onClick={() =>
                        void app.command(game, {
                          type: game.lifecycle === 'archived' ? 'unarchive-game' : 'archive-game',
                        })
                      }
                    >
                      {game.lifecycle === 'archived'
                        ? t('خروج از آرشیو', 'Unarchive')
                        : t('آرشیو', 'Archive')}
                    </button>
                    <button className="danger-text" onClick={() => setRemoving(game)}>
                      {t('حذف بازی', 'Delete game')}
                    </button>
                  </div>
                </details>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title={
            query
              ? t('بازی پیدا نشد', 'No matching games')
              : filter !== 'all'
                ? t('بازی‌ای در این بخش نیست', 'No games in this section')
                : t('هنوز بازی نساخته‌ای', 'No games yet')
          }
          icon="cards"
          action={
            hasFilters ? (
              <Button variant="secondary" onClick={clearFilters}>
                {t('نمایش همه بازی‌ها', 'Show all games')}
              </Button>
            ) : (
              <Button icon="plus" onClick={() => navigate('/new')}>
                {t('بازی جدید', 'New game')}
              </Button>
            )
          }
        >
          {query || filter !== 'all'
            ? t('نام یا فیلتر را تغییر بده.', 'Try another name or filter.')
            : t(
                'نام بازیکنان و ترکیب نقش‌ها را مشخص کن تا وارد پنل گرداننده شوی.',
                'Choose the players and roles to open your moderator dashboard.',
              )}
        </Empty>
      )}
      <div className="quick-links">
        <button onClick={() => navigate('/learn')}>
          <Icon name="book" size={28} />
          <span>
            <strong>{t('اولین بار گرداننده‌ای؟', 'Your first time moderating?')}</strong>
            <small>{t('راهنمای کوتاه و آفلاین را بخوان', 'Read the short offline guide')}</small>
          </span>
        </button>
        <button onClick={() => navigate('/builder')}>
          <Icon name="spark" size={28} />
          <span>
            <strong>{t('سناریوی خودت را بساز', 'Create your own scenario')}</strong>
            <small>{t('تیم، نقش و مرحله‌های شخصی', 'Your teams, roles and phases')}</small>
          </span>
        </button>
      </div>
      {removing && (
        <Confirm
          title={t('حذف این بازی؟', 'Delete this game?')}
          description={t(
            'بازی و تاریخچه آن از این فضای محلی حذف می‌شود. اگر به آن نیاز داری، ابتدا پشتیبان بگیر.',
            'The game and its history will be removed from this workspace. Export a backup first if you need to keep it.',
          )}
          busy={app.saving}
          onClose={() => setRemoving(null)}
          onConfirm={() => void app.deleteGame(removing).then(() => setRemoving(null))}
        />
      )}
      {editing && (
        <Modal title={t('نام و دسته بازی', 'Game name & category')} onClose={() => setEditing(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void edit();
            }}
          >
            <Field label={t('نام بازی', 'Game name')}>
              <input
                autoFocus
                value={name}
                placeholder={t('مثلا: مافیای جمعه‌شب', 'e.g. Friday Mafia night')}
                required
                maxLength={160}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label={t('دسته اختیاری', 'Optional category')}>
              <input
                value={category}
                placeholder={t('مثلا: دوستان یا باشگاه', 'e.g. Friends or club')}
                maxLength={100}
                onChange={(e) => setCategory(e.target.value)}
              />
            </Field>
            <Button type="submit" disabled={app.saving}>
              {t('ذخیره تغییرات', 'Save changes')}
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
