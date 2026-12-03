import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyResearchUpdates } from '../../scripts/research-updates.mjs';
import { questionReviews } from '../../src/features/catalog/questionReviews';

const filename = 'zzzz-win-dadestan-native-2026-12-03.json';
const sourceId = 'CLD-WIN-NATIVE-20261203';
const scenarioId = 'fa_dadestan_club_lahijan';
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
  value.sources.push(
    structuredClone(published.sources.find((source) => source.id === 'PROJECT-ART-20261123')),
  );
  return value;
}

const files = readdirSync(new URL('../../research/updates/', import.meta.url))
  .filter((file) => file.endsWith('.json'))
  .sort();
const input = baseline();
const inputBefore = structuredClone(input);
const before = applyResearchUpdates(
  input,
  files.filter((file) => file !== filename).map((file) => read(`research/updates/${file}`)),
);
const after = applyResearchUpdates(
  input,
  files.map((file) => read(`research/updates/${file}`)),
);
const oldScenario = before.scenarios.find((scenario) => scenario.id === scenarioId);
const scenario = after.scenarios.find((scenario) => scenario.id === scenarioId);
const source = after.sources.find((item) => item.id === sourceId);

describe('separate complete Win Dadsetan native-caption source', () => {
  it('sorts after the old carousel patch and reconciles only five current fields', () => {
    expect(files.indexOf(filename)).toBeGreaterThan(files.indexOf('zzz-winclub-dadestan-2026-12-02.json'));
    expect(update).toMatchObject({ format: 'mafia-research-update', version: 1, asOf: '2026-12-03' });
    expect(update.scenarioPatches).toHaveLength(1);
    expect(patch.id).toBe(scenarioId);
    expect(Object.keys(patch).sort()).toEqual(['fields', 'id', 'sourceIds']);
    expect(Object.keys(patch.fields).map(Number)).toEqual([0, 1, 14, 16, 18]);
    for (const [index, value] of Object.entries(patch.fields))
      expect(scenario.fields[Number(index)]).toBe(value);
    for (let index = 0; index < 20; index++)
      if (!Object.hasOwn(patch.fields, index)) expect(scenario.fields[index]).toBe(oldScenario.fields[index]);
    for (const key of ['id', 'recordType', 'name', 'creator', 'url', 'support'])
      expect(scenario[key]).toBe(oldScenario[key]);
    expect(input).toEqual(inputBefore);
  });

  it('adds exactly one source without replacing any old source or scenario source ID', () => {
    expect(update.sources).toHaveLength(1);
    expect(source).toEqual(update.sources[0]);
    expect(after.sources.length).toBe(before.sources.length + 1);
    expect(new Set(before.sources.map((item) => item.id)).size).toBe(before.sources.length);
    expect(new Set(after.sources.map((item) => item.id)).size).toBe(after.sources.length);
    expect(after.sources.filter((item) => item.id !== sourceId)).toEqual(before.sources);
    expect(update.audit.preservedPriorSourceIds).toEqual(oldScenario.sourceIds);
    expect(oldScenario.sourceIds).toEqual([
      'CLD-S01',
      'CORE-WIN-DADESTAN-VIDEO',
      'CORE-FARID-DADESTAN',
      'USR-PANAHBAN-20261123',
      'CLD-WIN-PRIMARY-20261202',
    ]);
    expect(scenario.sourceIds).toEqual([...oldScenario.sourceIds, sourceId]);
    expect(scenario.sourceIds).toHaveLength(6);
    for (const prior of before.sources)
      expect(
        after.sources.find((item) => item.id === prior.id),
        prior.id,
      ).toEqual(prior);
  });

  it('preserves the old metadata-only access and carousel attribution as dated evidence', () => {
    const oldVideo = before.sources.find((item) => item.id === 'CORE-WIN-DADESTAN-VIDEO');
    expect(oldVideo).toMatchObject({ accessedAt: '2026-11-23', sourceDate: '2026-10-21' });
    expect(oldVideo.access).toContain('متن زیرنویس دریافت نشد');
    expect(after.sources.find((item) => item.id === oldVideo.id)).toEqual(oldVideo);
    const carousel = before.sources.find((item) => item.id === 'CLD-WIN-PRIMARY-20261202');
    expect(carousel.limits).toContain('No raw-image identity');
    expect(carousel.publisher).toContain('rules designer unverified');
    expect(after.sources.find((item) => item.id === carousel.id)).toEqual(carousel);
    expect(oldScenario.fields[18]).toContain('متن یا صدای آموزش ویدیو دریافت نشده');
    expect(scenario.fields[18]).not.toContain('متن یا صدای آموزش ویدیو دریافت نشده');
  });

  it('pins all 45 actually read auto-caption rows without claiming audio or an immutable edition', () => {
    expect(update.audit.sourceMemo).toBe('research/verification/dadestan-win-native-2026-12-02.md');
    expect(update.audit.nativeCapture).toEqual({
      path: '.local-work/sources/dadestan-native-2026-12-02/win-dadestan-native.txt',
      bytes: 6441,
      sha256: 'bd6e84707bae64f0f07025227b42b8f8288a190d741070cd2d4f15b1138e91e3',
      timestampedRows: 45,
      firstTimestamp: '0:00',
      lastTimestamp: '4:57',
      videoId: 'HiJRI7zdJJ4',
      language: 'fa',
      captions: 'auto-generated',
      fullCaptionTextRead: true,
      audioVerified: false,
    });
    expect(source).toMatchObject({
      id: sourceId,
      url: 'https://www.youtube.com/watch?v=HiJRI7zdJJ4',
      sourceDate: '2026-10-21',
      accessedAt: '2026-12-03',
      artifactBytes: 6441,
      artifactTimestampedRows: 45,
      artifactSha256: 'bd6e84707bae64f0f07025227b42b8f8288a190d741070cd2d4f15b1138e91e3',
    });
    expect(source.publisher).toContain('winclub_complex');
    expect(source.access).toContain('۴۵ ردیف');
    expect(source.access).toContain('00:00 تا 04:57');
    expect(source.access).toContain('4:58');
    expect(source.limits).toContain('صدا مستقلا بررسی نشده');
    expect(source.limits).toContain('خواندن زیرنویس، تماشای کامل ویدیو نیست');
    expect(scenario.fields[0]).toContain('نه شماره ویرایش قواعد');
    expect(scenario.fields[18]).toContain('صدا تطبیق مستقل نشده');
  });

  it('records the conditional following-day source clause without adding lasting-link semantics', () => {
    expect(update.audit.sourceDestroyerClause).toEqual({
      locator: '01:17-01:39',
      followingDayActorExitIsConditional: true,
      laterDayPersistenceEstablished: false,
      completeTargetEligibilityEstablished: false,
    });
    expect(scenario.fields[1]).toContain('خروج هدف را به خروج نابودگر در روز بعد وابسته می‌کند');
    expect(scenario.fields[14]).toContain('اگر نابودگر روز بعد خارج شود، هدف همراه او می‌رود');
    expect(scenario.fields[14]).toContain('از ادامه این پیوند در روزهای بعد');
    expect(scenario.fields[14]).toContain('حرفی نمی‌زند');
    expect(source.limits).toContain('استمرار پیوند در روزهای بعد');
    expect(scenario.fields[14]).toContain('همه نقش‌ها با مثال شهروند ساده');
    expect(scenario.fields[14]).toContain('جدول کامل هدف مرده، خود و مافیا را تعیین نمی‌کند');
  });

  it('keeps the actual carousel wording distinct and labels owner choices as local', () => {
    expect(scenario.fields[14]).toContain('a night-kill purpose and a following-day joint exit');
    expect(scenario.fields[14]).toContain('does not print Farid’s later-exit condition');
    expect(scenario.fields[1]).toContain('همسانی قواعد');
    expect(scenario.fields[1]).toContain('هنوز ثابت نیست');
    expect(update.audit.ownerTableRecord).toBe('docs/dadestan10-table-rules.md');
    for (const choice of [
      'پیوند پایدارِ تنها یک هدف',
      'هدف فقط شهروند زنده',
      'منع حدس هنگام پیوند فعال',
      'مثبت‌شدن استعلام رئیس زیر وارونگی',
    ])
      expect(scenario.fields[14], choice).toContain(choice);
    expect(scenario.fields[14]).toContain('قواعد انتخابی محلی‌اند');
    expect(scenario.fields[14]).toContain('حل منتشرشده اختلاف منبع نیستند');
    expect(scenario.fields[16]).toContain('تعریف دستی جداگانه mafia-play-dadestan10');
    expect(scenario.fields[16]).toContain('نه تایید رسمی یا بازنویسی کاروسل و درس وین');
    expect(scenario.fields[16]).toContain('اجرای خودکار این نسخه‌ها تایید نشده');
  });

  it('preserves all other scenarios, roles, questions, aliases and support states', () => {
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
        .filter((question) => question.number >= 1 && question.number <= 20)
        .map((question) => [question.number, question.questionIds[0], question.verificationState]),
    ).toEqual([
      [1, 'CLD-O01', 'unresolved'],
      [2, 'CLD-O02', 'partial'],
      [3, 'CLD-O03', 'unresolved'],
      [4, 'CLD-O04', 'partial'],
      [5, 'CLD-O05', 'partial'],
      [6, 'CLD-O06', 'verified'],
      [7, 'CLD-O07', 'partial'],
      [8, 'CLD-O08', 'partial'],
      [9, 'CLD-O09', 'partial'],
      [10, 'CLD-O10', 'partial'],
      [11, 'CLD-O11', 'unresolved'],
      [12, 'CLD-O12', 'partial'],
      [13, 'CLD-O13', 'verified'],
      [14, 'CLD-O14', 'verified'],
      [15, 'CLD-O15', 'partial'],
      [16, 'CLD-O16', 'unresolved'],
      [17, 'CLD-O17', 'partial'],
      [18, 'CLD-O18', 'unresolved'],
      [19, 'CLD-O19', 'unresolved'],
      [20, 'CLD-O20', 'partial'],
    ]);
    for (const record of [...after.scenarios, ...after.roles])
      expect(record.support, record.id).toBe('research');
    expect(scenario.fields[12]).toBe(oldScenario.fields[12]);
    expect(scenario.fields[19]).toBe(oldScenario.fields[19]);
  });

  it('closes all new field citations without shipping raw captions or active content', () => {
    const sourceIds = new Set(after.sources.map((item) => item.id));
    for (const id of scenario.sourceIds) expect(sourceIds.has(id), id).toBe(true);
    const cited = [
      ...Object.values(patch.fields)
        .join('\n')
        .matchAll(/\b(?:CLD-[A-Z0-9-]+|CORE-[A-Z0-9-]+|USR-[A-Z0-9-]+)\b/g),
    ].map(([id]) => id);
    for (const id of cited) expect(sourceIds.has(id), id).toBe(true);
    expect(JSON.stringify(update)).not.toMatch(/[\u2013\u2014]|<\/?(?:script|iframe|img|svg)|javascript:/iu);
    expect(JSON.stringify(update.sources)).not.toMatch(/coordinator|this child|connector|browser tool/iu);
    expect(update).not.toHaveProperty('transcript');
    expect(source).not.toHaveProperty('transcript');
    expect(update.audit.nativeCapture.path.startsWith('.local-work/')).toBe(true);
    expect(source.url.startsWith('https://')).toBe(true);
  });
});
