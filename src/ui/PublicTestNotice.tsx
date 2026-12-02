import { usePrefs } from './preferences';

export function PublicTestNotice() {
  const { t } = usePrefs();
  return (
    <p className="notice notice-warn" role="note">
      {t(
        'نسخه آزمایشی عمومی. قواعد سناریوها و سازگاری دستگاه‌ها هنوز در حال بررسی است.',
        'Public test version. Scenario rules and device compatibility are still under review.',
      )}
    </p>
  );
}
