import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  representativeSourceReferenceEntry as entry,
  representativeSourceReferenceGuide as guide,
  representativeSourceReferenceSources as sources,
  representativeSourceReferenceExamples as examples,
} from '../../src/data/guides/representative-source-reference';
import readings from '../../research/verification/representative-rulebook-readings-2026-12-30.json';
import priorReviews from '../../research/verification/source-clause-followup-2026-12-29.json';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { validateScenario } from '../../src/domain';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';

const pdfUrl = 'https://t.me/Rofagha_Kanal/228';
const pdfSha256 = '09e2e3bdbe00e96c8cd7959ab69f7d3cc97b6a94546ef438b3ebd219b3a99dfe';

function section(id: string) {
  const found = guide.sections.find((value) => value.id === id);
  if (!found) throw new Error(`TEST_ONLY missing Representative section ${id}`);
  return found;
}

function example(id: string) {
  const found = examples.find((value) => value.id === id);
  if (!found) throw new Error(`TEST_ONLY missing Representative example ${id}`);
  return found;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Representative actual-PDF source reference', () => {
  it('is readable content without a disguised scenario, setup route or automatic contract', () => {
    expect(entry).toMatchObject({
      id: 'representative-source-reference',
      scenarioId: 'fa_representative',
      version: 'pdf-2026-12-30-reference-1',
      support: 'source-reference',
    });
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((value) => value.id === entry.id || value.id === 'fa_representative')).toBe(
      false,
    );
    for (const field of [
      'execution',
      'phases',
      'presets',
      'roles',
      'abilities',
      'winRules',
      'route',
      'startGame',
    ])
      expect(entry).not.toHaveProperty(field);
    expect(section('remaining-scope').body.en).toMatch(/victory predicates\/checkpoints/u);
  });

  it('records an actual fifteen-page attachment, not another metadata-only attempt', () => {
    expect(entry.sourcePins[0]).toEqual({ sourceId: 'RREF-01', sha256: pdfSha256, bytes: 3313894 });
    const source = readings.sources[0];
    expect(source).toMatchObject({
      sourceId: 'RREF-01',
      suggestedReviewSourceId: 'REP-ROFAGHA-PDF-20261230',
      url: pdfUrl,
      sha256: pdfSha256,
      bytes: 3313894,
      pageCount: 15,
      imageOnlyPageNumbers: [12, 14],
      originalAccessDate: '2026-12-30',
      fullVisualReadDate: '2026-12-30',
      visualReadPages: Array.from({ length: 15 }, (_, index) => index + 1),
      allPagesVisuallyRead: true,
      newRemoteAccess: true,
      postDisplayedDate: '2024-05-15',
      officialEditionNumber: null,
      postDateIsRuleEditionNumber: false,
    });
    expect(sources[0].url).toBe(pdfUrl);
    expect(sources[0].locator).toContain('all 15 rendered pages visually read');
    expect(sources[0].locator).toContain(pdfSha256);
    expect(source.acquisition).toContain('in-session Telegram attachment icon');
  });

  it('distinguishes two complete PDF reads, root checked pages and old caption/reply rereads', () => {
    const pdf = readings.sources[0];
    expect(pdf.rootIndependentVisualReviewPages).toEqual([6, 7, 9, 10, 15]);
    expect(pdf.independentFullBookReadClaimed).toBe(true);
    expect(pdf.independentVisualReadPages).toEqual(Array.from({ length: 15 }, (_, index) => index + 1));
    expect(pdf.independentGuideReview).toMatchObject({
      reviewDate: '2026-12-30',
      sectionsChecked: 20,
      examplesChecked: 8,
      materialSourceBlockerFound: false,
    });
    expect(readings.sources[1]).toMatchObject({
      originalAccessDate: '2026-12-02',
      localRereadDate: '2026-12-30',
      captionRows: 124,
      firstTimestamp: '00:00',
      lastTimestamp: '14:46',
      newRemoteAccess: false,
      fullAudioVerified: false,
    });
    expect(readings.sources[2]).toMatchObject({
      originalAccessDate: '2026-12-29',
      localRereadDate: '2026-12-30',
      newRemoteAccess: false,
      allVideoCommentsRead: false,
      hiddenReadMoreTextClaimed: false,
      exactReplyDatesEstablished: false,
    });
    for (const source of readings.sources)
      for (const field of ['text', 'html', 'transcript', 'audio', 'comments'])
        expect(source).not.toHaveProperty(field);
  });

  it('provides a closed bilingual reference over exact clause and example locators', () => {
    expect(guide.sections).toHaveLength(20);
    expect(new Set(guide.sections.map((value) => value.id)).size).toBe(20);
    expect(readings.sectionEvidence.map((value) => value.sectionId)).toEqual(
      guide.sections.map((value) => value.id),
    );
    expect(new Set(sources.map((value) => value.id)).size).toBe(sources.length);
    const byId = new Map(sources.map((value) => [value.id, value]));
    for (const value of guide.sections) {
      expect(value.ruleRefs.length).toBeGreaterThan(0);
      for (const ref of value.ruleRefs) expect(byId.has(ref)).toBe(true);
      for (const text of [value.title, value.body]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
        expect(`${text.fa}${text.en}`).not.toMatch(
          /<\/?(?:script|iframe|svg|img)|javascript:|[\u2013\u2014]/iu,
        );
      }
    }
    expect(examples).toHaveLength(8);
    expect(entry.examples).toEqual(examples);
    expect(readings.exampleEvidence.map((value) => value.exampleId)).toEqual(
      examples.map((value) => value.id),
    );
    for (const value of examples) {
      const source = byId.get(value.source.sourceId);
      expect(source).toBeDefined();
      expect(value.source.url).toBe(source?.url);
      expect(value.source.locators.length).toBeGreaterThan(0);
      for (const text of [value.title, value.situation, value.result, value.limits]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
      }
    }
  });

  it('permits Guide on successive nights while prohibiting the same successive recipient', () => {
    expect(example('representative-guide-repeat').expected).toEqual({
      sameRecipientNextNightAllowed: false,
      differentRecipientNextNightAllowed: true,
      mandatoryNightOff: false,
    });
    expect(example('representative-guide-repeat').source.locators).toEqual(['p. 7']);
    expect(section('guide').body.en).toContain('does not require a night off');
    expect(section('guide').body.en).toContain('Self-selection');
  });

  it('keeps Guardian personal immunity distinct from legal nonself repeated protection', () => {
    expect(example('representative-guardian-repeat').expected).toEqual({
      selfSelectionAllowed: false,
      repeatedOtherAllowed: true,
      rebelExits: true,
      protectedPlayerExits: false,
    });
    expect(example('representative-guardian-repeat').source.locators).toEqual(['pp. 4, 9']);
    expect(section('guardian').body.en).toContain('excluding self');
    expect(section('guardian').body.en).toContain('previous night protected player');
    expect(section('guardian').body.en).toContain('not general shot or NATO immunity');
  });

  it('allows Lawyer a new ward after the current ward becomes a night victim', () => {
    const value = example('representative-lawyer-shot-ward');
    expect(value.expected).toEqual({ nextNightNewWardAllowed: true });
    expect(value.source.locators).toEqual(['p. 8']);
    expect(value.situation.en).toContain('Lawyer remains alive');
    expect(value.limits.en).toContain('not a general resource refund');
  });

  it('limits Lawyer source-death persistence to the following day without a new dead action', () => {
    expect(example('representative-lawyer-source-exit').expected).toEqual({
      followingDayProtected: true,
      laterDaysProtected: false,
      newDeadActorActionGranted: false,
    });
    expect(example('representative-lawyer-source-exit').limits.en).toContain(
      'does not settle forced Representative entry',
    );
    expect(section('lawyer').body.en).toContain('does not fully specify forced entry');
  });

  it('records two unordered hidden-role mine victims only in the stated unsaved ordinary-shot case', () => {
    const value = example('representative-ordinary-mine');
    expect(value.expected).toEqual({
      mineTriggers: true,
      shotTargetExits: true,
      mafiaSacrificeRequired: true,
      announcedVictims: 2,
      rolesRevealed: false,
      victimOrderSpecified: false,
    });
    expect(value.situation.en).toContain('no rescue, neutralization or other effect');
    expect(value.result.en).toContain('Mafia chooses one member');
    expect(value.limits.en).toContain('own-team-shot');
    expect(section('mine').body.en).toContain('does not expressly limit placement to the first night');
  });

  it('preserves the PDF Doctor-mine activation rule without importing the contrary reply', () => {
    const value = example('representative-pdf-doctor-mine');
    expect(value.expected).toEqual({
      doctorStopsMineActivation: false,
      mineTriggers: true,
      mafiaSacrificeRequired: true,
      fullDamageOrderEstablished: false,
    });
    expect(value.source.url).toBe(pdfUrl);
    expect(value.source.locators).toEqual(['p. 6, Doctor note']);
    expect(value.expected).not.toHaveProperty('savedTargetExits');
    expect(section('mine-and-doctor').body.en).toContain('separately captured Rofagha account reply');
    expect(section('mine-and-doctor').body.en).toContain('suppresses activation that night');
    expect(section('doctor').body.en).toContain('two self-saves');
    expect(section('doctor').body.en).toContain('earlier Rofagha lesson says one self-save');
  });

  it('keeps betrayal arithmetic separate from a missing exit formula and preserves both timing checkpoints', () => {
    const value = example('representative-betrayal-timing');
    expect(value.expected).toEqual({
      ordinaryVotes: 3,
      modifier: 1,
      adjustedVotes: 4,
      chosenBeforeTargetsKnown: true,
      announcedAfterVoting: true,
      exitInferredWithoutThreshold: false,
    });
    expect(value.source.basis).toBe('consequence-of-explicit-clauses');
    expect(value.source.locators).toEqual(['pp. 3, 13, 15']);
    expect(value.expected).not.toHaveProperty('exitThreshold');
    expect(section('betrayal').body.en).toContain('before the targets are known');
    expect(section('betrayal').body.en).toContain('After voting');
    expect(section('defense').body.en).toContain('no numeric threshold or complete formula');
  });

  it('attributes neutral-shot rescue to the exact channel reply without inventing a refund', () => {
    const value = example('representative-reply-neutral-rescue');
    expect(value.expected).toEqual({
      targetKilledByThisHit: false,
      doctorBypassed: false,
      specialUseCharging: 'not stated',
      laterMineState: 'not stated',
    });
    expect(value.source.sourceId).toBe('RREF-14');
    expect(value.source.url).toContain('lc=Ugw_KTo2Tfhk5LBUQnN4AaABAg.A3SHpXi25EUA3X2v4gDEtG');
    expect(value.source.url).not.toBe(pdfUrl);
    expect(value.expected).not.toHaveProperty('useRefunded');
    expect(value.expected).not.toHaveProperty('useConsumed');
  });

  it('retains both same-channel mine-on-Mafia claims instead of selecting an amendment order', () => {
    const first = sources.find((value) => value.id === 'RREF-15');
    const second = sources.find((value) => value.id === 'RREF-16');
    expect(first?.url).toContain('lc=UgxCZiWHiPnuyZwxtuR4AaABAg.A6MkZF8YBP5A6VM6rjlmIK');
    expect(second?.url).toContain('lc=UgytnEgYOkNeuky00xJ4AaABAg.A3Nu_fvL_qpA3O1MtP1UOs');
    expect(section('source-differences').ruleRefs).toEqual(expect.arrayContaining(['RREF-15', 'RREF-16']));
    expect(section('source-differences').body.en).toContain('Preserve both');
    expect(section('source-differences').body.en).toContain('relative age is insufficient');
  });

  it('maps all eight original questions without rewriting their identities or classifications', () => {
    expect(
      readings.questionImpacts.map((value) => [
        value.originalNumber,
        value.questionIds,
        value.preservedState,
      ]),
    ).toEqual([
      [76, ['CORE-Q060'], 'version-dependent'],
      [77, ['CORE-Q061'], 'partial'],
      [78, ['CORE-Q062'], 'partial'],
      [79, ['CORE-Q063'], 'version-dependent'],
      [80, ['CORE-Q064'], 'partial'],
      [81, ['CORE-Q065'], 'partial'],
      [82, ['CORE-Q066'], 'partial'],
      [83, ['CORE-Q067'], 'partial'],
    ]);
    for (const impact of readings.questionImpacts) {
      const prior = priorReviews.questions.find((value) => value.number === impact.originalNumber);
      expect(impact.scenarioId).toBe('fa_representative');
      expect(impact.originalQuestionFa).toBe(prior?.questionFa);
      expect(impact.preservedState).toBe(prior?.verificationState);
      expect(impact.directAnswerPages.every((page) => page >= 1 && page <= 15)).toBe(true);
      expect(impact.remainingEn.trim()).not.toBe('');
    }
    for (const field of [
      'historicalQuestionStatesChanged',
      'originalQuestionTextOrIdsChanged',
      'sourceBaselineRewritten',
      'publisherEquivalenceClaimed',
      'completeProfileOrReleasePromoted',
      'runtimeDefinitionAdded',
      'automaticExecutionClaimed',
    ] as const)
      expect(readings[field]).toBe(false);
  });

  it.each(['fa', 'en'] as const)(
    'renders source content and exact links without a setup action (%s)',
    (language) => {
      vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
      const html = renderToStaticMarkup(
        createElement(PreferencesProvider, {
          children: createElement(ScenarioGuideContent, { guide, sources }),
        }),
      );
      expect(html).toContain(guide.title[language]);
      expect(html).toContain(section('guide').title[language]);
      expect(html).toContain(section('guardian').title[language]);
      expect(html).toContain(section('remaining-scope').title[language]);
      expect(html).toContain(pdfUrl);
      expect(html).toContain('noopener noreferrer');
      expect(html).not.toMatch(/data-scenario-setup|Set up game|تنظیم بازی/u);
    },
  );
});
