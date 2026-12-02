import { newId } from '../../app/utilities';
import type { ItemDefinition, ScenarioDefinition } from '../../domain/types';
import { Button } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';
import { Choices, LocalizedFields } from './BuilderControls';

export function changeItemRegistry(
  scenario: ScenarioDefinition,
  items: ScenarioDefinition['items'],
): ScenarioDefinition {
  const { items: _prior, ...base } = scenario;
  const requiredCapabilities = scenario.requiredCapabilities.filter(
    (capability) => capability !== 'item-ownership.v1',
  );
  return items
    ? { ...base, items, requiredCapabilities: [...requiredCapabilities, 'item-ownership.v1'] }
    : { ...base, requiredCapabilities };
}

export function ItemRegistryEditor({
  value,
  onChange,
}: {
  value: ScenarioDefinition;
  onChange: (value: ScenarioDefinition) => void;
}) {
  const { t, n } = usePrefs();
  const items = value.items;
  const update = (definitions: readonly ItemDefinition[]) =>
    onChange(changeItemRegistry(value, { version: 1, definitions }));
  return (
    <details className="builder-section">
      <summary>
        {t('آیتم‌ها و انتقال موجودی', 'Items and inventory transfers')} · {n(items?.definitions.length ?? 0)}
      </summary>
      <div className="stack">
        <label className="check-field">
          <input
            type="checkbox"
            checked={!!items}
            onChange={(event) =>
              onChange(
                changeItemRegistry(value, event.target.checked ? { version: 1, definitions: [] } : undefined),
              )
            }
          />
          {t('ثبت موجودی خصوصی با انتقال صریح', 'Private inventory with explicit transfers')}
        </label>
        <p className="help-text">
          {t(
            'این فهرست فقط نوع آیتم را تعریف می‌کند. گرداننده در بازی فعال یا متوقف، مقدار اولیه، انتقال کامل باقی‌مانده، مصرف یا ابطال را با دلیل ثبت می‌کند. نقش، مرگ، احیا یا تغییر تیم، آیتم را خودکار جابه‌جا نمی‌کند؛ داشتن آیتم به‌تنهایی توانایی ایجاد نمی‌کند.',
            'This registry defines item types only. In active or paused games the moderator records creation, transfer of the whole remaining lot, consumption or revocation with a reason. Roles, death, revival and team changes do not move items automatically; holding an item does not grant an ability.',
          )}
        </p>
        {items && (
          <>
            {!items.definitions.length && (
              <p>{t('هنوز نوع آیتمی تعریف نشده است.', 'No item types are defined yet.')}</p>
            )}
            {items.definitions.map((item) => (
              <fieldset className="builder-item" key={item.id}>
                <legend>{t('نوع آیتم', 'Item type')}</legend>
                <LocalizedFields
                  label={['نام آیتم', 'Item name']}
                  value={item.name}
                  onChange={(name) =>
                    update(
                      items.definitions.map((entry) => (entry.id === item.id ? { ...entry, name } : entry)),
                    )
                  }
                />
                <LocalizedFields
                  label={['توضیح آیتم', 'Item description']}
                  value={item.description}
                  long
                  onChange={(description) =>
                    update(
                      items.definitions.map((entry) =>
                        entry.id === item.id ? { ...entry, description } : entry,
                      ),
                    )
                  }
                />
                <p className="catalog-meta">
                  <bdi>{item.id}</bdi>
                </p>
                <Choices
                  label={t('منابع قاعده آیتم', 'Item rule sources')}
                  options={value.provenance.sources.map((source) => ({ id: source.id, label: source.title }))}
                  value={item.ruleRefs}
                  onChange={(ruleRefs) =>
                    update(
                      items.definitions.map((entry) =>
                        entry.id === item.id ? { ...entry, ruleRefs } : entry,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => update(items.definitions.filter((entry) => entry.id !== item.id))}
                >
                  {t('حذف نوع آیتم', 'Remove item type')}
                </Button>
              </fieldset>
            ))}
            <Button
              type="button"
              variant="secondary"
              disabled={items.definitions.length >= 1000}
              onClick={() =>
                update([
                  ...items.definitions,
                  {
                    id: newId('item'),
                    name: { fa: 'آیتم تازه', en: 'New item' },
                    description: { fa: '', en: '' },
                    ruleRefs: [],
                  },
                ])
              }
            >
              {t('افزودن نوع آیتم', 'Add item type')}
            </Button>
          </>
        )}
      </div>
    </details>
  );
}
