import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useApp } from '../app/AppProvider';
import type { WorkspaceInfo } from '../storage/types';
import { usePrefs } from './preferences';
import { Button, Field, Modal } from './components';
import { Icon } from './Icons';
import { ThemePicker } from './ThemePicker';
import { StorageLocationInfo } from './StorageLocationInfo';

const RestoreBackupPanel = lazy(() =>
  import('../features/BackupPanel').then((module) => ({ default: module.BackupPanel })),
);

class RestoreErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function WorkspaceGate({ onRestored }: { onRestored?: () => void } = {}) {
  const app = useApp(),
    { t, prefs, setPrefs } = usePrefs();
  const [name, setName] = useState(t('بازی‌های من', 'My games')),
    [pass, setPass] = useState(''),
    [encrypted, setEncrypted] = useState(false),
    [selected, setSelected] = useState(() => {
      try {
        const preferred = localStorage.getItem('mafia-active-workspace');
        if (preferred && app.workspaces.some((workspace) => workspace.id === preferred)) return preferred;
      } catch {}
      return app.workspaces[0]?.id || '';
    }),
    [creating, setCreating] = useState(!app.workspaces.length),
    [restoring, setRestoring] = useState(false),
    [pendingRestore, setPendingRestore] = useState<{
      store: typeof app.store;
      info: WorkspaceInfo;
      previousList: readonly WorkspaceInfo[];
    } | null>(null);
  const pending = pendingRestore?.store === app.store ? pendingRestore : null;
  const selectedWorkspace =
    app.workspaces.find((workspace) => workspace.id === selected) ||
    (pending?.info.id === selected ? pending.info : undefined);
  useEffect(() => {
    if (pendingRestore && pendingRestore.store !== app.store) {
      setPendingRestore(null);
      setPass('');
    }
    if (app.workspaces.some((workspace) => workspace.id === selected)) {
      if (pending) setPendingRestore(null);
      return;
    }
    if (pending?.info.id === selected && pending.previousList === app.workspaces) return;
    if (pending) setPendingRestore(null);
    setSelected(app.workspaces[0]?.id || '');
    setPass('');
    if (!app.workspaces.length) setCreating(true);
  }, [app.store, app.workspaces, selected, pendingRestore]);
  if (app.loading)
    return (
      <main className="boot">
        <img src="./icon.svg" width="72" height="72" alt="" />
        <p>{t('در حال باز کردن اطلاعات محلی…', 'Opening local storage…')}</p>
      </main>
    );
  return (
    <main className="welcome">
      <header className="welcome-topbar">
        <strong className="welcome-brand">
          <Icon name="mask" size={24} />
          {t('مافیابازی', 'Mafia Play')}
        </strong>
        <div className="welcome-language">
          <ThemePicker />
          <Button
            variant="ghost"
            onClick={() =>
              setPrefs({
                language: prefs.language === 'fa' ? 'en' : 'fa',
                digits: prefs.language === 'fa' ? 'en' : 'fa',
              })
            }
          >
            {prefs.language === 'fa' ? 'English' : 'فارسی'}
          </Button>
        </div>
      </header>
      <div className="welcome-art" aria-hidden="true">
        <div className="orb orb-one" />
        <div className="orb orb-two" />
        <img src="./icon.svg" width="112" height="112" />
        <h1>{t('مافیابازی', 'Mafia Play')}</h1>
        <p>{t('بازی‌ها، نقش‌ها و روایت هر جلسه', 'Your games, roles and every session’s story')}</p>
        <div className="welcome-pill">
          <Icon name="shield" />
          {t('اطلاعات بازی در دستگاه شما', 'Game data stays on your device')}
        </div>
      </div>
      <section className="welcome-panel">
        <h2>
          {creating ? t('برای یک بازی خوب آماده‌ای؟', 'Ready for a game?') : t('خوش برگشتی', 'Welcome back')}
        </h2>
        <p className="muted">
          {creating
            ? t(
                'مجموعه‌ات را بساز و اولین بازی را آماده کن. نیازی به ثبت‌نام نیست.',
                'Create your collection and set up your first game. No sign-up needed.',
              )
            : t('مجموعه بازی‌هایت را انتخاب کن و ادامه بده.', 'Choose your game collection to continue.')}
        </p>
        {app.notice && (
          <div className="notice notice-danger" role="alert">
            {app.notice.text}
            {app.notice.code && (
              <small>
                <bdi>{app.notice.code}</bdi>
              </small>
            )}
            {['STORAGE_BLOCKED', 'DATABASE_CLOSED'].includes(app.notice.code || '') && (
              <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
                {t('بارگذاری دوباره برنامه', 'Reload the app')}
              </Button>
            )}
          </div>
        )}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = creating
              ? await app.createWorkspace(
                  name,
                  encrypted ? { mode: 'encrypted', passphrase: pass } : { mode: 'plain' },
                )
              : await app.unlock(selected, pass || undefined);
            if (ok) setPass('');
          }}
        >
          {creating ? (
            <>
              <Field label={t('نام مجموعه', 'Collection name')}>
                <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <label className="check-field">
                <input type="checkbox" checked={encrypted} onChange={(e) => setEncrypted(e.target.checked)} />
                <span>{t('برای مجموعه رمز بگذار (اختیاری)', 'Protect this collection (optional)')}</span>
              </label>
              <p className="help-text">
                {t(
                  'برای استفاده از برنامه به حساب کاربری یا رمز نیاز نداری. رمز مجموعه فقط از بازی‌های ذخیره‌شده روی همین مرورگر محافظت می‌کند.',
                  'No account or password is needed to use the app. An optional collection password protects games saved in this browser.',
                )}
              </p>
            </>
          ) : (
            <Field label={t('مجموعه بازی‌ها', 'Game collection')}>
              <select value={selected} onChange={(e) => setSelected(e.target.value)}>
                {pending?.info.id === selected &&
                  !app.workspaces.some((workspace) => workspace.id === selected) && (
                    <option value={pending.info.id}>{pending.info.label}</option>
                  )}
                {app.workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.label}
                    {w.protection === 'encrypted' ? ' · ' + t('رمزگذاری‌شده', 'Encrypted') : ''}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {(creating ? encrypted : selectedWorkspace?.protection === 'encrypted') && (
            <Field
              label={t('رمز مجموعه', 'Collection password')}
              hint={
                creating
                  ? t(
                      'حداقل دوازده نویسه. رمز را نگه دار؛ رمز فراموش‌شده قابل بازیابی نیست.',
                      'At least twelve characters. Keep this password; a forgotten password cannot be recovered.',
                    )
                  : t(
                      'رمزی که هنگام ساخت این مجموعه انتخاب کردی. برای بازی‌های جداگانه بدون رمز، یک مجموعه جدید بساز.',
                      'Enter the password chosen for this collection. You can create a separate collection without a password.',
                    )
              }
            >
              <input
                type="password"
                autoComplete={creating ? 'new-password' : 'current-password'}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                required
                minLength={creating ? 12 : undefined}
              />
            </Field>
          )}
          <Button
            type="submit"
            icon={creating ? 'plus' : 'unlock'}
            disabled={app.saving || !app.store}
            className="full"
          >
            {app.saving
              ? t('در حال آماده‌سازی…', 'Preparing…')
              : creating
                ? t('شروع کنیم', 'Get started')
                : t('باز کردن بازی‌ها', 'Open my games')}
          </Button>
        </form>
        <Button
          type="button"
          variant="secondary"
          icon="upload"
          className="full"
          disabled={app.saving || !app.store}
          onClick={() => setRestoring(true)}
        >
          {t('بازیابی از فایل پشتیبان', 'Restore from a backup file')}
        </Button>
        {app.workspaces.length > 0 && (
          <Button
            variant="ghost"
            onClick={() => {
              setCreating(!creating);
              setPass('');
            }}
          >
            {creating
              ? t('باز کردن مجموعه موجود', 'Open an existing collection')
              : t('ساخت مجموعه جدید', 'Create another collection')}
          </Button>
        )}
        <p className="privacy-note">
          {t(
            'بازی‌ها روی همین دستگاه ذخیره می‌شوند. برای نگهداری آن‌ها پشتیبان بگیر.',
            'Games are saved on this device. Keep a backup to protect them.',
          )}
        </p>
        <StorageLocationInfo />
        <details className="privacy-details">
          <summary>{t('درباره ذخیره و حریم خصوصی', 'Storage and privacy')}</summary>
          <p>
            {t(
              'پاک کردن داده مرورگر می‌تواند بازی‌ها را حذف کند. مجموعه بدون رمز از اطلاعات در برابر افراد دارای دسترسی به همین مرورگر محافظت نمی‌کند.',
              'Clearing browser data can remove your games. An unencrypted collection does not protect data from someone who controls this browser.',
            )}
          </p>
        </details>
      </section>
      {restoring && (
        <Modal title={t('بازیابی پشتیبان', 'Restore a backup')} onClose={() => setRestoring(false)}>
          <RestoreErrorBoundary
            fallback={
              <div className="notice notice-warn" role="alert">
                <p>
                  {t(
                    'بخش بازیابی باز نشد. برای تلاش دوباره برنامه را بارگذاری کن.',
                    'Restore could not be loaded. Reload the app to try again.',
                  )}
                </p>
                <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
                  {t('بارگذاری دوباره برنامه', 'Reload the app')}
                </Button>
              </div>
            }
          >
            <Suspense fallback={<p role="status">{t('در حال آماده‌سازی بازیابی…', 'Preparing restore…')}</p>}>
              <RestoreBackupPanel
                mode="restore"
                onRestored={(workspaces) => {
                  if (!workspaces.length) return;
                  setPendingRestore({ store: app.store, info: workspaces[0], previousList: app.workspaces });
                  setPass('');
                  setSelected(workspaces[0].id);
                  setCreating(false);
                  setRestoring(false);
                  onRestored?.();
                }}
              />
            </Suspense>
          </RestoreErrorBoundary>
        </Modal>
      )}
    </main>
  );
}
