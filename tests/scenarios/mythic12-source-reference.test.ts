import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  mythic12SourceReferenceEntry as entry,
  mythic12SourceReferenceExamples as examples,
  mythic12SourceReferenceGuide as guide,
  mythic12SourceReferenceSources as sources,
  mythic12SpokenRoster as roster,
} from '../../src/data/guides/mythic12-source-reference';
import readings from '../../research/verification/mythic12-reference-readings-2026-12-31.json';
import historicalPass from '../../research/verification/questions-091-178-2026-12-01.json';
import { validateScenario } from '../../src/domain';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { PreferencesProvider } from '../../src/ui/preferences';

function section(id: string) {
  const value = guide.sections.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Mythic section ${id}`);
  return value;
}

function example(id: string) {
  const value = examples.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing Mythic example ${id}`);
  return value;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Mythic twelve-player source reference', () => {
  it('keeps the reference outside dealing, automatic powers and complete profiles', () => {
    expect(entry).toMatchObject({
      id: 'mythic12-source-reference',
      scenarioId: 'fa_mythic12',
      version: 'sources-2026-12-31-reference-1',
      support: 'source-reference',
    });
    for (const key of ['execution', 'roles', 'phases', 'presets', 'winRules', 'route', 'startGame'])
      expect(entry).not.toHaveProperty(key);
    expect(validateScenario(entry).valid).toBe(false);
    expect(
      projectScenarios.some((value) => ['fa_mythic12', 'fa_mythic10', entry.id].includes(value.id)),
    ).toBe(false);
    expect(section('scope').body.en).toContain(
      'no dealing, automatic powers or complete playable app profile',
    );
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

  it('preserves twelve spoken identities and isolates Terrorist from recognition', () => {
    expect(roster.total).toBe(12);
    expect(roster.mafiaAssociates).toEqual(['godfather', 'consort', 'ninja', 'terrorist']);
    expect(roster.poweredTown).toEqual(['detective', 'sniper', 'doctor', 'bodyguard']);
    expect(roster.ordinaryTown).toBe(4);
    expect(roster.mafiaAssociates.length + roster.poweredTown.length + roster.ordinaryTown).toBe(12);
    expect(roster.recognitionGroup).toEqual(['godfather', 'consort', 'ninja']);
    expect(roster.recognitionGroup).not.toContain(roster.hiddenAssociate);
    expect(roster.windows).toEqual(['01:03-02:33']);
    expect(roster.recognitionSourceId).toBe('MYREF-01');
    expect(roster.recognitionWindows).toEqual(['08:31-09:06', '14:33-15:17']);
    expect(section('twelve-card-roster').body.en).toContain('not a recipe for removing two cards');
    expect(section('remaining-scope').body.en).toContain('ten-player edition is a separate dossier');
  });

  it('pins both actual preserved artifacts and records complete local caption scope', () => {
    expect(entry.sourcePins).toEqual([
      {
        sourceId: 'MYREF-01',
        sha256: 'd79ccb90577b1e63dcd1c8b3a4d0f46a228fa50901526613ba8daf57c3743044',
        bytes: 108157,
      },
      {
        sourceId: 'MYREF-02',
        sha256: 'f551586b355ee601206ff1e5e679049ac7179951c44372508b3caab18bbb5cdf',
        bytes: 257597,
      },
    ]);
    expect(
      readings.sources.map((value) => [value.captionRows, value.firstTimestamp, value.lastTimestamp]),
    ).toEqual([
      [737, '00:02.080', '42:03.920'],
      [1786, '00:00.120', '01:30:51.520'],
    ]);
    expect(
      readings.sources.map((value) => ({
        sourceId: value.sourceId,
        sha256: value.sha256,
        bytes: value.bytes,
      })),
    ).toEqual(entry.sourcePins);
    for (const value of readings.sources) {
      expect(value).toMatchObject({
        originalAccessDate: '2026-12-01',
        originalCaptureMethod: 'youtube_transcript_api',
        independentReadDate: '2026-12-31',
        fullPreservedCaptionRead: true,
        newRemoteAccess: false,
        fullAudioVerified: false,
        fullVideoWatched: false,
        completeCardImagesVerified: false,
        separateWebsiteOrRulebookRead: false,
      });
      for (const key of ['text', 'html', 'transcript', 'audio', 'comments'])
        expect(value).not.toHaveProperty(key);
    }
    expect(sources.map((value) => value.url)).toEqual([
      'https://www.youtube.com/watch?v=QH700C8VTTY',
      'https://www.youtube.com/watch?v=E0MEA2l60p8',
    ]);
    for (const value of sources) {
      expect(value.accessedAt).toBeNull();
      expect(value.locator).toContain('December 31, 2026');
      expect(value.locator).toContain(entry.sourcePins.find((pin) => pin.sourceId === value.id)!.sha256);
    }
  });

  it('connects every bilingual section and synthetic case to its actual source windows', () => {
    expect(guide.sections).toHaveLength(24);
    expect(new Set(guide.sections.map((value) => value.id)).size).toBe(24);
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
      expect(value.sourceIds.length).toBeGreaterThan(0);
      for (const id of value.sourceIds) expect(ids.has(id)).toBe(true);
      expect(value.windows.length).toBeGreaterThan(0);
      expect(value.basis.trim()).not.toBe('');
    }
    expect(examples).toHaveLength(11);
    expect(new Set(examples.map((value) => value.id)).size).toBe(11);
    for (const value of examples) {
      for (const text of [value.title, value.situation, value.result, value.limits]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
      }
      const source = sources.find((item) => item.id === value.source.sourceId);
      expect(value.source.url).toBe(source!.url);
      expect(value.source.windows.length).toBeGreaterThan(0);
      expect(value.expected).not.toHaveProperty('winner');
      expect(value.expected).not.toHaveProperty('allNightEffectsResolved');
    }
    expect(readings.independentAudit.syntheticExamplesContainActualParticipants).toBe(false);
    expect(readings.independentAudit.playerClaimsPromotedToModeratorRules).toBe(false);
  });

  it('uses independent ceiling-half arithmetic rather than Classic denominator rules', () => {
    const expected = [
      [12, 6],
      [11, 6],
      [10, 5],
      [9, 5],
      [8, 4],
      [7, 4],
      [6, 3],
      [5, 3],
      [4, 2],
      [3, 2],
    ];
    for (const [living, votes] of expected) expect(Math.ceil(living! / 2)).toBe(votes);
    expect(example('mythic-eleven-player-ballot').expected).toEqual({
      living: 11,
      nominationVotes: 6,
      exitVotes: 6,
      fiveVotesQualify: false,
    });
    expect(example('mythic-two-defenders-vote').expected).toEqual({
      defenders: 2,
      defendersMayVote: true,
      selfVoteAllowed: true,
      exitVotes: 6,
    });
    expect(section('ordinary-ballots').body.en).toContain('not a denominator reduced by defenders');
    expect(section('ordinary-ballots').body.fa).toContain('گرد به بالا');
    expect(section('ordinary-ballots').body.en).toContain('Exit ties, multiple-target votes');
    expect(section('three-player-ballot').body.en).toContain('Two votes enter defense and two votes remove');
  });

  it('separates Ninja retreat from a non-Ninja lethal interception', () => {
    expect(example('mythic-ninja-meets-bodyguard').expected).toEqual({
      targetSurvives: true,
      bodyguardSurvives: true,
      attackerSurvives: true,
      mafiaShotHits: false,
    });
    expect(example('mythic-consort-meets-bodyguard').expected).toEqual({
      targetSurvives: true,
      bodyguardSurvives: false,
      attackerSurvives: false,
    });
    expect(example('mythic-ninja-meets-bodyguard').limits.en).toContain(
      'does not establish a private identity disclosure',
    );
    expect(section('ninja').body.en).toContain('nor permission to select another target');
    expect(section('shot-authority').body.en).toContain('no extra Ninja shot');
  });

  it('applies the stated Bodyguard collision to Sniper without inventing Doctor priority', () => {
    expect(example('mythic-sniper-meets-bodyguard').expected).toEqual({
      targetSurvives: true,
      bodyguardSurvives: false,
      sniperSurvives: false,
      townKillCompleted: false,
    });
    expect(example('mythic-sniper-meets-bodyguard').source.windows).toContain('22:15-22:50');
    expect(section('bodyguard-interception').body.en).toContain('Doctor rescue of the guard or counterkill');
    expect(section('doctor').body.fa).toContain(
      'تقدم پزشک بر فداکاری یا ضدحمله بادیگارد کامل تعیین نشده‌اند',
    );
    expect(example('mythic-consort-meets-bodyguard').limits.en).toContain(
      'does not establish whether Doctor could prevent',
    );
  });

  it('preserves doctor-like self-protection and the separately reported older wording', () => {
    expect(example('mythic-bodyguard-self-save').expected).toEqual({
      bodyguardSurvives: true,
      attackerSurvives: true,
      counterkill: false,
    });
    const body = section('bodyguard-self-protection').body;
    expect(body.en).toContain('one Bodyguard self-protection');
    expect(body.en).toContain('older website wording forbidding self-protection');
    expect(body.en).toContain('not a separate reading of the website, bot or rulebook');
    expect(body.fa).toContain('معرفی لجندری هم به‌تنهایی همین سهم را تأیید نمی‌کند');
    expect(example('mythic-bodyguard-self-save').limits.en).toContain('unattacked self-protection');
  });

  it('does not turn Bodyguard into an anti-block role or combine personal Consort actions', () => {
    const consort = section('consort').body.en;
    expect(consort).toContain('same player, such as Doctor or Detective, every night');
    expect(consort).toContain('does not remove this block');
    expect(consort).toContain('self-selection, allied targets or blocking the team-shot executor');
    expect(section('shot-authority').body.en).toContain('cannot block and shoot in the same night');
    expect(section('shot-authority').body.en).not.toContain('cannot personally block');
    expect(section('shot-authority').body.en).toContain(
      'Succession while Ninja remains alive is not separately explained',
    );
    expect(section('shot-authority').body.en).toContain(
      'Ninja surviving is not permission to combine a block and team shot',
    );
    expect(section('shot-authority').body.fa).toContain(
      'از زنده‌بودن نینجا، مجوز هم‌زمانی بلاک و شات نسازید',
    );
    const question = readings.questionImplications.find((value) => value.number === 95)!;
    expect(question.sourceSupportedClausesEn).toContain('not limited to personal shot execution');
    expect(question.remainingEn).toContain('Succession while Ninja remains alive');
  });

  it('cancels suicide for a Doctor-saved Town recipient without granting another shot', () => {
    expect(example('mythic-doctor-saves-sniper-town-target').expected).toEqual({
      targetSurvives: true,
      delayedSuicideFromThisShot: false,
      secondShotEstablished: false,
    });
    expect(example('mythic-doctor-saves-sniper-town-target').source.windows).toEqual(['21:00-22:11']);
    expect(example('mythic-doctor-saves-sniper-town-target').limits.en).toContain(
      'does not establish a second-shot entitlement',
    );
    expect(section('sniper-resources').body.en).toContain('No elimination is not proof of Godfather');
  });

  it('keeps a completed Town kill and the later public suicide on different nights', () => {
    expect(example('mythic-sniper-town-kill-delay').expected).toEqual({
      townTargetLeaves: true,
      suicideSameNight: false,
      suicideFollowingNight: true,
      publicSuicideAnnouncement: true,
    });
    expect(example('mythic-sniper-town-kill-delay').source).toMatchObject({
      sourceId: 'MYREF-02',
      windows: ['04:38-05:17'],
    });
    expect(section('sniper-delayed-death').body.fa).toContain('شب بعد است، نه خودِ شب تیر اشتباه');
    expect(example('mythic-sniper-town-kill-delay').limits.en).toContain(
      'earlier Sniper death is not stated',
    );
  });

  it('requires the first Mafia recipient to die before the explicitly taught second-shot branch', () => {
    expect(example('mythic-sniper-first-mafia-kill').expected).toEqual({
      mafiaTargetLeaves: true,
      secondShotNextNight: true,
      maximumPerNight: 1,
      maximumInGame: 2,
    });
    expect(section('sniper-resources').body.en).toContain('requires the Mafia recipient to be killed');
    expect(example('mythic-sniper-first-mafia-kill').limits.en).toContain('does not answer a saved shot');
    expect(section('godfather').body.en).toContain('cannot be removed by Sniper fire');
    expect(section('doctor').body.en).toContain('one self-save in the game');
  });

  it('keeps Terrorist counting, ordinary-Town survival and the explicit Godfather case separate', () => {
    expect(example('mythic-terrorist-ordinary-town').expected).toEqual({
      terroristLeaves: true,
      targetLeaves: false,
      willGiven: false,
      nightStarts: true,
    });
    expect(example('mythic-terrorist-godfather').expected).toEqual({
      terroristLeaves: true,
      targetLeaves: true,
      willGiven: false,
      nightStarts: true,
    });
    expect(section('terrorist-identity').body.en).toContain('Town side of the numerical tally');
    expect(section('terrorist-identity').body.en).toContain('does not establish a lone-Terrorist result');
    expect(section('detective').body.en).toContain('positive for Consort, Ninja and Terrorist');
    expect(section('terrorist-window').body.en).toContain('including during defense');
    expect(section('terrorist-window').body.en).toContain(
      'window closes when the moderator announces the exit vote',
    );
  });

  it('retains the internal eight-second/five-second conflict instead of selecting a default', () => {
    const body = section('terrorist-time-conflict').body;
    expect(body.en).toContain('15:23-15:28');
    expect(body.en).toContain('eight seconds');
    expect(body.en).toContain('33:28-33:36');
    expect(body.en).toContain('five seconds');
    expect(body.en).toContain('selects neither as an established default');
    expect(body.fa).toContain('هشت ثانیه');
    expect(body.fa).toContain('پنج ثانیه');
    const conflict = readings.sourceConflicts.find((value) => value.id === 'terrorist-deadline');
    expect(conflict).toMatchObject({ sourceId: 'MYREF-01', windows: ['15:23-15:28', '33:28-33:36'] });
    expect(section('claims-and-conduct').body.en).toContain('Only the actual Terrorist may claim');
  });

  it('does not use a full match caption read as proof of all hidden choices or ending rules', () => {
    const body = section('played-boundaries').body;
    expect(body.en).toContain('no public status inquiry');
    expect(body.en).toContain('Day-vote and night-shot exits have wills');
    expect(body.en).toContain('except the Terrorist departures and a will suppressed by Godfather');
    expect(body.en).toContain('01:16:11-01:16:17');
    expect(body.en).toContain('not themselves moderator rulings');
    expect(body.en).toContain('do not record every raised hand or private choice');
    expect(body.fa).toContain('نام شرکت‌کنندگان به مثال‌ها منتقل نشده');
    expect(section('source-profiles').body.en).toContain('Its silence does not confirm teacher details');
    expect(section('remaining-scope').body.en).toContain(
      'complete collection/resolution order remain unsettled',
    );
  });

  it('maps the original nine questions without replacing history or promoting incomplete compounds', () => {
    expect(readings.questionImplications.map((value) => value.number)).toEqual([
      91, 92, 93, 94, 95, 96, 97, 98, 99,
    ]);
    for (const value of readings.questionImplications) {
      const old = historicalPass.questions.find((item) => item.number === value.number);
      expect(old).toBeDefined();
      expect(value.questionFa).toBe(old!.questionFa);
      expect(value.questionIds).toEqual(old!.questionIds);
      expect(value.scenarioId).toBe(old!.scenarioId);
      expect(value.retainedVerificationState).toBe(old!.verificationState);
      expect(value.wholeCompoundQuestionNewlyClosed).toBe(false);
      expect(value.remainingEn.trim()).not.toBe('');
    }
    const states = readings.questionImplications.map((value) => value.retainedVerificationState);
    expect(states).toEqual([
      'verified',
      'verified',
      'partial',
      'partial',
      'partial',
      'partial',
      'partial',
      'version-dependent',
      'unresolved',
    ]);
    expect(readings.independentAudit.wholeQuestionStatePromotionRequested).toBe(false);
  });

  it.each(['fa', 'en'] as const)(
    'renders the inert reference in %s with all source links and no setup action',
    (language) => {
      vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
      const html = renderToStaticMarkup(
        createElement(PreferencesProvider, {
          children: createElement(ScenarioGuideContent, { guide, sources }),
        }),
      );
      expect(html).toContain(guide.title[language]);
      expect(html).toContain(section('terrorist-time-conflict').title[language]);
      expect(html).toContain(section('bodyguard-self-protection').title[language]);
      for (const value of sources) expect(html).toContain(value.url!.replaceAll('&', '&amp;'));
      expect(html).not.toContain('href="#/setup');
      expect(html).not.toContain('startGame');
      expect(html).not.toContain('<script');
    },
  );
});
