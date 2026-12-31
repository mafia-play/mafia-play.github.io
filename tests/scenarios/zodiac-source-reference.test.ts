import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  zodiacSourceReferenceEntry as entry,
  zodiacSourceReferenceGuide as guide,
  zodiacSourceReferenceSources as sources,
  zodiacSourceReferenceExamples as examples,
} from '../../src/data/guides/zodiac-source-reference';
import readings from '../../research/verification/zodiac-reference-readings-2026-12-31.json';
import historicalVerification from '../../research/verification/questions-001-090-2026-12-01.json';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { questionReviews } from '../../src/features/catalog/questionReviews';
import { validateScenario } from '../../src/domain';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';
import { syntheticScenario } from '../domain/fixtures';

const sourceUrl = 'https://www.youtube.com/watch?v=I2jU1ArttzQ';
const sourceSha256 = '2be8384c48004b1b8e382aef22b1946be40e98a0a8380051f001e370eaffb83a';
const sectionIds = [
  'scope',
  'sides-and-roster',
  'zodiac-night-shots',
  'zodiac-exit-routes',
  'zodiac-bodyguard-shot',
  'mafia-authority',
  'bomb-placement',
  'bomb-before-vote',
  'trickster-window',
  'blocked-bomb-guess',
  'doctor',
  'detective',
  'professional',
  'gunsmith',
  'gun-policy-gaps',
  'ocean-invitations',
  'ocean-privacy-and-continuation',
  'bodyguard-substitution',
  'bodyguard-own-bomb',
  'endings-and-handshake',
  'worked-examples',
  'moderator-checkpoints',
  'remaining-scope',
];
const section = (id: string) => {
  const value = guide.sections.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Zodiac section ${id}`);
  return value;
};
const example = (id: string) => {
  const value = examples.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Zodiac example ${id}`);
  return value;
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Zodiac preserved-transcript source reference', () => {
  it('provides bounded reading content without a dealable or automatic scenario', () => {
    expect(entry).toMatchObject({
      id: 'zodiac-source-reference',
      scenarioId: 'fa_zodiac',
      support: 'source-reference',
      version: 'sources-2026-12-31-reference-1',
    });
    for (const field of [
      'execution',
      'phases',
      'presets',
      'roles',
      'winRules',
      'route',
      'startGame',
      'setup',
    ])
      expect(entry).not.toHaveProperty(field);
    expect(validateScenario(entry).valid).toBe(false);
    expect(projectScenarios.some((value) => value.id === entry.id || value.id === 'fa_zodiac')).toBe(false);
    expect(guide.sections.map((item) => item.id)).toEqual(sectionIds);
    expect(guide.sections.length).toBeLessThanOrEqual(24);
    expect(section('sides-and-roster').body.en).toContain('does not freeze');
    expect(section('sides-and-roster').body.en).toContain('Mason and Spy in other games');
  });

  it('pins the actual successful transcript and keeps its failed metadata attempt separate', () => {
    expect(entry.sourcePins).toEqual([{ sourceId: 'ZREF-01', sha256: sourceSha256, bytes: 36823 }]);
    expect(sources).toHaveLength(1);
    expect(sources[0]).toMatchObject({ id: 'ZREF-01', url: sourceUrl, accessedAt: null });
    expect(sources[0].locator).toContain('December 1, 2026');
    expect(sources[0].locator).toContain('December 31, 2026 UTC');
    expect(sources[0].locator).toContain('53 timestamped segments');
    expect(sources[0].locator).toContain('00:00 through 27:01');
    expect(sources[0].locator).toContain(sourceSha256);
    expect(sources[0].locator).toContain('not a fresh remote retrieval');
    expect(readings.sources[0]).toMatchObject({
      sourceId: 'ZREF-01',
      reviewSourceId: 'A2-YT-I2jU1ArttzQ-TEXT',
      bytes: 36823,
      sha256: sourceSha256,
      physicalLines: 115,
      timestampedSegments: 53,
      firstTimestamp: '00:00',
      lastTimestamp: '27:01',
      reportedDuration: '27:27',
      reportedWords: 4216,
      originalAccessDate: '2026-12-01',
      independentReadDate: '2026-12-31',
      officialEditionNumber: null,
      newRemoteAccess: false,
      fullAudioVerified: false,
      fullVideoWatched: false,
      completeCardImagesVerified: false,
    });
    const preserved = historicalVerification.sources.find((source) => source.id === 'A2-YT-I2jU1ArttzQ-TEXT');
    expect(preserved).toMatchObject({
      access: 'authorized-transcript-export-read',
      retrievedArtifactSha256: sourceSha256,
      accessedAt: '2026-12-01',
    });
    expect(readings.historicalAccessDistinction).toMatchObject({
      failedLeadId: 'A2-YT-I2jU1ArttzQ',
      successfulTextId: 'A2-YT-I2jU1ArttzQ-TEXT',
      failedLeadRewritten: false,
      additionalIndependentAuthorityClaimed: false,
    });
    for (const field of ['text', 'html', 'transcript', 'audio', 'comments'])
      expect(readings.sources[0]).not.toHaveProperty(field);
  });

  it('keeps every bilingual section and example closed over the one read source', () => {
    expect(readings.sectionEvidence.map((item) => item.sectionId)).toEqual(sectionIds);
    for (const item of guide.sections) {
      expect(item.ruleRefs).toEqual(['ZREF-01']);
      for (const value of [item.title, item.body])
        for (const language of ['fa', 'en'] as const) {
          expect(value[language].trim()).not.toBe('');
          expect(value[language].length).toBeLessThan(20000);
          expect(value[language]).not.toMatch(/<\/?(?:script|iframe|svg|img)|javascript:|[\u2013\u2014]/iu);
        }
    }
    expect(entry.examples).toEqual(examples);
    expect(examples).toHaveLength(8);
    expect(new Set(examples.map((item) => item.id)).size).toBe(8);
    for (const item of examples) {
      for (const value of [item.title, item.situation, item.result, item.limits])
        for (const language of ['fa', 'en'] as const) expect(value[language].trim()).not.toBe('');
      expect(item.source).toMatchObject({ sourceId: 'ZREF-01', url: sourceUrl });
      expect(item.source.windows.length).toBeGreaterThan(0);
      expect(item.source.windows.every((window) => /^\d{2}:\d{2}-\d{2}:\d{2}$/u.test(window))).toBe(true);
      const evidence = readings.workedExamples.find((value) => value.id === item.id);
      expect(evidence).toMatchObject({
        sourceId: 'ZREF-01',
        windows: item.source.windows,
        basis: item.source.basis,
      });
    }
    for (const item of readings.sectionEvidence) {
      expect(item.sourceId).toBe('ZREF-01');
      expect(item.windows.length).toBeGreaterThan(0);
      expect(item.basis.trim()).not.toBe('');
    }
  });

  it('fits the reviewed inert-guide format without supplying Zodiac mechanics', () => {
    const fixture = syntheticScenario();
    const checked = validateScenario({
      ...fixture,
      guide,
      provenance: { ...fixture.provenance, sources },
    });
    expect(checked.valid).toBe(true);
    expect(fixture.id).toBe('fixture');
    expect(validateScenario(entry).valid).toBe(false);
  });

  it('keeps ordinary night immunity separate from other Zodiac exits', () => {
    expect(example('zodiac-two-night-shots').expected).toEqual({
      zodiacEliminated: false,
      mafiaNightShotCanKill: false,
      professionalNightShotCanKill: false,
    });
    expect(example('zodiac-two-night-shots').situation.en).toContain('no bomb or day event');
    expect(section('zodiac-bodyguard-shot').body.en).toContain('Doctor rescue');
    expect(section('zodiac-bodyguard-shot').body.en).toContain('does not settle a day gun');
    expect(section('zodiac-exit-routes').body.en).toContain('denominators, rounding or ties');
  });

  it('preserves the two different Professional/Doctor cases without adding the Town target fate', () => {
    expect(example('zodiac-doctor-saves-mafia').expected).toEqual({
      mafiaTargetEliminated: false,
      professionalEliminated: false,
      zodiacIdentityProved: false,
    });
    expect(example('zodiac-professional-town-penalty').expected).toEqual({
      professionalEliminated: true,
      doctorOnProfessionalCancelsPenalty: false,
      townTargetFateSpecified: false,
    });
    expect(example('zodiac-doctor-saves-mafia').situation.en).toContain('unblocked');
    expect(example('zodiac-doctor-saves-mafia').limits.en).toContain('double-hit');
    expect(section('doctor').body.en).toContain('save self once');
    expect(section('professional').body.en).toContain('two shots');
  });

  it('distinguishes blocked firing from undeclared unused-gun and dead-holder policies', () => {
    expect(example('zodiac-blocked-live-gun').expected).toEqual({
      announcement: 'practice',
      liveGunBurned: true,
      targetEliminatedByShot: false,
    });
    expect(example('zodiac-blocked-live-gun').source.windows).toEqual(['10:28-11:29', '17:43-18:14']);
    expect(section('gunsmith').body.en).toContain('two practice and one live');
    expect(section('gunsmith').body.en).toContain('At most one');
    const gaps = section('gun-policy-gaps').body.en;
    expect(gaps).toContain('holder who never fires');
    expect(gaps).toContain('recipient’s night death');
    for (const item of examples)
      for (const field of ['unusedGunHolderEliminated', 'gunReturnedOnRecipientDeath', 'gunExpiryDay'])
        expect(item.expected).not.toHaveProperty(field);
  });

  it('preserves the bomb guess and separates private own-bomb code from public sacrifice disclosure', () => {
    expect(example('zodiac-blocked-bodyguard-own-bomb').expected).toEqual({
      codePrivatelyGiven: false,
      mayGuess: true,
      wrongGuessEliminatesBodyguard: true,
    });
    expect(example('zodiac-blocked-bodyguard-own-bomb').source.basis).toBe('consequence-of-explicit-clauses');
    expect(example('zodiac-bodyguard-substitution').expected).toEqual({
      bodyguardEliminated: true,
      originalTargetEliminatedByBomb: false,
      bodyguardRoleAnnounced: true,
    });
    expect(section('bodyguard-own-bomb').body.en).toContain('privately gives it the code');
    expect(section('blocked-bomb-guess').body.en).toContain('does not remove');
    expect(section('bomb-placement').body.en).toContain('one through four');
    expect(section('bomb-before-vote').body.en).toContain('before the vote');
    expect(section('bomb-placement').body.en).toContain('target dies that night');
    expect(example('zodiac-blocked-bodyguard-own-bomb').expected).not.toHaveProperty(
      'bodyguardRoleAnnounced',
    );
  });

  it('allows the taught Ocean continuation without role disclosure or invented invitation charges', () => {
    expect(example('zodiac-ocean-group-continues').expected).toEqual({
      survivingContacts: 2,
      groupContinues: true,
      roleDisclosureAllowed: false,
    });
    expect(example('zodiac-ocean-group-continues').source.windows).toEqual(['20:48-21:50']);
    expect(section('ocean-invitations').body.en).toContain('one chosen person');
    expect(section('ocean-invitations').body.en).toContain('twice in the game');
    expect(section('ocean-privacy-and-continuation').body.en).toContain('cannot state or signal their roles');
    expect(example('zodiac-ocean-group-continues').limits.en).toContain('Repeated invites');
    for (const field of ['deadTargetConsumesInvite', 'repeatedTargetConsumesInvite', 'newInvitationsGranted'])
      expect(example('zodiac-ocean-group-continues').expected).not.toHaveProperty(field);
  });

  it('keeps the specific gun-recognition and hostile-invite continuation clauses', () => {
    expect(section('trickster-window').body.en).toContain('only Gunsmith learns from this outcome');
    expect(section('trickster-window').body.fa).toContain('فقط تفنگدار از این نتیجه');
    expect(section('ocean-privacy-and-continuation').body.en).toContain(
      'continues meeting when Ocean mistakenly invited Mafia or Zodiac',
    );
    expect(section('ocean-privacy-and-continuation').body.fa).toContain(
      'حتی با دعوت اشتباهیِ مافیا یا زودیاک',
    );
    expect(section('ocean-privacy-and-continuation').body.en).toContain(
      'repeated invites and death before group formation remain unspecified',
    );
    expect(
      readings.sectionEvidence.find((value) => value.sectionId === 'ocean-privacy-and-continuation')?.windows,
    ).toContain('21:20-21:50');
    expect(example('zodiac-ocean-group-continues').situation.en).toContain('two Town players');
    expect(example('zodiac-ocean-group-continues').expected).not.toHaveProperty(
      'hostileInviteGrantsAnotherUse',
    );
  });

  it('retains the actual three-player Mafia pair instead of importing an automatic parity victory', () => {
    expect(example('zodiac-two-mafia-handshake').expected).toEqual({
      players: 3,
      handshakeRequired: true,
      pair: 'mafia-mafia',
      winner: 'mafia',
      automaticParityWinBeforeHandshake: false,
    });
    expect(example('zodiac-two-mafia-handshake').source.windows).toEqual(['04:49-06:53']);
    expect(section('endings-and-handshake').body.en).toContain('three-Mafia/one-Zodiac case also continues');
    expect(section('endings-and-handshake').body.en).toContain('final two in the day');
    expect(section('mafia-authority').body.en).toContain('Al Capone');
    expect(section('mafia-authority').body.en).toContain('passes to Bomber and then Trickster');
    expect(section('mafia-authority').body.en).toContain('passing the shot');
    expect(section('remaining-scope').body.en).toContain('zero-survivor');
  });

  it('preserves all seven original question identities and their scoped states', () => {
    const expected = [
      [29, 'CORE-Q010', 'version-dependent'],
      [30, 'CORE-Q011', 'version-dependent'],
      [31, 'CORE-Q012', 'version-dependent'],
      [32, 'CORE-Q013', 'partial'],
      [33, 'CORE-Q014', 'partial'],
      [34, 'CORE-Q015', 'partial'],
      [35, 'CORE-Q017', 'partial'],
    ];
    expect(
      readings.registeredQuestionContext.map((item) => [
        item.number,
        item.questionIds[0],
        item.registeredStateBeforeGuide,
      ]),
    ).toEqual(expected);
    expect(
      questionReviews
        .filter((item) => item.scenarioId === 'fa_zodiac')
        .map((item) => [item.number, item.questionIds[0], item.verificationState]),
    ).toEqual(expected);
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
    expect(readings.rootRegistrationRequired).toBe(true);
    expect(section('remaining-scope').body.en).toContain('Mafia Persian amendment, Farid, Gorgine');
    expect(section('moderator-checkpoints').body.en).toContain('not a complete wake');
  });

  it.each(['fa', 'en'] as const)(
    'renders escaped reference content and safe sources without setup (%s)',
    (language) => {
      vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
      const html = renderToStaticMarkup(
        createElement(PreferencesProvider, {
          children: createElement(ScenarioGuideContent, { guide, sources }),
        }),
      );
      expect(html).toContain(guide.title[language]);
      expect(html).toContain(section('ocean-privacy-and-continuation').title[language]);
      expect(html).toContain(section('remaining-scope').title[language]);
      expect(html).toContain(sourceUrl);
      expect(html).toContain('noopener noreferrer');
      expect(html).not.toMatch(/data-scenario-setup|Set up game|تنظیم بازی/u);
    },
  );
});
