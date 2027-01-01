import { describe, expect, it } from 'vitest';
import followup from '../../research/verification/ranger-question-followup-2026-12-31.json';
import canonical from '../../research/user-questionnaire-map-2026-11-23.json';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { research } from '../../src/features/catalog/research';
import {
  latestQuestionReview,
  questionReviewHistory,
  questionReviews,
  questionReviewSources,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const reviewId = 'verification-ranger-clauses-2026-12-31';
const articleId = 'RANGER-MP-ARTICLE-20261231';
const inheritedId = 'RANGER-GORG-INHERITED';
const articleUrl = 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-takavar/';
const filesModule: string = 'node:fs';
const hashModule: string = 'node:crypto';
const [{ readFileSync }, { createHash }] = await Promise.all([
  import(filesModule) as Promise<{ readFileSync(path: URL): Uint8Array }>,
  import(hashModule) as Promise<{
    createHash(algorithm: 'sha256'): { update(data: Uint8Array): { digest(encoding: 'hex'): string } };
  }>,
]);

interface PriorQuestion {
  number: number;
  questionIds: string[];
  scenarioId: string | null;
  questionFa: string;
  verificationState: string;
  ruleProfile: string;
  answerFa: string;
  remainingFa: string;
  evidence: { sourceId: string; locator: string; accessedAt: string; [key: string]: unknown }[];
  [key: string]: unknown;
}

interface PriorBundle {
  reviewDate: string;
  questions: PriorQuestion[];
  sources: { id: string; [key: string]: unknown }[];
}

// These independent pins predate this correction and cover every registered predecessor.
const priorInputs = [
  [
    'questions-001-090-2026-12-01',
    1,
    'research/reviews/questions-001-090-2026-12-01.json',
    'b80b3f104f8043c15852913639391cebc8568f7385e72b89d9b291169241b575',
    90,
  ],
  [
    'questions-091-178-2026-12-01',
    1,
    'research/reviews/questions-091-178-2026-12-01.json',
    '709bffa91814f2994c0526d1f612dfd66e7953b1dda93c92e7ec1d3e21111da3',
    88,
  ],
  [
    'verification-001-090-2026-12-01',
    2,
    'research/verification/questions-001-090-2026-12-01.json',
    '820d4bf9e8621501f2e75a5c0132c86deeb57c02ea0b4b1fce41cff55f4835eb',
    90,
  ],
  [
    'verification-091-178-2026-12-01',
    2,
    'research/verification/questions-091-178-2026-12-01.json',
    '51213b59f104d8362abb867df61955edcc3b68fec1310ef46c5ead96e040a411',
    88,
  ],
  [
    'verification-onuw-primary-2026-12-01',
    3,
    'research/verification/one-night-primary-followup-2026-12-01.json',
    '710140d1301d25c1631dc6819e96b9be3b558590d87b75fa91938ad7eb494930',
    3,
  ],
  [
    'verification-mythic-capo-primary-2026-12-01',
    4,
    'research/verification/mythic-capo-primary-followup-2026-12-01.json',
    'e89dd5d3fab6f5b6143a69d619ef4188af20846c575b6bb1815a144c38fe2464',
    9,
  ],
  [
    'verification-rofagha-capo-rulebook-2026-12-02',
    5,
    'research/verification/rofagha-capo-rulebook-2026-12-02.json',
    'f17ea28d47ef715f8542687fc7c9c228f16d5d2c8743d99fdb5ab51d05f00ecb',
    8,
  ],
  [
    'verification-el-clasico-caption-2026-12-14',
    6,
    'research/verification/el-clasico-question-followup-2026-12-14.json',
    'ac51233b611d4398a52053db2ef4a45b5b5b77cc1eff1e9680cf52cebae2b9b3',
    7,
  ],
  [
    'verification-source-clauses-2026-12-29',
    7,
    'research/verification/source-clause-followup-2026-12-29.json',
    'd1e89c1baabdc060d7c8b4d156e8b3af3edeb0fca346885e1a0704aec5716a7c',
    21,
  ],
  [
    'verification-negotiation-night-2026-12-29',
    8,
    'research/verification/negotiation-night-followup-2026-12-29.json',
    'c00db7e6ce2f66952ff307eeaa96cb7e7efb165f2ed716862b6d601fc7f3ae01',
    6,
  ],
  [
    'verification-negotiation-authority-2026-12-29',
    9,
    'research/verification/negotiation-authority-followup-2026-12-29.json',
    '3caf0492612d7ce1d27d9d37a6e75082aa5887a4885f335c99319f8ec4b42fd8',
    1,
  ],
  [
    'verification-bazpors-followup-2026-12-29',
    10,
    'research/verification/bazpors-question-followup-2026-12-29.json',
    '73fcd23b31cdfbf7b01bdef4b1818d3e7dd534704ebacdea443d0e1cba85e702',
    2,
  ],
  [
    'verification-hannibal-architect-2026-12-29',
    11,
    'research/verification/hannibal-architect-followup-2026-12-29.json',
    '5c647bd9d10ab30341c428da6653aab1f10b7f3b32fb8f27b65c5b320087d5ff',
    1,
  ],
  [
    'verification-publisher-rulebooks-2026-12-30',
    12,
    'research/verification/publisher-rulebooks-followup-2026-12-30.json',
    'bfea7603787e340112ebb3abf9c56054ec67cba9831b6ffa30c52f231afe6ed3',
    11,
  ],
  [
    'verification-representative-played-2026-12-30',
    13,
    'research/verification/representative-played-followup-2026-12-30.json',
    'deef73aff9d00b9db9fe457660d35afef80d91b883866543c02ded05485b9bad',
    2,
  ],
  [
    'verification-teaching-clauses-2026-12-31',
    14,
    'research/verification/teaching-clause-followup-2026-12-31.json',
    '26e966f6999e0effc0a51da7844539b3250acca0554ab2ad1c6a33929debac93',
    5,
  ],
] as const;

const priorBundles = priorInputs.map(([id, pass, file, sha256, count]) => {
  const bytes = readFileSync(new URL(`../../${file}`, import.meta.url));
  const data = JSON.parse(new TextDecoder().decode(bytes)) as PriorBundle;
  return { id, pass, file, sha256, count, bytes, data };
});

const previousHistory = priorBundles
  .flatMap(({ id, pass, data }) =>
    data.questions.map((question) => ({
      ...question,
      reviewId: id,
      reviewedAt: data.reviewDate,
      reviewPass: pass,
      evidence: question.evidence.map((item) => ({
        ...item,
        sourceId: `${id}:${item.sourceId}`,
        originalSourceId: item.sourceId,
      })),
    })),
  )
  .sort((left, right) => left.number - right.number);
const previousLatest = new Map(previousHistory.map((question) => [question.number, question]));
const row = (number: number) => followup.questions.find((question) => question.number === number)!;

describe('bounded Ranger gun and morning-parity corrections', () => {
  it('preserves all sixteen frozen bundles, 432 historical rows and namespaced source objects', () => {
    expect(followup.historicalInputReviews).toBe(432);
    expect(priorBundles).toHaveLength(16);
    expect(previousHistory).toHaveLength(432);
    expect(followup.frozenPriorInputs).toEqual(
      priorBundles.map((input) => ({
        id: input.id,
        pass: input.pass,
        file: input.file,
        sha256: input.sha256,
        questionCount: input.count,
      })),
    );
    for (const input of priorBundles) {
      expect(createHash('sha256').update(input.bytes).digest('hex')).toBe(input.sha256);
      expect(input.data.questions).toHaveLength(input.count);
    }
    expect(questionReviewHistory.filter((question) => question.reviewPass < 15)).toEqual(previousHistory);
    expect(questionReviewHistory.filter((question) => question.reviewPass <= 15)).toHaveLength(434);
    const previousSources = priorBundles.flatMap(({ id, data }) =>
      data.sources.map((source) => ({
        ...source,
        id: `${id}:${source.id}`,
        originalId: source.id,
        reviewId: id,
      })),
    );
    const priorIds = new Set<string>(priorBundles.map((input) => input.id));
    expect(questionReviewSources.filter((source) => priorIds.has(source.reviewId))).toEqual(previousSources);
  });

  it('adds exactly the two original identities with their existing states and source profiles', () => {
    expect(
      followup.questions.map((question) => [question.number, question.questionIds, question.scenarioId]),
    ).toEqual([
      [87, ['CORE-Q071'], 'fa_commando'],
      [90, ['CORE-Q074'], 'fa_commando'],
    ]);
    expect(
      questionReviewHistory
        .filter((question) => question.reviewId === reviewId)
        .map((question) => question.number),
    ).toEqual([87, 90]);
    for (const question of followup.questions) {
      const original = canonical.mapping.find((entry) => entry.number === question.number)!;
      const prior = previousLatest.get(question.number)!;
      for (const field of [
        'number',
        'questionIds',
        'scenarioId',
        'questionFa',
        'verificationState',
        'ruleProfile',
      ] as const)
        expect(question[field]).toEqual(prior[field]);
      expect(question.questionFa).toBe(original.questionFa);
      expect(question.questionIds).toEqual(original.questionIds);
      expect(question.priorReviewId).toBe(prior.reviewId);
      expect(question.priorReviewPass).toBe(2);
      expect(question.priorVerificationState).toBe(prior.verificationState);
      const selected = latestQuestionReview(question.questionIds[0], question.scenarioId)!;
      expect(selected).toBe(questionReviews.find((entry) => entry.number === question.number));
      expect(selected).toMatchObject({
        reviewId,
        reviewPass: 15,
        reviewedAt: '2026-12-31',
        answerFa: question.answerFa,
        remainingFa: question.remainingFa,
        verificationState: prior.verificationState,
        ruleProfile: prior.ruleProfile,
      });
    }
    expect(row(87).verificationState).toBe('version-dependent');
    expect(row(90).verificationState).toBe('unresolved');
    expect(followup.counts).toEqual({
      reviewed: 2,
      verified: 0,
      partial: 0,
      unresolved: 1,
      versionDependent: 1,
    });
  });

  it('keeps other answers through pass fifteen and the accepted no-shot-retention answer unchanged', () => {
    expect(questionReviews).toHaveLength(178);
    const atThisPass = new Map(
      questionReviewHistory
        .filter((question) => question.reviewPass <= 15)
        .map((question) => [question.number, question]),
    );
    expect(atThisPass.size).toBe(previousLatest.size);
    for (const question of atThisPass.values()) {
      const prior = previousLatest.get(question.number)!;
      expect(question.verificationState).toBe(prior.verificationState);
      if (![87, 90].includes(question.number)) expect(question).toEqual(prior);
    }
    expect(latestQuestionReview('CORE-Q069', 'fa_commando')).toEqual(previousLatest.get(85));
    expect(latestQuestionReview('CORE-Q069', 'fa_commando')).toMatchObject({
      reviewPass: 2,
      verificationState: 'verified',
      ruleProfile: 'commando-mp-current',
    });
  });

  it('keeps the fresh capture time, full comment scope and exact artifact metadata separate from inherited access', () => {
    expect(followup.sources.map((source) => source.id)).toEqual([articleId, inheritedId]);
    const source = followup.sources.find((entry) => entry.id === articleId)!;
    expect(source).toMatchObject({
      url: articleUrl,
      accessedAt: '2026-12-31',
      accessTimeZone: 'America/Los_Angeles',
      retrievedAtUtc: '2027-01-01T02:20:15.362Z',
      commentCount: 58,
      rawCaptureBytes: 53654,
      rawCaptureSha256: 'ee0cfcda716fbaf90d9e20f4649c796f5dab264369eeb50d0c87984d059a04f0',
      decodedTextUtf8Bytes: 26876,
      decodedTextSha256: 'd41a1995d80b5fbcd4491ce6ae48b226fd13c7ec16fbc38728d85adeae14f6a1',
    });
    expect(
      new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Los_Angeles',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date(String(source.retrievedAtUtc))),
    ).toBe('2026-12-31');
    expect(source.limits).toContain('not a new official Salamat numbered rulebook');
    expect(source.limits).toContain('No audio, video captions');
    expect(followup.readingEvidence.source).toEqual(source);
    expect(followup.readingEvidence.readScope).toContain('all 58 individual captured comment nodes');
  });

  it('resolves inherited Gorgine provenance to the original registered source and preserves its old date', () => {
    const inherited = reviewedQuestionSource(`${reviewId}:${inheritedId}`)!;
    expect(inherited).toMatchObject({
      accessedAt: '2026-12-01',
      reviewedInThisPass: false,
      inheritedFromReviewFile: 'research/verification/questions-001-090-2026-12-01.json',
      inheritedFromSourceId: 'verification-001-090-2026-12-01:A2-GORG-RANGER',
    });
    expect(inherited.access).toContain('not newly accessed or reread');
    const predecessor = reviewedQuestionSource(String(inherited.inheritedFromSourceId))!;
    expect(predecessor).toMatchObject({
      id: 'verification-001-090-2026-12-01:A2-GORG-RANGER',
      originalId: 'A2-GORG-RANGER',
      accessedAt: '2026-12-01',
      url: 'https://gorgine.com/scenarios/ranger/',
      retrievedTextSha256: 'ad2d1aeec20148de21577ee3ae9e0a7b63d6573ce68c522093230c0fb501df81',
      retrievedHtmlSha256: 'b9dd0c27c442d80a5a9f98b595042c3014327e5fbed16e58d72534769b0f77c4',
    });
    const oldEvidence = row(87).evidence.find((entry) => entry.sourceId === inheritedId)!;
    expect(oldEvidence.accessedAt).toBe('2026-12-01');
    for (const question of followup.questions) {
      const current = latestQuestionReview(question.questionIds[0], question.scenarioId)!;
      for (const evidence of current.evidence) {
        expect(evidence.sourceId).toBe(`${reviewId}:${evidence.originalSourceId}`);
        expect(reviewedQuestionSource(evidence.sourceId)).toMatchObject({
          reviewId,
          originalId: evidence.originalSourceId,
        });
      }
    }
  });

  it('publishes the source-specific gun cap, finite blanks, burn and described final-three restriction without merging editions', () => {
    const question = row(87);
    for (const clause of [
      'فقط یک بار تفنگ جنگی می‌گیرد',
      'موجودی مشقی برابر جنگی است',
      'سوختن تفنگ',
      'به موجودی تفنگدار برنمی‌گردد',
      'تفنگدار می‌تواند تفنگ بدهد',
      'بازیکنان نمی‌توانند از تفنگ استفاده کنند',
    ])
      expect(question.answerFa).toContain(clause);
    expect(question.answerFa).toContain('شاهد قبلیِ گرگینه');
    expect(question.remainingFa).toContain('مشقی نامحدود گرگینه با سهم محدود بات یک نسخه نیست');
    expect(question.remainingFa).toContain('اثر مرگ خود تفنگدار');
    expect(question.remainingFa).toContain('جدول کامل پایان');
    expect(question.remainingFa).toContain('بازنشانی پس از احیا یا تعویض نقش');
    const locators = question.evidence.map((entry) => entry.locator).join(' ');
    for (const value of [
      'Article point 9',
      '#comment-1125',
      'items 2 and 5',
      '#comment-1100',
      '#comment-1101',
      '#comment-1104',
      '#comment-1105',
    ])
      expect(locators).toContain(value);
  });

  it('publishes only the morning-parity stop and leaves reactive deaths, protection and winner order unresolved', () => {
    const question = row(90);
    expect(question.answerFa).toContain('تعداد شهر و مافیا در صبح برابر شده');
    expect(question.answerFa).toContain('تفنگ جنگی هم به شهروند داده شده');
    expect(question.answerFa).toContain('بازی ادامه پیدا نمی‌کند');
    expect(question.answerFa).toContain('ترتیب همه واکنش‌ها یا مرگ‌های هم‌زمان همان شب را تعیین نمی‌کند');
    for (const boundary of [
      'پرسش مرکب همچنان حل نشده',
      'تقدم تیر واکنشی',
      'زره و نجات',
      'بی‌بازمانده',
      'برنده مشخصی نمی‌سازیم',
    ])
      expect(question.remainingFa).toContain(boundary);
    expect(question.evidence).toHaveLength(1);
    expect(question.evidence[0]).toMatchObject({ sourceId: articleId, accessedAt: '2026-12-31' });
    expect(question.evidence[0].locator).toContain('#comment-1112');
    expect(question.evidence[0].locator).toContain('#comment-1113');
    expect(question.evidence[0].locator).toContain('2023-10-13');
    expect(question.evidence[0].locator).toContain('2023-10-16');
  });

  it('retains dated author conflicts and failed caption attempts without treating visitor replies or missing text as rules', () => {
    const comments = followup.readingEvidence.relevantCommentMap;
    for (const id of [
      'comment-1125',
      'comment-1101',
      'comment-1105',
      'comment-1113',
      'comment-1117',
      'comment-1128',
      'comment-1103',
      'comment-1377',
    ]) {
      const comment = comments.find((entry) => entry.commentId === id)!;
      expect(comment).toBeDefined();
      expect(comment.permalink).toBe(`${articleUrl}#${id}`);
      expect(comment.attributionEvidence).toContain('bypostauthor');
      expect(comment.attributionEvidence).toContain('comment-author-nagatheme');
    }
    expect(comments.some((entry) => entry.commentId === 'comment-1485')).toBe(false);
    const conflicts = followup.readingEvidence.apparentInternalConflicts;
    expect(conflicts.find((entry) => entry.topic === 'Doctor self-save')).toMatchObject({
      first: `${articleUrl}#comment-1117`,
      second: `${articleUrl}#comment-1128`,
    });
    expect(conflicts.find((entry) => entry.topic === 'Ranger declining a reaction shot')).toMatchObject({
      first: `${articleUrl}#comment-1103`,
      second: `${articleUrl}#comment-1125`,
    });
    expect(comments.find((entry) => entry.commentId === 'comment-1117')!.visibleDate).toContain('2023-11-05');
    expect(comments.find((entry) => entry.commentId === 'comment-1128')!.visibleDate).toContain('2023-12-15');
    for (const question of followup.questions) {
      expect(question.accessAttemptsInThisPass.every((attempt) => attempt.ruleContentRead === false)).toBe(
        true,
      );
      expect(question.accessAttemptsInThisPass[0].results).toEqual(['ad-playing', 'caption-timeout']);
      expect(question.accessAttemptsInThisPass[1]).toMatchObject({
        sourceUrl: 'https://youtube-transcript.ai/',
        result: 'blocked-by-client',
        credentialOmitted: true,
      });
    }
  });

  it('does not select owner conventions, promote support or claim an automatic Ranger profile', () => {
    expect(followup).toMatchObject({
      historicalQuestionStatesChanged: false,
      originalQuestionTextAndIdsChanged: false,
      acceptedOwnerAnswersChanged: false,
      scenarioSupportChanged: false,
      automaticExecutionClaimed: false,
      publisherEditionEquivalenceClaimed: false,
    });
    for (const question of followup.questions)
      expect(question.reviewBasis).toEqual({
        kind: 'source-bounded-current-answer-correction',
        historicalStatePromoted: false,
        priorReviewRewritten: false,
        originalQuestionIdentityChanged: false,
        newOwnerRuleChosen: false,
        scenarioSupportChanged: false,
        automaticExecutionClaimed: false,
      });
    expect(research.scenarios.find((scenario) => scenario.id === 'fa_commando')!.support).toBe('research');
    expect(
      projectScenarios.some(
        (scenario) => scenario.id === 'fa_commando' || scenario.familyId === 'fa_commando',
      ),
    ).toBe(false);
  });
});
