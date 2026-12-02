import { useState } from 'react';
import { useApp } from '../app/AppProvider';
import { Button, Modal } from '../ui/components';
import { usePrefs, type UsageMode } from '../ui/preferences';

export function TaskLauncher({ navigate }: { navigate: (path: string) => void }) {
  const app = useApp();
  const { t, prefs, setPrefs } = usePrefs();
  const [choosingPublic, setChoosingPublic] = useState(false);
  const start = (usageMode: UsageMode) => {
    setPrefs({ usageMode });
    navigate('/new');
  };
  return (
    <section className="panel task-launcher" aria-label={t('انتخاب روش استفاده', 'Choose a workflow')}>
      <h2>{t('از کجا شروع می‌کنی؟', 'Where would you like to start?')}</h2>
      <div className="actions">
        <Button variant="secondary" onClick={() => start('quick')}>
          {t('شروع سریع', 'Quick setup')}
        </Button>
        <Button variant="secondary" onClick={() => start('beginner')}>
          {t('گردانندگی با راهنما', 'Guided moderation')}
        </Button>
        <Button variant="secondary" onClick={() => start('expert')}>
          {t('ابزارهای پیشرفته', 'Expert tools')}
        </Button>
        <Button variant="secondary" onClick={() => navigate('/new?task=distributor')}>
          {t('فقط تقسیم نقش', 'Distribute roles')}
        </Button>
        <Button variant="secondary" onClick={() => navigate('/builder')}>
          {t('ساخت قواعد', 'Build rules')}
        </Button>
        <Button variant="secondary" onClick={() => setChoosingPublic(true)}>
          {t('نمایش برای بازیکنان', 'Show player display')}
        </Button>
        <Button variant="secondary" onClick={() => navigate('/learn')}>
          {t('آموزش گردانندگی', 'Learn moderation')}
        </Button>
      </div>
      {choosingPublic && (
        <Modal
          title={t('انتخاب بازی برای نمای عمومی', 'Choose a game for public display')}
          onClose={() => setChoosingPublic(false)}
        >
          <p>
            {t(
              'فقط اطلاعات مجاز عمومی همان بازی در صفحه جدا باز می‌شود.',
              'The separate page shows only the selected game’s public information.',
            )}
          </p>
          <div className="stack-tight">
            {app.games
              .filter((game) => game.lifecycle !== 'archived')
              .map((game) => (
                <a
                  key={game.id}
                  className="button button-secondary"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`#/public/${encodeURIComponent(app.session!.workspaceId)}/${encodeURIComponent(game.id)}`}
                >
                  <bdi>{game.name || game.scenario.name[prefs.language]}</bdi>
                </a>
              ))}
            {!app.games.some((game) => game.lifecycle !== 'archived') && (
              <p>{t('ابتدا یک بازی بساز.', 'Create a game first.')}</p>
            )}
          </div>
        </Modal>
      )}
    </section>
  );
}
