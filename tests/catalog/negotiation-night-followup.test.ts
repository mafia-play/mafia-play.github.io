import { describe, expect, it } from 'vitest';
import questionnaire from '../../research/owner-rule-questionnaire-2026-12-15.json';
import decisions from '../../research/decisions/negotiation10-table-2026-12-29.json';
import closure from '../../research/verification/negotiation-owner-rule-closure-2026-12-29.json';
import readings from '../../research/verification/negotiation-readings-2026-12-29.json';
import followup from '../../research/verification/negotiation-night-followup-2026-12-29.json';
import { negotiationSourceReferenceEntry as reference } from '../../src/data/guides/negotiation-source-reference';
import { questionReviewHistory, reviewedQuestionSource } from '../../src/features/catalog/questionReviews';

const reviewId = 'verification-negotiation-night-2026-12-29';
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

describe('Negotiation received answers and source follow-up', () => {
  it('preserves all original aliases and binds every claimed answer to received decisions or named sources', () => {
    expect(sha(closure.originalQuestionnaireFile)).toBe(closure.originalQuestionnaireSha256);
    expect(sha(closure.sourceMatrixFile)).toBe(closure.sourceMatrixSha256);
    expect(sha(closure.ownerDecisionFile)).toBe(closure.ownerDecisionSha256);
    expect(sha(readings.ownerDecisionFile)).toBe(readings.ownerDecisionSha256);
    const originals = questionnaire.negotiation.packages.flatMap((pack) => pack.subquestions);
    expect(closure.rows.map((row) => row.questionId)).toEqual(originals.map((row) => row.id));
    expect(closure.rows).toHaveLength(33);
    const accepted = new Set(decisions.decisions.filter((row) => row.accepted).map((row) => row.id));
    const sources = new Set(closure.additionalSourceRegistry.map((row) => row.id));
    for (const [index, row] of closure.rows.entries()) {
      expect(row.replyAlias).toBe(originals[index]!.replyAlias);
      expect(row.originalAnswerNeeds).toEqual(originals[index]!.answerNeeds);
      expect(row.answerEn.trim()).not.toBe('');
      expect(row.historicalQuestionStateChanged).toBe(false);
      for (const id of row.ownerDecisionRefs) expect(accepted.has(id), id).toBe(true);
      for (const id of row.additionalReviewSourceRefs) expect(sources.has(id), id).toBe(true);
    }
    expect(closure.rows.filter((row) => row.pendingAnswerNeeds.length)).toHaveLength(1);
    expect(closure.pendingOwnerClause).toMatchObject({
      alias: 'NEG10-P3-03',
      state: 'awaiting-actual-fourth-card-answer',
    });
    expect(closure.historicalQuestionStatesChanged).toBe(false);
    expect(closure.sourceMatrixRewritten).toBe(false);
    expect(closure.runtimeSupportOrReleasePromoted).toBe(false);
  });

  it('distinguishes accepted target permission from source immunity and shot authority from recruitment', () => {
    const night = decisions.decisions.find((row) => row.id === 'NEG10-20261229-NIGHT')!;
    expect(night.clauses).toMatchObject({
      eligibleActors: 'living-at-night-start',
      sameNightActorDeathCancelsAction: false,
      sameNightActorOrTargetDeathCancelsPrivateInquiryResult: false,
      doctorQuotaCheckpoint: 'night-start-living-count',
      doctorProtection: 'all-ordinary-same-night-shots-to-each-selected-target',
      doctorStopsSniperTownPenalty: false,
      mafiaShotTargets: 'any-living-player-including-self-and-teammates',
      mafiaShotAuthority: 'boss-otherwise-survivor-agreement',
    });
    expect(night.clauses).not.toHaveProperty('recruitmentTargetAuthority');
    expect(night.clauses).not.toHaveProperty('bossVulnerableToTeamShot');
    const armor = decisions.decisions.find((row) => row.id === 'NEG10-20261229-ARMOR')!;
    expect(armor.clauses).toMatchObject({
      onceNightChargeTrigger: 'unsaved-mafia-shot',
      privateNightExhaustionKeepsDayArmor: true,
      privateNightExhaustionKeepsRecruitability: true,
      preventedDayExit: 'end-day-without-exit',
      substituteCandidateOrNewBallot: false,
      successfulRecruitRetainsArmor: false,
    });
    expect(armor.clauses).not.toHaveProperty('dayArmorTrigger');
    expect(armor.sourceContext!.dayArmorTrigger).toContain('RoundGangs');
  });

  it('retains six pass-eight answers without changing question states or earlier evidence', () => {
    expect(followup.questions.map((row) => row.number)).toEqual([36, 37, 38, 39, 40, 41]);
    expect(followup.questions.map((row) => row.questionIds)).toEqual([
      ['CORE-Q018'],
      ['CORE-Q019'],
      ['CORE-Q020'],
      ['CORE-Q021'],
      ['CORE-Q022'],
      ['CORE-Q023'],
    ]);
    expect(questionReviewHistory.filter((row) => row.reviewPass <= 7)).toHaveLength(404);
    expect(questionReviewHistory.filter((row) => row.reviewId === reviewId)).toHaveLength(6);
    for (const row of followup.questions) {
      const old = questionReviewHistory
        .filter((item) => item.number === row.number && item.reviewPass < 8)
        .at(-1)!;
      expect(row.questionFa).toBe(old.questionFa);
      expect(row.questionIds).toEqual(old.questionIds);
      expect(row.scenarioId).toBe(old.scenarioId);
      expect(row.verificationState).toBe(old.verificationState);
      expect(
        questionReviewHistory.find((item) => item.number === row.number && item.reviewId === reviewId),
      ).toMatchObject({
        reviewId,
        reviewPass: 8,
        answerFa: row.answerFa,
      });
      for (const evidence of row.evidence)
        expect(reviewedQuestionSource(`${reviewId}:${evidence.sourceId}`)).toMatchObject({
          originalId: evidence.sourceId,
          reviewId,
        });
    }
  });

  it('pins the three new guide sources to actual captures while preserving unread-media limits', () => {
    expect(readings.existingRegistryBaseline).toMatchObject({
      recordCountBeforeThisFollowup: 213,
      newCatalogRecordsCreatedByThisManifest: 0,
    });
    expect(readings.newReadingRecords).toHaveLength(11);
    expect(readings.publisherEditionEquivalenceClaimed).toBe(false);
    expect(readings.supportOrReleasePromoted).toBe(false);
    for (const ref of readings.proposedNewReferenceRuleSources) {
      const capture = readings.newReadingRecords.find((row) => row.id === ref.captureId)!;
      expect(capture.captureBytes).toBeGreaterThan(0);
      expect(capture.captureSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(reference.sources.find((row) => row.id === ref.id)?.url).not.toBeNull();
      expect(reference.sourcePins.find((row) => row.sourceId === ref.id)).toMatchObject({
        sha256: capture.captureSha256,
        bytes: capture.captureBytes,
      });
    }
    expect(readings.newReadingRecords.find((row) => row.id === 'NF-AMYTIS')?.limitsEn).toContain(
      'not watched',
    );
    const inherited = followup.sources.filter((row) => !row.reviewedInThisPass);
    expect(inherited.length).toBeGreaterThan(0);
    for (const source of inherited) expect(source.access).toContain('Inherited');
  });
});
