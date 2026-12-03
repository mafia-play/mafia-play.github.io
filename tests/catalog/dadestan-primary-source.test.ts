import { describe, expect, it } from 'vitest';
import primary from '../../research/updates/zzz-winclub-dadestan-2026-12-02.json';
import catalog from '../../src/data/research.generated.json';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { latestQuestionReview } from '../../src/features/catalog/questionReviews';

describe('Dadsetan primary carousel provenance', () => {
  it('adds the observed original post without replacing earlier source profiles', () => {
    const scenario = catalog.scenarios.find((row) => row.id === 'fa_dadestan_club_lahijan')!;
    expect(scenario.support).toBe('research');
    expect(scenario.url).toBe('https://www.instagram.com/p/DfjvT7vCCB8/');
    expect(scenario.sourceIds).toEqual([
      'CLD-S01',
      'CORE-WIN-DADESTAN-VIDEO',
      'CORE-FARID-DADESTAN',
      'USR-PANAHBAN-20261123',
      'CLD-WIN-PRIMARY-20261202',
      'CLD-WIN-NATIVE-20261203',
    ]);
    const source = catalog.sources.find((row) => row.id === 'CLD-WIN-PRIMARY-20261202')!;
    expect(source.sourceDate).toContain('2026-11-10T10:54:45.000Z');
    expect(source.sourceDate).toContain('2026-11-17T17:15:37.000Z');
    expect(source.publisher).toContain('rules designer unverified');
    expect(source.limits).toContain('No raw-image identity');
    expect(scenario.fields[14]).toContain('a night-kill purpose and a following-day joint exit');
    expect(scenario.fields[14]).toContain('does not print Farid’s later-exit condition');
  });

  it('keeps original question identities and scoped states rather than closing an edition', () => {
    const actual = Array.from({ length: 20 }, (_, index) =>
      latestQuestionReview(`CLD-O${String(index + 1).padStart(2, '0')}`, 'fa_dadestan_club_lahijan'),
    );
    expect(actual.map((row) => row?.number)).toEqual(Array.from({ length: 20 }, (_, index) => index + 1));
    expect(actual.map((row) => row?.verificationState)).toEqual([
      'unresolved',
      'partial',
      'unresolved',
      'partial',
      'partial',
      'verified',
      'partial',
      'partial',
      'partial',
      'partial',
      'unresolved',
      'partial',
      'verified',
      'verified',
      'partial',
      'unresolved',
      'partial',
      'unresolved',
      'unresolved',
      'partial',
    ]);
    expect(primary.questions).toEqual([]);
    expect(primary.rolePatches).toEqual([]);
    expect(projectScenarios.some((row) => row.id === 'fa_dadestan_club_lahijan')).toBe(false);
    expect(projectScenarios.find((row) => row.id === 'mafia-play-dadestan10')).toMatchObject({
      execution: 'manual',
      winRules: [],
    });
    expect(catalog.scenarios).toHaveLength(30);
    expect(catalog.roles).toHaveLength(202);
  });
});
