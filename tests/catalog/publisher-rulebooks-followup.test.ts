import { describe, expect, it } from 'vitest';
import followup from '../../research/verification/publisher-rulebooks-followup-2026-12-30.json';
import canonical from '../../research/user-questionnaire-map-2026-11-23.json';
import {
  latestQuestionReview,
  questionReviewHistory,
  questionReviews,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const reviewId = 'verification-publisher-rulebooks-2026-12-30';
const row = (number: number) => followup.questions.find((question) => question.number === number)!;

describe('actually read publisher rulebook question evidence', () => {
  it('adds eleven originals without changing canonical identities or earlier states', () => {
    expect(followup.questions.map((question) => question.number)).toEqual([
      26, 27, 28, 76, 77, 78, 79, 80, 81, 82, 83,
    ]);
    expect(questionReviewHistory.filter((question) => question.reviewPass <= 11)).toHaveLength(414);
    expect(questionReviewHistory.filter((question) => question.reviewId === reviewId)).toHaveLength(11);
    for (const question of followup.questions) {
      const original = canonical.mapping.find((value) => value.number === question.number)!;
      expect(question.questionIds).toEqual(original.questionIds);
      expect(question.questionFa).toBe(original.questionFa);
      const prior = questionReviewHistory
        .filter((value) => value.number === question.number && value.reviewPass < 12)
        .at(-1)!;
      expect(question.verificationState).toBe(prior.verificationState);
      expect(question.priorVerificationState).toBe(prior.verificationState);
      const retained = questionReviewHistory.find(
        (value) => value.number === question.number && value.reviewId === reviewId,
      )!;
      expect(retained).toMatchObject({ reviewId, reviewPass: 12, reviewedAt: '2026-12-30' });
      expect(retained.answerFa).toBe(question.answerFa);
      expect(retained.remainingFa).toBe(question.remainingFa);
      for (const id of question.questionIds) {
        const current = latestQuestionReview(id, question.scenarioId)!;
        expect(current).toBe(questionReviews.find((value) => value.number === question.number));
        expect(current.verificationState).toBe(question.verificationState);
        expect(current.reviewPass).toBe([78, 83].includes(question.number) ? 13 : 12);
        for (const evidence of retained.evidence)
          expect(reviewedQuestionSource(evidence.sourceId)).toMatchObject({
            reviewId,
            accessedAt: '2026-12-30',
          });
      }
    }
    expect(questionReviews).toHaveLength(178);
    expect(questionReviews.filter((question) => question.verificationState === 'verified')).toHaveLength(19);
  });

  it('pins actual file bodies and distinguishes the roster from the twenty-four-player heading', () => {
    expect(followup.sources).toHaveLength(3);
    expect(followup.sources[0]).toMatchObject({
      url: 'https://t.me/Rofagha_Kanal/228',
      artifactSha256: '09e2e3bdbe00e96c8cd7959ab69f7d3cc97b6a94546ef438b3ebd219b3a99dfe',
      artifactBytes: 3313894,
      pages: 15,
      fullVisualRead: true,
      fullAudioVerified: false,
    });
    expect(followup.sources[1]).toMatchObject({
      url: 'https://t.me/cafe_mafia_channel/4136',
      artifactSha256: '95c45e84e3f583d62690ba9098110541f9147c5382a26145d243972dd8e36b43',
      artifactBytes: 946024,
      pages: 7,
      fullVisualRead: true,
    });
    expect(followup.sources[2].url).toBe('https://t.me/cafe_mafia_channel/4137');
    expect(row(26).answerEn).toContain('24 players');
    expect(row(27).answerEn).toContain('six Mafia, twelve Town and Nero');
    expect(row(28).remainingEn).toContain('NATO-versus-shot combination');
    expect(row(26).remainingEn).toContain('owner selection');
  });

  it('keeps the direct PDF answers and unresolved source differences together', () => {
    expect(row(77).answerFa).toContain('پس از رای‌گیری');
    expect(row(77).remainingFa).toContain('کف صفر');
    expect(row(79).answerFa).toContain('نجات دکتر مانع فعال‌شدن مین نیست');
    expect(row(79).remainingFa).toContain('شات خنثی');
    expect(row(82).answerFa).toContain('محافظ خودش را انتخاب نمی‌کند');
    expect(row(76).answerFa).toContain('دو خودنجات');
    expect(row(83).answerFa).toContain('شرط');
    expect(row(83).remainingFa).toContain('برد');
    for (const key of [
      'historicalQuestionStatesChanged',
      'originalQuestionTextAndIdsChanged',
      'acceptedOwnerAnswersChanged',
      'sourceBaselineRewritten',
      'scenarioSupportChanged',
      'automaticExecutionClaimed',
      'publisherEditionEquivalenceClaimed',
    ] as const)
      expect(followup[key]).toBe(false);
  });
});
