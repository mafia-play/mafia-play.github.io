import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  bazporsSourceReferenceEntry as entry,
  bazporsSourceReferenceGuide as guide,
  bazporsSourceReferenceSources as sources,
} from '../../src/data/guides/bazpors-source-reference';
import readings from '../../research/verification/bazpors-readings-2026-12-29.json';
import { validateScenario } from '../../src/domain';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';

function section(id: string) {
  const value = guide.sections.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Bazpors section ${id}`);
  return value;
}

function example(id: string) {
  const value = entry.examples.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Bazpors example ${id}`);
  return value;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Bazpors source reference', () => {
  it('offers reference content without a scenario, deck or setup contract', () => {
    expect(entry).toMatchObject({
      id: 'bazpors-source-reference',
      scenarioId: 'fa_bazpors',
      support: 'source-reference',
      version: 'sources-2026-12-29-reference-1',
    });
    for (const field of ['execution', 'phases', 'presets', 'winRules', 'referenceRoster', 'route'])
      expect(entry).not.toHaveProperty(field);
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((item) => item.id === entry.id || item.id === 'fa_bazpors')).toBe(false);
    expect(section('scope').body.en).toContain('no dealing or automatic execution');
    expect(section('scope').body.fa).toContain('تقسیم نقش یا اجرای خودکار ندارد');
  });

  it('closes all bilingual sections over exact sources and bounded inert text', () => {
    expect(guide.sections).toHaveLength(18);
    expect(new Set(guide.sections.map((item) => item.id)).size).toBe(18);
    expect(sources).toHaveLength(4);
    const ids = new Set(sources.map((source) => source.id));
    for (const value of guide.sections) {
      expect(value.ruleRefs.length).toBeGreaterThan(0);
      for (const ref of value.ruleRefs) expect(ids.has(ref), ref).toBe(true);
      for (const text of [value.title, value.body]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
        expect(text.fa.length).toBeLessThan(20000);
        expect(text.en.length).toBeLessThan(20000);
        expect(`${text.fa}${text.en}`).not.toMatch(
          /<\/?(?:script|iframe|img|svg)|javascript:|[\u2013\u2014]/iu,
        );
      }
    }
    for (const source of sources) {
      expect(source.accessedAt).toBeNull();
      expect(source.locator).toContain('December 29');
      expect(new URL(source.url!).protocol).toBe('https:');
    }
  });

  it('keeps the special ballot subjects out and does not invent an ordinary second exit', () => {
    const value = example('bazpors-tg-subjects-tied-vote');
    expect(value.outcomes).toMatchObject({
      subjectVoters: 0,
      otherVoters: 8,
      tiedFourFourExits: 0,
      dayContinues: true,
    });
    expect(section('special-voters').ruleRefs).toEqual(['BZREF-01', 'BZREF-02']);
    expect(section('special-voters').body.en).toContain('from the new day speaking head');
    expect(section('special-voters').body.en).toContain('Vigiato');
    expect(section('special-tally').body.en).toContain('Equal totals remove neither subject');
    expect(section('day-continuation').body.en).toContain(
      'does not prove that a second ordinary exit is permitted or mandatory',
    );
  });

  it('separates NATO use and a wrong guess from ordinary shots and Shiad repeats', () => {
    expect(example('bazpors-vigiato-nato-wrong-guess').outcomes).toMatchObject({
      natoOwnExitFromWrongGuess: false,
      ordinaryTeamShotAvailable: false,
      statedLifetimeUses: 1,
    });
    expect(example('bazpors-shiad-consecutive-detective').outcomes).toMatchObject({
      repeatAllowed: true,
      firstNonBossMafiaInquiry: 'negative',
      secondNonBossMafiaInquiry: 'negative',
    });
    expect(section('nato').body.en).toContain('without a separate wrong-guess penalty sentence');
    expect(section('nato').body.en).toContain('do not settle combination with Yakuza');
    expect(section('shiad').body.en).toContain('does not define other roles repeats');
  });

  it('keeps cancellation distinct from the specifically sourced refund branch', () => {
    expect(example('bazpors-vigiato-cancel-versus-refund').outcomes).toMatchObject({
      targetNightShotRefund: true,
      voluntaryMiddayCancelRefund: false,
      voluntaryCancelSubjectExit: false,
    });
    expect(section('refund-branches').body.en).toContain('does not settle every departure cause');
    expect(section('midday-choice').body.en).toContain('even when Investigator was removed that night');
    expect(section('two-subjects').body.en).toContain('requires both to remain alive');
    expect(section('two-subjects').title.en).not.toContain('night-start');
  });

  it('preserves incompatible durations, disclosure, recognition and Researcher clauses', () => {
    expect(section('defense-turns').body.en).toContain('30 seconds');
    expect(section('defense-turns').body.en).toContain('one minute');
    expect(section('special-disclosure').body.en).toContain('Full-role and team-only');
    expect(section('yakuza-conflicts').body.en).toContain('same-night recognition');
    expect(section('yakuza-conflicts').body.en).toContain('following night');
    expect(section('researcher-conflicts').body.en).toContain('excluding Boss and ordinary Mafia');
    expect(section('researcher-conflicts').body.en).toContain('also include ordinary Mafia');
    expect(section('remaining-scope').body.en).toContain('complete ordinary ballots');
    for (const value of entry.examples) {
      expect(value.kind).toBe('project-authored');
      expect(value.scope).toContain('no complete-night or game outcome');
      expect(value.limits.fa.trim()).not.toBe('');
      expect(value.limits.en.trim()).not.toBe('');
    }
  });

  it('pins actual captured bytes without adding a transcript or a fresh audio claim', () => {
    expect(entry.sourcePins).toEqual(
      readings.sources.map(({ sourceId, sha256, bytes }) => ({ sourceId, sha256, bytes })),
    );
    expect(readings.sources.find((value) => value.sourceId === 'BZREF-01')).toMatchObject({
      sha256: '68f9ef1d5f198a3e69cc88372174b07a9a3aecbfe5572da74877b7bf258e6d12',
      bytes: 12695,
      newRemoteAccess: true,
    });
    expect(readings.sources.find((value) => value.sourceId === 'BZREF-04')).toMatchObject({
      originalAccessDate: '2026-12-01',
      independentReadDate: '2026-12-29',
      newRemoteAccess: false,
      fullAudioVerified: false,
    });
    expect(JSON.stringify(readings)).not.toMatch(/"(?:transcript|rawText|body|comments)"\s*:/u);
  });

  it.each(['fa', 'en'] as const)(
    'renders the selected-language reference and source links (%s)',
    (language) => {
      vi.stubGlobal('localStorage', {
        getItem: () => JSON.stringify({ language, digits: language }),
      });
      const html = renderToStaticMarkup(
        createElement(PreferencesProvider, {
          children: createElement(ScenarioGuideContent, { guide, sources }),
        }),
      );
      expect(html).toContain(guide.title[language]);
      expect(html).toContain(section('special-voters').title[language]);
      expect(html).toContain(section('remaining-scope').body[language]);
      expect(html).toContain('noopener noreferrer');
      expect(html).not.toMatch(/data-scenario-setup|Set up game|تنظیم بازی/u);
    },
  );
});
