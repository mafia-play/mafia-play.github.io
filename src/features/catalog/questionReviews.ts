import firstReview from '../../../research/reviews/questions-001-090-2026-12-01.json';
import secondReview from '../../../research/reviews/questions-091-178-2026-12-01.json';
import firstVerification from '../../../research/verification/questions-001-090-2026-12-01.json';
import secondVerification from '../../../research/verification/questions-091-178-2026-12-01.json';
import oneNightPrimary from '../../../research/verification/one-night-primary-followup-2026-12-01.json';
import mythicCapoPrimary from '../../../research/verification/mythic-capo-primary-followup-2026-12-01.json';
import rofaghaCapoRulebook from '../../../research/verification/rofagha-capo-rulebook-2026-12-02.json';
import elClasicoFollowup from '../../../research/verification/el-clasico-question-followup-2026-12-14.json';
import sourceClauseFollowup from '../../../research/verification/source-clause-followup-2026-12-29.json';
import negotiationNightFollowup from '../../../research/verification/negotiation-night-followup-2026-12-29.json';
import negotiationAuthorityFollowup from '../../../research/verification/negotiation-authority-followup-2026-12-29.json';
import bazporsFollowup from '../../../research/verification/bazpors-question-followup-2026-12-29.json';
import hannibalArchitectFollowup from '../../../research/verification/hannibal-architect-followup-2026-12-29.json';
import publisherRulebooksFollowup from '../../../research/verification/publisher-rulebooks-followup-2026-12-30.json';
import representativePlayedFollowup from '../../../research/verification/representative-played-followup-2026-12-30.json';
import teachingClauseFollowup from '../../../research/verification/teaching-clause-followup-2026-12-31.json';
import rangerClauseFollowup from '../../../research/verification/ranger-question-followup-2026-12-31.json';
import maskedClauseFollowup from '../../../research/verification/masked-question-followup-2026-12-31.json';
import capoWillFollowup from '../../../research/verification/capo-will-followup-2026-12-31.json';

export type QuestionVerificationState = 'verified' | 'partial' | 'unresolved' | 'version-dependent';

interface ReviewSourceInput {
  id: string;
  url: string;
  title: string;
  accessedAt: string;
  access: string;
  reviewedScope: string;
  limits: string;
  [key: string]: unknown;
}

interface ReviewEvidenceInput {
  sourceId: string;
  locator: string;
  accessedAt: string;
}

interface ReviewedQuestionInput {
  number: number;
  questionIds: string[];
  scenarioId: string | null;
  scope?: string;
  questionFa: string;
  verificationState: QuestionVerificationState;
  ruleProfile: string;
  answerFa: string;
  remainingFa: string;
  evidence: ReviewEvidenceInput[];
  searchAttempts?: { query?: string; queries?: string[]; [key: string]: unknown }[];
  evidenceLimitsFa?: string;
}

interface ReviewBundleInput {
  reviewDate: string;
  sources: ReviewSourceInput[];
  questions: ReviewedQuestionInput[];
}

export interface QuestionReviewSource extends ReviewSourceInput {
  originalId: string;
  reviewId: string;
}

export interface QuestionReviewEvidence extends ReviewEvidenceInput {
  originalSourceId: string;
}

export interface QuestionReview extends Omit<ReviewedQuestionInput, 'evidence'> {
  reviewId: string;
  reviewedAt: string;
  reviewPass: number;
  evidence: QuestionReviewEvidence[];
}

