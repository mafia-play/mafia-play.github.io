import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cafeClassicAdvertisedDeck as deck,
  cafeClassicSourceReferenceEntry as entry,
  cafeClassicSourceReferenceExamples as examples,
  cafeClassicSourceReferenceGuide as guide,
  cafeClassicSourceReferenceSources as sources,
} from '../../src/data/guides/cafe-classic-source-reference';
import readings from '../../research/verification/cafe-classic-rulebook-readings-2026-12-30.json';
import historicalPass from '../../research/verification/questions-001-090-2026-12-01.json';
import { validateScenario } from '../../src/domain';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';

const pdfSha256 = '95c45e84e3f583d62690ba9098110541f9147c5382a26145d243972dd8e36b43';
const filePostUrl = 'https://t.me/cafe_mafia_channel/4136';
const deckPostUrl = 'https://t.me/cafe_mafia_channel/4137';

function section(id: string) {
  const value = guide.sections.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Cafe section ${id}`);
  return value;
}

function example(id: string) {
  const value = examples.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Cafe example ${id}`);
  return value;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Cafe Classic actual-PDF source reference', () => {
  it('keeps source reading separate from a playable or automated scenario', () => {
    expect(entry).toMatchObject({
      id: 'cafe-classic-source-reference',
      scenarioId: 'fa_advanced',
      version: 'sources-2026-12-30-reference-1',
      support: 'source-reference',
    });
    for (const key of ['execution', 'roles', 'phases', 'presets', 'winRules', 'route', 'startGame'])
      expect(entry).not.toHaveProperty(key);
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((value) => value.id === 'fa_advanced' || value.id === entry.id)).toBe(false);
    expect(section('scope').body.en).toContain('no dealing, automatic powers or complete playable edition');
    expect(readings).toMatchObject({
      historicalQuestionStatesChanged: false,
      originalQuestionTextOrIdsChanged: false,
      sourceBaselineRewritten: false,
      publisherEquivalenceClaimed: false,
      completeProfileOrReleasePromoted: false,
      runtimeDefinitionAdded: false,
      automaticExecutionClaimed: false,
    });
  });

  it('pins actual PDF bytes and full visual page scope independently of attachment metadata', () => {
    expect(entry.sourcePins).toEqual([
      { sourceId: 'CAFREF-01', sha256: pdfSha256, bytes: 946024 },
      {
        sourceId: 'CAFREF-02',
        sha256: '126381b491016d592a00a4f5d0257c4500b6bdbcc02b925a8811976d797c318d',
        bytes: 86,
      },
      {
        sourceId: 'CAFREF-03',
        sha256: 'f7e9cea8a69c640242017a805199482503e4a7e268705c7b09683e80167cc3f5',
        bytes: 611,
      },
    ]);
    expect(readings.sources[0]).toMatchObject({
      sourceId: 'CAFREF-01',
      url: filePostUrl,
      sha256: pdfSha256,
      bytes: 946024,
      acquisitionDate: '2026-12-30',
      independentReadDate: '2026-12-30',
      pageCount: 7,
      visuallyReviewedPages: [1, 2, 3, 4, 5, 6, 7],
      pdfHeadingPlayers: 24,
      metadataDateIsVerifiedPublicationDate: false,
      fullPdfVisualRead: true,
      fullAudioVerified: false,
      fullVideoWatched: false,
    });
    expect(readings.sources[2]).toMatchObject({
      url: deckPostUrl,
      advertisedPlayers: 19,
      advertisedTeamCounts: { mafia: 6, town: 12, independent: 1 },
    });
    expect(readings.independentAudit.rootIntegratorFullVisualReadConfirmed).toBe(true);
    expect(sources.map((value) => value.id)).toEqual(['CAFREF-01', 'CAFREF-02', 'CAFREF-03']);
    expect(sources[0].locator).toContain(pdfSha256);
    expect(sources[1].url).toBe(sources[0].url);
    expect(sources[1].locator).toContain('not a second reading');
    for (const value of sources) expect(value.accessedAt).toBeNull();
    for (const value of readings.sources)
      for (const key of ['text', 'html', 'transcript', 'audio', 'comments'])
        expect(value).not.toHaveProperty(key);
  });

  it('preserves all nineteen advertised cards without importing the five extra PDF roles', () => {
    expect(deck.teams.mafia).toEqual(['don', 'spy', 'terrorist', 'saboteur', 'riddler', 'pado']);
    expect(deck.teams.town).toEqual([
      'hacker',
      'doctor',
      'sniper',
      'commander',
      'cowboy',
      'gunsmith',
      'mason',
      'tyler',
      'bodyguard',
      'vest-maker',
      'priest',
      'spider',
    ]);
    expect(deck.teams.independent).toEqual(['nero']);
    const cards = Object.values(deck.teams).flat();
    expect(cards).toHaveLength(19);
    expect(new Set(cards).size).toBe(deck.total);
    for (const absent of ['investor', 'aghdei', 'ordinary-town', 'ordinary-mafia', 'bully'])
      expect(cards).not.toContain(absent);
    expect(deck.publishedQuotas).toMatchObject({
      saboteurTargetsPerNight: 2,
      riddlerGuesses: 3,
      doctorSelfSaves: 2,
      sniperShots: 3,
      gunsmithTrueRounds: 3,
      masonAdditions: 3,
      spiderWeaves: 1,
      spiderPeoplePerWeave: 3,
    });
    expect(section('edition-and-deck').body.en).toContain('24-player heading');
    expect(section('edition-and-deck').body.en).toContain('not as two lifetime uses');
  });

  it('connects all bilingual inert sections and examples to actual page locators', () => {
    expect(guide.sections).toHaveLength(26);
    expect(new Set(guide.sections.map((value) => value.id)).size).toBe(26);
    expect(readings.sectionEvidence.map((value) => value.sectionId)).toEqual(
      guide.sections.map((value) => value.id),
    );
    const ids = new Set(sources.map((value) => value.id));
    for (const value of guide.sections) {
      expect(value.ruleRefs.length).toBeGreaterThan(0);
      for (const ref of value.ruleRefs) expect(ids.has(ref)).toBe(true);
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
    for (const value of readings.sectionEvidence) {
      for (const ref of value.sourceIds) expect(ids.has(ref)).toBe(true);
      expect(value.pages.length).toBeGreaterThan(0);
      expect(value.pages.every((page) => page >= 1 && page <= 7)).toBe(true);
      expect(value.basis.trim()).not.toBe('');
    }
    expect(examples).toHaveLength(8);
    expect(new Set(examples.map((value) => value.id)).size).toBe(8);
    expect(entry.examples).toEqual(examples);
    for (const value of examples) {
      for (const text of [value.title, value.situation, value.result, value.limits]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
      }
      expect(value.source.sourceId).toBe('CAFREF-01');
      expect(value.source.url).toBe(filePostUrl);
      expect(value.source.pages.every((page) => page >= 1 && page <= 7)).toBe(true);
      expect(value.expected).not.toHaveProperty('winner');
      expect(value.expected).not.toHaveProperty('exitVotes');
    }
  });

  it('uses floor-half nomination and permits both defenders without inventing their exit ballot', () => {
    expect(example('cafe-defense-nineteen').expected).toEqual({
      nominationVotes: 9,
      twoDefendersMayVote: true,
    });
    expect(example('cafe-defense-nineteen').source.pages).toEqual([7]);
    const ballot = section('ballots-and-conduct').body;
    expect(ballot.en).toContain('rounded down');
    expect(ballot.en).toContain('even when there are only two');
    expect(ballot.en).toContain('Likes and dislikes are allowed');
    expect(ballot.en).toContain('exit threshold, ties, self/multiple votes, abstention');
    expect(ballot.fa).toContain('گرد به پایین');
    expect(ballot.fa).toContain('حتی اگر فقط دو نفر');
    expect(ballot.fa).toContain('لایک و دیسلایک در دفاع آزاد');
  });

  it('keeps Hacker exceptions and the specific Spy/Nero Masonic distinction', () => {
    expect(example('cafe-hacker-white-list').expected).toEqual({
      exceptionList: 'white',
      threeOrdinaryMafia: 'nonwhite',
    });
    expect(example('cafe-masonic-spy-nero').expected).toEqual({
      spySurvivesOrdinaryMasonicDeath: true,
      spySurvivesNeroMasonicDeath: false,
    });
    expect(example('cafe-masonic-spy-nero').source.pages).toEqual([3, 5, 7]);
    expect(section('hacker').body.en).toContain('pre-ignition Nero');
    expect(section('spy-and-masonic-death').body.en).toContain('not a rule for every Mason edition');
  });

  it('does not invent firing-Sniper rescue or turn sabotage into an ordinary second round', () => {
    expect(example('cafe-commander-target').expected).toEqual({
      commanderApprovalAsked: false,
      commanderShot: true,
      sniperFireback: true,
    });
    expect(section('doctor').body.en).toContain('rescue against Sniper fire hitting Mafia');
    expect(section('doctor').body.en).toContain('does not explicitly grant rescue of the firing Sniper');
    expect(section('gunsmith-distribution').body.en).toContain('makes the second round the mortar');
    expect(example('cafe-mortar-ends-day').expected).toEqual({
      targetExits: true,
      nightStarts: true,
      terroristDayAction: false,
      immediateSideDisclosure: false,
    });
    expect(section('gun-cost-and-return').body.en).toContain('the round returns to Gunsmith');
    expect(section('gun-cost-and-return').body.en).toContain('round burns');
  });

  it('preserves the explicit six-save investment, ordinary-Town revival and Pado choice', () => {
    expect(example('cafe-invested-doctor').expected).toEqual({
      baseSaves: 3,
      investedSaves: 6,
      investorInAdvertisedNineteen: false,
    });
    expect(example('cafe-priest-revival').expected).toEqual({
      priestInPlay: false,
      revivedRole: 'ordinary-town',
      doctorPowerRestored: false,
    });
    expect(example('cafe-pado-choice').expected).toEqual({
      chooser: 'pado',
      identifiedTerroristEligible: false,
      continuedRoleAbilities: true,
    });
    expect(section('investor').body.fa).toContain('شش نجات');
    expect(section('pado').body.fa).toContain('با خود پادو');
    expect(section('pado').body.en).toContain('not a complete contract for every spent counter');
  });

  it('records actual Nero/Riddler rules while preserving missing order and victory branches', () => {
    const nero = section('nero').body.en;
    expect(nero).toContain('immortal at night until using the lighter');
    expect(nero).toContain('reaching three people');
    expect(nero).toContain('Town and Mafia becoming equal');
    expect(nero).toContain('all Mafia leaving while Nero remains with Town');
    expect(nero).toContain('precedence over every team victory');
    const riddler = section('riddler').body.en;
    expect(riddler).toContain('If every guess succeeds');
    expect(riddler).toContain('if all fail, Riddler exits');
    expect(riddler).toContain('does not say whether this replaces or accompanies the shot');
    expect(section('remaining-scope').body.en).toContain('actor/recipient-death validity');
    expect(section('remaining-scope').body.en).toContain('complete wake order');
  });

  it('maps source findings to the exact three original questions without rewriting them', () => {
    expect(
      readings.questionImplications.map((value) => [
        value.number,
        value.questionIds,
        value.retainedVerificationState,
      ]),
    ).toEqual([
      [26, ['CORE-Q007'], 'version-dependent'],
      [27, ['CORE-Q008'], 'partial'],
      [28, ['CORE-Q009'], 'version-dependent'],
    ]);
    for (const value of readings.questionImplications) {
      const old = historicalPass.questions.find((item) => item.number === value.number);
      expect(old).toBeDefined();
      expect(value.questionFa).toBe(old!.questionFa);
      expect(value.questionIds).toEqual(old!.questionIds);
      expect(value.scenarioId).toBe(old!.scenarioId);
      expect(value.retainedVerificationState).toBe(old!.verificationState);
      expect(value.newEvidence).toBe(true);
      expect(value.remainingEn.trim()).not.toBe('');
    }
  });

  it.each(['fa', 'en'] as const)(
    'renders the actual-PDF reference in %s without a setup action',
    (language) => {
      vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
      const html = renderToStaticMarkup(
        createElement(PreferencesProvider, {
          children: createElement(ScenarioGuideContent, { guide, sources }),
        }),
      );
      expect(html).toContain(guide.title[language]);
      expect(html).toContain(section('edition-and-deck').title[language]);
      expect(html).toContain(section('ballots-and-conduct').title[language]);
      expect(html).toContain(filePostUrl);
      expect(html).toContain(deckPostUrl);
      expect(html).toContain('noopener noreferrer');
      expect(html).not.toMatch(/data-scenario-setup|Set up game|تنظیم بازی/u);
    },
  );
});
