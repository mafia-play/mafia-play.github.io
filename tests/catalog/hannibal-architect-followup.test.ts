import { describe, expect, it } from 'vitest';
import prior from '../../research/verification/questions-091-178-2026-12-01.json';
import followup from '../../research/verification/hannibal-architect-followup-2026-12-29.json';
import nativeUpdate from '../../research/updates/zzzzz-hannibal-native-2026-12-12.json';
import sourceClauseReview from '../../research/verification/source-clause-followup-2026-12-29.json';
import {
  latestQuestionReview,
  questionReviewHistory,
  questionReviews,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const reviewId = 'verification-hannibal-architect-2026-12-29';
const priorId = 'verification-091-178-2026-12-01';
const sourceId = 'HANN-ARCH-NATIVE-REREAD-20261229';
const priorHash = '51213b59f104d8362abb867df61955edcc3b68fec1310ef46c5ead96e040a411';
const captionHash = '9f0cc39bcd10d46deac5ddfc5a70619e564744eb4e6fc4c329ccf54724f48a33';
const originalQuestion = 'معمار یک بار کارت می‌دهد یا هر شب؟ اعلان کارت قبل از صحبت هدف است یا بعد آن؟';
const filesModule: string = 'node:fs';
const hashModule: string = 'node:crypto';
const [{ readFileSync }, { createHash }] = await Promise.all([
  import(filesModule) as Promise<{ readFileSync(path: URL): Uint8Array }>,
  import(hashModule) as Promise<{
    createHash(algorithm: 'sha256'): { update(data: Uint8Array): { digest(encoding: 'hex'): string } };
  }>,
]);
const sha = (path: string) =>
  createHash('sha256')
    .update(readFileSync(new URL(`../../${path}`, import.meta.url)))
    .digest('hex');

describe('Hannibal bounded Architect announcement correction', () => {
  it('adds only original Q108 and preserves the frozen full pass-two row', () => {
    expect(sha(followup.priorReviewFile)).toBe(priorHash);
    expect(followup.priorReviewSha256).toBe(priorHash);
    expect(followup.questions).toHaveLength(1);
    const original = prior.questions.find((row) => row.number === 108)!;
    const addition = followup.questions[0]!;
    expect(addition).toMatchObject({
      number: 108,
      questionIds: ['EXT-Q-HANNI-02'],
      scenarioId: 'fa_hannibal',
      questionFa: originalQuestion,
      verificationState: 'partial',
      priorVerificationState: 'partial',
    });
    for (const field of ['questionIds', 'scenarioId', 'questionFa', 'verificationState'] as const)
      expect(addition[field]).toEqual(original[field]);
    const historical = questionReviewHistory.find((row) => row.number === 108 && row.reviewId === priorId)!;
    expect(historical).toEqual({
      ...original,
      reviewId: priorId,
      reviewedAt: prior.reviewDate,
      reviewPass: 2,
      evidence: original.evidence.map((row) => ({
        ...row,
        sourceId: `${priorId}:${row.sourceId}`,
        originalSourceId: row.sourceId,
      })),
    });
    expect(historical.answerFa).toContain('حتی اگر او با چالش زودتر صحبت کند');
  });

  it('selects pass eleven with the bounded correction and retains all prior history', () => {
    const current = questionReviews.find((row) => row.number === 108)!;
    expect(latestQuestionReview('EXT-Q-HANNI-02', 'fa_hannibal')).toBe(current);
    expect(current).toMatchObject({
      reviewId,
      reviewPass: 11,
      questionIds: ['EXT-Q-HANNI-02'],
      scenarioId: 'fa_hannibal',
      questionFa: originalQuestion,
      verificationState: 'partial',
      answerFa: followup.questions[0]!.answerFa,
      remainingFa: followup.questions[0]!.remainingFa,
    });
    expect(current.answerFa).not.toContain('حتی اگر او با چالش زودتر صحبت کند، همان‌جا اعلان می‌شود');
    expect(current.answerFa).toContain('آن چالش می‌تواند پیش از اعلان کارت اجرا شود');
    expect(current.remainingFa).toContain('سقف یک‌بار یا هرشب');
    expect(current.remainingFa).toContain('یک قانون عمومی برای همه چالش‌های احتمالی');
    expect(questionReviewHistory.filter((row) => row.reviewPass <= 10)).toHaveLength(413);
    expect(questionReviewHistory.filter((row) => row.reviewPass <= 11)).toHaveLength(414);
    expect(questionReviewHistory.filter((row) => row.reviewId === reviewId)).toHaveLength(1);
    for (const evidence of current.evidence) {
      expect(evidence.sourceId).toBe(`${reviewId}:${sourceId}`);
      expect(reviewedQuestionSource(evidence.sourceId)).toMatchObject({ originalId: sourceId, reviewId });
    }
  });

  it('pins the complete caption reread without inventing new acquisition or audio verification', () => {
    expect(followup.sources).toHaveLength(1);
    const source = followup.sources[0]!;
    expect(source).toMatchObject({
      id: sourceId,
      url: 'https://www.youtube.com/watch?v=VY15KLeWlZM',
      accessedAt: '2026-12-29',
      originalAccessedAt: '2026-12-03',
      previousFullArtifactReviewAt: '2026-12-12',
      artifactSha256: captionHash,
      artifactBytes: 31625,
      artifactTimestampedRows: 264,
      firstTimestamp: '0:01',
      lastTimestamp: '24:16',
      fullAvailableCaptionTextReadThisPass: true,
      freshNetworkAccess: false,
      freshArtifactAcquisition: false,
      fullAudioVerified: false,
      allCardVisualsVerified: false,
    });
    expect(nativeUpdate.audit.nativeCapture).toMatchObject({
      acquiredAt: source.originalAccessedAt,
      sha256: captionHash,
      bytes: 31625,
      timestampedRows: 264,
      audioVerified: false,
      completeVideoWatched: false,
    });
    const olderReading = sourceClauseReview.sources.find(
      (row) => row.id === 'HANNIBAL-CAPTION-REREAD-20261229',
    )!;
    expect(olderReading.artifactSha256).toBe(captionHash);
    expect(olderReading.fullAvailableCaptionTextReadThisPass).toBe(false);
    expect(source.reviewedScope).toContain('14:26-14:37 and 15:30-15:50');
    expect(source.limits).toContain('not every Hannibal edition');
  });

  it('keeps independently stated public timing examples inside their scheduled-turn branches', () => {
    const challengerFirst = followup.timingExamples.find(
      (row) => row.id === 'recipient-turn-challenger-first',
    )!;
    expect(challengerFirst.expectedPublicOrder).toEqual([
      'recipient-turn-reached',
      'invited-challenger-speaks',
      'card-announcement-before-recipient-own-speech',
    ]);
    expect(challengerFirst.basis).toBe('consequence-of-described-turn-example');
    expect(challengerFirst.limitsEn).toContain('does not establish a universal trigger');
    const deferred = followup.timingExamples.find((row) => row.id === 'recipient-turn-challenger-deferred')!;
    expect(deferred.expectedPublicOrder).toEqual([
      'recipient-turn-reached',
      'challenger-deferred',
      'card-announced-immediately',
    ]);
    expect(deferred.limitsEn).toContain('No ordinary recipient speech before this announcement');
    for (const example of followup.timingExamples) {
      expect(example.sourceId).toBe(sourceId);
      expect(example.situation.fa.trim()).not.toBe('');
      expect(example.situation.en.trim()).not.toBe('');
      expect(example.locator).toMatch(/15:.*15:50/);
    }
  });

  it('does not turn this correction into a rule default, support promotion or rewritten owner answer', () => {
    expect(followup).toMatchObject({
      historicalQuestionStatesChanged: false,
      originalQuestionTextAndIdsChanged: false,
      acceptedOwnerAnswersChanged: false,
      scenarioSupportChanged: false,
      automaticExecutionClaimed: false,
      publisherEditionEquivalenceClaimed: false,
    });
    expect(followup.questions[0]!.reviewBasis).toEqual({
      kind: 'preserved-caption-specific-turn-example-correction',
      historicalStatePromoted: false,
      priorReviewRewritten: false,
      originalQuestionIdentityChanged: false,
      newOwnerRuleChosen: false,
      scenarioSupportChanged: false,
      automaticExecutionClaimed: false,
    });
    expect(followup.questions[0]!.remainingFa).toContain('تمام حالت‌های مرگ عامل یا گیرنده');
  });
});
