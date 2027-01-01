import { describe, expect, it } from 'vitest';
import {
  negotiationSourceReferenceEntry as entry,
  negotiationSourceReferenceGuide as guide,
  negotiationSourceReferenceSources as sources,
} from '../../src/data/guides/negotiation-source-reference';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { validateScenario } from '../../src/domain';

const section = (id: string) => guide.sections.find((value) => value.id === id)!;
const example = (id: string) => entry.examples.find((value) => value.id === id)!;

describe('Negotiation source reference', () => {
  it('keeps the reference outside executable definitions and validates every bilingual source link', () => {
    expect(entry.support).toBe('source-reference');
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((profile) => profile.id === entry.id)).toBe(false);
    expect(projectScenarios.filter((value) => value.familyId === 'mafia-play-negotiation10')).toHaveLength(2);
    expect(guide.sections).toHaveLength(24);
    expect(sources).toHaveLength(18);
    expect(entry.version).toBe('sources-2026-12-29-reference-3');
    const ids = new Set(sources.map((source) => source.id));
    for (const value of guide.sections) {
      expect(value.title.fa.trim()).not.toBe('');
      expect(value.title.en.trim()).not.toBe('');
      expect(value.body.fa.trim()).not.toBe('');
      expect(value.body.en.trim()).not.toBe('');
      expect(value.ruleRefs.length).toBeGreaterThan(0);
      for (const ref of value.ruleRefs) expect(ids.has(ref), ref).toBe(true);
    }
    for (const value of sources) {
      expect((value.locator ?? '').trim()).not.toBe('');
      if (value.url) expect(new URL(value.url).protocol).toBe('https:');
    }
  });

  it('preserves the accepted fixed deck, resources and complete-phase endings', () => {
    expect(entry.referenceRoster.reduce((sum, row) => sum + row.count, 0)).toBe(10);
    expect(
      entry.referenceRoster.filter((row) => row.side === 'mafia').reduce((sum, row) => sum + row.count, 0),
    ).toBe(3);
    expect(section('owner-night-choices').body.en).toContain('Two self-choices');
    expect(section('owner-night-choices').body.en).toContain('positive recruits for both inquiry roles');
    expect(section('armor-editions').body.en).toContain('both table modes');
    expect(section('owner-ballots-and-endings').body.en).toContain('After all phase effects');
    expect(section('owner-ballots-and-endings').body.en).toContain('simultaneous zero teams is a draw');
    expect(section('source-differences').body.en).toContain('does not supply a complete larger deck');
  });

  it('does not substitute a source restriction or an internal contradiction for an owner choice', () => {
    expect(section('request-and-cost').body.en).toContain('Negotiator plus one teammate');
    expect(section('request-and-cost').body.en).toContain('accepted owner permission for lone recruitment');
    expect(section('source-differences').body.en).toContain('same Gorgine article');
    expect(section('source-differences').body.en).toContain('three opening nights');
    expect(section('source-differences').body.en).toContain('at least eight living players');
    expect(section('reporter').body.en).toContain('no tracking power');
    expect(section('armor-editions').body.en).toContain('one shared day/night shield');
    expect(section('armor-editions').body.en).toContain('permanently retaining a nonrecruitable marker');
  });

  it('keeps source-defined recruitment, recognition and penalty examples bounded', () => {
    expect(entry.examples).toHaveLength(9);
    expect(example('example-no-mafia-exit').outcomes).toMatchObject({ recruitmentUnlocked: false });
    expect(example('example-failed-request').outcomes).toMatchObject({
      success: false,
      attemptSpent: true,
    });
    expect(example('example-successful-conversion').outcomes).toMatchObject({
      convertedRole: 'ordinary-mafia',
      detectivePositiveSameNight: true,
      teamRecognition: 'following-night',
    });
    expect(example('example-recruit-sniper-doctor').outcomes).toMatchObject({
      targetExitsFromThisShot: false,
    });
    expect(example('example-sniper-boss').outcomes).toMatchObject({
      shotSpent: true,
      targetExitsFromThisShot: false,
    });
    expect(example('example-sniper-own-exit').outcomes).toMatchObject({
      sniperOwnExit: true,
      townTargetHitBySniper: false,
      townArmoredChargeSpentBySniper: false,
    });
    expect(section('before-full-play').body.en).toContain('Actor death');
    expect(section('before-full-play').body.en).toContain('once-only armor');
    for (const value of entry.examples) expect(value.scope).toContain('no complete-night or game outcome');
  });
});
