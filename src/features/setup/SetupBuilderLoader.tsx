import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useApp } from '../../app/AppProvider';
import { Button } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';
import { readSetupBuilderReview, type SetupBuilderReview } from './setupBuilderTransfer';
import { setupOriginRouteKey, setupPath, type SetupOrigin } from './setupBuilderRoutes';

export interface SetupBuilderTarget {
  origin: SetupOrigin;
  requestId: string;
}

export function SetupBuilderLoader({
  target,
  navigate,
  children,
}: {
  target: SetupBuilderTarget;
  navigate: (path: string) => void;
  children: (review: SetupBuilderReview) => ReactNode;
}) {
  const { store, session } = useApp();
  const { t } = usePrefs();
  const originKey = setupOriginRouteKey(target.origin);
  const [attempt, setAttempt] = useState(0);
  const scope = useMemo(
    () => ({ store, session, originKey, requestId: target.requestId, attempt }),
    [store, session, originKey, target.requestId, attempt],
  );
  const [state, setState] = useState<{
    scope: typeof scope;
    review?: SetupBuilderReview;
    failed?: boolean;
  }>();
  useEffect(() => {
    let active = true;
    if (!scope.store || !scope.session) return;
    void readSetupBuilderReview(scope.store, scope.session, target.origin, scope.requestId).then(
      (review) => {
        if (active) setState({ scope, review });
      },
      () => {
        if (active) setState({ scope, failed: true });
      },
    );
    return () => {
      active = false;
    };
  }, [scope]);
  if (state?.scope === scope && state.review) return children(state.review);
  return (
    <section className="panel" role="status">
      <p>
        {state?.scope === scope && state.failed
          ? t(
              'ویرایش ذخیره‌شده برای این آماده‌سازی باز نشد. اطلاعات قبلی حفظ شده است.',
              'The saved editor could not be opened for this setup. Existing data was preserved.',
            )
          : t('در حال باز کردن قواعد همین آماده‌سازی…', 'Opening this setup’s saved rules…')}
      </p>
      {state?.scope === scope && state.failed && (
        <div className="actions">
          <Button onClick={() => setAttempt((value) => value + 1)}>{t('تلاش دوباره', 'Try again')}</Button>
          <Button variant="secondary" onClick={() => navigate(setupPath(target.origin))}>
            {t('بازگشت به آماده‌سازی', 'Back to setup')}
          </Button>
        </div>
      )}
    </section>
  );
}
