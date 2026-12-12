import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyResearchUpdates, displayPunctuation } from '../../scripts/research-updates.mjs';
import { questionReviews } from '../../src/features/catalog/questionReviews';

const filename = 'zzzzz-hannibal-native-2026-12-12.json';
const sourceId = 'HANNI-LEGENDARY-NATIVE-20261203';
const scenarioId = 'fa_hannibal';
const read = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const published = read('src/data/research.generated.json');
const update = read(`research/updates/${filename}`);
const patch = update.scenarioPatches[0];
const ids = (value) =>
  String(value || '')
    .split(/[,،؛;\s:]+/)
    .filter(Boolean);

function baseline() {
  const value = {
    version: 1,
    asOf: '2026-11-23',
    scenarios: read('research/baseline/scenarios.json')
      .slice(5)
      .filter((row) => row[0])
      .map((row) => ({
        id: row[0],
        recordType: row[1],
        name: row[2],
        creator: row[3],
        fields: row.slice(4, 24),
        sourceIds: ids(row[24]),
        url: row[25],
        support: 'research',
      })),
    roles: read('research/baseline/roles.json')
      .slice(5)
      .filter((row) => row[0])
      .map((row) => ({
        id: row[0],
        scenarioId: row[1],
        name: row[2],
        english: row[3],
        team: row[4],
        description: row[5],
        fields: row.slice(6, 16),
        sourceIds: ids(row[16]),
        url: row[17],
        support: 'research',
      })),
    sources: read('research/baseline/sources.json')
      .slice(5)
      .filter((row) => row[0])
      .map((row) => ({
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
  for (const file of readdirSync(new URL('../../research/additions/', import.meta.url))
    .filter((file) => file.endsWith('.json'))
    .sort()) {
    const addition = read(`research/additions/${file}`);
    for (const kind of ['scenarios', 'roles', 'sources'])
      value[kind].push(...structuredClone(addition[kind]));
  }
  return value;
}

function generatedModel(model) {
  const value = displayPunctuation(structuredClone(model));
  const artwork = published.sources.find((source) => source.id === 'PROJECT-ART-20261123');
  value.sources.push(structuredClone(artwork));
  for (const role of value.roles) {
    role.fields[8] =
      'آیکون اختصاصی SVG، همراه برنامه و قابل استفاده آفلاین؛ طرح تألیفی پروژه است و تصویر ناشر نیست. [PROJECT-ART-20261123]';
    role.sourceIds.push('PROJECT-ART-20261123');
  }
  return value;
}

const files = readdirSync(new URL('../../research/updates/', import.meta.url))
  .filter((file) => file.endsWith('.json'))
  .sort();
const input = baseline();
const inputBefore = structuredClone(input);
const before = generatedModel(
  applyResearchUpdates(
    input,
    files.filter((file) => file !== filename).map((file) => read(`research/updates/${file}`)),
  ),
);
const after = generatedModel(
  applyResearchUpdates(
    input,
    files.map((file) => read(`research/updates/${file}`)),
  ),
);
const oldScenario = before.scenarios.find((scenario) => scenario.id === scenarioId);
const scenario = after.scenarios.find((scenario) => scenario.id === scenarioId);
const source = after.sources.find((item) => item.id === sourceId);

describe('separate Hannibal ten-player native-caption evidence', () => {
  it('reconciles only the seven named summary fields without mutating the baseline input', () => {
    expect(files.at(-1)).toBe(filename);
    expect(update).toMatchObject({ format: 'mafia-research-update', version: 1, asOf: '2026-12-12' });
    expect(update.scenarioPatches).toHaveLength(1);
    expect(patch.id).toBe(scenarioId);
    expect(Object.keys(patch).sort()).toEqual(['fields', 'id', 'sourceIds']);
    expect(Object.keys(patch.fields).map(Number)).toEqual([0, 1, 3, 6, 8, 14, 18]);
    for (const [index, value] of Object.entries(patch.fields))
      expect(scenario.fields[Number(index)]).toBe(value);
    for (let index = 0; index < 20; index++)
      if (!Object.hasOwn(patch.fields, index)) expect(scenario.fields[index]).toBe(oldScenario.fields[index]);
    for (const key of ['id', 'recordType', 'name', 'creator', 'url', 'support'])
      expect(scenario[key]).toBe(oldScenario[key]);
    expect(input).toEqual(inputBefore);
  });

  it('adds one source while preserving every prior source object and source identity', () => {
    expect(update.sources).toEqual([source]);
    expect(after.sources.length).toBe(before.sources.length + 1);
    expect(new Set(after.sources.map((item) => item.id)).size).toBe(after.sources.length);
    expect(after.sources.filter((item) => item.id !== sourceId)).toEqual(before.sources);
    expect(update.audit.preservedPriorSourceIds).toEqual(oldScenario.sourceIds);
    expect(scenario.sourceIds).toEqual([...oldScenario.sourceIds, sourceId]);
    expect(oldScenario.sourceIds).toHaveLength(6);
    const metadata = after.sources.find((item) => item.id === 'EXT-HANNIBAL-VIDEO');
    expect(metadata).toMatchObject({
      url: 'https://www.youtube.com/watch?v=Ww_iNGpTD8k',
      sourceDate: '2025-08-22',
      accessedAt: '2026-11-23',
    });
    expect(metadata.access).toContain('ویدیو تماشا نشد');
    expect(source.sourceDate).toBe('2025-09-24');
  });

  it('distinguishes the Dec 3 acquisition from the Dec 12 local rereading', () => {
    expect(update.audit.localReviewAt).toBe('2026-12-12');
    expect(update.audit.freshNetworkAccessThisReview).toBe(false);
    expect(update.audit.sourceMemo).toBe('research/verification/hannibal-native-2026-12-03.md');
    expect(update.audit.nativeCapture).toEqual({
      path: '.local-work/sources/hannibal-2026-12-03/mafia-legendary-hannibal-native.txt',
      acquiredAt: '2026-12-03',
      bytes: 31625,
      sha256: '9f0cc39bcd10d46deac5ddfc5a70619e564744eb4e6fc4c329ccf54724f48a33',
      timestampedRows: 264,
      firstTimestamp: '0:01',
      lastTimestamp: '24:16',
      videoId: 'VY15KLeWlZM',
      language: 'fa',
      captions: 'auto-generated',
      fullCaptionTextRead: true,
      audioVerified: false,
      completeVideoWatched: false,
    });
    expect(source).toMatchObject({
      url: 'https://www.youtube.com/watch?v=VY15KLeWlZM',
      accessedAt: '2026-12-03',
      reviewedAt: '2026-12-12',
      artifactBytes: 31625,
      artifactTimestampedRows: 264,
      artifactSha256: '9f0cc39bcd10d46deac5ddfc5a70619e564744eb4e6fc4c329ccf54724f48a33',
    });
    expect(source.access).toContain('این بازخوانی، دسترسی تازه وب نیست');
    expect(source.limits).toContain('تایید مستقل صدا یا تماشای کامل ویدیو نیست');
    expect(update.audit.historicalComparison).toMatchObject({
      retrievedAt: '2026-12-01',
      bytes: 395309,
      sha256: '13078985ab81c0f328058b38e8a7d5f8a7cca80aa5f354c3d23632f3a6b2c3af',
      method: 'youtube_transcript_api',
      totalSegments: 2762,
      readWindows: [
        { fromSeconds: 0, toSecondsExclusive: 750, segments: 284 },
        { fromSeconds: 1560, toSecondsExclusive: 1680, segments: 35 },
      ],
      fullArtifactRead: false,
    });
  });

  it('separates the active Champion and Godfather ability from older secondary role records', () => {
    const oldChampion = before.roles.find((role) => role.id === 'R099');
    expect(oldChampion.fields[0]).toBe('منفعل؛ بیداری اختصاصی ندارد.');
    expect(oldChampion.fields[2]).toBe('هدف انتخابی ندارد.');
    expect(after.roles.find((role) => role.id === 'R099')).toEqual(oldChampion);
    expect(after.roles.find((role) => role.id === 'R098')).toEqual(
      before.roles.find((role) => role.id === 'R098'),
    );
    expect(scenario.fields[3]).toContain('قهرمان هر شب پیش از مافیا');
    expect(scenario.fields[3]).toContain('جداگانه یک زره شات شب');
    expect(scenario.fields[3]).toContain('R099 عمدا به‌عنوان شرح منفعل منبع ثانویه حفظ شده');
    expect(scenario.fields[3]).toContain('این توانایی، کارت مستقل R098 نیست');
    expect(scenario.fields[1]).toContain('توانایی ناتوی رئیس در خود درس ده‌نفره را حذف نمی‌کند');
    expect(update.audit.roleProfileBoundary.separateNatoRoleAddedToTenPlayerDeck).toBe(false);
  });

  it('retains bounded death, storage and Architect uncertainties instead of importing table rules', () => {
    expect(scenario.fields[8]).toContain('هر نوبت ۳۰ ثانیه');
    expect(scenario.fields[8]).toContain('نصاب و تساوی دوئل روشن نشده‌اند');
    expect(scenario.fields[8]).toContain('17:59-18:22');
    expect(scenario.fields[14]).toContain('در مثال شب ناتوی اعلام‌شده این سهم به شب بعد می‌رود');
    expect(scenario.fields[14]).toContain('هزینه خودنجات و سرنوشت سهم باقی‌مانده مشخص نیست');
    expect(scenario.fields[14]).toContain('کشته‌شدن انتقامجو با ناتو واکنش ندارد');
    expect(scenario.fields[14]).toContain('پیوند هانیبال فقط با خروج روز');
    expect(scenario.fields[14]).toContain('نه قانون بقای همه توانایی‌ها پس از هر مرگ');
    expect(scenario.fields[14]).toContain('قواعد میز دادستان یا کلاسیک به این پرونده قرض داده نمی‌شوند');
    expect(scenario.fields[18]).toContain('سناریوی کامل قابل شروع یا اجرای خودکار نیست');
  });

  it('preserves every role, other scenario, original question and execution boundary', () => {
    expect(update.rolePatches).toEqual([]);
    expect(update.questions).toEqual([]);
    expect(update.searchLog).toEqual([]);
    expect(update).not.toHaveProperty('retireScenarios');
    expect(update).not.toHaveProperty('phases');
    expect(update).not.toHaveProperty('winRules');
    expect(after.roles).toEqual(before.roles);
    expect(after.questions).toEqual(before.questions);
    expect(after.scenarioAliases).toEqual(before.scenarioAliases);
    expect(after.researchSearchLog).toEqual(before.researchSearchLog);
    expect(after.scenarios.filter((item) => item.id !== scenarioId)).toEqual(
      before.scenarios.filter((item) => item.id !== scenarioId),
    );
    expect(after.scenarios).toHaveLength(30);
    expect(after.roles).toHaveLength(202);
    expect(after.questions).toHaveLength(177);
    expect(questionReviews).toHaveLength(178);
    expect(
      questionReviews
        .filter((question) => question.number >= 107 && question.number <= 114)
        .map((question) => [question.number, question.questionIds[0], question.verificationState]),
    ).toEqual([
      [107, 'EXT-Q-HANNI-01', 'version-dependent'],
      [108, 'EXT-Q-HANNI-02', 'partial'],
      [109, 'EXT-Q-HANNI-03', 'unresolved'],
      [110, 'EXT-Q-HANNI-04', 'partial'],
      [111, 'EXT-Q-HANNI-05', 'partial'],
      [112, 'EXT-Q-HANNI-06', 'partial'],
      [113, 'EXT-Q-HANNI-07', 'partial'],
      [114, 'EXT-Q-HANNI-08', 'partial'],
    ]);
    for (const record of [...after.scenarios, ...after.roles]) expect(record.support).toBe('research');
    expect(scenario.fields[12]).toBe(oldScenario.fields[12]);
    expect(scenario.fields[16]).toBe(oldScenario.fields[16]);
    expect(scenario.fields[19]).toBe(oldScenario.fields[19]);
  });

  it('keeps source references closed and does not bundle raw or active content', () => {
    const knownSources = new Set(after.sources.map((item) => item.id));
    for (const id of scenario.sourceIds) expect(knownSources.has(id), id).toBe(true);
    const cited = [
      ...Object.values(patch.fields)
        .join('\n')
        .matchAll(/\b(?:HANNI-[A-Z0-9-]+|EXT-[A-Z0-9-]+)\b/g),
    ].map(([id]) => id);
    for (const id of cited) expect(knownSources.has(id), id).toBe(true);
    expect(JSON.stringify(update)).not.toMatch(/[\u2013\u2014]|<\/?(?:script|iframe|img|svg)|javascript:/iu);
    expect(JSON.stringify(update.sources)).not.toMatch(/coordinator|this child|connector|browser tool/iu);
    expect(update).not.toHaveProperty('transcript');
    expect(source).not.toHaveProperty('transcript');
    expect(source.url.startsWith('https://')).toBe(true);
  });

  it('matches the published generated catalog after the root synchronizes research', () => {
    for (const key of ['scenarios', 'roles', 'sources', 'questions', 'scenarioAliases', 'researchSearchLog'])
      expect(published[key], key).toEqual(after[key]);
  });
});
