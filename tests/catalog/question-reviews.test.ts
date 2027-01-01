import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import questionnaire from '../../research/user-questionnaire-map-2026-11-23.json';
import firstReview from '../../research/reviews/questions-001-090-2026-12-01.json';
import secondReview from '../../research/reviews/questions-091-178-2026-12-01.json';
import firstVerification from '../../research/verification/questions-001-090-2026-12-01.json';
import secondVerification from '../../research/verification/questions-091-178-2026-12-01.json';
import oneNightPrimary from '../../research/verification/one-night-primary-followup-2026-12-01.json';
import mythicCapoPrimary from '../../research/verification/mythic-capo-primary-followup-2026-12-01.json';
import rofaghaCapoRulebook from '../../research/verification/rofagha-capo-rulebook-2026-12-02.json';
import elClasicoFollowup from '../../research/verification/el-clasico-question-followup-2026-12-14.json';
import {
  latestQuestionReview,
  questionReviewAsOf,
  questionReviews,
  questionReviewHistory,
  reviewedQuestionSource,
  selectQuestionReviews,
  selectQuestionReviewSources,
} from '../../src/features/catalog/questionReviews';
import {
  downloadResearchReview,
  ResearchQuestionsOverview,
  ResearchQuestionsPanel,
} from '../../src/features/catalog/QuestionsPanel';
import { research } from '../../src/features/catalog/research';
import { PreferencesProvider, type Language } from '../../src/ui/preferences';
import * as utilities from '../../src/app/utilities';

const dadestanId = 'fa_dadestan_club_lahijan';

