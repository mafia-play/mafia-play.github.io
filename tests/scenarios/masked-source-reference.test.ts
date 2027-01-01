import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  maskedSourceReferenceEntry as entry,
  maskedSourceReferenceGuide as guide,
  maskedSourceReferenceSources as sources,
  maskedSourceReferenceExamples as examples,
} from '../../src/data/guides/masked-source-reference';
import readings from '../../research/verification/masked-teaching-readings-2026-12-31.json';
import { validateScenario } from '../../src/domain';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { questionReviews } from '../../src/features/catalog/questionReviews';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';
import { syntheticScenario } from '../domain/fixtures';

const emadifyUrl = 'https://www.youtube.com/watch?v=SiDOwlpaBSY';
const mafibaazUrl = 'https://www.youtube.com/watch?v=-6cr3Sa0yJI';
const sectionIds = [
  'scope',
  'ten-card-roster',
  'hidden-mafia',
  'night-shot-or-recruit',
  'ordinary-town-recruitment',
  'masked-recruitment',
  'alpha',
  'beta',
  'shot-succession',
  'unused-powers',
  'detective',
  'doctor',
  'jupiter',
  'revenant-day',
  'avenger-reward',
  'avenger-gun',
  'mafibaaz-wake',
  'mafibaaz-jupiter-collision',
  'source-differences',
  'worked-examples',
  'remaining-scope',
];
const section = (id: string) => {
  const value = guide.sections.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Masked section ${id}`);
  return value;
};
const example = (id: string) => {
  const value = examples.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Masked case ${id}`);
  return value;
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Masked teaching source reference', () => {
  it('provides inert reading without a dealable or automatic definition', () => {
    expect(entry).toMatchObject({
      id: 'masked-source-reference',
      scenarioId: 'fa_masked',
      version: 'sources-2026-12-31-reference-1',
      support: 'source-reference',
    });
    for (const key of ['execution', 'phases', 'presets', 'roles', 'winRules', 'setup', 'route', 'startGame'])
      expect(entry).not.toHaveProperty(key);
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((value) => value.id === entry.id || value.id === 'fa_masked')).toBe(false);
    expect(guide.sections.map((value) => value.id)).toEqual(sectionIds);
    expect(guide.sections.length).toBeLessThanOrEqual(24);
    const fixture = syntheticScenario();
    const checked = validateScenario({ ...fixture, guide, provenance: { ...fixture.provenance, sources } });
    expect(checked.issues).toEqual([]);
    expect(checked.valid).toBe(true);
    expect(fixture.id).toBe('fixture');
  });

  it('pins actual full captions separately from descriptions, comments and the retained article', () => {
    expect(entry.sourcePins).toEqual([
      {
        sourceId: 'MKREF-01',
        bytes: 12134,
        sha256: 'bb039aaa6e11edf4c7ab90a0a3606eff8e41ab33649b5bbd51919dacd1df405d',
      },
      {
        sourceId: 'MKREF-02',
        bytes: 7018,
        sha256: '18836a2c4fba4f52e962fd01cedf64da2c8a63ff02f2df91b5ba9ac58a997e9b',
      },
      {
        sourceId: 'MKREF-03',
        bytes: 8201,
        sha256: 'dc46f4b0ea46facb6ef802bc0b9abd62bd856eeec4f5d6652ebf34d879b18a38',
      },
      {
        sourceId: 'MKREF-04',
        bytes: 12609,
        sha256: 'e103284d29aa17ed92db253cb107fcbc0760e9f2693037578cad2896e148e8a5',
      },
      {
        sourceId: 'MKREF-05',
        bytes: 17792,
        sha256: 'f2c2413c0c2911176c322cafcffb018b102078bd2ac1be56c79a90a1b3d3814e',
      },
    ]);
    expect(readings.sources).toHaveLength(5);
    for (const pin of entry.sourcePins) {
      expect(readings.sources.find((value) => value.sourceId === pin.sourceId)).toMatchObject(pin);
      expect(sources.find((value) => value.id === pin.sourceId)?.locator).toContain(pin.sha256);
    }
    expect(readings.sources[0]).toMatchObject({
      channel: 'EMADIFY',
      channelHandle: '@emadify',
      visiblePublicationDate: '2022-10-18',
      visibleDuration: '07:44',
      timestampedSegments: 83,
      firstTimestamp: '00:00',
      lastTimestamp: '07:41',
      completeAvailableCaptionExportObtained: true,
      fullAudioVerified: false,
      fullVideoWatched: false,
      completeCardImagesVerified: false,
      localFullSuppliedTextRead: true,
    });
    expect(readings.sources[0].rootIndependentReadScope).toContain('all 83');
    expect(readings.historicalAccess).toMatchObject({
      priorEmadifySourceId: 'EXT-MASKED-VIDEO',
      priorMafibaazSourceId: 'S06',
      newEmadifyCaptionBodyActuallyRead: true,
      mafibaazSpokenBodyClaimed: false,
      priorSourcesRewritten: false,
      duplicateEmadifyDescriptionClaimedAsIndependentAuthority: false,
    });
    for (const reading of readings.sources)
      for (const field of ['text', 'html', 'audio', 'transcript', 'comments'])
        expect(reading).not.toHaveProperty(field);
  });

  it('closes bilingual references and worked cases over actually read sources', () => {
    expect(readings.sectionEvidence.map((value) => value.sectionId)).toEqual(sectionIds);
    const sourceIds = new Set(sources.map((value) => value.id));
    expect(sourceIds.size).toBe(5);
    for (const item of guide.sections) {
      expect(item.ruleRefs?.length).toBeGreaterThan(0);
      for (const id of item.ruleRefs ?? []) expect(sourceIds.has(id)).toBe(true);
      const evidence = readings.sectionEvidence.find((value) => value.sectionId === item.id);
      expect(evidence?.sourceIds).toEqual(item.ruleRefs);
      expect(evidence?.locators.length).toBeGreaterThan(0);
      for (const value of [item.title, item.body])
        for (const language of ['fa', 'en'] as const) {
          expect(value[language].trim()).not.toBe('');
          expect(value[language].length).toBeLessThan(20000);
          expect(value[language]).not.toMatch(/<\/?(?:script|iframe|img|svg)|javascript:|[\u2013\u2014]/iu);
        }
    }
    expect(examples).toHaveLength(8);
    expect(new Set(examples.map((value) => value.id)).size).toBe(8);
    expect(readings.exampleEvidence.map((value) => value.id)).toEqual(examples.map((value) => value.id));
    for (const value of examples) {
      expect(sourceIds.has(value.source.sourceId)).toBe(true);
      expect(value.source.windows.length).toBeGreaterThan(0);
      for (const part of [value.title, value.situation, value.result, value.limits]) {
        expect(part.fa.trim()).not.toBe('');
        expect(part.en.trim()).not.toBe('');
      }
    }
  });

  it('retains exactly the description’s three Mafia and seven Town cards', () => {
    expect(readings.roster).toEqual({
      sourceId: 'MKREF-02',
      mafia: ['boss', 'yakuza', 'masked'],
      town: ['detective', 'doctor', 'jupiter', 'revenant', 'avenger', 'ordinary-town', 'ordinary-town'],
      cards: 10,
      elevenPlayerRecipeEstablished: false,
    });
    expect(section('ten-card-roster').body.en).toContain('two ordinary Town');
    expect(section('ten-card-roster').body.en).toContain('does not establish an eleven-player edition');
    expect(section('ten-card-roster').ruleRefs).toEqual(['MKREF-02']);
  });

  it('separates same-night conversion results from next-night team recognition', () => {
    expect(example('masked-ordinary-town-recruitment').expected).toEqual({
      yakuzaExits: true,
      teamShotOccurs: false,
      inquiryPositiveSameNight: true,
      recognitionNight: 'next',
    });
    expect(section('night-shot-or-recruit').body.en).toContain('Doctor and Avenger do not wake');
    expect(section('ordinary-town-recruitment').body.en).toContain('that same night');
    expect(section('ordinary-town-recruitment').body.fa).toContain('از همان شب');
    expect(section('shot-succession').body.en).toContain('following night, when succession is announced');
  });

  it('keeps unopposed Masked recruitment distinct from an invented Town conversion', () => {
    expect(example('masked-unprotected-team-recognition').expected).toEqual({
      yakuzaExits: false,
      maskedOriginalTeam: 'mafia',
      recognitionNight: 'next',
      townConverted: false,
    });
    expect(example('masked-unprotected-team-recognition').situation.en).toContain('No Jupiter intervention');
    expect(section('hidden-mafia').body.en).toContain('ordinary Mafia shot');
    expect(section('hidden-mafia').body.en).toContain('Do not extend');
    expect(section('unused-powers').body.en).toContain('no refill');
  });

  it('records Alpha’s queried-recipient restriction without assigning a failed-use charge', () => {
    expect(example('masked-alpha-query-freeze').expected).toEqual({
      inquiryResult: 'neutral',
      laterInquiryOnRecipientAllowed: false,
      recipientTeamRevealed: false,
    });
    expect(example('masked-alpha-query-freeze').situation.en).toContain('actually queries');
    expect(section('alpha').body.en).toContain('Detective does not act');
    expect(section('alpha').body.en).toContain('target dies');
    expect(example('masked-alpha-query-freeze').expected).not.toHaveProperty('failedAlphaConsumed');
  });

  it('keeps correct Beta private, same-night and on the Town team', () => {
    expect(example('masked-beta-correct-role').expected).toEqual({
      targetRole: 'ordinary-town',
      targetTeam: 'town',
      targetPrivatelyInformed: true,
      maskedReceivesConfirmation: true,
    });
    expect(section('beta').body.en).toContain('does not exchange roles');
    expect(section('beta').body.en).toContain('already submitted choice remain incomplete');
    expect(example('masked-beta-correct-role').expected).not.toHaveProperty('submittedSaveCancelled');
    expect(example('masked-beta-correct-role').expected).not.toHaveProperty('wrongGuessConsumed');
  });

  it('preserves both Revenant ballots and the precise before-night departure', () => {
    expect(example('masked-revenant-day-rights').expected).toEqual({
      maySpeak: true,
      mayVoteRoundOne: true,
      mayVoteRoundTwo: true,
      givesWill: true,
      exitCheckpoint: 'before-night-announcement',
    });
    const body = section('revenant-day').body;
    expect(body.en).toContain('with or without another ballot exit');
    expect(body.en).toContain('before night is announced');
    expect(body.fa).toContain('پیش از اعلام فاز شب');
    expect(body.fa).toContain('حق رأی اول و دوم');
    expect(example('masked-revenant-day-rights').expected).not.toHaveProperty('countsAliveForParity');
    expect(section('remaining-scope').body.en).toContain('Revenant victory counting');
  });

  it('denies a gun for the explicitly delayed Revenant casualty', () => {
    expect(example('masked-avenger-revenant-no-gun').expected).toEqual({
      avengerReceivesGun: false,
      revenantImmediateNightCasualty: false,
    });
    expect(example('masked-avenger-revenant-no-gun').situation.en).toContain('Seven remain');
    expect(example('masked-avenger-revenant-no-gun').source.windows).toContain('07:19-07:36');
    expect(section('avenger-reward').body.en).toContain('two guesses with ten, nine or eight');
    expect(section('avenger-reward').body.en).toContain('one with seven or fewer');
    expect(section('avenger-reward').body.en).toContain('Multiple casualties');
  });

  it('allows a different gun recipient without inventing the missing cutoff or self-shot rule', () => {
    expect(example('masked-avenger-different-recipient').expected).toEqual({
      differentRecipientAllowed: true,
      conversationPartnerMustBeShot: false,
      recipientTeamAnnounced: true,
    });
    expect(example('masked-avenger-different-recipient').situation.en).toContain('nonself');
    expect(section('avenger-gun').body.en).toContain('Gorgine separately specifies before-vote use');
    expect(section('avenger-gun').body.en).toContain('not silently imported');
    expect(example('masked-avenger-different-recipient').expected).not.toHaveProperty('duringDefenseAllowed');
  });

  it('attributes the exact Jupiter collision to the channel reply with relative dates', () => {
    expect(example('masked-mafibaaz-jupiter-collision').expected).toEqual({
      recruitmentSucceeds: false,
      yakuzaExits: true,
      maskedIntroducedByThisAttempt: false,
    });
    expect(example('masked-mafibaaz-jupiter-collision').source.sourceId).toBe('MKREF-04');
    expect(example('masked-mafibaaz-jupiter-collision').source.url).toContain(
      'lc=UgyoR0JpXmDVreknOuJ4AaABAg.A-TujBap8x7A-i_Bdthm7l',
    );
    expect(readings.creatorReplyBoundary).toMatchObject({
      channelHandle: '@mafibaaz',
      exactReplyDatesKnown: false,
      creatorReplyId: 'UgyoR0JpXmDVreknOuJ4AaABAg.A-TujBap8x7A-i_Bdthm7l',
    });
    expect(readings.sources[3]).toMatchObject({
      visibleCommentsAndReplies: 9,
      exactReplyDatesVerified: false,
    });
    expect(section('mafibaaz-jupiter-collision').body.en).toContain('not a universal Masked-identity test');
    expect(section('jupiter').body.en).toContain('separately attributed clause');
  });

  it('treats the actual written wake list as evidence without claiming unheard video or full priority', () => {
    expect(section('mafibaaz-wake').body.en).toContain(
      'Jupiter, Masked, Mafia choosing shot or recruitment, Detective, Doctor, Avenger and Revenant',
    );
    expect(section('mafibaaz-wake').body.en).toContain('no Mafibaaz spoken body or audio was obtained');
    expect(section('mafibaaz-wake').body.en).toContain('Wake order alone does not establish');
    expect(readings.sources[2]).toMatchObject({
      nativeTranscriptStatus: 'timeout-no-body-read',
      completeAvailableCaptionExportObtained: false,
      fullAudioVerified: false,
      visiblePublicationDate: '2023-06-19',
    });
    expect(sources[2].url).toBe(mafibaazUrl);
    expect(readings.sources[2].limits).toContain(
      'generic English text supplies no scenario-specific terminal formula',
    );
  });

  it('retains all six original Masked identities and states while leaving full rules open', () => {
    const expected = [
      [144, 'EXT-Q-MASK-01', 'partial'],
      [145, 'EXT-Q-MASK-02', 'verified'],
      [146, 'EXT-Q-MASK-03', 'verified'],
      [147, 'EXT-Q-MASK-04', 'unresolved'],
      [148, 'EXT-Q-MASK-05', 'partial'],
      [149, 'EXT-Q-MASK-06', 'version-dependent'],
    ];
    expect(
      readings.registeredQuestionContext.map((value) => [
        value.number,
        value.questionIds[0],
        value.registeredStateBeforeGuide,
      ]),
    ).toEqual(expected);
    expect(
      questionReviews
        .filter((value) => value.scenarioId === 'fa_masked')
        .map((value) => [value.number, value.questionIds[0], value.verificationState]),
    ).toEqual(expected);
    for (const key of [
      'historicalQuestionStatesChanged',
      'originalQuestionTextOrIdsChanged',
      'sourceBaselineRewritten',
      'publisherEquivalenceClaimed',
      'completeProfileOrReleasePromoted',
      'runtimeDefinitionAdded',
      'automaticExecutionClaimed',
    ] as const)
      expect(readings[key]).toBe(false);
    expect(readings.rootRegistrationRequired).toBe(true);
    expect(section('remaining-scope').body.en).toContain('ties/failed ballots');
    expect(section('remaining-scope').body.en).toContain('same-night actor death');
    expect(section('remaining-scope').body.en).toContain('zero-survivor');
  });

  it.each(['fa', 'en'] as const)(
    'renders the bounded guide and safe source locators without setup (%s)',
    (language) => {
      vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
      const html = renderToStaticMarkup(
        createElement(PreferencesProvider, {
          children: createElement(ScenarioGuideContent, { guide, sources }),
        }),
      );
      expect(html).toContain(guide.title[language]);
      expect(html).toContain(section('revenant-day').title[language]);
      expect(html).toContain(section('mafibaaz-jupiter-collision').title[language]);
      expect(html).toContain(section('remaining-scope').title[language]);
      expect(html).toContain(emadifyUrl);
      expect(html).toContain('noopener noreferrer');
      expect(html).toContain('83 available rows');
      expect(html).not.toMatch(/data-scenario-setup|Set up game|تنظیم بازی/u);
    },
  );
});
