import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  hannibalSourceReferenceEntry as entry,
  hannibalSourceReferenceGuide as guide,
  hannibalSourceReferenceSources as sources,
  hannibalSourceReferenceExamples as examples,
} from '../../src/data/guides/hannibal-source-reference';
import readings from '../../research/verification/hannibal-reference-readings-2026-12-29.json';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { validateScenario } from '../../src/domain';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';

const sourceUrl = 'https://www.youtube.com/watch?v=VY15KLeWlZM';
const sourceSha256 = '9f0cc39bcd10d46deac5ddfc5a70619e564744eb4e6fc4c329ccf54724f48a33';

function section(id: string) {
  const found = guide.sections.find((value) => value.id === id);
  if (!found) throw new Error(`TEST_ONLY missing Hannibal section ${id}`);
  return found;
}

function example(id: string) {
  const found = examples.find((value) => value.id === id);
  if (!found) throw new Error(`TEST_ONLY missing Hannibal example ${id}`);
  return found;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Hannibal caption-scoped source reference', () => {
  it('has reference content without dealing, automatic powers or a scenario contract', () => {
    expect(entry).toMatchObject({
      id: 'hannibal-source-reference',
      scenarioId: 'fa_hannibal',
      support: 'source-reference',
      version: 'sources-2026-12-29-reference-1',
    });
    for (const field of ['execution', 'phases', 'presets', 'roles', 'winRules', 'route', 'startGame'])
      expect(entry).not.toHaveProperty(field);
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((value) => value.id === entry.id || value.id === 'fa_hannibal')).toBe(false);
    expect(section('remaining-scope').body.en).toMatch(/ballot|vot/iu);
    expect(section('remaining-scope').body.en).toMatch(/victor|ending|win/iu);
  });

  it('pins the original caption acquisition and distinguishes the local reread from audio', () => {
    expect(entry.sourcePins).toEqual([{ sourceId: 'HREF-01', sha256: sourceSha256, bytes: 31625 }]);
    expect(sources).toHaveLength(1);
    expect(sources[0]).toMatchObject({ id: 'HREF-01', url: sourceUrl, accessedAt: null });
    expect(sources[0].locator).toContain('December 3, 2026');
    expect(sources[0].locator).toContain('December 29, 2026');
    expect(sources[0].locator).toContain('264 rows');
    expect(sources[0].locator).toContain('00:01 to 24:16');
    expect(sources[0].locator).toContain(sourceSha256);
    expect(sources[0].locator).toContain('not a fresh remote retrieval');
    expect(sources[0].locator).toContain('independent audio check');
    expect(sources[0].locator).toContain('complete card-image review');
    expect(readings.sources).toHaveLength(1);
    expect(readings.sources[0]).toMatchObject({
      sourceId: 'HREF-01',
      url: sourceUrl,
      sha256: sourceSha256,
      bytes: 31625,
      originalAccessDate: '2026-12-03',
      previousDocumentedRereadDate: '2026-12-12',
      independentReadDate: '2026-12-29',
      captionRows: 264,
      firstTimestamp: '00:01',
      lastTimestamp: '24:16',
      newRemoteAccess: false,
      fullAudioVerified: false,
      fullVideoWatched: false,
      completeCardImagesVerified: false,
    });
    expect(readings.historicalQuestionStatesChanged).toBe(false);
    expect(readings.originalQuestionTextOrIdsChanged).toBe(false);
    expect(readings.sourceBaselineRewritten).toBe(false);
    expect(readings.publisherEquivalenceClaimed).toBe(false);
    expect(readings.completeProfileOrReleasePromoted).toBe(false);
    expect(readings.runtimeDefinitionAdded).toBe(false);
    expect(readings.automaticExecutionClaimed).toBe(false);
    for (const field of ['text', 'html', 'transcript', 'audio', 'comments'])
      expect(readings.sources[0]).not.toHaveProperty(field);
  });

  it('closes every bilingual section and example over the one actual teaching source', () => {
    expect(guide.sections.map((value) => value.id)).toEqual([
      'scope',
      'ten-player-boundary',
      'offer-choice',
      'fan-branches',
      'godfather-team-offense',
      'shadow-reflection',
      'shadow-shot-limit',
      'champion',
      'doctor',
      'doctor-nato-carry',
      'doctor-shadow',
      'detective',
      'architect-speech',
      'architect-vote-order',
      'architect-death-limits',
      'avenger',
      'hannibal-day-link',
      'nato-power-differences',
      'worked-examples',
      'remaining-scope',
    ]);
    for (const value of guide.sections) {
      expect(value.ruleRefs).toEqual(['HREF-01']);
      for (const text of [value.title, value.body]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
        expect(text.fa.length).toBeLessThan(20000);
        expect(text.en.length).toBeLessThan(20000);
        expect(`${text.fa}${text.en}`).not.toMatch(
          /<\/?(?:script|iframe|svg|img)|javascript:|[\u2013\u2014]/iu,
        );
      }
    }
    expect(readings.sectionEvidence.map((value) => value.sectionId)).toEqual(
      guide.sections.map((value) => value.id),
    );
    for (const value of readings.sectionEvidence) {
      expect(value.sourceId).toBe('HREF-01');
      expect(value.windows.length).toBeGreaterThan(0);
      expect(value.basis.trim()).not.toBe('');
    }
    expect(entry.examples).toEqual(examples);
    expect(examples).toHaveLength(6);
    expect(new Set(examples.map((value) => value.id)).size).toBe(6);
    for (const value of examples) {
      for (const text of [value.title, value.situation, value.result, value.limits]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
      }
      expect(value.source.sourceId).toBe('HREF-01');
      expect(value.source.url).toBe(sourceUrl);
      expect(value.source.windows.length).toBeGreaterThan(0);
      expect(value.source.windows.every((window) => /^\d{2}:\d{2}-\d{2}:\d{2}$/u.test(window))).toBe(true);
      expect(['direct-source-clause', 'consequence-of-explicit-clauses']).toContain(value.source.basis);
    }
  });

  it('keeps the three offer/Fan branches inside the same ten dealt identities', () => {
    expect(example('hannibal-offer-accepted').expected).toEqual({
      chosenRole: 'godfather',
      chosenTeam: 'mafia',
      fanRole: 'doctor',
      fanTeam: 'town',
      consultationAllowed: false,
      extraCardDealt: false,
    });
    expect(example('hannibal-offer-refused').expected).toEqual({
      chosenRole: 'doctor',
      chosenTeam: 'town',
      fanRole: 'godfather',
      fanTeam: 'mafia',
      extraCardDealt: false,
    });
    expect(example('hannibal-fan-selected').expected).toEqual({
      fanRole: 'godfather',
      fanTeam: 'mafia',
      townRoleTransferred: false,
      extraCardDealt: false,
    });
    expect(example('hannibal-offer-accepted').source.windows).toContain('03:19-04:29');
    expect(example('hannibal-offer-refused').source.windows).toContain('03:37-04:17');
    expect(example('hannibal-fan-selected').source.windows).toContain('04:17-04:34');
    expect(section('ten-player-boundary').body.en).toMatch(/Hannibal and Shadow|two (?:initial )?Mafia/iu);
  });

  it('carries two saves across the announced NATO night without creating a third', () => {
    const value = example('hannibal-doctor-nato-carry');
    expect(value.expected).toEqual({
      skipNightSaves: 0,
      natoNightSaves: 0,
      followingNightSaves: 2,
      accumulatedThree: false,
    });
    expect(value.situation.en).toContain('Doctor remains alive');
    expect(value.source.windows).toEqual(['11:16-12:19', '13:11-13:27']);
    expect(value.limits.en).toContain('not a general rule');
    expect(value.limits.en).toContain('reflection');
    for (const name of ['natoLifetimeUses', 'bankRemainingAfterShadow', 'forcedSelfChoiceCharged'])
      expect(value.expected).not.toHaveProperty(name);
  });

  it('labels the composed Champion/Doctor case as a bounded deduction', () => {
    const value = example('hannibal-champion-protected-doctor');
    expect(value.expected).toEqual({
      doctorRedirected: false,
      championSurvives: true,
      championArmorSpent: false,
    });
    expect(value.source.basis).toBe('consequence-of-explicit-clauses');
    expect(value.source.windows).toEqual(['06:39-07:23', '09:16-10:43']);
    expect(value.situation.en).toContain('No other damage or death');
    expect(value.limits.en).toContain('not a separately narrated case');
    expect(value.limits.en).toContain('no NATO immunity');
  });

  it('does not extend the Hannibal day link to an Avenger night reaction', () => {
    const value = example('hannibal-avenger-night-link');
    expect(value.expected).toEqual({ avengerExits: true, hannibalExits: true, linkedTownExits: false });
    expect(value.situation.en).toContain('without Doctor rescue');
    expect(value.situation.en).toContain('no other protection');
    expect(value.source.windows).toEqual(['19:39-20:33', '21:40-22:16']);
    expect(value.limits.en).toContain('rescue of the reaction target');
    expect(value.limits.en).toContain('victory timing');
  });

  it('keeps NATO card delivery distinct from a retaliatory shot and from the shared offense', () => {
    const offense = section('godfather-team-offense').body.en;
    expect(offense).toContain('NATO replaces the shared shot');
    expect(offense).toContain('requires Godfather to remain in play');
    expect(offense).toContain('does not fully state NATO lifetime limits');
    const differences = section('nato-power-differences').body.en;
    expect(differences).toContain('Avenger killed through NATO has no retaliatory shot');
    expect(differences).toContain('previously planned card can still be delivered');
    expect(differences).toContain('two separate cases');
    expect(differences).toContain('not two simultaneous NATO attacks');
    expect(differences).toContain('not permission for every power to survive every death');
  });

  it('does not invent the reflected Doctor charge or a complete Architect ballot', () => {
    const doctor = section('doctor-shadow').body.en;
    expect(doctor).toContain('one self-save under Shadow');
    expect(doctor).toContain('does not separately state stored quota consumption');
    expect(doctor).toContain('whether the game-long self-save counter is charged');
    expect(section('architect-vote-order').body.en).toContain('next person in the selected direction');
    expect(section('architect-vote-order').body.en).toContain('not automatically clockwise');
    expect(section('architect-vote-order').body.en).toContain('tied-duel outcome remain unstated');
    expect(section('architect-death-limits').body.en).toContain('leaves pronouns unclear');
    expect(section('shadow-shot-limit').body.en).toContain('combined Shadow-and-shot procedure');
    for (const value of examples)
      for (const field of [
        'natoLifetimeUses',
        'bankRemainingAfterShadow',
        'forcedSelfChoiceCharged',
        'winner',
      ])
        expect(value.expected).not.toHaveProperty(field);
  });

  it.each(['fa', 'en'] as const)('renders the bounded guide in the selected language (%s)', (language) => {
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
    const html = renderToStaticMarkup(
      createElement(PreferencesProvider, {
        children: createElement(ScenarioGuideContent, { guide, sources }),
      }),
    );
    expect(html).toContain(guide.title[language]);
    expect(html).toContain(section('offer-choice').title[language]);
    expect(html).toContain(section('remaining-scope').title[language]);
    expect(html).toContain(sourceUrl);
    expect(html).toContain('noopener noreferrer');
    expect(html).not.toMatch(/data-scenario-setup|Set up game|تنظیم بازی/u);
  });
});
