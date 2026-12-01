import { describe, expect, it, vi } from 'vitest';
import { DraftQueue, type DraftPersistence } from '../../src/app/draftQueue';
import { workshopScenario } from '../../src/data/workshop-scenario';
import { validateScenario } from '../../src/domain/validation';
import type { ScenarioDefinition, WinnerPlayerSelector } from '../../src/domain/types';
import { validScenarioDraft } from '../../src/features/catalog/drafts';
import { exportScenarioPackage } from '../../src/features/catalog/packages';

function source(selector: unknown): ScenarioDefinition {
  const base = structuredClone(workshopScenario);
  return {
    ...base,
    requiredCapabilities: [...base.requiredCapabilities, 'individual-winners.v1'],
    winRules: base.winRules.map((rule, index) =>
      index === 0 ? { ...rule, winnerTeamIds: [], winnerPlayers: selector as WinnerPlayerSelector } : rule,
    ),
  };
}

describe('individual winner draft recovery', () => {
  it.each([
    ['unfinished role filter', { roleIds: [], teamIds: null, statuses: ['alive'] }],
    ['unfinished team filter', { roleIds: null, teamIds: [], statuses: ['eliminated'] }],
    ['unfinished status filter', { roleIds: null, teamIds: null, statuses: [] }],
  ])('retains %s through storage without relaxing strict output', async (_label, selector) => {
    const original = source(selector);
    const before = JSON.stringify(original);
    expect(validScenarioDraft(original)).toBe(true);
    expect(validateScenario(original).valid).toBe(false);
    expect(() => exportScenarioPackage([original])).toThrow('INVALID_SCENARIO');
    let saved: { value: ScenarioDefinition; revision: number } | null = null;
    const persistence: DraftPersistence<ScenarioDefinition> = {
      read: async () => structuredClone(saved),
      write: async (value, expectedRevision) => {
        expect(expectedRevision).toBe(saved?.revision ?? null);
        const revision = (saved?.revision ?? 0) + 1;
        saved = { value: structuredClone(value), revision };
        return { revision };
      },
    };
    const onError = vi.fn();
    const make = () =>
      new DraftQueue({
        initial: source({ roleIds: null, teamIds: null, statuses: ['alive'] }),
        persistence,
        valid: validScenarioDraft,
        onChange: () => {},
        onError,
      });
    const queue = make();
    await queue.load();
    expect(queue.update(original)).toBe(true);
    expect(await queue.flush()).toBe(true);
    const reloaded = make();
    await reloaded.load();
    expect(reloaded.snapshot.value).toEqual(original);
    expect(JSON.stringify(original)).toBe(before);
    expect(reloaded.update(source({ roleIds: null, teamIds: null, statuses: ['eliminated'] }))).toBe(true);
    expect(await reloaded.flush()).toBe(true);
    expect(validateScenario(reloaded.snapshot.value).valid).toBe(true);
    expect(onError).not.toHaveBeenCalled();
    queue.dispose();
    reloaded.dispose();
  });

  it('refuses malformed or executable selector extensions as drafts', () => {
    for (const selector of [
      null,
      { roleIds: null, teamIds: null, statuses: ['unknown'] },
      { roleIds: [42], teamIds: null, statuses: ['alive'] },
      { roleIds: null, teamIds: null },
      { roleIds: null, teamIds: null, statuses: ['alive'], script: 'doSomething()' },
    ])
      expect(validScenarioDraft(source(selector))).toBe(false);
  });
});
