import { describe, expect, it } from 'vitest';
import originalMap from '../../research/user-questionnaire-map-2026-11-23.json';
import followup from '../../research/verification/source-clause-followup-2026-12-29.json';
import update from '../../research/updates/zzzzzzz-source-clauses-2026-12-29.json';
import { research } from '../../src/features/catalog/research';
import {
  questionReviewHistory,
  questionReviews,
  reviewedQuestionSource,
} from '../../src/features/catalog/questionReviews';

const filesModule: string = 'node:fs';
const hashModule: string = 'node:crypto';
const [{ readFileSync, readdirSync }, { createHash }] = await Promise.all([
  import(filesModule) as Promise<{
    readFileSync(path: URL): Uint8Array;
    readFileSync(path: URL, encoding: 'utf8'): string;
    readdirSync(path: URL): string[];
  }>,
  import(hashModule) as Promise<{
    createHash(algorithm: 'sha256'): {
      update(data: Uint8Array): { digest(encoding: 'hex'): string };
    };
  }>,
]);

const reviewId = 'verification-source-clauses-2026-12-29';
const updateFile = 'zzzzzzz-source-clauses-2026-12-29.json';
const root = new URL('../../', import.meta.url);
const read = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, root), 'utf8')) as T;

interface HistoricalQuestion {
  number: number;
  questionIds: string[];
  scenarioId: string | null;
  questionFa: string;
  verificationState: string;
  evidence: { sourceId: string; locator: string; accessedAt: string }[];
  [key: string]: unknown;
}

interface HistoricalBundle {
  reviewDate: string;
  questions: HistoricalQuestion[];
}

const predecessors = [
  {
    path: 'research/reviews/questions-001-090-2026-12-01.json',
    id: 'questions-001-090-2026-12-01',
    pass: 1,
    sha256: 'b80b3f104f8043c15852913639391cebc8568f7385e72b89d9b291169241b575',
  },
  {
    path: 'research/reviews/questions-091-178-2026-12-01.json',
    id: 'questions-091-178-2026-12-01',
    pass: 1,
    sha256: '709bffa91814f2994c0526d1f612dfd66e7953b1dda93c92e7ec1d3e21111da3',
  },
  {
    path: 'research/verification/questions-001-090-2026-12-01.json',
    id: 'verification-001-090-2026-12-01',
    pass: 2,
    sha256: '820d4bf9e8621501f2e75a5c0132c86deeb57c02ea0b4b1fce41cff55f4835eb',
  },
  {
    path: 'research/verification/questions-091-178-2026-12-01.json',
    id: 'verification-091-178-2026-12-01',
    pass: 2,
    sha256: '51213b59f104d8362abb867df61955edcc3b68fec1310ef46c5ead96e040a411',
  },
  {
    path: 'research/verification/one-night-primary-followup-2026-12-01.json',
    id: 'verification-onuw-primary-2026-12-01',
    pass: 3,
    sha256: '710140d1301d25c1631dc6819e96b9be3b558590d87b75fa91938ad7eb494930',
  },
  {
    path: 'research/verification/mythic-capo-primary-followup-2026-12-01.json',
    id: 'verification-mythic-capo-primary-2026-12-01',
    pass: 4,
    sha256: 'e89dd5d3fab6f5b6143a69d619ef4188af20846c575b6bb1815a144c38fe2464',
  },
  {
    path: 'research/verification/rofagha-capo-rulebook-2026-12-02.json',
    id: 'verification-rofagha-capo-rulebook-2026-12-02',
    pass: 5,
    sha256: 'f17ea28d47ef715f8542687fc7c9c228f16d5d2c8743d99fdb5ab51d05f00ecb',
  },
  {
    path: 'research/verification/el-clasico-question-followup-2026-12-14.json',
    id: 'verification-el-clasico-caption-2026-12-14',
    pass: 6,
    sha256: 'ac51233b611d4398a52053db2ef4a45b5b5b77cc1eff1e9680cf52cebae2b9b3',
  },
];

