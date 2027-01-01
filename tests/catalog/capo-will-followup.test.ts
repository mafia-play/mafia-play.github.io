import { describe, expect, it } from 'vitest';
import followup from '../../research/verification/capo-will-followup-2026-12-31.json';
import prior from '../../research/verification/source-clause-followup-2026-12-29.json';
import canonical from '../../research/user-questionnaire-map-2026-11-23.json';
import {
  latestQuestionReview,
  questionReviewHistory,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const question = followup.questions[0];
const previous = prior.questions.find((value) => value.number === 44)!;
const reviewId = 'verification-capo-will-2026-12-31';
const filesModule: string = 'node:fs';
const hashModule: string = 'node:crypto';
const [{ readFileSync }, { createHash }] = await Promise.all([
  import(filesModule) as Promise<{ readFileSync(path: URL): Uint8Array }>,
  import(hashModule) as Promise<{
    createHash(algorithm: 'sha256'): { update(data: Uint8Array): { digest(encoding: 'hex'): string } };
  }>,
]);

describe('Capo will-order source correction', () => {
  it('preserves all eighteen preceding bundles and 436 review rows', () => {
    expect(followup.historicalInputReviews).toBe(436);
    expect(followup.frozenPriorInputs).toHaveLength(18);
    expect(questionReviewHistory.filter((value) => value.reviewPass < 17)).toHaveLength(436);
    for (const pin of followup.frozenPriorInputs) {
      const raw = readFileSync(new URL(`../../${pin.file}`, import.meta.url));
      expect(createHash('sha256').update(raw).digest('hex')).toBe(pin.sha256);
      const original = JSON.parse(new TextDecoder().decode(raw));
      const history = questionReviewHistory.filter((value) => value.reviewId === pin.id);
      expect(history).toHaveLength(pin.questionCount);
      for (const old of original.questions) {
        const stored = history.find((value) => value.number === old.number)!;
        expect(stored.answerFa).toBe(old.answerFa);
        expect(stored.remainingFa).toBe(old.remainingFa);
        expect(stored.verificationState).toBe(old.verificationState);
      }
    }
  });

  it('adds only original Q44, retaining its prior answer and partial state', () => {
    expect(followup.questions).toHaveLength(1);
    expect(question.number).toBe(44);
    expect(question.questionIds).toEqual(['CORE-Q027']);
    expect(question.questionFa).toBe(canonical.mapping.find((value) => value.number === 44)!.questionFa);
    for (const field of [
      'questionIds',
      'questionFa',
      'verificationState',
      'ruleProfile',
      'scenarioId',
    ] as const)
      expect(question[field]).toEqual(previous[field]);
    expect(question.answerFa.startsWith(previous.answerFa + '\n\n')).toBe(true);
    expect(question.priorReviewPass).toBe(7);
    expect(latestQuestionReview('CORE-Q027', 'fa_capo')).toMatchObject({
      reviewId,
      reviewPass: 17,
      verificationState: 'partial',
      answerFa: question.answerFa,
    });
  });

  it('states the separately attributed will before team disclosure and keeps the live-first remainder open', () => {
    expect(question.answerFa).toContain('در متن گرگینه');
    expect(question.answerFa).toContain('ابتدا وصیت می‌کند و خارج می‌شود');
    expect(question.answerFa).toContain('سپس گرداننده تیم او را اعلام می‌کند');
    expect(question.answerFa).toContain('پس از مشقیِ اول');
    expect(question.answerFa).toContain('این اجرای مشاهده‌شده');
    expect(question.remainingFa).toContain('مصرف گلوله دوم پس از کشنده‌بودن گلوله اول');
    expect(question.remainingFa).toContain('به همه شاخه‌های رفقا یا روزهای بعد تعمیم داده نمی‌شود');
    expect(question.remainingFa).toContain('قاعده رأی عادی روزهای بعد نیست');
  });

  it('pins the actual caption and local will paragraph without claiming audio or a second independent authority', () => {
    expect(followup.sources).toHaveLength(3);
    const played = followup.sources.find((source) => source.id === 'CAPO-PLAYED-REREAD-20261231')!;
    expect(played).toMatchObject({
      artifactBytes: 126648,
      captionRows: 974,
      artifactSha256: 'bb39339a1eaf1f8992ba4cad298b6f7e754818ea9bc55633a9083d201ec5c30a',
      fullAudioVerified: false,
    });
    expect(played.reviewedScope).toContain('only 47:05-48:00');
    expect(played.limits).toContain('not a second independent authority');
    const local = followup.sources.find((source) => source.id === 'CAPO-GORG-WILL-20261231')!;
    expect(local).toMatchObject({
      artifactBytes: 18467,
      artifactSha256: '01ce3e1b472fab2f7efa01b632d007cca590d06873186f150c07ed3850bccd01',
      freshNetworkAccess: false,
    });
    expect(local.reviewedScope).toContain('[4368,4493)');
    expect(local.limits).toContain('recurring daily gun');
    const selected = latestQuestionReview('CORE-Q027', 'fa_capo')!;
    for (const evidence of selected.evidence)
      expect(reviewedQuestionSource(evidence.sourceId)?.reviewId).toBe(reviewId);
    expect(followup).toMatchObject({
      historicalQuestionStatesChanged: false,
      acceptedOwnerAnswersChanged: false,
      scenarioSupportChanged: false,
      automaticExecutionClaimed: false,
      publisherEditionEquivalenceClaimed: false,
    });
  });
});
