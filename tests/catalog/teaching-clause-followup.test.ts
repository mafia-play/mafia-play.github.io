import { describe, expect, it } from 'vitest';
import followup from '../../research/verification/teaching-clause-followup-2026-12-31.json';
import canonical from '../../research/user-questionnaire-map-2026-11-23.json';
import {
  latestQuestionReview,
  questionReviewHistory,
  questionReviews,
  questionReviewSources,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const reviewId = 'verification-teaching-clauses-2026-12-31';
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

describe('five teaching-clause answer corrections', () => {
  it('keeps every previous bundle, source and review row unchanged', () => {
    expect(followup.historicalInputReviews).toBe(427);
    expect(previousHistory).toHaveLength(427);
    for (const input of priorBundles) {
      expect(createHash('sha256').update(input.bytes).digest('hex')).toBe(input.sha256);
      expect(input.data.questions).toHaveLength(input.count);
    }
    for (const pin of followup.frozenPriorInputs) {
      const known = priorBundles.find((input) => input.file === pin.file)!;
      expect(known).toBeDefined();
      expect(pin.sha256).toBe(known.sha256);
    }
    expect(questionReviewHistory.filter((question) => question.reviewPass < 14)).toEqual(previousHistory);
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

  it('selects exactly the five original partial identities without rewriting their prior records', () => {
    expect(
      followup.questions.map((question) => [question.number, question.questionIds, question.scenarioId]),
    ).toEqual([
      [32, ['CORE-Q013'], 'fa_zodiac'],
      [33, ['CORE-Q014'], 'fa_zodiac'],
      [34, ['CORE-Q015'], 'fa_zodiac'],
      [53, ['CORE-Q036'], 'fa_godfather_nost'],
      [96, ['EXT-Q-MY12-06'], 'fa_mythic12'],
    ]);
    const registered = questionReviewHistory.filter((question) => question.reviewId === reviewId);
    expect(registered.map((question) => question.number)).toEqual([32, 33, 34, 53, 96]);
    for (const question of followup.questions) {
      const original = canonical.mapping.find((value) => value.number === question.number)!;
      const previous = previousLatest.get(question.number)!;
      for (const field of ['number', 'questionIds', 'scenarioId', 'questionFa', 'verificationState'] as const)
        expect(question[field]).toEqual(previous[field]);
      expect(question.questionIds).toEqual(original.questionIds);
      expect(question.questionFa).toBe(original.questionFa);
      expect(question.verificationState).toBe('partial');
      expect(question.priorVerificationState).toBe('partial');
      expect(question.priorReviewId).toBe(previous.reviewId);
      expect(question.priorReviewPass).toBe(previous.reviewPass);
      for (const id of question.questionIds) {
        const current = latestQuestionReview(id, question.scenarioId)!;
        expect(current).toMatchObject({
          reviewId,
          reviewPass: 14,
          reviewedAt: '2026-12-31',
          answerFa: question.answerFa,
          remainingFa: question.remainingFa,
          ruleProfile: question.ruleProfile,
          verificationState: 'partial',
        });
        expect(current).toBe(questionReviews.find((value) => value.number === question.number));
      }
      expect(question.reviewBasis).toEqual({
        kind: 'source-bounded-current-answer-correction',
        historicalStatePromoted: false,
        priorReviewRewritten: false,
        originalQuestionIdentityChanged: false,
        newOwnerRuleChosen: false,
        scenarioSupportChanged: false,
        automaticExecutionClaimed: false,
      });
    }
  });

  it('preserves every other answer through pass fourteen and the three verified lesson answers', () => {
    const changed = new Set([32, 33, 34, 53, 96]);
    expect(questionReviews).toHaveLength(previousLatest.size);
    const atThisPass = new Map(
      questionReviewHistory
        .filter((question) => question.reviewPass <= 14)
        .map((question) => [question.number, question]),
    );
    expect(atThisPass.size).toBe(previousLatest.size);
    for (const question of atThisPass.values()) {
      const previous = previousLatest.get(question.number)!;
      expect(question.verificationState).toBe(previous.verificationState);
      if (!changed.has(question.number)) expect(question).toEqual(previous);
    }
    const verified = [
      [
        52,
        'CORE-Q035',
        'fa_godfather_nost',
        'در این آموزش، دو مثبت اجبار مافیا و صفر یا یک انتخاب آزاد می‌دهد.',
      ],
      [
        91,
        'EXT-Q-MY12-01',
        'fa_mythic12',
        'شناخت اولیه مافیا پیش از روز اول انجام می‌شود؛ روز اول رای دارد و شب توانایی جداست.',
      ],
      [
        92,
        'EXT-Q-MY12-02',
        'fa_mythic12',
        'نینجا مجری همان شات تیم است؛ حضور بادیگارد باعث برگشت او می‌شود، نه شلیک دوم.',
      ],
    ] as const;
    for (const [number, id, scenarioId, answerFa] of verified) {
      const current = latestQuestionReview(id, scenarioId)!;
      expect(current).toEqual(previousLatest.get(number));
      expect(current).toMatchObject({ verificationState: 'verified', reviewPass: 2, answerFa });
    }
    expect(followup.questions.some((question) => [52, 91, 92].includes(question.number))).toBe(false);
  });

  it('resolves every new evidence namespace and identifies inherited Gorgine evidence as historical', () => {
    expect(followup.sources.map((source) => source.id)).toEqual([
      'ZODIAC-CAPTION-REREAD-20261231',
      'GF-TG-REREAD-20261231',
      'MY12-QH-REREAD-20261231',
      'INHERITED-GORG-ZODIAC',
    ]);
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
    const inherited = reviewedQuestionSource(`${reviewId}:INHERITED-GORG-ZODIAC`)!;
    expect(inherited).toMatchObject({
      accessedAt: '2026-12-01',
      reviewedInThisPass: false,
      freshNetworkAccess: false,
      originalSourceId: 'A2-GORG-ZODIAC',
      inheritedFrom: 'verification-001-090-2026-12-01:A2-GORG-ZODIAC',
      retrievedTextSha256: '5dcff10cdab2408c4f4d6360903528a2548a55447fa179b7d1a91dc1f2cdce0f',
    });
    expect(inherited.access).toContain('not reopened or reread in this pass');
    expect(reviewedQuestionSource(String(inherited.inheritedFrom))).toBeDefined();
    for (const number of [32, 34]) {
      const evidence = row(number).evidence.find((item) => item.sourceId === 'INHERITED-GORG-ZODIAC')!;
      expect(evidence.accessedAt).toBe('2026-12-01');
      expect(evidence.locator).toContain('Inherited');
    }
  });

  it('pins the three local readings without claiming new retrieval, independent audio or a new Nostradamus authority', () => {
    const expected = [
      [
        'ZODIAC-CAPTION-REREAD-20261231',
        'https://www.youtube.com/watch?v=I2jU1ArttzQ',
        '2be8384c48004b1b8e382aef22b1946be40e98a0a8380051f001e370eaffb83a',
        36823,
      ],
      [
        'GF-TG-REREAD-20261231',
        'https://tgmafia.com/mafia-game/mafia-scenario/godfather/',
        '447aaeb1f6cf64bf44e2b2750d1dd4f14949969e514493644e16d08d7912fabb',
        18039,
      ],
      [
        'MY12-QH-REREAD-20261231',
        'https://www.youtube.com/watch?v=QH700C8VTTY',
        'd79ccb90577b1e63dcd1c8b3a4d0f46a228fa50901526613ba8daf57c3743044',
        108157,
      ],
    ] as const;
    for (const [id, url, artifactSha256, artifactBytes] of expected) {
      const source = followup.sources.find((item) => item.id === id)!;
      expect(source).toMatchObject({
        url,
        artifactSha256,
        artifactBytes,
        originalAccessedAt: '2026-12-01',
        accessedAt: '2026-12-31',
        reviewedInThisPass: true,
        freshNetworkAccess: false,
        fullAudioVerified: false,
        fullVideoWatched: false,
      });
      expect(source.access).toContain('Local reread');
    }
    expect(followup.sources[0]).toMatchObject({ captionSegments: 53 });
    expect(followup.sources[0].reviewedScope).toContain(
      'separate correction reviewer checked 20 relevant segments',
    );
    expect(followup.sources[1]).toMatchObject({ decodedTextCharacters: 8563 });
    expect(followup.sources[1].limits).toContain(
      'native lesson does not state same-night target-power suppression',
    );
    expect(followup.sources[2]).toMatchObject({ captionRows: 737 });
    expect(followup.sources.some((source) => source.url.includes('IX32B9vHFwE'))).toBe(false);
  });

  it('distinguishes a Town-shot self-penalty from the saved-Mafia single-shot case in Q32', () => {
    const answer = row(32).answerFa;
    expect(answer).toContain('تفنگ جنگی روز در دست زودیاک، محافظ را حذف می‌کند');
    expect(answer).toContain('اگر حرفه‌ای به شهروند شلیک کند، خودش خارج می‌شود');
    expect(answer).toContain('حتی اگر دکتر همان شب خود حرفه‌ای را نجات داده باشد');
    expect(answer).toContain('جریمه');
    expect(answer).toContain('مافیای نجات‌یافته با دکتر');
    expect(answer).toContain('از این تیر به‌تنهایی، هدف و حرفه‌ای خارج نمی‌شوند');
    expect(row(32).remainingFa).toContain('نجات در برابر دو تیر');
    expect(row(32).remainingFa).toContain('سرنوشت خود هدف شهروند');
    expect(row(32).remainingFa).toContain('امکان نجات از واکنش محافظ');
    expect(row(32).limitsEn).toContain('general refund/charge policy');
    const locator = row(32).evidence[0].locator;
    expect(locator).toContain('12:31-13:32');
    expect(locator).toContain('14:04-15:39');
  });

  it('separates own-bomb guessing from publicly disclosed voluntary substitution in Q33', () => {
    const answer = row(33).answerFa;
    expect(answer).toContain('بلاک مانع حدس رمز هدف بمب نیست');
    expect(answer).toContain('محافظِ بلاک‌شده برای بمب خودش رمز خصوصی نمی‌گیرد و باید حدس بزند');
    expect(answer).toContain('پس از خواب نیمروزی و پیش از رأی عادی روز');
    expect(answer).toContain('اگر محافظ داوطلبانه جای هدف دیگری');
    expect(answer).toContain('نقش محافظ و فداکاری او را اعلام می‌کند');
    expect(answer).toContain('هدف اصلی به‌خاطر همان بمب خارج نمی‌شود');
    expect(answer).toContain('افشای نقش در حالت رمز غلطِ بمب روی خود محافظ، در این بخش تصریح نشده است');
    expect(row(33).remainingFa).toContain('مصرف بمب روی هدفی که همان شب مرده');
    expect(row(33).remainingFa).toContain('برخورد این خروج با سایر اثرها');
    expect(row(33).limitsEn).toContain('either a public or a secret disclosure rule');
    expect(row(33).limitsEn).toContain('Doctor can prevent a wrong-code exit');
    expect(row(33).limitsEn).toContain('immediate win check');
    const locator = row(33).evidence[0].locator;
    for (const window of ['08:55-09:56', '11:29-12:31', '22:21-23:55', '23:55-24:58'])
      expect(locator).toContain(window);
  });

  it('continues an established hostile Ocean group without treating meetings as a new refund rule in Q34', () => {
    const answer = row(34).answerFa;
    expect(answer).toContain('گروهِ از قبل تشکیل‌شده');
    expect(answer).toContain('حتی با دعوت اشتباهی مافیا یا زودیاک');
    expect(answer).toContain('مجوز افشای نقش یا مدرک شهروندبودن اعضا نیست');
    expect(answer).toContain('ادامه بیداری به‌خودی‌خود سهم تازه‌ای بیان نمی‌کند');
    expect(row(34).remainingFa).toBe(previousLatest.get(34)!.remainingFa);
    expect(row(34).remainingFa).toContain('انتخاب تکراری');
    expect(row(34).remainingFa).toContain('پیش از تشکیل گروه همان شب می‌میرد');
    expect(row(34).limitsEn).toContain('per-use refunds');
    expect(row(34).evidence[0].locator).toContain('21:20-21:50');
    expect(row(34).evidence[1].locator).toContain('not a new Sherlock refund ruling');
  });

  it('conditions Q53 on a correct role guess and attributes Watson bypass and power suppression to the bot article', () => {
    expect(row(53).ruleProfile).toBe(previousLatest.get(53)!.ruleProfile);
    expect(row(53).answerFa).toContain('طبق متن بات مافیا پرشین');
    expect(row(53).answerFa).toContain('با حدس درستِ نقش');
    expect(row(53).answerFa).toContain('نجات دکتر واتسون را دور می‌زند');
    expect(row(53).answerFa).toContain('توانایی هدف را برای همان شب می‌گیرد');
    expect(row(53).remainingFa).toBe(previousLatest.get(53)!.remainingFa);
    expect(row(53).evidence).toHaveLength(1);
    expect(row(53).evidence[0]).toMatchObject({
      sourceId: 'GF-TG-REREAD-20261231',
      accessedAt: '2026-12-31',
    });
    expect(row(53).evidence[0].locator).toContain('[5958,6502)');
    expect(row(53).evidence[0].locator).toContain('[7990,8193)');
    expect(row(53).evidenceLimitsFa).toContain('گرفتن توانایی هدف را بیان نمی‌کند');
    const source = followup.sources.find((item) => item.id === 'GF-TG-REREAD-20261231')!;
    expect(source.limits).toContain('Initial/current role, blocking, Face Off, revival');
  });

  it('retains Q96 in the same profile with both countdowns and an unresolved tie/default', () => {
    expect(row(96).ruleProfile).toBe('mythic12-mafiatube-QH700C8VTTY');
    expect(row(96).ruleProfile).toBe(previousLatest.get(96)!.ruleProfile);
    expect(row(96).answerFa).toContain('پیش از آغاز رأی خروج، حتی در دفاع');
    expect(row(96).answerFa).toContain('نصف تعداد زنده‌ها گرد به بالاست');
    expect(row(96).answerFa).toContain('هشت ثانیه');
    expect(row(96).answerFa).toContain('پنج ثانیه');
    expect(row(96).answerFa).toContain('خروج تنها خود تروریست');
    expect(row(96).remainingFa).toContain('تساوی رأی خروج همچنان تصریح نشده است');
    expect(row(96).remainingFa).toContain('یکی به‌عنوان عدد قطعی انتخاب نمی‌شود');
    const locator = row(96).evidence[0].locator;
    expect(locator).toContain('05:49-07:17');
    expect(locator).toContain('15:23-15:31');
    expect(locator).toContain('15:30-16:09');
    expect(locator).toMatch(/33:(?:21|28)-33:43/u);
    expect(row(96).implementationImplicationFa).toContain('پیش‌فرض اجرایی نگیرند');
  });

  it('ships bounded research data without executable capabilities or support changes', () => {
    expect(followup.counts).toEqual({ reviewed: 5, verified: 0, partial: 5, unresolved: 0 });
    for (const field of [
      'historicalQuestionStatesChanged',
      'originalQuestionTextAndIdsChanged',
      'acceptedOwnerAnswersChanged',
      'scenarioSupportChanged',
      'automaticExecutionClaimed',
      'publisherEditionEquivalenceClaimed',
    ] as const)
      expect(followup[field]).toBe(false);
    for (const source of followup.sources)
      for (const field of ['text', 'transcript', 'segments', 'html', 'audio', 'rawSource'])
        expect(source).not.toHaveProperty(field);
    for (const question of followup.questions) {
      expect(question.answerFa.length).toBeLessThan(5000);
      expect(question.remainingFa.length).toBeLessThan(4000);
      for (const field of ['execution', 'abilities', 'effects', 'commands', 'presets', 'winRules', 'script'])
        expect(question).not.toHaveProperty(field);
    }
    expect(JSON.stringify(followup)).not.toMatch(/<\/?(?:script|iframe|svg)|javascript:/iu);
  });
});
