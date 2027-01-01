import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  rangerSourceReferenceEntry as entry,
  rangerSourceReferenceGuide as guide,
  rangerSourceReferenceSources as sources,
  rangerSourceReferenceExamples as examples,
} from '../../src/data/guides/ranger-source-reference';
import readings from '../../research/verification/ranger-guide-readings-2026-12-31.json';
import followup from '../../research/verification/ranger-question-followup-2026-12-31.json';
import historical from '../../research/verification/questions-001-090-2026-12-01.json';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { questionReviews } from '../../src/features/catalog/questionReviews';
import { createGame, replayGame, validateGameState, validateScenario } from '../../src/domain';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';
import { createInput, syntheticScenario } from '../domain/fixtures';

const sourceUrl = 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-takavar/';
const sourceHash = 'ee0cfcda716fbaf90d9e20f4649c796f5dab264369eeb50d0c87984d059a04f0';
const sectionIds = [
  'scope',
  'roster-and-counts',
  'opening',
  'speech-and-disclosure',
  'ballot-rights',
  'ties-and-history',
  'night-order',
  'boss',
  'nato',
  'hostage-taker',
  'guard',
  'detective',
  'doctor',
  'doctor-dated-conflict',
  'ranger-trigger',
  'ranger-protection',
  'ranger-dated-choice',
  'gunsmith-stock',
  'gun-receipt-and-expiry',
  'day-guns-and-armor',
  'last-three',
  'morning-endings',
  'worked-examples',
  'remaining-scope',
];
const section = (id: string) => {
  const value = guide.sections.find((item) => item.id === id);
  if (!value) throw new Error('TEST_ONLY missing Ranger section ' + id);
  return value;
};
const example = (id: string) => {
  const value = examples.find((item) => item.id === id);
  if (!value) throw new Error('TEST_ONLY missing Ranger example ' + id);
  return value;
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Mafia Persian Ranger practical source reference', () => {
  it('provides bounded guidance without a deck, setup, phase graph or automatic winner', () => {
    expect(entry).toMatchObject({
      id: 'ranger-source-reference',
      scenarioId: 'fa_commando',
      version: 'sources-2026-12-31-reference-1',
      support: 'source-reference',
    });
    for (const field of [
      'roles',
      'presets',
      'execution',
      'phases',
      'winRules',
      'setup',
      'route',
      'startGame',
    ])
      expect(entry).not.toHaveProperty(field);
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((item) => item.id === entry.id || item.id === 'fa_commando')).toBe(false);
    expect(guide.sections.map((item) => item.id)).toEqual(sectionIds);
    expect(section('scope').body.en).toContain('no dealing or automatic execution');
    expect(section('roster-and-counts').body.en).toContain('10, 12, 13 and 15');
    expect(section('roster-and-counts').body.en).toContain('no complete per-count role-copy table');
    expect(section('roster-and-counts').body.en).toContain('without making either compulsory');
  });

  it('pins the same complete fresh article and comment capture as the separate bounded question correction', () => {
    expect(sources).toHaveLength(1);
    expect(sources[0]).toMatchObject({
      id: 'RREF-01',
      url: sourceUrl,
      accessedAt: '2027-01-01T02:20:15.362Z',
    });
    expect(entry.sourcePins).toEqual([{ sourceId: 'RREF-01', sha256: sourceHash, bytes: 53654 }]);
    const source = readings.sources[0];
    const questionSource = followup.sources.find((value) => value.id === 'RANGER-MP-ARTICLE-20261231')!;
    expect(source).toMatchObject({
      sourceId: 'RREF-01',
      url: sourceUrl,
      rawCaptureBytes: 53654,
      rawCaptureSha256: sourceHash,
      decodedTextCharacters: 15758,
      decodedTextUtf8Bytes: 26876,
      decodedTextSha256: 'd41a1995d80b5fbcd4491ce6ae48b226fd13c7ec16fbc38728d85adeae14f6a1',
      commentNodes: 58,
      retrievedAtUtc: '2027-01-01T02:20:15.362Z',
      localAccessDate: '2026-12-31',
      localTimeZone: 'America/Los_Angeles',
      officialNumberedEdition: null,
      fullAudioVerified: false,
      fullVideoWatched: false,
      actualLessonCaptionsRead: false,
      hiddenOrDeletedCommentsRead: false,
      linkedArticleBodiesRead: false,
      rawSourceIncludedInProduct: false,
    });
    expect(questionSource.rawCaptureSha256).toBe(source.rawCaptureSha256);
    expect(questionSource.rawCaptureBytes).toBe(source.rawCaptureBytes);
    expect(questionSource.decodedTextSha256).toBe(source.decodedTextSha256);
    expect(questionSource.retrievedAtUtc).toBe(source.retrievedAtUtc);
    expect(source.readers).toHaveLength(2);
    expect(source.readers.every((reader) => reader.completed)).toBe(true);
    for (const text of [
      'January 1, 2027',
      'December 31, 2026',
      'all 58',
      sourceHash,
      'not a numbered Salamat rulebook',
    ])
      expect(sources[0].locator).toContain(text);
  });

  it('keeps every bilingual section and generic example in the bounded inert-guide contract', () => {
    expect(guide.sections).toHaveLength(24);
    expect(new Set(guide.sections.map((item) => item.id)).size).toBe(24);
    expect(readings.sectionEvidence.map((item) => item.sectionId)).toEqual(sectionIds);
    expect(examples).toHaveLength(8);
    expect(new Set(examples.map((item) => item.id)).size).toBe(8);
    expect(readings.exampleEvidence.map((item) => item.exampleId)).toEqual(examples.map((item) => item.id));
    for (const item of guide.sections) {
      expect(item.ruleRefs).toEqual(['RREF-01']);
      const evidence = readings.sectionEvidence.find((value) => value.sectionId === item.id)!;
      expect(evidence.sourceId).toBe('RREF-01');
      expect(evidence.locators.length).toBeGreaterThan(0);
      expect(evidence.boundary.trim()).not.toBe('');
      for (const value of [item.title, item.body])
        for (const language of ['fa', 'en'] as const) {
          expect(value[language].trim()).not.toBe('');
          expect(value[language].length).toBeLessThan(20000);
          expect(value[language]).not.toMatch(/<\/?(?:script|iframe|svg|img)|javascript:|[\u2013\u2014]/iu);
        }
    }
    for (const item of examples) {
      expect(item.source.sourceId).toBe('RREF-01');
      expect(item.source.url).toBe(sourceUrl);
      expect(item.source.locators.length).toBeGreaterThan(0);
      for (const value of [item.title, item.situation, item.result, item.limits])
        for (const language of ['fa', 'en'] as const) expect(value[language].trim()).not.toBe('');
      expect(readings.exampleEvidence.find((value) => value.exampleId === item.id)!.basis).toBe(
        item.source.basis,
      );
    }
    const fixture = syntheticScenario();
    expect(
      validateScenario({ ...fixture, guide, provenance: { ...fixture.provenance, sources } }).valid,
    ).toBe(true);
    expect(fixture.id).toBe('fixture');
  });

  it('pins valid source metadata in a synthetic saved game without making the reference a scenario', () => {
    const fixture = syntheticScenario();
    const supplied = structuredClone({ ...fixture, guide, provenance: { ...fixture.provenance, sources } });
    const created = createGame({ ...createInput(), scenario: supplied });
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    expect(created.nextState.scenario.id).toBe('fixture');
    expect(validateGameState(created.nextState).valid).toBe(true);
    expect(created.nextState.scenario.guide).toEqual(guide);
    expect(created.nextState.scenario.provenance.sources[0].accessedAt).toBe('2027-01-01T02:20:15.362Z');
    (supplied.guide.sections[0].body as { en: string }).en = 'TEST_ONLY later guide copy';
    expect(created.nextState.scenario.guide!.sections[0].body.en).toBe(guide.sections[0].body.en);
    expect(replayGame(null, created.events)).toEqual({ valid: true, state: created.nextState });
    expect(validateScenario(entry).valid).toBe(false);
  });

  it('distinguishes the actual recognition opening and wake order from missing effect priority', () => {
    expect(section('opening').body.en).toContain('Mafia does not shoot and Town uses no power');
    expect(section('opening').body.en).toContain('does not wake with them later');
    expect(section('night-order').body.en).toContain(
      'Guard, Hostage Taker, Mafia team, Detective, Ranger, Doctor and Gunsmith',
    );
    expect(section('night-order').body.en).toContain('not a complete effect-priority table');
    expect(section('night-order').body.en).toContain('an actor dying that night');
    expect(section('nato').body.en).toContain('one role-guess opportunity per game');
    expect(section('nato').body.en).toContain('replaces that night’s team shot');
  });

  it('preserves source-specific ballot rights and the strict two-way history branch without a universal threshold', () => {
    expect(section('ballot-rights').body.en).toContain('do not give second-round votes to each other');
    expect(section('ballot-rights').body.en).toContain('three or more defenders');
    expect(section('ballot-rights').body.en).toContain('one-defender case');
    const history = section('ties-and-history').body.en;
    expect(history).toContain('equal and above the threshold');
    expect(history).toContain('Equal history means neither exits');
    expect(history).toContain('rather than changing it to at-least');
    expect(history).toContain('does not define the threshold itself');
    expect(history).toContain('rejects the three-vote-gap rule');
  });

  it('keeps Doctor quotas separate from the two incompatible dated self-save statements', () => {
    expect(section('doctor').body.en).toContain(
      'two choices with at least eight players and one with seven or fewer',
    );
    const conflict = section('doctor-dated-conflict').body.en;
    expect(conflict).toContain('November 5 reply');
    expect(conflict).toContain('word shot about Doctor itself');
    expect(conflict).toContain('December 15 reply explicitly allows two self-saves');
    expect(conflict).toContain('ten/twelve-player question');
    expect(conflict).toContain('rather than silently choosing one general number');
    expect(readings.authorAttribution.doctorConflict).toEqual({
      firstReply: 'comment-1117',
      firstDate: '2023-11-05',
      laterReply: 'comment-1128',
      laterDate: '2023-12-15',
      selectedGeneralDefault: null,
    });
  });

  it('distinguishes the Boss reaction, saved Mafia target and blocked saved Ranger without a general damage table', () => {
    expect(example('ranger-reacts-to-boss').expected).toEqual({
      rangerEliminated: false,
      bossEliminated: false,
      ordinaryMafiaShotAtBossSpecified: false,
    });
    expect(example('ranger-saved-mafia-target').expected).toEqual({
      mafiaTargetEliminated: false,
      rangerEliminated: false,
      completeDamageTableSpecified: false,
    });
    expect(example('ranger-hostaged-and-saved').expected).toEqual({
      rangerMayReact: false,
      rangerEliminated: false,
      blockedUseChargeSpecified: false,
    });
    expect(section('ranger-trigger').body.en).toContain('NATO removal does not grant the reaction');
    expect(section('ranger-protection').body.en).toContain('Do not turn that explicit exit into survival');
    expect(section('boss').body.en).toContain('without settling final shot authority after Boss dies');
  });

  it('retains both conditional-shot dates while leaving the already selected Q85 retention answer unchanged', () => {
    const choice = section('ranger-dated-choice').body.en;
    expect(choice).toContain('July 17, 2023');
    expect(choice).toContain('requires an activated Ranger to shoot');
    expect(choice).toContain('November 27 item 4 keeps an unused opportunity');
    expect(choice).toContain('already recorded in historical question 85');
    expect(readings.authorAttribution.rangerShotConflict.currentQuestionRewritten).toBe(false);
    const current = questionReviews.find((item) => item.number === 85)!;
    const original = historical.questions.find((item) => item.number === 85)!;
    expect(current.answerFa).toBe(original.answerFa);
    expect(current.verificationState).toBe('verified');
    expect(current.reviewPass).toBe(2);
  });

  it('keeps hostage duration, the removed direct Guard block and the allowed day-gun action separate', () => {
    const hostage = section('hostage-taker').body.en;
    expect(hostage).toContain('cannot repeat a target on consecutive nights');
    expect(hostage).toContain('January 10, 2025 reply calls that older rule removed');
    expect(hostage).toContain('preserves Guard’s action because Guard wakes first');
    expect(example('ranger-hostaged-gun-holder').expected).toEqual({
      hostageBlockAlonePreventsDayGun: false,
      otherDayGunRestrictionsRemoved: false,
    });
    expect(example('ranger-hostaged-gun-holder').limits.en).toContain('not imported into Zodiac');
  });

  it('keeps finite stocks, nightly delivery, recipient lifetime and non-use cost as separate constraints', () => {
    const stock = section('gunsmith-stock').body.en;
    expect(stock).toContain('two deliveries per night');
    expect(stock).toContain('one for ten, two for twelve and three for fifteen');
    expect(stock).toContain('without naming their type');
    expect(stock).toContain('distinct from the untyped quantity table');
    expect(stock).toContain('equal practice and live stock');
    expect(stock).toContain('thirteen-player question allows both mentioned live guns');
    expect(stock).toContain('do not define a universal scaling formula');
    expect(section('gun-receipt-and-expiry').body.en).toContain('one live-gun receipt during the whole game');
    expect(example('ranger-unused-gun-burns').expected).toEqual({
      unusedLiveGunBurned: true,
      unusedDeliveryRefunded: false,
      deadRecipientPolicySpecified: false,
    });
    expect(section('gun-receipt-and-expiry').body.en).toContain(
      'resets after revival or role swap are not completed',
    );
  });

  it('applies the named one-armor day hit and public disclosure without adopting a visitor’s broader immunity', () => {
    expect(example('ranger-guard-live-day-shot').expected).toEqual({
      guardEliminated: false,
      dayArmorLost: true,
      guardRoleAnnounced: true,
      laterNightGuardAbility: false,
    });
    expect(example('ranger-guard-live-day-shot').source.basis).toBe('consequence-of-explicit-clauses');
    expect(section('guard').body.en).toContain('no night armor and one day armor');
    expect(section('guard').body.en).toContain('May 2025 visitor reply is not the author ruling');
    expect(readings.authorAttribution.visitorReplyExcludedFromAuthorRules).toBe('comment-1485');
    expect(readings.authorAttribution.authorParentMarkers).toEqual([
      'bypostauthor',
      'comment-author-nagatheme',
    ]);
    expect(section('speech-and-disclosure').body.en).toContain('does not immediately reveal the side');
    expect(section('day-guns-and-armor').body.en).toContain('final speech, then its side is announced');
  });

  it('bounds final-three use and morning parity without claiming all handshakes or winner checks are resolved', () => {
    expect(example('ranger-final-three-gun').expected).toEqual({
      distributionAllowed: true,
      gunUseAllowedInDescribedStage: false,
      completeHandshakeSpecified: false,
    });
    expect(example('ranger-morning-parity-gun').expected).toEqual({
      playContinues: false,
      heldGunCreatesExtraDay: false,
      completeWinnerOrderSpecified: false,
    });
    expect(example('ranger-morning-parity-gun').limits.en).toContain(
      'neither a named winner nor complete night-reaction priority',
    );
    expect(section('morning-endings').body.en).toContain('a two-Town ending to Town');
    expect(section('morning-endings').body.en).toContain('a one-Town/one-Mafia ending to Mafia');
    expect(section('morning-endings').body.en).toContain('not a rule for a night still being resolved');
    expect(section('last-three').body.en).toContain('four-to-three reduction');
  });

  it('adds no historical question rows, owner choices or support changes through reference completion', () => {
    expect(readings.historicalIdentityPolicy).toMatchObject({
      questionsAddedByGuide: 0,
      originalQuestionIdsChanged: false,
      originalQuestionTextChanged: false,
      currentQuestionStatesChanged: false,
      acceptedOwnerChoicesChanged: false,
      onlySeparateCorrectionNumbers: [87, 90],
      noCompleteWinContractClaimed: true,
      scenarioSupportChanged: false,
    });
    expect(readings.separateSourcesNotMerged).toHaveLength(3);
    expect(readings.separateSourcesNotMerged[0].boundary).toContain('not used to fill this bot article');
    expect(readings.separateSourcesNotMerged[1].boundary).toContain('not caption or audio evidence');
    expect(
      questionReviews
        .filter((item) => item.scenarioId === 'fa_commando')
        .map((item) => [item.number, item.questionIds[0], item.verificationState]),
    ).toEqual([
      [84, 'CORE-Q068', 'version-dependent'],
      [85, 'CORE-Q069', 'verified'],
      [86, 'CORE-Q070', 'partial'],
      [87, 'CORE-Q071', 'version-dependent'],
      [88, 'CORE-Q072', 'partial'],
      [89, 'CORE-Q073', 'unresolved'],
      [90, 'CORE-Q074', 'unresolved'],
    ]);
  });

  it.each(['fa', 'en'] as const)(
    'renders the full inert reference and exact source locator without setup (%s)',
    (language) => {
      vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
      const html = renderToStaticMarkup(
        createElement(PreferencesProvider, {
          children: createElement(ScenarioGuideContent, { guide, sources }),
        }),
      );
      expect(html).toContain(guide.title[language]);
      for (const item of guide.sections) expect(html).toContain(item.title[language]);
      expect(html).toContain(sourceHash);
      expect(html).toContain('America/Los_Angeles');
      expect(html).toContain(sourceUrl);
      expect(html).toContain('noopener noreferrer');
      expect(html).not.toMatch(/data-scenario-setup|Set up game|تنظیم بازی/u);
    },
  );
});
