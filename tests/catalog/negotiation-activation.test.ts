import { describe, expect, it } from 'vitest';
import questionnaire from '../../research/owner-rule-questionnaire-2026-12-15.json';
import receivedCards from '../../research/decisions/negotiation10-table-2026-12-29.json';
import authority from '../../research/decisions/negotiation10-authority-2026-12-29.json';
import priorClosure from '../../research/verification/negotiation-owner-rule-closure-2026-12-29.json';
import completion from '../../research/verification/negotiation-owner-rule-completion-2026-12-29.json';
import nightFollowup from '../../research/verification/negotiation-night-followup-2026-12-29.json';
import authorityFollowup from '../../research/verification/negotiation-authority-followup-2026-12-29.json';
import { negotiationSourceReferenceEntry as reference } from '../../src/data/guides/negotiation-source-reference';
import {
  mafiaPlayNegotiation10Once,
  mafiaPlayNegotiation10Unlimited,
} from '../../src/data/scenarios/mafia-play-negotiation10';
import { validateScenario } from '../../src/domain';
import { projectScenarios } from '../../src/features/catalog/builtins';
import {
  latestQuestionReview,
  questionReviewHistory,
  questionReviews,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const ownerReply = 'بعد از خروج رئیس، انتخاب نهایی هدف جذب با خود مذاکره‌کننده باشه.';
const decisionId = 'NEG10-20261229-RECRUITMENT-AUTHORITY';
const pass8 = 'verification-negotiation-night-2026-12-29';
const pass9 = 'verification-negotiation-authority-2026-12-29';
const frozen = {
  cards: 'dc0230dfbe3bf377be1cfd56deac059a90aef11559244b55c16324dbb653bef5',
  closure: '270d61d370ea29a8c742a87048a875c8a30909124b5df1ca5bbbdb201dd75b00',
  night: 'c00db7e6ce2f66952ff307eeaa96cb7e7efb165f2ed716862b6d601fc7f3ae01',
};
const exactProfiles = [
  { id: 'mafia-play-negotiation10-once', version: '1.0.0', execution: 'manual' },
  { id: 'mafia-play-negotiation10-unlimited', version: '1.0.0', execution: 'manual' },
];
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

describe('Negotiation final owner-table activation', () => {
  it('keeps the received reply limited to the two selected post-Boss authority clauses', () => {
    expect(authority.decisions).toHaveLength(1);
    expect(authority.decisions[0]).toMatchObject({ id: decisionId, answerFa: ownerReply, accepted: true });
    expect(authority.decisions[0]!.clauses).toEqual({
      recruitmentTargetAuthorityAfterBossExit: 'negotiator-final-choice',
      survivingMafiaAgreementRequiredForRecruitmentTarget: false,
    });
    expect(authority.priorAcceptedRecordsRewritten).toBe(false);
    expect(authority.historicalQuestionStatesChanged).toBe(false);
    expect(authority.publisherEquivalenceClaimed).toBe(false);
    expect(authority.automaticExecutionClaimed).toBe(false);
    const night = receivedCards.decisions.find((row) => row.id === 'NEG10-20261229-NIGHT')!;
    expect(night.clauses).toMatchObject({
      mafiaShotAuthority: 'boss-otherwise-survivor-agreement',
      noSurvivorAgreement: 'no-shot',
    });
    expect(night.clauses).not.toHaveProperty('recruitmentTargetAuthorityAfterBossExit');
    expect(authority.decisions[0]!.implementationContext).toContain(
      'Existing living-Boss approval of a request is a named source clause',
    );
  });

  it('appends completion while retaining the frozen three-card packet, old closure and pass-eight evidence', () => {
    expect(sha('research/decisions/negotiation10-table-2026-12-29.json')).toBe(frozen.cards);
    expect(sha('research/verification/negotiation-owner-rule-closure-2026-12-29.json')).toBe(frozen.closure);
    expect(sha('research/verification/negotiation-night-followup-2026-12-29.json')).toBe(frozen.night);
    expect(authority.priorDecisionPacketSha256).toBe(frozen.cards);
    expect(priorClosure.ownerDecisionSha256).toBe(frozen.cards);
    expect(completion.priorCoverage).toEqual({
      file: 'research/verification/negotiation-owner-rule-closure-2026-12-29.json',
      sha256: frozen.closure,
      coveredAliases: 32,
    });
    expect(authorityFollowup.priorReviewSha256).toBe(frozen.night);
    expect(sha(authorityFollowup.priorReviewFile)).toBe(frozen.night);
    expect(completion.authorityDecision.decisionId).toBe(decisionId);
    expect(sha(completion.authorityDecision.file)).toBe(completion.authorityDecision.sha256);
    expect(receivedCards.decisions.map((row) => row.id)).toEqual([
      'NEG10-20261229-ARMOR',
      'NEG10-20261229-NIGHT',
      'NEG10-20261229-PROCEDURE',
    ]);
    expect(priorClosure.counts.coveredAliasesForThisOwnerTable).toBe(32);
    expect(priorClosure.pendingOwnerClause.state).toBe('awaiting-actual-fourth-card-answer');
  });

  it('covers exactly the original 33 aliases while preserving every answer need and reply alias', () => {
    const originals = questionnaire.negotiation.packages.flatMap((pack) => pack.subquestions);
    const expectedIds = [
      ...Array.from({ length: 8 }, (_, index) => `NEG10-P1-${String(index + 1).padStart(2, '0')}`),
      ...Array.from({ length: 10 }, (_, index) => `NEG10-P2-${String(index + 1).padStart(2, '0')}`),
      ...Array.from({ length: 15 }, (_, index) => `NEG10-P3-${String(index + 1).padStart(2, '0')}`),
    ];
    expect(originals.map((row) => row.id)).toEqual(expectedIds);
    expect(completion.coveredQuestionIds).toEqual(expectedIds);
    expect(new Set(completion.coveredQuestionIds).size).toBe(33);
    expect(priorClosure.rows.map((row) => row.questionId)).toEqual(expectedIds);
    for (const [index, row] of priorClosure.rows.entries()) {
      expect(row.replyAlias).toBe(originals[index]!.replyAlias);
      expect(row.originalAnswerNeeds).toEqual(originals[index]!.answerNeeds);
      expect(row.historicalQuestionStateChanged).toBe(false);
      expect(originals[index]!.answers).toEqual([]);
    }
    const formerlyPending = priorClosure.rows.filter((row) => row.pendingAnswerNeeds.length);
    expect(formerlyPending).toHaveLength(1);
    const originalFinal = originals.find((row) => row.id === 'NEG10-P3-03')!;
    expect(formerlyPending[0]!.questionId).toBe(originalFinal.id);
    expect(completion.completedAlias).toMatchObject({
      questionId: originalFinal.id,
      replyAlias: originalFinal.replyAlias,
      originalAnswerNeeds: originalFinal.answerNeeds,
    });
    expect(completion.counts).toEqual({
      mappedAliases: 33,
      coveredAliasesForThisOwnerTable: 33,
      pendingOwnerClauses: 0,
    });
    expect(completion.priorAcceptedRecordsRewritten).toBe(false);
    expect(completion.historicalQuestionStatesChanged).toBe(false);
    expect(completion.publisherEditionEquivalenceClaimed).toBe(false);
    expect(completion.automaticExecutionClaimed).toBe(false);
    expect(completion.physicalOrHumanAcceptanceClaimed).toBe(false);
  });

  it('selects only the new Q38 pass while keeping the full pass-eight row and its evidence addressable', () => {
    expect(authorityFollowup.questions).toHaveLength(1);
    const received = authorityFollowup.questions[0]!;
    const previous = nightFollowup.questions.find((row) => row.number === 38)!;
    const selected = questionReviews.find((row) => row.number === 38)!;
    const historical = questionReviewHistory.find((row) => row.number === 38 && row.reviewId === pass8)!;
    expect(latestQuestionReview('CORE-Q020', 'fa_negotiation')).toBe(selected);
    expect(selected).toMatchObject({
      number: 38,
      questionIds: ['CORE-Q020'],
      scenarioId: 'fa_negotiation',
      reviewId: pass9,
      reviewPass: 9,
      answerFa: received.answerFa,
      remainingFa: received.remainingFa,
      questionFa: previous.questionFa,
      verificationState: previous.verificationState,
    });
    expect(historical).toMatchObject({
      reviewId: pass8,
      reviewPass: 8,
      questionFa: previous.questionFa,
      questionIds: previous.questionIds,
      scenarioId: previous.scenarioId,
      verificationState: previous.verificationState,
      answerFa: previous.answerFa,
      remainingFa: previous.remainingFa,
    });
    expect(historical.remainingFa).not.toBe(selected.remainingFa);
    expect(historical.evidence).toEqual(
      previous.evidence.map((row) => ({
        ...row,
        sourceId: `${pass8}:${row.sourceId}`,
        originalSourceId: row.sourceId,
      })),
    );
    for (const row of historical.evidence) {
      expect(reviewedQuestionSource(row.sourceId)).toMatchObject({
        originalId: row.originalSourceId,
        reviewId: pass8,
      });
    }
    expect(questionReviewHistory.filter((row) => row.reviewId === pass8)).toHaveLength(6);
    expect(questionReviewHistory.filter((row) => row.reviewId === pass9)).toHaveLength(1);
    expect(authorityFollowup.historicalQuestionStatesChanged).toBe(false);
    expect(received.reviewBasis.historicalStatePromoted).toBe(false);
    expect(received.reviewBasis.publisherRulesEquatedWithOwnerTable).toBe(false);
  });

  it('keeps inherited readings distinct from the one new received owner source', () => {
    const current = questionReviews.find((row) => row.number === 38)!;
    const fresh = authorityFollowup.sources.filter((row) => row.reviewedInThisPass);
    expect(fresh).toHaveLength(1);
    expect(fresh[0]).toMatchObject({
      id: 'NEG-AUTH-OWNER',
      origin: 'exact-owner-answer',
      artifactSha256: completion.authorityDecision.sha256,
    });
    const inherited = authorityFollowup.sources.filter((row) => !row.reviewedInThisPass);
    expect(inherited.map((row) => row.id).sort()).toEqual([
      'NEG-FU-OWNER-CARDS',
      'NEG29-GORG-FAQ',
      'NEG29-TG-ARTICLE',
    ]);
    for (const row of inherited) {
      const oldSource = nightFollowup.sources.find((source) => source.id === row.id)!;
      expect(row.url).toBe(oldSource.url);
      expect(row.artifactSha256).toBe(oldSource.artifactSha256);
      expect(row.inheritedFromReviewFile).toBe(authorityFollowup.priorReviewFile);
      expect(row.access).toContain('no new remote access');
    }
    for (const row of current.evidence) {
      expect(row.sourceId).toBe(`${pass9}:${row.originalSourceId}`);
      expect(reviewedQuestionSource(row.sourceId)).toMatchObject({
        originalId: row.originalSourceId,
        reviewId: pass9,
      });
    }
  });

  it('registers both exact manual profiles while the comparison reference remains nonexecutable', () => {
    expect(completion.definitions).toEqual(exactProfiles);
    const profiles = [mafiaPlayNegotiation10Once, mafiaPlayNegotiation10Unlimited];
    expect(profiles.map(({ id, version, execution }) => ({ id, version, execution }))).toEqual(exactProfiles);
    for (const profile of profiles) {
      expect(projectScenarios.find((row) => row.id === profile.id)).toBe(profile);
      expect(validateScenario(profile)).toMatchObject({ valid: true, executable: false });
      expect(profile.provenance.unresolved).toEqual([]);
      expect(profile.roles.flatMap((role) => role.abilities)).toEqual([]);
      expect(profile.winRules).toEqual([]);
      for (const phase of profile.phases) {
        expect(phase.resolution).toBe('manual');
        expect(phase.collectionOrder).toEqual([]);
        expect(phase.effectOrder).toEqual([]);
        expect(phase).not.toHaveProperty('voting');
      }
      expect(profile.provenance.sources.find((source) => source.id === 'MPN10-12')).toMatchObject({
        url: null,
        locator: expect.stringContaining('research/decisions/negotiation10-authority-2026-12-29.json'),
      });
    }
    expect(reference.support).toBe('source-reference');
    expect(reference).not.toHaveProperty('execution');
    expect(reference).not.toHaveProperty('presets');
    expect(validateScenario(reference).valid).toBe(false);
    expect(projectScenarios.some((row) => row.id === reference.id)).toBe(false);
  });
});
