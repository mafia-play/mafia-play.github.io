import { describe, expect, it, vi } from 'vitest';
import { DraftQueue, type DraftPersistence } from '../../src/app/draftQueue';
import { workshopScenario } from '../../src/data/workshop-scenario';
import type { EffectDefinition, ScenarioDefinition } from '../../src/domain/types';
import { validateScenario } from '../../src/domain';
import { validScenarioDraft } from '../../src/features/catalog/drafts';
import { exportScenarioPackage } from '../../src/features/catalog/packages';

const redirect: Extract<EffectDefinition, { kind: 'redirect' }> = {
  kind: 'redirect',
  from: { kind: 'selected', index: 0 },
  to: { kind: 'actor' },
  abilityIds: null,
  limit: 'one-intent',
  chaining: 'single-hop',
  duration: 'phase',
  stacking: 'first-match',
};
function source(effect: EffectDefinition = redirect): ScenarioDefinition {
  const scenario = structuredClone(workshopScenario);
  return {
    ...scenario,
    requiredCapabilities: [...scenario.requiredCapabilities, 'phase-redirect.v1'],
    roles: scenario.roles.map((role, index) =>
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

describe('recoverable redirection drafts', () => {
  it.each([
    ['empty selected ability scope', { ...redirect, abilityIds: [] }],
    ['negative selected position', { ...redirect, from: { kind: 'selected', index: -1 } }],
    ['position beyond the wire bound', { ...redirect, from: { kind: 'selected', index: 10000 } }],
    ['fractional selected position', { ...redirect, to: { kind: 'selected', index: 0.5 } }],
  ] as const)('persists and repairs %s without promoting it to valid rules', async (_name, effect) => {
    const edited = source(effect as EffectDefinition),
      original = structuredClone(edited);
    expect(validateScenario(edited).valid).toBe(false);
    expect(() => exportScenarioPackage([edited])).toThrow('INVALID_SCENARIO');
    const data: { record: { value: ScenarioDefinition; revision: number } | null } = { record: null };
    const persistence: DraftPersistence<ScenarioDefinition> = {
      read: async () => structuredClone(data.record),
      write: async (value, expectedRevision) => {
        expect(expectedRevision).toBe(data.record?.revision ?? null);
        const revision = (data.record?.revision ?? 0) + 1;
        data.record = { value: structuredClone(value), revision };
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
    expect(data.record?.value).toEqual(original);
    expect(edited).toEqual(original);
    first.dispose();
    const recovered = make();
    await recovered.load();
    expect(recovered.snapshot).toMatchObject({ value: original, conflict: false });
    expect(recovered.update(source())).toBe(true);
    expect(await recovered.flush()).toBe(true);
    expect(validateScenario(recovered.snapshot.value).valid).toBe(true);
    expect(onError).not.toHaveBeenCalled();
    recovered.dispose();
  });

  it('still rejects unknown binding kinds, extra properties and unsafe values', () => {
    for (const from of [
      { kind: 'other' },
      { kind: 'actor', index: 1 },
      { kind: 'selected', index: '1' },
      { kind: 'selected', index: Number.NaN },
      { kind: 'selected', index: 0, code: 'run()' },
    ])
      expect(validScenarioDraft(source({ ...redirect, from } as EffectDefinition))).toBe(false);
  });
});
