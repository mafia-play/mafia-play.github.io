import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  godfatherNostradamusSourceReferenceEntry as entry,
  godfatherNostradamusSourceReferenceGuide as guide,
  godfatherNostradamusSourceReferenceSources as sources,
  godfatherNostradamusSourceReferenceExamples as examples,
} from '../../src/data/guides/godfather-nostradamus-source-reference';
import readings from '../../research/verification/godfather-nostradamus-reference-readings-2026-12-31.json';
import historicalReview from '../../research/verification/questions-001-090-2026-12-01.json';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { validateScenario } from '../../src/domain';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';

const sourceUrl = 'https://www.youtube.com/watch?v=IX32B9vHFwE';
const nativeSha256 = 'ccdbc9e430ca1c0b031b54d6151dcdb18537b40591234b73a7888826b689d43f';
const preservedSha256 = '176b24e14f14dc4dc0c5b9a534ab9c52779abab895ad5197ba88f0aac89c7c38';

function section(id: string) {
  const value = guide.sections.find((candidate) => candidate.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Godfather source section ${id}`);
  return value;
}

function example(id: string) {
  const value = examples.find((candidate) => candidate.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Godfather source example ${id}`);
  return value;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Godfather Nostradamus independent teaching reference', () => {
  it('adds a reference rather than a dealable or automatic rules profile', () => {
    expect(entry).toMatchObject({
      id: 'godfather-nostradamus-source-reference',
      scenarioId: 'fa_godfather_nost',
      version: 'sources-2026-12-31-reference-1',
      support: 'source-reference',
    });
    for (const name of ['execution', 'roles', 'presets', 'phases', 'winRules', 'route', 'startGame'])
      expect(entry).not.toHaveProperty(name);
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((value) => value.id === entry.id || value.id === entry.scenarioId)).toBe(
      false,
    );
    expect(section('roles-not-deck').body.en).toContain('does not explicitly fix total players');
    expect(section('roles-not-deck').body.en).toContain('ordinary-Town copies');
    expect(section('remaining-scope').body.en).toContain('ballot thresholds');
    expect(section('remaining-scope').body.en).toContain('all endings');
    expect(readings.runtimeDefinitionAdded).toBe(false);
    expect(readings.automaticExecutionClaimed).toBe(false);
    expect(readings.completeProfileOrReleasePromoted).toBe(false);
  });

  it('pins both actual caption artifacts to one authority without treating a reread as fresh access', () => {
    expect(entry.sourcePins).toEqual([
      { sourceId: 'GNREF-01', sha256: nativeSha256, bytes: 9236 },
      { sourceId: 'GNREF-02', sha256: preservedSha256, bytes: 18589 },
    ]);
    expect(sources).toHaveLength(2);
    expect(sources.map((value) => value.url)).toEqual([sourceUrl, sourceUrl]);
    expect(sources.every((value) => value.accessedAt === null)).toBe(true);
    expect(sources[0].locator).toContain('April 24, 2024');
    expect(sources[0].locator).toContain('December 31, 2026');
    expect(sources[0].locator).toContain('70 rows from 00:00 to 08:03');
    expect(sources[0].locator).toContain('not a second authority');
    expect(sources[1].locator).toContain('December 1, 2026');
    expect(sources[1].locator).toContain('139 preserved segments');
    expect(sources[1].locator).toContain('08:14.599');
    expect(sources[1].locator).toContain('not evidence of a longer watched video');
    expect(readings.sources[0]).toMatchObject({
      sourceId: 'GNREF-01',
      authorityId: 'NOST-VIDEO',
      sha256: nativeSha256,
      bytes: 9236,
      captionRows: 70,
      visiblePublicationDate: '2024-04-24',
      visibleDuration: '08:12',
      newRemoteAccess: true,
    });
    expect(readings.sources[1]).toMatchObject({
      sourceId: 'GNREF-02',
      authorityId: 'NOST-VIDEO',
      relationship: 'same-authority-duplicate-capture',
      sha256: preservedSha256,
      bytes: 18589,
      captionRows: 139,
      originalAccessDate: '2026-12-01',
      newRemoteAccess: false,
    });
    expect(readings.captionBodyComparison).toMatchObject({
      normalization: 'NFKC',
      whitespaceRemoved: true,
      normalizedCharacters: 3818,
      normalizedBodySha256: 'a07bc30bb074d41ad4b72283cc941ac013a925ca06a062f89bac426b68f50591',
      bodiesIdentical: true,
      independentAuthorities: 1,
      newRuleClausesFromFreshCapture: false,
    });
    for (const value of readings.sources) {
      expect(value.fullAudioVerified).toBe(false);
      expect(value.fullVideoWatched).toBe(false);
      expect(value.completeCardImagesVerified).toBe(false);
      expect(value.officialPublisherAttributionVerified).toBe(false);
      expect(value.officialEditionNumber).toBeNull();
      for (const field of ['text', 'transcript', 'audio', 'html', 'description'])
        expect(value).not.toHaveProperty(field);
    }
    expect(readings.publisherEquivalenceClaimed).toBe(false);
    expect(readings.otherArticleVariantsMerged).toBe(false);
  });

  it('keeps the exact original seven question identities and Q52 verified answer intact', () => {
    expect(
      readings.questionBoundaries.map((value) => [value.number, value.questionIds, value.verificationState]),
    ).toEqual([
      [50, ['CORE-Q033'], 'partial'],
      [51, ['CORE-Q034'], 'partial'],
      [52, ['CORE-Q035'], 'verified'],
      [53, ['CORE-Q036'], 'partial'],
      [54, ['CORE-Q037'], 'partial'],
      [55, ['CORE-Q038'], 'partial'],
      [56, ['CORE-Q039'], 'partial'],
    ]);
    for (const value of readings.questionBoundaries) {
      const prior = historicalReview.questions.find((candidate) => candidate.number === value.number);
      expect(prior).toBeDefined();
      expect(value).toMatchObject({
        scenarioId: prior?.scenarioId,
        questionFa: prior?.questionFa,
        questionIds: prior?.questionIds,
        verificationState: prior?.verificationState,
        ruleProfile: prior?.ruleProfile,
        stateChanged: false,
      });
    }
    expect(readings.historicalQuestionStatesChanged).toBe(false);
    expect(readings.originalQuestionTextOrIdsChanged).toBe(false);
    expect(readings.sourceBaselineRewritten).toBe(false);
    expect(section('nostradamus-alignment').body.en).toContain('side-choice rule is explicit');
    expect(guide.sections.some((value) => /question 52|سؤال ۵۲/u.test(value.body.en + value.body.fa))).toBe(
      false,
    );
  });

  it('maps twenty bilingual sections and eight bounded cases to the read lesson', () => {
    const ids = [
      'scope',
      'roles-not-deck',
      'boss-shot-armor',
      'sixth-sense',
      'matador',
      'saul-purchase',
      'nostradamus-inquiry',
      'nostradamus-alignment',
      'doctor-watson',
      'leon-shots',
      'citizen-kane',
      'kane-shot-night',
      'constantine',
      'face-off',
      'handcuff',
      'silence',
      'identity-reveal',
      'beautiful-mind',
      'worked-examples',
      'remaining-scope',
    ];
    expect(guide.sections.map((value) => value.id)).toEqual(ids);
    expect(readings.sectionEvidence.map((value) => value.sectionId)).toEqual(ids);
    for (const value of guide.sections) {
      expect(value.ruleRefs).toEqual(['GNREF-01']);
      for (const text of [value.title, value.body]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
        expect(text.fa.length).toBeLessThan(20000);
        expect(text.en.length).toBeLessThan(20000);
        expect(text.fa + text.en).not.toMatch(/<\/?(?:script|iframe|svg|img)|javascript:|[\u2013\u2014]/iu);
      }
    }
    for (const value of readings.sectionEvidence) {
      expect(value.sourceId).toBe('GNREF-01');
      expect(value.windows.length).toBeGreaterThan(0);
      expect(value.windows.every((window) => /^\d{2}:\d{2}-\d{2}:\d{2}$/u.test(window))).toBe(true);
      expect(value.basis.trim()).not.toBe('');
    }
    expect(entry.examples).toEqual(examples);
    expect(examples).toHaveLength(8);
    expect(new Set(examples.map((value) => value.id)).size).toBe(8);
    expect(readings.exampleScope.directClauseExamples).toEqual(examples.map((value) => value.id));
    for (const value of examples) {
      for (const text of [value.title, value.situation, value.result, value.limits]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
      }
      expect(value.source.sourceId).toBe('GNREF-01');
      expect(value.source.url).toBe(sourceUrl);
      expect(value.source.windows.length).toBeGreaterThan(0);
      expect(value.source.basis).toBe('direct-source-clause');
    }
  });

  it('does not count Godfather for Nostradamus while allowing Kane to expose that same role', () => {
    expect(example('nostradamus-two-forces-mafia').expected).toEqual({
      reportedCount: 2,
      godfatherCounted: false,
      sideChoice: 'mafia',
      freeChoice: false,
    });
    expect(example('nostradamus-one-allows-choice').expected).toEqual({
      reportedCount: 1,
      godfatherCounted: false,
      freeChoice: true,
      townChoiceAllowed: true,
    });
    expect(section('nostradamus-inquiry').body.en).toContain('actual Mafia membership');
    expect(section('citizen-kane').body.en).toContain(
      'Godfather being uncounted by Nostradamus does not prevent this announcement',
    );
    expect(section('nostradamus-alignment').body.en).toContain('With zero or one');
    expect(example('nostradamus-two-forces-mafia').source.windows).toEqual(['02:12-04:12']);
  });

  it('keeps the shared-offense alternatives separate without inventing failure charges', () => {
    expect(example('saul-purchase-replaces-shot').expected).toEqual({
      recipientTeam: 'mafia',
      mafiaCountAfterPurchase: 3,
      ordinaryShotMade: false,
    });
    expect(example('saul-purchase-replaces-shot').source.windows).toEqual(['01:22-01:59']);
    expect(section('sixth-sense').body.en).toContain('instead of firing the ordinary shot');
    expect(section('sixth-sense').body.en).toContain('despite Doctor rescue');
    expect(section('sixth-sense').body.en).toContain('Wrong-guess cost');
    expect(section('saul-purchase').body.en).toContain('Attempt count, failure cost');
    expect(example('saul-purchase-replaces-shot').expected).not.toHaveProperty('recipientRole');
  });

  it('documents the actual Leon branches without assigning an unstated Town recipient outcome', () => {
    expect(example('matador-blocks-leon').expected).toEqual({ leonCanFireThatNight: false });
    expect(example('leon-hits-nostradamus').expected).toEqual({
      leonExitsFromThisInteraction: false,
      nostradamusExitsFromThisInteraction: false,
    });
    const shots = section('leon-shots').body.en;
    expect(shots).toContain('at most twice');
    expect(shots).toContain('Shooting Town removes Leon');
    expect(shots).toContain('does not separately complete the Town recipient fate');
    expect(shots).toContain('first shot at Godfather removes Godfather armor');
    expect(shots).toContain('Matador or Saul Goodman');
    expect(section('doctor-watson').body.en).toContain('may save self once');
    expect(section('doctor-watson').body.en).toContain('does not establish multiple simultaneous recipients');
  });

  it('limits the Kane shot-night exception rather than asserting every dying actor still acts', () => {
    expect(example('kane-shot-on-inquiry-night').expected).toEqual({
      publicInquiryAnnounced: false,
      kaneUseRetained: true,
      revivalGuaranteed: false,
    });
    expect(example('kane-shot-on-inquiry-night').source.windows).toEqual(['05:34-05:55']);
    expect(example('kane-shot-on-inquiry-night').limits.en).toContain('subject death');
    expect(example('kane-shot-on-inquiry-night').limits.en).toContain('a saved Kane');
    expect(section('citizen-kane').body.en).toContain(
      'does not establish a complete relative-night schedule',
    );
    expect(section('kane-shot-night').body.en).toContain('does not establish every actor-death policy');
  });

  it('exchanges Face Off identities without silently restoring armor, bullets or other resources', () => {
    expect(example('face-off-exchanges-role-identities').expected).toEqual({
      departedRole: 'watson',
      remainingRole: 'leon',
      departedPlayerReturns: false,
    });
    expect(example('face-off-exchanges-role-identities').source.windows).toEqual(['06:29-07:04']);
    expect(example('face-off-exchanges-role-identities').limits.en).toContain(
      'Bullet count, self-saves, armor',
    );
    expect(section('constantine').body.en).toContain('excludes Identity Reveal and Face Off exits');
    expect(section('constantine').body.en).toContain('Returned role and team, armor, bullets and prior uses');
    expect(section('constantine').body.en).toContain('does not merge their remaining rules');
    for (const value of examples)
      for (const name of [
        'bulletsRestored',
        'armorRestored',
        'selfSavesRestored',
        'failedAttemptCharged',
        'winner',
      ])
        expect(value.expected).not.toHaveProperty(name);
  });

  it('keeps the five card types separate from copies, target counts and a complete drawing procedure', () => {
    expect(section('handcuff').body.en).toContain('cannot use their ability that night');
    expect(section('handcuff').body.en).toContain('does not establish a twenty-four-hour contract');
    expect(section('silence').body.en).toContain('does not explicitly give a recipient count');
    expect(section('identity-reveal').body.en).toContain(
      'does not make every ordinary exit a public role reveal',
    );
    expect(example('beautiful-mind-identifies-nostradamus').expected).toEqual({
      nostradamusExits: true,
      cardHolderRemains: true,
    });
    expect(section('remaining-scope').body.en).toContain('drawing and return-to-deck procedure');
    expect(section('remaining-scope').body.en).toContain('a Nostradamus survival requirement');
  });

  it.each(['fa', 'en'] as const)('renders useful guide content in the selected language (%s)', (language) => {
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
    const html = renderToStaticMarkup(
      createElement(PreferencesProvider, {
        children: createElement(ScenarioGuideContent, { guide, sources }),
      }),
    );
    expect(html).toContain(guide.title[language]);
    expect(html).toContain(section('nostradamus-alignment').title[language]);
    expect(html).toContain(section('constantine').title[language]);
    expect(html).toContain(section('remaining-scope').title[language]);
    expect(html).toContain(sourceUrl);
    expect(html).toContain('noopener noreferrer');
    expect(html).not.toMatch(/data-scenario-setup|Set up game|تنظیم بازی/u);
  });
});
