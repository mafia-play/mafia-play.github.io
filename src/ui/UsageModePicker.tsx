import { Field } from './components';
import { isUsageMode, usePrefs } from './preferences';

export function UsageModePicker({ compact = false }: { compact?: boolean }) {
  const { t, prefs, setPrefs } = usePrefs();
  return (
    <div className={`usage-mode-picker${compact ? ' usage-mode-picker-compact' : ''}`}>
      <Field label={t('راهنمای استفاده', 'Use mode')}>
        <select
          value={prefs.usageMode ?? 'expert'}
          onChange={(event) => {
            if (isUsageMode(event.target.value)) setPrefs({ usageMode: event.target.value });
          }}
        >
          <option value="quick">{t('سریع', 'Quick')}</option>
          <option value="beginner">{t('مبتدی', 'Beginner')}</option>
          <option value="expert">{t('پیشرفته', 'Expert')}</option>
        </select>
      </Field>
      {!compact && (
        <p className="help-text">
          {t(
            'سریع، گام بعد را کوتاه نشان می‌دهد. مبتدی، توضیح هر گام را هم دارد. پیشرفته، ابزارها را مستقیم در اختیار می‌گذارد. تغییر حالت، قوانین یا پیشرفت بازی را عوض نمی‌کند.',
            'Quick shows the next step briefly. Beginner adds step explanations. Expert gives direct access to the tools. Changing modes keeps the same rules and game progress.',
          )}
        </p>
      )}
    </div>
  );
}
