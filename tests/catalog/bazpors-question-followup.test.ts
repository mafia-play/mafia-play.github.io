import { afterEach, describe, expect, it, vi } from 'vitest';
import original from '../../research/user-questionnaire-map-2026-11-23.json';
import prior from '../../research/verification/source-clause-followup-2026-12-29.json';
import followup from '../../research/verification/bazpors-question-followup-2026-12-29.json';
import readings from '../../research/verification/bazpors-readings-2026-12-29.json';
import cases from '../../research/examples/bazpors-source-cases-2026-12-29.json';
import {
  latestQuestionReview,
  questionReviewHistory,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';
import { selectSourceWorkedExamples } from '../../src/features/catalog/sourceExamples';
import { downloadResearchReview } from '../../src/features/catalog/QuestionsPanel';
import * as utilities from '../../src/app/utilities';

const row = (number: number) => followup.questions.find((value) => value.number === number)!;
const source = (id: string) => followup.sources.find((value) => value.id === id)!;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Bazpors additive clause follow-up', () => {
  it('preserves the exact two original questions and their compound partial states', () => {
    expect(followup.questions.map((value) => value.number)).toEqual([73, 74]);
    for (const value of followup.questions) {
      const canonical = original.mapping.find((item) => item.number === value.number)!;
      const previous = prior.questions.find((item) => item.number === value.number)!;
      expect(value).toMatchObject({
        number: canonical.number,
        questionIds: canonical.questionIds,
        scenarioId: canonical.scenarioId,
        questionFa: canonical.questionFa,
        verificationState: 'partial',
        priorVerificationState: previous.verificationState,
        historicalStatePromoted: false,
        scenarioSupportChanged: false,
      });
      expect(value.priorReviewFile).toBe('research/verification/source-clause-followup-2026-12-29.json');
    }
    expect(row(73).questionIds).toEqual(['CORE-Q057']);
    expect(row(74).questionIds).toEqual(['CORE-Q058']);
    expect(followup.supportPromotion).toBe(false);
    expect(followup.fullProfileClaimed).toBe(false);
  });

  it('selects pass 10 while retaining the previous scoped source answers', () => {
    for (const value of followup.questions) {
      const selected = latestQuestionReview(value.questionIds[0], 'fa_bazpors')!;
      expect(selected).toMatchObject({
        number: value.number,
        questionFa: value.questionFa,
        verificationState: 'partial',
        reviewPass: 10,
        ruleProfile: value.ruleProfile,
        answerFa: value.answerFa,
      });
      const older = questionReviewHistory.find(
        (item) => item.number === value.number && item.reviewPass === 7,
      )!;
      expect(older.answerFa).toBe(prior.questions.find((item) => item.number === value.number)!.answerFa);
      expect(older.verificationState).toBe('partial');
      expect(older.reviewId).not.toBe(selected.reviewId);
      for (const evidence of selected.evidence) {
        expect(evidence.locator.trim()).not.toBe('');
        expect(reviewedQuestionSource(evidence.sourceId)?.url).toMatch(/^https:\/\//u);
      }
    }
  });

  it('separates fresh article access from pinned article and caption rereads', () => {
    expect(source('BAZ29-TG-ARTICLE')).toMatchObject({
      origin: 'fresh-root-in-session-capture-independent-text-review',
      captureSha256: '68f9ef1d5f198a3e69cc88372174b07a9a3aecbfe5572da74877b7bf258e6d12',
      captureBytes: 12695,
    });
    expect(source('BAZ29-VIGIATO-REREAD')).toMatchObject({
      origin: 'reread-of-pinned-root-browser-captures',
      originalSourceId: 'F29-VIGIATO-BAZPORS',
      captureSha256: '311cafca729d0732bfd905d8076fd9a85657641a7493fb020653d4f9b7a34fca',
      captureBytes: 18721,
      faqCaptureSha256: '456f56987bbe8506057c491479c040152912a544576c81a32c834a5e930e6c50',
    });
    expect(source('BAZ29-MAFIASHOW-CAPTIONS')).toMatchObject({
      origin: 'explicit-reread-of-pinned-automatic-captions',
      originalAccessedAt: '2026-12-01',
      rereadAt: '2026-12-29',
      newRemoteAccess: false,
      fullAudioVerified: false,
      captureSha256: 'b7cb318c26b7c17549a60d8d2c93ed0d51751be45ffc250946d0b67e401c3fdf',
      captureBytes: 22820,
    });
    expect(source('BAZ29-MAFIASHOW-CAPTIONS').reviewedScope).toContain('164 captured rows');
    expect(source('BAZ29-TG-ARTICLE').limits).toContain('43/68');
    for (const value of followup.sources) {
      for (const field of ['url', 'title', 'accessedAt', 'access', 'reviewedScope', 'limits'] as const)
        expect(value[field].trim()).not.toBe('');
      expect(new URL(value.url).protocol).toBe('https:');
      expect(new URL(value.url).username).toBe('');
      expect(new URL(value.url).password).toBe('');
    }
  });

  it('keeps every answer connected to a bounded source without closing the normal-ballot or night gaps', () => {
    const ids = new Set(followup.sources.map((value) => value.id));
    for (const value of followup.questions) {
      expect(value.evidence.length).toBeGreaterThan(0);
      for (const evidence of value.evidence) {
        expect(ids.has(evidence.sourceId)).toBe(true);
        expect(evidence.locator.trim()).not.toBe('');
      }
      expect(value.remainingFa.trim()).not.toBe('');
      expect(value.evidenceLimitsFa).toContain('نسخه اجرایی کامل ساخته نشده');
    }
    expect(row(73).answerFa).toContain('خود دو فردِ بازپرسی حق رأی ندارند');
    expect(row(73).answerFa).toContain('از سرِ صحبت روز جدید');
    expect(row(73).remainingFa).toContain('خروج عادی');
    expect(row(74).answerFa).toContain('حدس غلط باعث خروج خود ناتو نمی‌شود');
    expect(row(74).answerFa).toContain('دو شب پیاپی');
    expect(row(74).remainingFa).toContain('مرگ همان‌شب');
    expect(row(74).remainingFa).toContain('ترکیب ناتو با سوداگری');
  });

  it('retains four original example positions with explicit source limits', () => {
    expect(cases.cases).toHaveLength(4);
    expect(new Set(cases.cases.map((value) => value.id)).size).toBe(4);
    for (const value of cases.cases) {
      expect(value.scenarioId).toBe('fa_bazpors');
      expect(value.questionNumbers.every((number) => [72, 73, 74].includes(number))).toBe(true);
      expect(value.kind).toBe('project-authored');
      for (const text of [value.title, value.situation, value.result, value.limits]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
      }
      expect(value.source.locator.trim()).not.toBe('');
      expect(value.source.basis.trim()).not.toBe('');
      expect(value.source.access.trim()).not.toBe('');
      expect(value.scope).toContain('no complete-night or game outcome');
    }
    expect(cases.cases.find((value) => value.id === 'bazpors-tg-subjects-tied-vote')?.outcomes).toMatchObject(
      {
        subjectVoters: 0,
        otherVoters: 8,
        tiedFourFourExits: 0,
      },
    );
  });

  it('keeps public reading records as hash/scope metadata without raw source bodies', () => {
    expect(readings.sources.map((value) => value.sourceId)).toEqual([
      'BZREF-01',
      'BZREF-02',
      'BZREF-03',
      'BZREF-04',
    ]);
    for (const value of readings.sources) {
      expect(value.sha256).toMatch(/^[0-9a-f]{64}$/u);
      expect(value.bytes).toBeGreaterThan(0);
      expect(value.readScope.trim()).not.toBe('');
      expect(value.limits.trim()).not.toBe('');
      expect(value.fullAudioVerified).toBe(false);
      for (const field of ['text', 'html', 'transcript', 'comments', 'audio'])
        expect(value).not.toHaveProperty(field);
    }
    expect(readings.historicalQuestionStatesChanged).toBe(false);
    expect(readings.publisherEquivalenceClaimed).toBe(false);
    expect(readings.supportOrReleasePromoted).toBe(false);
  });

  it('exports only the selected family research cases and scoped history', async () => {
    expect(selectSourceWorkedExamples('fa_bazpors')).toEqual(cases.cases);
    expect(selectSourceWorkedExamples('fa_bazpors')).toHaveLength(4);
    const download = vi.spyOn(utilities, 'downloadBlob').mockImplementation(() => {});
    downloadResearchReview('fa_bazpors');
    const [blob] = download.mock.calls[0];
    const output = JSON.parse(await blob.text());
    expect(output.format).toBe('mafia-research-review');
    expect(output.purpose).toContain('not an executable scenario package');
    expect(output.sourceWorkedExamples).toEqual(cases.cases);
    expect(
      output.latestReviews.every((value: { scenarioId: string }) => value.scenarioId === 'fa_bazpors'),
    ).toBe(true);
    expect(output.reviewHistory.some((value: { reviewPass: number }) => value.reviewPass === 7)).toBe(true);
    expect(
      output.latestReviews.filter((value: { number: number }) => [73, 74].includes(value.number)),
    ).toMatchObject([
      { number: 73, verificationState: 'partial', reviewPass: 10 },
      { number: 74, verificationState: 'partial', reviewPass: 10 },
    ]);
    for (const field of ['games', 'workspace', 'players', 'privateNotes', 'keys'])
      expect(output).not.toHaveProperty(field);
  });
});
