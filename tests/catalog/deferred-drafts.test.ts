import { describe, expect, it, vi } from 'vitest';
import { DraftQueue, type DraftPersistence } from '../../src/app/draftQueue';
import { workshopScenario } from '../../src/data/workshop-scenario';
import type { EffectDefinition, ScenarioDefinition } from '../../src/domain/types';
import { validateScenario } from '../../src/domain';
import { validScenarioDraft } from '../../src/features/catalog/drafts';
import { exportScenarioPackage, phaseSupport } from '../../src/features/catalog/packages';
import { createDeferredEffect } from '../../src/features/catalog/DeferredEffectEditor';

function source(effect: EffectDefinition = createDeferredEffect()): ScenarioDefinition {
  const base = structuredClone(workshopScenario);
  return {
    ...base,
    requiredCapabilities: [...base.requiredCapabilities, 'phase-deferred.v1'],
    roles: base.roles.map((role, index) =>
      index
        ? role
        : {
            ...role,
            abilities: role.abilities.map((ability, position) =>
              position ? ability : { ...ability, effects: [effect] },
            ),
          },
    ),
  };
}

describe('recoverable deferred drafts', () => {
  const good = createDeferredEffect();
  it.each([
    ['zero transitions', { ...good, afterTransitions: 0 }],
    ['fractional transitions', { ...good, afterTransitions: 2.5 }],
    ['too many transitions', { ...good, afterTransitions: 101 }],
    ['empty source statuses', { ...good, sourcePolicy: { ...good.sourcePolicy, statuses: [] } }],
    ['empty target statuses', { ...good, targetPolicy: { ...good.targetPolicy, statuses: [] } }],
    ['empty target teams', { ...good, targetPolicy: { ...good.targetPolicy, teamIds: [] } }],
  ])('retains and repairs %s through persisted drafts', async (_label, effect) => {
    const edited = source(effect as EffectDefinition),
      original = structuredClone(edited);
    expect(validateScenario(edited).valid).toBe(false);
    expect(() => exportScenarioPackage([edited])).toThrow('INVALID_SCENARIO');
    const data: { value: ScenarioDefinition; revision: number }[] = [];
    const persistence: DraftPersistence<ScenarioDefinition> = {
      read: async () => structuredClone(data.at(-1) ?? null),
      write: async (value, expectedRevision) => {
        expect(expectedRevision).toBe(data.at(-1)?.revision ?? null);
        const revision = (data.at(-1)?.revision ?? 0) + 1;
        data.push({ value: structuredClone(value), revision });
        return { revision };
      },
    };
    const onError = vi.fn();
    const make = () =>
      new DraftQueue({
        initial: source(),
        valid: validScenarioDraft,
        persistence,
        onChange: () => {},
        onError,
      });
    const first = make();
    await first.load();
    expect(first.update(edited)).toBe(true);
    expect(await first.flush()).toBe(true);
    expect(data.at(-1)?.value).toEqual(original);
    expect(edited).toEqual(original);
    first.dispose();
    const recovered = make();
    await recovered.load();
    expect(recovered.snapshot.value).toEqual(original);
    expect(recovered.update(source())).toBe(true);
    expect(await recovered.flush()).toBe(true);
    expect(validateScenario(recovered.snapshot.value).valid).toBe(true);
    expect(onError).not.toHaveBeenCalled();
    recovered.dispose();
  });

  it('refuses unsafe fields and nested mechanics without treating a missing capability as support', () => {
    for (const effect of [
      { ...good, afterTransitions: Number.NaN },
      { ...good, sourcePolicy: { ...good.sourcePolicy, mayAct: 'maybe' } },
      { ...good, targetPolicy: { ...good.targetPolicy, script: 'run()' } },
      { ...good, effect: createDeferredEffect() },
    ])
      expect(validScenarioDraft(source(effect as EffectDefinition))).toBe(false);
    const missing = { ...source(), requiredCapabilities: [] };
    expect(validateScenario(missing).valid).toBe(true);
    expect(phaseSupport(missing, missing.phases.find((phase) => phase.id === 'night')!)).toMatchObject({
      status: 'ruling-required',
      reasons: expect.arrayContaining(['MECHANIC_CAPABILITY_REQUIRED']),
    });
  });
});