function renderWithLanguage(children: ReactNode, language: Language) {
  vi.stubGlobal('localStorage', {
    getItem: () => JSON.stringify({ language, digits: language }),
  });
  return renderToStaticMarkup(createElement(PreferencesProvider, { children }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('numbered research findings', () => {
  it('selects the latest scoped pass and preserves earlier passes', () => {
    expect(questionReviewHistory).toHaveLength(437);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 16)).toHaveLength(436);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 15)).toHaveLength(434);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 14)).toHaveLength(432);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 13)).toHaveLength(427);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 12)).toHaveLength(425);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 11)).toHaveLength(414);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 10)).toHaveLength(413);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 9)).toHaveLength(411);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 8)).toHaveLength(410);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 7)).toHaveLength(404);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 6)).toHaveLength(383);
    expect(questionReviewHistory.filter((review) => review.reviewPass <= 5)).toHaveLength(376);
    expect(
      questionReviews.filter((review) => review.reviewPass === 3).map((review) => review.number),
    ).toEqual([158, 159, 161]);
    expect(
      questionReviewHistory.filter((review) => review.reviewPass === 4).map((review) => review.number),
    ).toEqual([42, 43, 44, 45, 46, 48, 49, 97, 98]);
    expect(
      questionReviews.filter((review) => review.reviewPass === 5).map((review) => review.number),
    ).toEqual([42, 43, 46, 47, 49]);
    expect(questionReviews.filter((review) => review.reviewPass === 2)).toHaveLength(123);
    for (const [pass, originals] of [
      [1, [...firstReview.questions, ...secondReview.questions]],
      [2, [...firstVerification.questions, ...secondVerification.questions]],
      [3, oneNightPrimary.questions],
      [4, mythicCapoPrimary.questions],
    ] as const) {
      for (const old of originals) {
        const preserved = questionReviewHistory.find(
          (review) => review.number === old.number && review.reviewPass === pass,
        )!;
        expect(preserved.answerFa).toBe(old.answerFa);
        expect(preserved.verificationState).toBe(old.verificationState);
        expect(preserved.questionFa).toBe(old.questionFa);
        expect(preserved.questionIds).toEqual(old.questionIds);
        expect(preserved.evidence.map((entry) => entry.originalSourceId)).toEqual(
          old.evidence.map((entry) => entry.sourceId),
        );
      }
    }
    for (const old of [...firstReview.questions, ...secondReview.questions]) {
      const current = questionReviews.find((review) => review.number === old.number)!;
      expect(current.questionIds).toEqual(old.questionIds);
      if (old.verificationState !== 'verified' && current.reviewPass === 2)
        expect(current.searchAttempts?.length, String(old.number)).toBeGreaterThan(0);
    }
    expect(
      questionReviewHistory.find((review) => review.number === 38 && review.reviewPass === 1)
        ?.verificationState,
    ).toBe('partial');
    expect(questionReviews.find((review) => review.number === 38)).toMatchObject({
      questionIds: ['CORE-Q020'],
      verificationState: 'verified',
      reviewId: 'verification-negotiation-authority-2026-12-29',
      reviewPass: 9,
    });
  });

  it('keeps publisher contradictions, contextual inference and designer clarification distinct', () => {
    expect(oneNightPrimary.questions.map((review) => review.number)).toEqual([158, 159, 161]);
    expect(latestQuestionReview('EN-ONUW-O01', 'onuw_base_2015')).toMatchObject({
      reviewPass: 3,
      verificationState: 'version-dependent',
      ruleProfile: 'onuw-publisher-2021-02-09-vs-designer-2013-11-12',
    });
    expect(oneNightPrimary.questions.find((review) => review.number === 158)?.reviewBasis).toMatchObject({
      kind: 'conflicting-primary-profiles',
      automaticPrecedenceEstablished: false,
    });
    expect(latestQuestionReview('EN-ONUW-O02', 'onuw_base_2015')).toMatchObject({
      reviewPass: 3,
      verificationState: 'partial',
    });
    expect(oneNightPrimary.questions.find((review) => review.number === 159)?.reviewBasis).toMatchObject({
      kind: 'contextual-inference',
      dedicatedSimultaneousDeathExampleRead: false,
      squireEquatedWithDoppelgangerMinion: false,
    });
    expect(latestQuestionReview('EN-ONUW-O03', 'onuw_base_2015')).toMatchObject({
      reviewPass: 2,
      verificationState: 'unresolved',
    });
    expect(latestQuestionReview('EN-ONUW-O04', 'onuw_base_2015')).toMatchObject({
      reviewPass: 3,
      verificationState: 'verified',
      ruleProfile: 'onuw-designer-2013-11-08-uncopied-center-doppelganger',
    });
    expect(oneNightPrimary.questions.find((review) => review.number === 161)?.reviewBasis).toMatchObject({
      kind: 'direct-designer-clarification',
      laterPdfRevisionEstablished: false,
    });
    expect(oneNightPrimary.baselineChanged).toBe(false);
    expect(oneNightPrimary.scenarioSupportChanged).toBe(false);
  });

  it('retains exact primary authority and separate inherited evidence in the third pass', () => {
    const sources = oneNightPrimary.sources;
    expect(sources.find((source) => source.id === 'P3-ONUW-2021-A')).toMatchObject({
      publishedAt: '2021-02-09',
      relationship: 'publisher-forum-response',
      access: 'in-session-browser-thread-text-read',
      author: { displayName: 'Bezier Games', handle: 'Bezier_Games', observedBadge: 'Verified Publisher' },
      reviewedInThisPass: true,
    });
    expect(sources.find((source) => source.id === 'P3-ONUW-DRUNK-A')).toMatchObject({
      publishedAt: '2013-11-08',
      relationship: 'designer-forum-response',
      author: { displayName: 'Ted Alspach', handle: 'toulouse' },
      reviewedInThisPass: true,
    });
    expect(sources.find((source) => source.id === 'V2-ONUW-2013')).toMatchObject({
      access: 'search-index-thread-text-read',
      origin: 'inherited-verification',
      reviewedInThisPass: false,
    });
    const sourceIds = new Set(sources.map((source) => source.id));
    for (const review of oneNightPrimary.questions) {
      expect(review.accessAttempts).toHaveLength(1);
      expect(review.searchAttempts).toEqual([]);
      expect(review.evidence.every((entry) => sourceIds.has(entry.sourceId))).toBe(true);
    }
  });

  it('adds nine clearer narration answers without promoting any question or scenario', () => {
    expect(mythicCapoPrimary.questions.map((review) => review.number)).toEqual([
      42, 43, 44, 45, 46, 48, 49, 97, 98,
    ]);
    const previous = [...firstVerification.questions, ...secondVerification.questions];
    for (const review of mythicCapoPrimary.questions) {
      expect(review.verificationState).toBe(
        previous.find((entry) => entry.number === review.number)?.verificationState,
      );
      expect(
        questionReviewHistory.find((entry) => entry.number === review.number && entry.reviewPass === 4),
      ).toMatchObject({
        reviewPass: 4,
        ruleProfile: review.ruleProfile,
        answerFa: review.answerFa,
        remainingFa: review.remainingFa,
      });
    }
    expect(mythicCapoPrimary.baselineChanged).toBe(false);
    expect(mythicCapoPrimary.scenarioSupportChanged).toBe(false);
    expect(mythicCapoPrimary.statusCountsChanged).toBe(false);
    const counts = Object.fromEntries(
      ['verified', 'partial', 'unresolved', 'version-dependent'].map((state) => [
        state,
        questionReviews.filter((review) => review.verificationState === state).length,
      ]),
    );
    expect(counts).toEqual({ verified: 19, partial: 109, unresolved: 25, 'version-dependent': 25 });
    expect(latestQuestionReview('CORE-Q030', 'fa_capo')?.reviewPass).toBe(5);
    expect(latestQuestionReview('EXT-Q-MY10-02', 'fa_mythic10')).toMatchObject({
      reviewPass: 2,
      verificationState: 'unresolved',
    });
  });

  it('distinguishes available caption text from export failure and unverified audio', () => {
    expect(mythicCapoPrimary.sources.find((source) => source.id === 'P4-MYTHIC-FINAL')).toMatchObject({
      publishedAt: '2026-08-12',
      relationship: 'program-rules-narration',
      access: 'in-session-browser-caption-panel-read',
      captionKind: 'automatic-Persian',
      audioVerified: false,
      nativeExportResult: 'No transcript is available for this YouTube video',
      transcriptFile: null,
      transcriptSha256: null,
    });
    expect(mythicCapoPrimary.sources.find((source) => source.id === 'P4-CAPO-NARRATION')).toMatchObject({
      publishedAt: '2025-01-27',
      channel: 'NetFilma',
      channelBadgeObserved: 'Verified',
      relationship: 'program-rules-narration',
      audioVerified: false,
    });
    expect(mythicCapoPrimary.sources.find((source) => source.id === 'CAPO-PDF')).toMatchObject({
      access: 'attachment-metadata-only',
      reviewedInThisPass: false,
    });
    expect(mythicCapoPrimary.sources.find((source) => source.id === 'P4-CAPO-DON2024')).toMatchObject({
      publishedAt: '2024-10-21',
      relationship: 'publisher-teaching-caption',
      access: 'in-session-browser-caption-panel-read',
      audioVerified: false,
      transcriptSha256: null,
    });
    expect(
      mythicCapoPrimary.sources.filter((source) => source.access === 'in-session-browser-caption-panel-read'),
    ).toHaveLength(3);
    const sourceIds = new Set(mythicCapoPrimary.sources.map((source) => source.id));
    expect(sourceIds.size).toBe(mythicCapoPrimary.sources.length);
    for (const review of mythicCapoPrimary.questions) {
      expect(review.evidence.every((entry) => sourceIds.has(entry.sourceId))).toBe(true);
      expect(review.reviewBasis.statusPromoted).toBe(false);
    }
    expect(latestQuestionReview('EXT-Q-MY10-01', 'fa_mythic10')).toMatchObject({
      verificationState: 'version-dependent',
      ruleProfile: 'mythic-description-ten-vs-narrated-twelve-2026-08-12',
    });
    expect(
      questionReviewHistory.find((entry) => entry.number === 49 && entry.reviewPass === 4)?.ruleProfile,
    ).toBe('capo-don2024-and-filmnet2025-separated');
  });

  it('preserves all 178 question numbers, identities and exact original wording', () => {
    expect(questionReviews.map((review) => review.number)).toEqual(
      Array.from({ length: 178 }, (_, index) => index + 1),
    );
    for (const review of questionReviews) {
      const original = questionnaire.mapping.find((question) => question.number === review.number)!;
      expect(review.questionIds, String(review.number)).toEqual(original.questionIds);
      expect(review.questionFa, String(review.number)).toBe(original.questionFa);
      expect(review.scenarioId ?? null, String(review.number)).toBe(
        'scenarioId' in original ? original.scenarioId : null,
      );
      expect(['verified', 'partial', 'unresolved', 'version-dependent']).toContain(review.verificationState);
      expect(review.answerFa.trim()).not.toBe('');
      expect(review.remainingFa.trim()).not.toBe('');
      expect(review.ruleProfile.trim()).not.toBe('');
    }
  });

  it('adds the eight Rofagha findings without replacing earlier source profiles', () => {
    expect(rofaghaCapoRulebook.questions.map((review) => review.number)).toEqual([
      42, 43, 44, 45, 46, 47, 48, 49,
    ]);
    const sources = new Set(rofaghaCapoRulebook.sources.map((source) => source.id));
    for (const review of rofaghaCapoRulebook.questions) {
      const previous = firstVerification.questions.find((entry) => entry.number === review.number)!;
      expect(review.verificationState).toBe(previous.verificationState);
      expect(review.evidence.length).toBeGreaterThan(0);
      expect(review.evidence.every((entry) => sources.has(entry.sourceId))).toBe(true);
      expect(
        questionReviewHistory.find((entry) => entry.number === review.number && entry.reviewPass === 5),
      ).toMatchObject({
        reviewPass: 5,
        reviewedAt: '2026-12-02',
        answerFa: review.answerFa,
        remainingFa: review.remainingFa,
      });
    }
    expect(rofaghaCapoRulebook.sources.find((source) => source.id === 'P5-CAPO-ROFAGHA-PDF')).toMatchObject({
      url: 'https://drive.google.com/file/d/1STX_BsQ13P-Fbr2qS0K0n8pqNdGDepDm/view',
      artifactSha256: '1dab1815f0523574ef219e5edf3a8127244dc30d7c3da4222d940f3d98330b10',
      artifactBytes: 1633096,
    });
    expect(rofaghaCapoRulebook.sources.find((source) => source.id === 'P5-CAPO-ROFAGHA-VIDEO')).toMatchObject(
      {
        url: 'https://www.youtube.com/watch?v=ZutG6ku6qqU',
        publishedAt: '2024-10-13',
        audioVerified: false,
      },
    );
    expect(mythicCapoPrimary.sources.find((source) => source.id === 'CAPO-PDF')?.access).toBe(
      'attachment-metadata-only',
    );
    expect(questionReviewAsOf).toBe('2026-12-31');
    expect(rofaghaCapoRulebook.scenarioSupportChanged).toBe(false);
  });

  it('uses stable question and scenario IDs rather than matching a shared role name', () => {
    const review = latestQuestionReview('CLD-O02', dadestanId)!;
    expect(review).toMatchObject({ number: 2, verificationState: 'partial' });
    expect(latestQuestionReview('CLD-O02', 'fa_zodiac')).toBeUndefined();
    expect(latestQuestionReview('نابودگر', dadestanId)).toBeUndefined();
    expect(research.questions.find((question) => question.id === 'CLD-O02')?.status).toBe('conflicting');
    expect([...research.scenarios, ...research.roles].every((record) => record.support === 'research')).toBe(
      true,
    );
  });

  it('exports only the source records referenced by the selected scenario findings', () => {
    const reviews = selectQuestionReviews(dadestanId);
    const sources = selectQuestionReviewSources(reviews);
    expect(reviews).toHaveLength(20);
    expect(new Set(sources.map((source) => source.id))).toEqual(
      new Set(reviews.flatMap((review) => review.evidence.map((evidence) => evidence.sourceId))),
    );
    for (const review of questionReviews) {
      if (review.evidence.length === 0)
        expect(['unresolved', 'version-dependent'], String(review.number)).toContain(
          review.verificationState,
        );
      for (const evidence of review.evidence) {
        const source = reviewedQuestionSource(evidence.sourceId);
        expect(source, `${review.number}: ${evidence.sourceId}`).toBeDefined();
        expect(source?.reviewId).toBe(review.reviewId);
        expect(source?.originalId).toBe(evidence.originalSourceId);
        expect(evidence.locator.trim()).not.toBe('');
      }
    }
  });

  it('adds seven caption findings without promoting their verification states or changing question identities', () => {
    expect(elClasicoFollowup.questions.map((review) => review.number)).toEqual([
      137, 138, 139, 140, 141, 142, 143,
    ]);
    expect(elClasicoFollowup.counts).toEqual({
      reviewed: 7,
      verified: 0,
      partial: 5,
      unresolved: 1,
      'version-dependent': 1,
    });
    for (const review of elClasicoFollowup.questions) {
      const prior = secondVerification.questions.find((entry) => entry.number === review.number)!;
      const recorded = questionReviewHistory.find(
        (entry) => entry.number === review.number && entry.reviewPass === 6,
      )!;
      expect(review.questionIds).toEqual(prior.questionIds);
      expect(review.questionFa).toBe(prior.questionFa);
      expect(review.verificationState).toBe(prior.verificationState);
      expect(recorded).toMatchObject({
        reviewPass: 6,
        reviewedAt: '2026-12-14',
        answerFa: review.answerFa,
        remainingFa: review.remainingFa,
      });
      expect(
        questionReviewHistory.find((entry) => entry.number === review.number && entry.reviewPass === 2),
      ).toMatchObject({ answerFa: prior.answerFa, remainingFa: prior.remainingFa });
    }
  });

  it('keeps full-caption provenance separate from audio, card visuals and publisher-copy identity', () => {
    const native = elClasicoFollowup.sources.find(
      (source) => source.id === 'ELCLASICO-FILMDIDI-NATIVE-20261214',
    )!;
    expect(native).toMatchObject({
      artifactBytes: 17203,
      artifactTimestampedRows: 124,
      fullAvailableCaptionTextRead: true,
      fullAudioVerified: false,
      allCardVisualsVerified: false,
      publisherCopyIdentityVerified: false,
    });
    expect(elClasicoFollowup.sources.map((source) => source.url)).toEqual([
      'https://www.youtube.com/watch?v=7HFYGsqo5GQ',
      'https://t.me/s/namava_ir/9848',
    ]);
    for (const review of elClasicoFollowup.questions.filter((entry) => entry.number !== 137))
      expect(review.evidence.map((entry) => entry.sourceId)).toEqual(['ELCLASICO-FILMDIDI-NATIVE-20261214']);
    expect(elClasicoFollowup.questions.find((entry) => entry.number === 140)?.answerFa).toContain(
      'از گروه سفید',
    );
    expect(elClasicoFollowup.questions.find((entry) => entry.number === 142)?.answerFa).toContain(
      'مجوز تلاش نامحدود',
    );
    expect(elClasicoFollowup.questions.find((entry) => entry.number === 143)?.remainingFa).toContain(
      'مهلت و انقضای',
    );
  });

  it('exports El Clasico latest answers with every historical review and only referenced sources', async () => {
    const download = vi.spyOn(utilities, 'downloadBlob').mockImplementation(() => {});
    downloadResearchReview('fa_elclasico');
    const [blob, filename] = download.mock.calls[0]!;
    const output = JSON.parse(await blob.text());
    expect(filename).toBe('mafia-research-fa_elclasico-2026-12-31.json');
    expect(output.latestReviews).toHaveLength(7);
    expect(output.reviewHistory).toHaveLength(22);
    expect(
      output.latestReviews
        .filter((review: { reviewPass: number }) => review.reviewPass === 7)
        .map((review: { number: number }) => review.number),
    ).toEqual([142]);
    expect(new Set(output.reviewHistory.map((review: { reviewPass: number }) => review.reviewPass))).toEqual(
      new Set([1, 2, 6, 7]),
    );
    expect(new Set(output.reviewHistorySources.map((source: { id: string }) => source.id))).toEqual(
      new Set(
        output.reviewHistory.flatMap((review: { evidence: { sourceId: string }[] }) =>
          review.evidence.map((entry) => entry.sourceId),
        ),
      ),
    );
    expect(output.scenarios.every((scenario: { support: string }) => scenario.support === 'research')).toBe(
      true,
    );
    expect(output.roles.every((role: { support: string }) => role.support === 'research')).toBe(true);
  });

  it('keeps all shared questions and the data diagnostic in the complete portable review', async () => {
    const download = vi.spyOn(utilities, 'downloadBlob').mockImplementation(() => {});
    downloadResearchReview();
    const [blob, filename] = download.mock.calls[0]!;
    const output = JSON.parse(await blob.text());
    expect(output.reviewAsOf).toBe(questionReviewAsOf);
    expect(filename).toBe(`mafia-research-all-${questionReviewAsOf}.json`);
    expect(output.latestReviews).toHaveLength(178);
    expect(output.reviewHistory).toHaveLength(437);
    expect(new Set(output.reviewHistorySources.map((source: { id: string }) => source.id))).toEqual(
      new Set(
        questionReviewHistory.flatMap((review) => review.evidence.map((evidence) => evidence.sourceId)),
      ),
    );
    expect(
      output.latestReviews
        .filter((review: { scenarioId: string | null }) => !review.scenarioId)
        .map((review: { number: number }) => review.number),
    ).toEqual([170, 171, 172, 173, 174, 175, 176, 177, 178]);
    expect(new Set(output.reviewSources.map((source: { id: string }) => source.id))).toEqual(
      new Set(questionReviews.flatMap((review) => review.evidence.map((evidence) => evidence.sourceId))),
    );
  });

  it('keeps scenario downloads scoped while retaining their historical questions', async () => {
    const download = vi.spyOn(utilities, 'downloadBlob').mockImplementation(() => {});
    downloadResearchReview(dadestanId);
    const [blob] = download.mock.calls[0]!;
    const output = JSON.parse(await blob.text());
    expect(output.questions).toEqual(
      research.questions.filter((question) => question.scenarioId === dadestanId),
    );
    expect(output.latestReviews.map((review: { number: number }) => review.number)).toEqual(
      Array.from({ length: 20 }, (_, index) => index + 1),
    );
    const scopedSourceIds = new Set(
      selectQuestionReviews(dadestanId).flatMap((review) =>
        review.evidence.map((evidence) => evidence.sourceId),
      ),
    );
    expect(output.reviewSources.every((source: { id: string }) => scopedSourceIds.has(source.id))).toBe(true);
    expect(output.reviewHistory).toHaveLength(40);
    expect(
      output.reviewHistory.every((review: { scenarioId: string }) => review.scenarioId === dadestanId),
    ).toBe(true);
  });

  it('exports all One Night primary updates with both historical passes and source closure', async () => {
    const download = vi.spyOn(utilities, 'downloadBlob').mockImplementation(() => {});
    downloadResearchReview('onuw_base_2015');
    const [blob] = download.mock.calls[0]!;
    const output = JSON.parse(await blob.text());
    expect(output.latestReviews).toHaveLength(7);
    expect(output.reviewHistory).toHaveLength(17);
    expect(
      output.latestReviews
        .filter((review: { reviewPass: number }) => review.reviewPass === 3)
        .map((review: { number: number }) => review.number),
    ).toEqual([158, 159, 161]);
    const sourceIds = new Set(output.reviewHistorySources.map((source: { id: string }) => source.id));
    expect(
      output.reviewHistory.every((review: { evidence: { sourceId: string }[] }) =>
        review.evidence.every((entry) => sourceIds.has(entry.sourceId)),
      ),
    ).toBe(true);
    expect(
      output.reviewHistory.every((review: { scenarioId: string }) => review.scenarioId === 'onuw_base_2015'),
    ).toBe(true);
  });

  it('exports the new Capo rules with all earlier reviews and only their referenced sources', async () => {
    const download = vi.spyOn(utilities, 'downloadBlob').mockImplementation(() => {});
    downloadResearchReview('fa_capo');
    const [blob, filename] = download.mock.calls[0]!;
    const output = JSON.parse(await blob.text());
    expect(filename).toBe(`mafia-research-fa_capo-${questionReviewAsOf}.json`);
    expect(output.latestReviews.map((review: { number: number }) => review.number)).toEqual([
      42, 43, 44, 45, 46, 47, 48, 49,
    ]);
    expect(
      output.latestReviews
        .filter((review: { reviewPass: number }) => review.reviewPass === 7)
        .map((review: { number: number }) => review.number),
    ).toEqual([45, 48]);
    expect(output.latestReviews.find((review: { number: number }) => review.number === 44)).toMatchObject({
      reviewId: 'verification-capo-will-2026-12-31',
      reviewPass: 17,
      verificationState: 'partial',
    });
    expect(output.reviewHistory).toHaveLength(35);
    expect(new Set(output.reviewHistory.map((review: { reviewPass: number }) => review.reviewPass))).toEqual(
      new Set([1, 2, 4, 5, 7, 17]),
    );
    expect(new Set(output.reviewSources.map((source: { id: string }) => source.id))).toEqual(
      new Set(
        output.latestReviews.flatMap((review: { evidence: { sourceId: string }[] }) =>
          review.evidence.map((entry) => entry.sourceId),
        ),
      ),
    );
    const pdf = output.reviewSources.find(
      (source: { originalId: string }) => source.originalId === 'P5-CAPO-ROFAGHA-PDF',
    );
    expect(pdf.artifactSha256).toBe('1dab1815f0523574ef219e5edf3a8127244dc30d7c3da4222d940f3d98330b10');
    expect(JSON.stringify(output)).not.toContain('oaiusercontent.com');
  });
});

