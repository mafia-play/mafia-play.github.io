import type { PhaseDefinition, ScenarioDefinition } from '../../domain/types';
import { Field } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';

export function changePhaseActorOrder(
  scenario: ScenarioDefinition,
  phaseId: string,
  actorOrder: PhaseDefinition['actorOrder'] | null,
): ScenarioDefinition {
  const phase = scenario.phases.find((entry) => entry.id === phaseId);
  if (!phase) throw new Error('UNKNOWN_PHASE');
  if (actorOrder && (phase.resolution !== 'sequential' || phase.voting))
    throw new Error('ACTOR_ORDER_REQUIRES_SEQUENTIAL');
  const phases: readonly PhaseDefinition[] = scenario.phases.map((entry) => {
    if (entry.id !== phaseId) return entry;
    const { actorOrder: _previous, ...rest } = entry;
    return actorOrder ? { ...rest, actorOrder } : rest;
  });
  const requiredCapabilities = actorOrder
    ? [...new Set([...scenario.requiredCapabilities, 'phase-actor-order.v1'])]
    : phases.some((entry) => entry.actorOrder)
      ? [...scenario.requiredCapabilities]
      : scenario.requiredCapabilities.filter((capability) => capability !== 'phase-actor-order.v1');
  return { ...scenario, phases, requiredCapabilities };
}

export function PhaseActorOrderEditor({
  scenario,
  phaseId,
  onChange,
}: {
  scenario: ScenarioDefinition;
  phaseId: string;
  onChange: (scenario: ScenarioDefinition) => void;
}) {
  const { t } = usePrefs();
  const phase = scenario.phases.find((entry) => entry.id === phaseId);
  if (!phase) return null;
  const allowed = phase.resolution === 'sequential' && !phase.voting;
  return (
    <div>
      <Field label={t('ترتیب بازیکنان با توانایی مشترک', 'Actors sharing one ability')}>
        <select
          value={phase.actorOrder ?? ''}
          disabled={!allowed && !phase.actorOrder}
          onChange={(event) =>
            onChange(
              changePhaseActorOrder(
                scenario,
                phaseId,
                (event.target.value || null) as PhaseDefinition['actorOrder'] | null,
              ),
            )
          }
        >
          <option value="">
            {t('بدون ترتیب؛ در صورت چند اقدام، داوری لازم است', 'No order; multiple actions need a ruling')}
          </option>
          <option value="seat-ascending" disabled={!allowed}>
            {t('شماره صندلی از کم به زیاد', 'Seat number from low to high')}
          </option>
          <option value="seat-descending" disabled={!allowed}>
            {t('شماره صندلی از زیاد به کم', 'Seat number from high to low')}
          </option>
        </select>
      </Field>
      <p className="field-hint">
        {t(
          'این ترتیب فقط بین بازیکنان همان توانایی اعمال می‌شود. تقدم توانایی‌ها را در فهرست اثرها جدا تعیین کنید. شماره صندلی، شماره ثابت زمان شروع بازی است.',
          'This order applies within one ability. Set the order between abilities separately below. Seat numbers are fixed when the game starts.',
        )}
      </p>
      {!allowed && phase.actorOrder && (
        <p role="alert">
          {t(
            'ترتیب بازیکنان فقط در مرحله ترتیبی بدون رای‌گیری اجرا می‌شود. مقدار ذخیره‌شده را پاک کنید یا روش حل مرحله را اصلاح کنید.',
            'Actor order runs only in a sequential phase without voting. Clear the saved order or correct the phase resolution method.',
          )}
        </p>
      )}
    </div>
  );
}