const oldBundles = predecessors.map((pin) => ({ ...pin, data: read<HistoricalBundle>(pin.path) }));
const oldCurrent = new Map(
  oldBundles.flatMap(({ data }) => data.questions.map((question) => [question.number, question] as const)),
);
const current = (number: number) => followup.questions.find((question) => question.number === number)!;
const source = (id: string) => followup.sources.find((entry) => entry.id === id)!;

interface CatalogRecord {
  id: string;
  fields: string[];
  sourceIds: string[];
  support: string;
  [key: string]: unknown;
}

interface Catalog {
  scenarios: CatalogRecord[];
  roles: CatalogRecord[];
  sources: { id: string; [key: string]: unknown }[];
  questions: unknown[];
  scenarioAliases: Record<string, unknown>;
  researchSearchLog: unknown[];
}

function publicBaseline() {
  const table = (name: string) =>
    read<string[][]>(`research/baseline/${name}.json`)
      .slice(5)
      .filter((row) => row[0]);
  const sourceIds = (value: string) =>
    String(value || '')
      .split(/[,،؛;\s:]+/u)
      .filter(Boolean);
  const input = {
    version: 1,
    asOf: '2026-11-23',
    scenarios: table('scenarios').map((row) => ({
      id: row[0],
      recordType: row[1],
      name: row[2],
      creator: row[3],
      fields: row.slice(4, 24),
      sourceIds: sourceIds(row[24]),
      url: row[25],
      support: 'research',
    })),
    roles: table('roles').map((row) => ({
      id: row[0],
      scenarioId: row[1],
      name: row[2],
      english: row[3],
      team: row[4],
      description: row[5],
      fields: row.slice(6, 16),
      sourceIds: sourceIds(row[16]),
      url: row[17],
      support: 'research',
    })),
    sources: table('sources').map((row) => ({
      id: row[0],
      title: row[1],
      publisher: row[2],
      url: row[3],
      sourceDate: row[4],
      accessedAt: row[5],
      access: row[6],
      relationship: row[7],
      limits: row[8],
    })),
  };
  for (const filename of readdirSync(new URL('research/additions/', root))
    .filter((name) => name.endsWith('.json'))
    .sort()) {
    const addition = read<{
      scenarios: typeof input.scenarios;
      roles: typeof input.roles;
      sources: typeof input.sources;
    }>(`research/additions/${filename}`);
    input.scenarios.push(...addition.scenarios);
    input.roles.push(...addition.roles);
    input.sources.push(...addition.sources);
  }
  return input;
}