describe.each(['fa', 'en'] as const)('scoped research reader (%s)', (language) => {
  it('renders primary updates with their exact profiles and visible evidence limits', () => {
    const html = renderWithLanguage(
      createElement(ResearchQuestionsPanel, { scenarioId: 'onuw_base_2015', defaultOpen: true }),
      language,
    );
    for (const number of [158, 159, 161]) {
      const review = questionReviews.find((entry) => entry.number === number)!;
      expect(html).toContain(renderToStaticMarkup(review.answerFa));
      expect(html).toContain(renderToStaticMarkup(review.remainingFa));
      expect(html).toContain(renderToStaticMarkup(review.evidenceLimitsFa!));
      expect(html).toContain(review.ruleProfile);
    }
    expect(html).toContain('https://boardgamegeek.com/thread/2598353/article/36959809');
    expect(html).toContain('https://boardgamegeek.com/thread/1067944/article/13938954');
  });

  it('renders the distinct Capo and Mythic narration profiles with their open questions', () => {
    for (const scenarioId of ['fa_capo', 'fa_mythic12', 'fa_mythic10']) {
      const html = renderWithLanguage(
        createElement(ResearchQuestionsPanel, { scenarioId, defaultOpen: true }),
        language,
      );
      for (const review of questionReviews.filter((entry) => entry.scenarioId === scenarioId)) {
        expect(html).toContain(renderToStaticMarkup(review.answerFa));
        expect(html).toContain(renderToStaticMarkup(review.remainingFa));
        expect(html).toContain(renderToStaticMarkup(review.evidenceLimitsFa));
        expect(html).toContain(review.ruleProfile);
      }
    }
  });

  it('shows the current pass and dedicated searches from both research bundle shapes', () => {
    for (const number of [2, 109]) {
      const review = questionReviews.find((entry) => entry.number === number)!;
      const query = review.searchAttempts!.flatMap((attempt) =>
        attempt.query ? [attempt.query] : (attempt.queries ?? []),
      )[0]!;
      const html = renderWithLanguage(
        createElement(ResearchQuestionsPanel, { scenarioId: review.scenarioId!, defaultOpen: true }),
        language,
      );
      expect(html).toContain(language === 'fa' ? 'دور بررسی' : 'Review pass');
      expect(html).toContain(renderToStaticMarkup(query));
      expect(html).toContain(
        language === 'fa'
          ? 'ثبت جست‌وجو، اثبات درستی پاسخ نیست'
          : 'A recorded search does not establish the answer',
      );
      if (review.evidenceLimitsFa) expect(html).toContain(renderToStaticMarkup(review.evidenceLimitsFa));
    }
  });

  it('shows findings, exact profile, remaining issue and source location offline', () => {
    const review = latestQuestionReview('CLD-O02', dadestanId)!;
    const evidence = review.evidence[0]!;
    const source = reviewedQuestionSource(evidence.sourceId)!;
    const html = renderWithLanguage(
      createElement(ResearchQuestionsPanel, { scenarioId: dadestanId, defaultOpen: true }),
      language,
    );
    expect(html).toContain(renderToStaticMarkup(review.answerFa));
    expect(html).toContain(renderToStaticMarkup(review.remainingFa));
    expect(html).toContain(review.ruleProfile);
    expect(html).toContain(evidence.locator);
    expect(html).toContain(`href="${source.url}"`);
    expect(html).toContain(renderToStaticMarkup(source.limits));
    expect(html).toContain(language === 'fa' ? 'پاسخ جزئی' : 'Partial answer');
    expect(html).toContain(language === 'fa' ? 'ثبت پیشین:' : 'Previous record:');
    expect(html).not.toContain(
      firstReview.questions.find((question) => question.number === 6)!.implementationImplicationFa,
    );
  });

  it('keeps question bodies and old answers out of collapsed sections', () => {
    const html = renderWithLanguage(createElement(ResearchQuestionsOverview), language);
    expect(html).not.toContain('class="research-question"');
    expect(html).not.toContain('class="question-review"');
    expect(html).toContain(
      language === 'fa' ? 'پرسش‌های مشترک و داده محلی' : 'Shared questions and local data',
    );
    const expanded = renderWithLanguage(
      createElement(ResearchQuestionsPanel, { scenarioId: dadestanId, defaultOpen: true }),
      language,
    );
    const original = research.questions.find((question) => question.id === 'CLD-O02')!;
    expect(expanded).not.toContain(renderToStaticMarkup(original.answerFa));
    expect(expanded).not.toContain(renderToStaticMarkup(original.neededEvidence));
    expect(expanded).not.toContain('class="research-gap-list"');
  });
});

it('keeps source markup inert and rejects an active source URL', () => {
  const review = latestQuestionReview('CLD-O02', dadestanId)!;
  const source = reviewedQuestionSource(review.evidence[0]!.sourceId)!;
  const original = { title: source.title, url: source.url };
  try {
    source.title = '<img src=x onerror=alert(1)>';
    source.url = 'javascript:alert(1)';
    const html = renderWithLanguage(
      createElement(ResearchQuestionsPanel, { scenarioId: dadestanId, defaultOpen: true }),
      'en',
    );
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('href="javascript:');
  } finally {
    Object.assign(source, original);
  }
});
