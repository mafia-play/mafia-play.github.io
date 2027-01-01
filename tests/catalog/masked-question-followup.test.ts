import { describe, expect, it } from 'vitest';
import followup from '../../research/verification/masked-question-followup-2026-12-31.json';
import prior from '../../research/verification/questions-091-178-2026-12-01.json';
import canonical from '../../research/user-questionnaire-map-2026-11-23.json';
import {
  latestQuestionReview,
  questionReviewHistory,
  questionReviewSources,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const reviewId = 'verification-masked-clauses-2026-12-31';
const row = (number: number) => followup.questions.find((question) => question.number === number)!;
const filesModule: string = 'node:fs';
const hashModule: string = 'node:crypto';
const [{ readFileSync }, { createHash }] = await Promise.all([
  import(filesModule) as Promise<{ readFileSync(path: URL): Uint8Array }>,
  import(hashModule) as Promise<{
    createHash(algorithm: 'sha256'): { update(data: Uint8Array): { digest(encoding: 'hex'): string } };
  }>,
]);

describe('Masked teaching answer corrections', () => {
  it('retains all seventeen predecessor files and 434 earlier review rows', () => {
    expect(followup.historicalInputReviews).toBe(434);
    expect(followup.frozenPriorInputs).toHaveLength(17);
    expect(questionReviewHistory.filter((question) => question.reviewPass < 16)).toHaveLength(434);
    for (const pin of followup.frozenPriorInputs) {
      const bytes = readFileSync(new URL(`../../${pin.file}`, import.meta.url));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(pin.sha256);
      const data = JSON.parse(new TextDecoder().decode(bytes));
      const historical = questionReviewHistory.filter((question) => question.reviewId === pin.id);
      expect(historical).toHaveLength(pin.questionCount);
      for (const original of data.questions) {
        const preserved = historical.find((question) => question.number === original.number)!;
        for (const field of [
          'questionIds',
          'scenarioId',
          'questionFa',
          'verificationState',
          'ruleProfile',
          'answerFa',
          'remainingFa',
        ])
          expect((preserved as unknown as Record<string, unknown>)[field]).toEqual(original[field]);
      }
    }
    expect(followup.frozenPriorInputs.at(-1)?.sha256).toBe(
      'ba98e8fdb981fbf933fa0a5dffd4619d2346878bde0dc32febca6ddb5441656d',
    );
  });

  it('replaces exactly Q144 and Q148 without changing their original identity or partial state', () => {
    expect(followup.questions.map((question) => [question.number, question.questionIds])).toEqual([
      [144, ['EXT-Q-MASK-01']],
      [148, ['EXT-Q-MASK-05']],
    ]);
    for (const question of followup.questions) {
      const original = prior.questions.find((value) => value.number === question.number)!;
      const numbered = canonical.mapping.find((value) => value.number === question.number)!;
      expect(question.questionFa).toBe(numbered.questionFa);
      expect(question.questionIds).toEqual(numbered.questionIds);
      for (const field of ['scenarioId', 'verificationState', 'ruleProfile'] as const)
        expect(question[field]).toBe(original[field]);
      expect(latestQuestionReview(question.questionIds[0], 'fa_masked')).toMatchObject({
        reviewId,
        reviewPass: 16,
        verificationState: 'partial',
        answerFa: question.answerFa,
      });
      expect(question.reviewBasis).toMatchObject({
        historicalStatePromoted: false,
        newOwnerRuleChosen: false,
        scenarioSupportChanged: false,
      });
    }
  });

  it('keeps written wake order and the exact Jupiter collision separate from a complete resolution order', () => {
    const question = row(144);
    expect(question.answerFa).toContain(
      'ژوپیتر، نقاب‌دار، مافیا با شات یا یاکوزایی، کارآگاه، پزشک، اونجر و رونانت',
    );
    expect(question.answerFa).toContain('شکست یاکوزایی و مرگ یاکوزا');
    expect(question.answerFa).toContain('در روایت جداگانه مافیباز');
    expect(question.remainingFa).toContain('تقدم کامل حل بتا، خرید، نجات و همه مرگ‌ها نیست');
    expect(question.remainingFa).toContain('به گرگینه یا تمام نسخه‌های مجموعه نقاب منتقل نمی‌کنیم');
    const source = reviewedQuestionSource(`${reviewId}:MKREF-04`)!;
    expect(source.url).toContain('lc=UgyoR0JpXmDVreknOuJ4AaABAg.A-TujBap8x7A-i_Bdthm7l');
    expect(source.limits).toContain('relative');
  });

  it('publishes Revenant speech and both votes, its exact exit and the Avenger exception without a parity rule', () => {
    const question = row(148);
    for (const clause of [
      'حق صحبت و هر دو رأی',
      'چه خروج دیگری باشد چه نباشد',
      'پیش از اعلام فاز شب خارج می‌شود',
      'کشته قطعی همان شب نیست',
      'فردی غیر از طرف گفت‌وگو',
    ])
      expect(question.answerFa).toContain(clause);
    expect(question.remainingFa).toContain('شمارش او در برابری یا تقدم برد را ثابت نمی‌کند');
    expect(question.remainingFa).toContain('قید پیش از رأی گرگینه به آن منتقل نمی‌شود');
    expect(question.evidence.some((evidence) => evidence.locator.startsWith('05:09-06:06'))).toBe(true);
    expect(question.evidence.some((evidence) => evidence.locator.startsWith('07:19-07:36'))).toBe(true);
  });

  it('resolves every namespaced source and keeps the data outside executable scenario support', () => {
    expect(questionReviewSources.filter((source) => source.reviewId === reviewId)).toHaveLength(5);
    for (const question of followup.questions) {
      const current = latestQuestionReview(question.questionIds[0], 'fa_masked')!;
      for (const evidence of current.evidence) {
        expect(evidence.sourceId).toBe(`${reviewId}:${evidence.originalSourceId}`);
        expect(reviewedQuestionSource(evidence.sourceId)?.url).toMatch(/^https:/u);
      }
      for (const field of ['execution', 'effects', 'commands', 'abilities', 'winRules'])
        expect(question).not.toHaveProperty(field);
    }
    expect(followup).toMatchObject({
      acceptedOwnerAnswersChanged: false,
      automaticExecutionClaimed: false,
      publisherEditionEquivalenceClaimed: false,
    });
  });
});