const bundles: { id: string; pass: number; data: ReviewBundleInput }[] = [
  { id: 'questions-001-090-2026-12-01', pass: 1, data: firstReview as ReviewBundleInput },
  { id: 'questions-091-178-2026-12-01', pass: 1, data: secondReview as ReviewBundleInput },
  { id: 'verification-001-090-2026-12-01', pass: 2, data: firstVerification as ReviewBundleInput },
  { id: 'verification-091-178-2026-12-01', pass: 2, data: secondVerification as ReviewBundleInput },
  { id: 'verification-onuw-primary-2026-12-01', pass: 3, data: oneNightPrimary as ReviewBundleInput },
  {
    id: 'verification-mythic-capo-primary-2026-12-01',
    pass: 4,
    data: mythicCapoPrimary as ReviewBundleInput,
  },
  {
    id: 'verification-rofagha-capo-rulebook-2026-12-02',
    pass: 5,
    data: rofaghaCapoRulebook as ReviewBundleInput,
  },
  {
    id: 'verification-el-clasico-caption-2026-12-14',
    pass: 6,
    data: elClasicoFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-source-clauses-2026-12-29',
    pass: 7,
    data: sourceClauseFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-negotiation-night-2026-12-29',
    pass: 8,
    data: negotiationNightFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-negotiation-authority-2026-12-29',
    pass: 9,
    data: negotiationAuthorityFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-bazpors-followup-2026-12-29',
    pass: 10,
    data: bazporsFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-hannibal-architect-2026-12-29',
    pass: 11,
    data: hannibalArchitectFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-publisher-rulebooks-2026-12-30',
    pass: 12,
    data: publisherRulebooksFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-representative-played-2026-12-30',
    pass: 13,
    data: representativePlayedFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-teaching-clauses-2026-12-31',
    pass: 14,
    data: teachingClauseFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-ranger-clauses-2026-12-31',
    pass: 15,
    data: rangerClauseFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-masked-clauses-2026-12-31',
    pass: 16,
    data: maskedClauseFollowup as ReviewBundleInput,
  },
  {
    id: 'verification-capo-will-2026-12-31',
    pass: 17,
    data: capoWillFollowup as ReviewBundleInput,
  },
];

const sourceKey = (reviewId: string, sourceId: string) => `${reviewId}:${sourceId}`;

export const questionReviewSources: readonly QuestionReviewSource[] = bundles.flatMap(({ id, data }) =>
  data.sources.map((source) => ({
    ...source,
    id: sourceKey(id, source.id),
    originalId: source.id,
    reviewId: id,
  })),
);

export const questionReviewHistory: readonly QuestionReview[] = bundles
  .flatMap(({ id, pass, data }) =>
    data.questions.map((question) => ({
      ...question,
      reviewId: id,
      reviewedAt: data.reviewDate,
      reviewPass: pass,
      evidence: question.evidence.map((evidence) => ({
        ...evidence,
        sourceId: sourceKey(id, evidence.sourceId),
        originalSourceId: evidence.sourceId,
      })),
    })),
  )
  .sort((left, right) => left.number - right.number);

// A later registered pass replaces the same numbered question even on the same date.
// Historical reviews keep their original answer, identity and source namespace.
export const questionReviews: readonly QuestionReview[] = [
  ...new Map(questionReviewHistory.map((review) => [review.number, review])).values(),
].sort((left, right) => left.number - right.number);

export const questionReviewAsOf = bundles
  .map(({ data }) => data.reviewDate)
  .sort()
  .at(-1)!;

const sourcesById = new Map(questionReviewSources.map((source) => [source.id, source]));
const reviewsByQuestionId = new Map<string, QuestionReview[]>();
for (const review of questionReviews) {
  for (const questionId of review.questionIds) {
    const versions = reviewsByQuestionId.get(questionId) ?? [];
    versions.push(review);
    versions.sort((left, right) => right.reviewedAt.localeCompare(left.reviewedAt));
    reviewsByQuestionId.set(questionId, versions);
  }
}

export function latestQuestionReview(questionId: string, scenarioId: string): QuestionReview | undefined {
  return reviewsByQuestionId.get(questionId)?.find((review) => review.scenarioId === scenarioId);
}

export function reviewedQuestionSource(sourceId: string): QuestionReviewSource | undefined {
  return sourcesById.get(sourceId);
}

export function selectQuestionReviews(scenarioId?: string): readonly QuestionReview[] {
  return questionReviews.filter((review) => !scenarioId || review.scenarioId === scenarioId);
}

export function selectQuestionReviewHistory(scenarioId?: string): readonly QuestionReview[] {
  return questionReviewHistory.filter((review) => !scenarioId || review.scenarioId === scenarioId);
}

export function selectQuestionReviewSources(reviews: readonly QuestionReview[]): QuestionReviewSource[] {
  const sourceIds = new Set(
    reviews.flatMap((review) => review.evidence.map((evidence) => evidence.sourceId)),
  );
  return questionReviewSources.filter((source) => sourceIds.has(source.id));
}
