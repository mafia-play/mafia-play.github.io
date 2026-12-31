import { describe, expect, it } from 'vitest';
import followup from '../../research/verification/representative-played-followup-2026-12-30.json';
import bookReview from '../../research/verification/publisher-rulebooks-followup-2026-12-30.json';
import {
  latestQuestionReview,
  questionReviewHistory,
  questionReviews,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const reviewId = 'verification-representative-played-2026-12-30';
const filesModule: string = 'node:fs';
const hashModule: string = 'node:crypto';
const [{ readFileSync }, { createHash }] = await Promise.all([
  import(filesModule) as Promise<{ readFileSync(path: URL): Uint8Array }>,
  import(hashModule) as Promise<{
    createHash(algorithm: 'sha256'): { update(data: Uint8Array): { digest(encoding: 'hex'): string } };
  }>,
]);

describe('Representative declared played-event points', () => {
  it('retains the complete earlier books and selects only two additive partial answers', () => {
    expect(followup.questions.map((row) => row.number)).toEqual([78, 83]);
    expect(questionReviewHistory.filter((row) => row.reviewPass <= 12)).toHaveLength(425);
    expect(questionReviewHistory.filter((row) => row.reviewPass <= 13)).toHaveLength(427);
    for (const pin of followup.frozenPriorInputs) {
      const bytes = readFileSync(new URL(`../../${pin.file}`, import.meta.url));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(pin.sha256);
    }
    for (const row of followup.questions) {
      const previous = bookReview.questions.find((value) => value.number === row.number)!;
      for (const key of ['number', 'questionIds', 'questionFa', 'scenarioId', 'verificationState'] as const)
        expect(row[key]).toEqual(previous[key]);
      expect(row.verificationState).toBe('partial');
      const current = latestQuestionReview(row.questionIds[0], row.scenarioId)!;
      expect(current).toMatchObject({ reviewId, reviewPass: 13, answerFa: row.answerFa });
      const retained = questionReviewHistory.find(
        (value) => value.number === row.number && value.reviewPass === 12,
      )!;
      expect(retained.answerFa).toBe(previous.answerFa);
      for (const evidence of current.evidence)
        expect(reviewedQuestionSource(evidence.sourceId)?.reviewId).toBe(reviewId);
    }
    expect(questionReviews.filter((row) => row.verificationState === 'verified')).toHaveLength(19);
  });

  it('distinguishes the new played artifact from the byte-identical Don capture', () => {
    expect(followup.sources[0]).toMatchObject({
      url: 'https://www.youtube.com/watch?v=sk8iTtAdmPM',
      artifactSha256: '3bef30e1743b6ec535f0b289f2a8a9c482d727c0b58ada1020b4e44b294df1b2',
      artifactBytes: 154222,
      captionRows: 1246,
      completeAvailableCaptionsRead: true,
      fullAudioVerified: false,
      fullVideoWatched: false,
    });
    expect(followup.sources[1]).toMatchObject({
      url: 'https://www.youtube.com/watch?v=Sxw8r0VFv_M',
      artifactSha256: 'f3820e6582841182ea9830fbaba8c590095e3702cdb7ec9cd884376e7fd54b76',
      captionRows: 834,
      byteIdenticalToPriorCapture: true,
      newIndependentAuthority: false,
    });
    expect(followup.questions[0].answerFa).toContain('55:07-55:54');
    expect(followup.questions[0].answerFa).toContain('1:17:52-1:18:21');
    expect(followup.questions[1].answerFa).toContain('1:37:45');
    expect(followup.questions[1].answerFa).toContain('2:01:44-2:01:57');
    expect(followup.completeVotingFormulaClaimed).toBe(false);
    expect(followup.universalDeathPolicyClaimed).toBe(false);
    expect(followup.scenarioSupportChanged).toBe(false);
    expect(followup.automaticExecutionClaimed).toBe(false);
    expect(followup.publisherEditionEquivalenceClaimed).toBe(false);
    expect(followup.acceptedOwnerAnswersChanged).toBe(false);
  });
});