describe('December 29 source-clause follow-up', () => {
  it('pins all eight predecessor files and retains every one of their 383 review records', () => {
    expect(followup.historicalInputReviews).toBe(383);
    expect(questionReviewHistory.filter((row) => row.reviewPass <= 6)).toHaveLength(383);
    for (const pin of oldBundles) {
      const hash = createHash('sha256')
        .update(readFileSync(new URL(pin.path, root)))
        .digest('hex');
      expect(hash, pin.path).toBe(pin.sha256);
      expect(followup.frozenInputSha256[pin.path as keyof typeof followup.frozenInputSha256]).toBe(
        pin.sha256,
      );
      for (const original of pin.data.questions) {
        const retained = questionReviewHistory.find(
          (row) => row.number === original.number && row.reviewId === pin.id,
        )!;
        expect(retained, `${pin.id}:${original.number}`).toBeDefined();
        const { evidence, reviewId: retainedId, reviewedAt, reviewPass, ...body } = retained;
        const { evidence: originalEvidence, ...originalBody } = original;
        expect(body).toEqual(originalBody);
        expect(retainedId).toBe(pin.id);
        expect(reviewedAt).toBe(pin.data.reviewDate);
        expect(reviewPass).toBe(pin.pass);
        expect(evidence).toEqual(
          originalEvidence.map((entry) => ({
            ...entry,
            originalSourceId: entry.sourceId,
            sourceId: `${pin.id}:${entry.sourceId}`,
          })),
        );
      }
    }
  });

  it('adds only the 21 intended originals without changing canonical identities or states', () => {
    expect(followup.questions.map((row) => row.number)).toEqual([
      39, 44, 45, 48, 69, 70, 71, 72, 73, 74, 76, 77, 78, 79, 80, 81, 82, 83, 107, 113, 142,
    ]);
    expect(questionReviewHistory.filter((row) => row.reviewId === reviewId)).toHaveLength(21);
    expect(questionReviewHistory.filter((row) => row.reviewPass <= 7)).toHaveLength(404);
    expect(questionReviews).toHaveLength(178);
    for (const row of followup.questions) {
      const canonical = originalMap.mapping.find((item) => item.number === row.number)!;
      expect(row.questionIds).toEqual(canonical.questionIds);
      expect(row.questionFa).toBe(canonical.questionFa);
      if ('scenarioId' in canonical) expect(row.scenarioId).toBe(canonical.scenarioId);
      expect(row.verificationState).toBe(oldCurrent.get(row.number)!.verificationState);
      expect(
        questionReviewHistory.find((item) => item.number === row.number && item.reviewId === reviewId),
      ).toMatchObject({
        questionIds: canonical.questionIds,
        questionFa: canonical.questionFa,
        verificationState: oldCurrent.get(row.number)!.verificationState,
        reviewId,
        reviewPass: 7,
      });
    }
    for (const number of [69, 71, 76, 79])
      expect(current(number).verificationState).toBe('version-dependent');
    expect(questionReviews.filter((row) => row.verificationState === 'verified')).toHaveLength(19);
    expect(followup.acceptedOwnerAnswersChanged).toBe(false);
    expect(followup.scenarioSupportChanged).toBe(false);
  });

  it('resolves every evidence reference in the raw bundle and selected runtime namespace', () => {
    const sourceIds = new Set(followup.sources.map((entry) => entry.id));
    expect(sourceIds.size).toBe(followup.sources.length);
    for (const row of followup.questions) {
      expect(row.evidence.length).toBeGreaterThan(0);
      for (const evidence of row.evidence) {
        expect(sourceIds.has(evidence.sourceId), `${row.number}:${evidence.sourceId}`).toBe(true);
        expect(evidence.locator.trim()).not.toBe('');
        expect(reviewedQuestionSource(`${reviewId}:${evidence.sourceId}`)).toMatchObject({
          originalId: evidence.sourceId,
          reviewId,
        });
      }
    }
    for (const patch of update.scenarioPatches) {
      for (const id of patch.sourceIds)
        expect(
          research.sources.some((item) => item.id === id),
          id,
        ).toBe(true);
    }
  });

  it('marks inherited Rofagha PDF and video evidence as inherited instead of fresh readings', () => {
    for (const id of ['P5-CAPO-ROFAGHA-PDF', 'P5-CAPO-ROFAGHA-VIDEO']) {
      expect(source(id)).toMatchObject({
        accessedAt: '2026-12-02',
        origin: 'inherited-registered-review',
        reviewedInThisPass: false,
        originalReviewedInThisPass: true,
        inheritedFromReviewFile: 'research/verification/rofagha-capo-rulebook-2026-12-02.json',
      });
    }
    expect(source('P5-CAPO-ROFAGHA-PDF')).toMatchObject({
      artifactSha256: '1dab1815f0523574ef219e5edf3a8127244dc30d7c3da4222d940f3d98330b10',
      artifactBytes: 1_633_096,
    });
    for (const id of ['HANNIBAL-CAPTION-REREAD-20261229', 'ELCLASICO-CAPTION-REREAD-20261229']) {
      expect(source(id)).toMatchObject({
        freshNetworkAccess: false,
        freshArtifactAcquisition: false,
        fullAvailableCaptionTextReadThisPass: false,
        fullAudioVerified: false,
      });
    }
  });

  it('pins the full Don caption artifact and limits the separate Rofagha reply scope', () => {
    expect(source('F29-REP-DON-PRIMARY')).toMatchObject({
      url: 'https://www.youtube.com/watch?v=Sxw8r0VFv_M',
      nativeCaptionRows: 834,
      retrievedArtifactBytes: 113_684,
      retrievedArtifactSha256: 'f3820e6582841182ea9830fbaba8c590095e3702cdb7ec9cd884376e7fd54b76',
      observedDuration: '1:19:54',
      observedPublishedDate: '2024-05-14',
      officialEditionNumber: null,
    });
    expect(source('F29-REP-DON-PRIMARY').limits).toMatch(/No continuous audio or visual verification/u);
    expect(source('F29-REP-ROFAGHA-CREATOR-REPLIES').reviewedScope).toContain(
      '18 displayed channel-account reply blocks',
    );
    expect(source('F29-REP-ROFAGHA-CREATOR-REPLIES').limits).toContain('Not all92 comments');
    const replies = update.sources.find((item) => item.id === 'F29-REP-ROFAGHA-CREATOR-REPLIES')!;
    expect(replies.commentPermalinks).toHaveLength(18);
    expect(new Set(replies.commentPermalinks).size).toBe(18);
    for (const permalink of replies.commentPermalinks!) {
      const url = new URL(permalink);
      expect(url.origin).toBe('https://www.youtube.com');
      expect(url.searchParams.get('v')).toBe('g8Y5AaqvAIc');
      expect(url.searchParams.get('lc')).toBeTruthy();
      expect([...url.searchParams.keys()].sort()).toEqual(['lc', 'v']);
    }
  });

  it('retains direct conversion and interrogation rulings while separating unstated death branches', () => {
    expect(current(39).answerFa).toContain('شناسایی هم‌تیمی‌ها از شب بعد');
    expect(current(39).answerFa).toMatch(/مافیا پرشین.*همان شب.*مثبت/u);
    expect(current(39).answerFa).toMatch(/گرگینه.*منفی/u);
    expect(current(39).remainingFa).toContain('مرگ همان شب مذاکره‌کننده');
    expect(current(72).answerFa).toContain('کشته‌شدن خود بازپرس با تیر شب جلسه انتخاب‌شده را لغو نمی‌کند');
    expect(current(72).answerFa).toContain('توانایی به بازپرس برمی‌گردد');
    expect(current(72).answerFa).toContain('لغو داوطلبانه در نیم‌روز فرصت استفاده دوباره نمی‌دهد');
    expect(current(71).answerFa).toContain('فقط آخرین پیوند');
    expect(current(71).remainingFa).toContain('تعارض خروج روز و شب');
    expect(current(74).remainingFa).toContain('ترتیب بیداری');
    expect(current(74).remainingFa).toContain('جدول کامل اعمال اثرها نیست');
  });

  it('keeps Guide timing and both mine contradictions explicit instead of silently resolving them', () => {
    expect(current(76).remainingFa).toContain('یک شب در میان');
    expect(current(76).remainingFa).toContain('تقویم استفاده و منع تکرار یک هدف مبهم');
    expect(current(79).answerFa).toMatch(/رفقا.*نجات دکتر مانع فعال‌شدن همان شب/u);
    expect(current(79).answerFa).toMatch(/دن.*حتی با نجات دکتر مین منفجر می‌شود/u);
    expect(current(79).answerFa).toContain('سرنوشت خود هدفِ نجات‌یافته');
    expect(current(79).remainingFa).toContain('خنثی‌شدن خودکار');
    expect(current(79).remainingFa).toContain('فعال‌شدن با شات عادی به هم‌تیمی');
    expect(current(79).remainingFa).toContain('ترتیب اصلاح آن‌ها معلوم نیست');
    expect(current(80).answerFa).toContain('نتیجه را معکوس نمی‌کند');
    expect(current(81).answerFa).toContain('سرباز ندارد');
  });

  it('changes exactly 18 dossier overview fields and five sources through the real updater', async () => {
    const { applyResearchUpdates } = await import(
      new URL('../../scripts/research-updates.mjs', import.meta.url).href
    );
    const files = readdirSync(new URL('research/updates/', root))
      .filter((name) => name.endsWith('.json'))
      .sort();
    const priorUpdates = files
      .filter((name) => name !== updateFile)
      .map((name) => read<unknown>(`research/updates/${name}`));
    const input = publicBaseline();
    const before = applyResearchUpdates(input, priorUpdates) as Catalog;
    const after = applyResearchUpdates(input, [...priorUpdates, update]) as Catalog;
    const expectedChanges = [
      'fa_negotiation:10',
      'fa_negotiation:14',
      'fa_negotiation:18',
      'fa_bazpors:6',
      'fa_bazpors:7',
      'fa_bazpors:8',
      'fa_bazpors:12',
      'fa_bazpors:13',
      'fa_bazpors:14',
      'fa_bazpors:18',
      'fa_representative:6',
      'fa_representative:8',
      'fa_representative:9',
      'fa_representative:10',
      'fa_representative:11',
      'fa_representative:13',
      'fa_representative:14',
      'fa_representative:18',
    ].sort();
    const changes: string[] = [];
    for (const previous of before.scenarios) {
      const next = after.scenarios.find((item) => item.id === previous.id)!;
      expect(next.fields).toHaveLength(20);
      previous.fields.forEach((value, index) => {
        if (next.fields[index] !== value) changes.push(`${previous.id}:${index}`);
      });
      const { fields: oldFields, sourceIds: oldSourceIds, ...oldMetadata } = previous;
      const { fields: nextFields, sourceIds: nextSourceIds, ...nextMetadata } = next;
      expect(nextMetadata).toEqual(oldMetadata);
      for (const id of oldSourceIds) expect(nextSourceIds, `${previous.id}:${id}`).toContain(id);
    }
    expect(changes.sort()).toEqual(expectedChanges);
    expect(after.roles).toEqual(before.roles);
    expect(after.questions).toEqual(before.questions);
    expect(after.scenarioAliases).toEqual(before.scenarioAliases);
    expect(after.researchSearchLog).toEqual(before.researchSearchLog);
    expect(after.sources.slice(0, before.sources.length)).toEqual(before.sources);
    expect(
      after.sources
        .slice(before.sources.length)
        .map((item) => item.id)
        .sort(),
    ).toEqual(
      [
        'NEG29-GORG-NEGOTIATOR',
        'NEG29-GORG-REPORTER',
        'F29-VIGIATO-BAZPORS',
        'F29-REP-DON-PRIMARY',
        'F29-REP-ROFAGHA-CREATOR-REPLIES',
      ].sort(),
    );
    expect(before.roles).toHaveLength(202);
    expect(before.scenarios).toHaveLength(30);
    expect(after.scenarios).toHaveLength(30);
  });

  it('limits the raw patch to source metadata and overview prose with execution support unchanged', () => {
    expect(update.sources).toHaveLength(5);
    expect(update.scenarioPatches.map((patch) => patch.id).sort()).toEqual([
      'fa_bazpors',
      'fa_negotiation',
      'fa_representative',
    ]);
    for (const patch of update.scenarioPatches)
      expect(Object.keys(patch).sort()).toEqual(['fields', 'id', 'sourceIds']);
    expect(update.rolePatches).toEqual([]);
    for (const property of [
      'questions',
      'retireScenarios',
      'scenarioAliases',
      'ownerRules',
      'execution',
      'presets',
    ]) {
      expect(update).not.toHaveProperty(property);
    }
    expect(update.audit.acceptedOwnerChoicesChanged).toBe(false);
    expect(update.audit.supportChanged).toBe(false);
    expect(research.sources).toHaveLength(213);
    expect(research.roles).toHaveLength(202);
    for (const record of [...research.roles, ...research.scenarios]) expect(record.support).toBe('research');
    for (const source of update.sources)
      expect(research.sources.find((item) => item.id === source.id)).toEqual(source);
  });
});
