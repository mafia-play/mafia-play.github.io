import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyResearchUpdates, displayPunctuation } from '../../scripts/research-updates.mjs';
import { questionReviews } from '../../src/features/catalog/questionReviews';

const filename = 'zzz-rofagha-representative-native-2026-12-02.json';
const sourceId = 'REP-ROFAGHA-NATIVE-20261202';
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
    .filter((name) => name.endsWith('.json'))
    .sort()) {
    const addition = read(`research/additions/${file}`);
    for (const kind of ['scenarios', 'roles', 'sources'])
      value[kind].push(...structuredClone(addition[kind]));
  }
  // The generator appends this unchanged project source after reconciliation.
  // Retain it so preservation covers every source, including later additions.
  value.sources.push(
    structuredClone(published.sources.find((source) => source.id === 'PROJECT-ART-20261123')),
  );
  return value;
}

const files = readdirSync(new URL('../../research/updates/', import.meta.url))
  // Compare this historical update before later patches depend on its source.
  .filter((file) => file.endsWith('.json') && file <= filename)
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
const oldScenario = before.scenarios.find((scenario) => scenario.id === 'fa_representative');
const scenario = after.scenarios.find((scenario) => scenario.id === 'fa_representative');
const source = after.sources.find((item) => item.id === sourceId);

describe('separate Rofagha Representative native-caption profile', () => {
  it('reconciles only the ten reviewed current scenario fields without mutating inputs', () => {
    expect(update.format).toBe('mafia-research-update');
    expect(update.version).toBe(1);
    expect(update.scenarioPatches).toHaveLength(1);
    expect(patch.id).toBe('fa_representative');
    expect(Object.keys(patch).sort()).toEqual(['fields', 'id', 'sourceIds']);
    expect(Object.keys(patch.fields).map(Number)).toEqual([0, 1, 2, 5, 8, 9, 10, 11, 14, 18]);
    for (const [index, value] of Object.entries(patch.fields))
      expect(scenario.fields[Number(index)]).toBe(value);
    for (let index = 0; index < 20; index++)
      if (!Object.hasOwn(patch.fields, index)) expect(scenario.fields[index]).toBe(oldScenario.fields[index]);
    for (const key of ['id', 'recordType', 'name', 'creator', 'url', 'support'])
      expect(scenario[key]).toBe(oldScenario[key]);
    expect(input).toEqual(inputBefore);
  });

  it('adds one exact source while preserving all prior source identities, objects and access history', () => {
    expect(update.sources).toHaveLength(1);
    expect(after.sources).toHaveLength(before.sources.length + update.sources.length);
    expect(source).toEqual(update.sources[0]);
    expect(new Set(before.sources.map((item) => item.id)).size).toBe(before.sources.length);
    expect(new Set(after.sources.map((item) => item.id)).size).toBe(after.sources.length);
    expect(after.sources.filter((item) => item.id !== sourceId)).toEqual(before.sources);
    for (const prior of before.sources)
      expect(
        published.sources.find((item) => item.id === prior.id),
        prior.id,
      ).toEqual(displayPunctuation(prior));
    expect(update.audit.preservedPriorSourceIds).toEqual(oldScenario.sourceIds);
    expect(scenario.sourceIds).toEqual([...oldScenario.sourceIds, sourceId]);
    for (const id of oldScenario.sourceIds) {
      const prior = before.sources.find((item) => item.id === id);
      expect(prior, id).toBeDefined();
      expect(
        after.sources.find((item) => item.id === id),
        id,
      ).toEqual(prior);
    }
    expect(oldScenario.fields[0]).toContain('ویدیو فقط در حد توضیحات خوانده شد');
    expect(oldScenario.fields[18]).toContain('متن ویدیو یا PDF هنوز استخراج نشده');
    expect(scenario.fields[0]).toContain('متن کامل زیرنویس خودکار فارسی');
    expect(scenario.fields[18]).not.toContain('متن ویدیو یا PDF هنوز استخراج نشده');
  });

  it('pins the caption artifact and distinguishes publication, reading and audio verification', () => {
    expect(update.audit.nativeCapture).toEqual({
      path: '.local-work/sources/representative-2026-12-02/rofagha-representative-native.txt',
      bytes: 15_585,
      sha256: '4d9f9089afa871d97b144310239c1fa0e767bfebf72f3fc37999c248fda57cad',
      timestampedRows: 124,
      firstTimestamp: '0:00',
      lastTimestamp: '14:46',
      videoId: 'g8Y5AaqvAIc',
      language: 'fa',
      captions: 'auto-generated',
      fullCaptionTextRead: true,
      audioVerified: false,
    });
    expect(source).toMatchObject({
      id: sourceId,
      url: 'https://www.youtube.com/watch?v=g8Y5AaqvAIc',
      sourceDate: '2024-05-12',
      accessedAt: '2026-12-02',
      artifactSha256: '4d9f9089afa871d97b144310239c1fa0e767bfebf72f3fc37999c248fda57cad',
      artifactBytes: 15_585,
      artifactTimestampedRows: 124,
    });
    expect(source.access).toContain('00:00 تا 14:46');
    expect(source.access).toContain('14:52');
    expect(source.limits).toContain('صدا مستقلا بررسی نشده');
    expect(source.limits).toContain('00:37-00:56');
    expect(scenario.fields[1]).toContain('هنوز در حال تکمیل');
    expect(scenario.fields[1]).toContain('شماره ویرایش تغییرناپذیر قواعد نیستند');
  });

  it('keeps the advertised updated PDF unread rather than treating metadata as rule access', () => {
    expect(update.audit.unreadAttachment).toEqual({
      url: 'https://t.me/Rofagha_Kanal/228',
      visibleDate: '2024-05-15',
      advertisedSize: '3.2 MB',
      edited: true,
      bytesRetrieved: false,
      pagesRead: false,
    });
    expect(update.audit.unreadAttachment).not.toHaveProperty('sha256');
    expect(source.limits).toContain('بایت PDF دریافت و هیچ صفحه آن خوانده نشد');
    expect(scenario.fields[14]).toContain('سند خواندن PDF یا حل این اختلاف‌ها نیست');
    expect(update.sources[0].url).not.toContain('drive.google.com');
  });

  it('records the exact ten-card source roster without importing the twelve-player NATO or Soldier', () => {
    const roster = update.audit.profileRoster;
    expect(Object.fromEntries(roster.map((role) => [role.role, role.count]))).toEqual({
      don: 1,
      rebel: 1,
      hacker: 1,
      doctor: 1,
      'mine-layer': 1,
      lawyer: 1,
      guide: 1,
      guardian: 1,
      citizen: 2,
    });
    expect(roster.reduce((sum, role) => sum + role.count, 0)).toBe(10);
    expect(roster.filter((role) => role.side === 'mafia').map((role) => role.role)).toEqual([
      'don',
      'rebel',
      'hacker',
    ]);
    expect(roster.filter((role) => role.side === 'town').reduce((sum, role) => sum + role.count, 0)).toBe(7);
    expect(scenario.fields[2]).toContain('01:14-01:31');
    expect(scenario.fields[2]).toContain('ناتو و سرباز کارت جداگانه این دک نیستند');
    expect(scenario.fields[2]).toContain('به همین ده‌نفره تعمیم داده نمی‌شوند');
  });

  it('distinguishes the team NATO opportunity from the Don-only neutral shot', () => {
    expect(scenario.fields[10]).toContain('یک فرصت مشترک کل تیم');
    expect(scenario.fields[10]).toContain('با خروج دن از بین نمی‌رود');
    expect(scenario.fields[10]).toContain('یاغی یا هکر هم می‌توانند');
    expect(scenario.fields[10]).toContain('شات خنثیِ دن یک فرصت شخصی');
    expect(scenario.fields[10]).toContain('شرط حدس غلط');
    expect(scenario.fields[14]).toContain('به معنای همان نقش مستقل دک دوازده‌نفره نیست');
    expect(after.roles.find((role) => role.id === 'R061')).toEqual(
      before.roles.find((role) => role.id === 'R061'),
    );
  });

  it('retains the one-versus-two Doctor conflict without rewriting a different role edition', () => {
    expect(scenario.fields[10]).toContain('هر شب یک نجات');
    expect(scenario.fields[10]).toContain('فقط یک خودنجات');
    expect(scenario.fields[10]).toContain('با دو خودنجاتِ رکورد پزشک در شرح مافیا پرشین متفاوت');
    const priorDoctor = before.roles.find((role) => role.id === 'R062');
    expect(priorDoctor.fields[1]).toContain('خود دوبار');
    expect(after.roles.find((role) => role.id === 'R062')).toEqual(priorDoctor);
    expect(after.roles.find((role) => role.id === 'R029')).toEqual(
      before.roles.find((role) => role.id === 'R029'),
    );
  });

  it('keeps the Hacker ordered action path distinct from a symmetric or universal block', () => {
    expect(scenario.fields[11]).toContain('اکشن شهروند X روی شهروند Y');
    expect(scenario.fields[11]).toContain('نه همه اکشن‌های هر دو نفر');
    expect(scenario.fields[11]).toContain('مثال‌ها نجات و زره‌اند');
    expect(scenario.fields[11]).toContain('شات تیم، چندهدفه');
    expect(after.roles.find((role) => role.id === 'R060')).toEqual(
      before.roles.find((role) => role.id === 'R060'),
    );
  });

  it('preserves the unsaved Mafia-hit mine trigger and delayed two-person exit', () => {
    const value = scenario.fields[11];
    expect(value).toContain('مینِ نصب‌شده شب اول');
    expect(value).toContain('با حمله مافیا و نجات‌ندادن پزشک فعال می‌شود');
    expect(value).toContain('پایان همان شب دن، یا در نبود او یاغی، فدایی را تعیین می‌کند');
    expect(value).toContain('هدف مین و فدایی روز بعد با هم خارج می‌شوند');
    expect(value).toContain('شات خنثی دن مین را فعال نمی‌کند');
    expect(value).toContain('مصرف و ادامه مین پس از آن روشن نیست');
    expect(value).toContain('جانشین در نبود دن و یاغی');
    expect(scenario.fields[14]).toContain('جلوگیری از فعال‌شدن مین با نجات پزشک');
    const priorMine = before.roles.find((role) => role.id === 'R064');
    expect(priorMine.fields[3]).toContain('نجات مانع تلفات مافیا نیست');
    expect(after.roles.find((role) => role.id === 'R064')).toEqual(priorMine);
  });

  it('limits Guide information and Guardian protection to the described source conditions', () => {
    expect(scenario.fields[11]).toContain('گیرنده شهروند امکان استعلام');
    expect(scenario.fields[11]).toContain('دن منفی و یاغی/هکر مثبت');
    expect(scenario.fields[11]).toContain('هویت راهنما به همان فرد گفته می‌شود');
    expect(scenario.fields[11]).toContain('در همان حالت ناتویی راهنما منع شده');
    expect(scenario.fields[11]).toContain('یاغی پس از خروج دن یا هکر ترور می‌شود');
    expect(scenario.fields[11]).toContain('محافظ و گیرنده زره او از این ترور در امان‌اند');
    expect(scenario.fields[11]).toContain('زمان دقیق زره');
  });

  it('keeps election order, hidden betrayal and defense speech without importing a final ballot policy', () => {
    expect(scenario.fields[8]).toContain('ابتدای صحبت به انتها');
    expect(scenario.fields[8]).toContain('در جهت برگشت');
    expect(scenario.fields[8]).toContain('هر بار بیشترین رای');
    expect(scenario.fields[8]).toContain('پیش از اعلان هدف‌ها و بدون دانستن آن‌ها');
    expect(scenario.fields[8]).toContain('یک رای');
    expect(scenario.fields[8]).toContain('اضافه یا از آن کم');
    expect(scenario.fields[8]).toContain('کاور بدهند و سپس خود دفاع کنند');
    expect(scenario.fields[8]).toContain('مجوز رد کردن کل رای‌گیری تلقی نمی‌شود');
    expect(scenario.fields[9]).toContain('عدد یا مخرج آن را نمی‌دهد');
    expect(scenario.fields[9]).toContain('تساوی، خودرای، هدف مشترک، کف رای خیانت');
    expect(scenario.fields[9]).toContain('متعلق به شرح مافیا پرشین');
    expect(scenario.fields[9]).toContain('از درس رفقا نتیجه نمی‌شود');
  });

  it('preserves every other scenario, role, questionnaire answer and support state', () => {
    expect(update.rolePatches).toEqual([]);
    expect(update.questions).toEqual([]);
    expect(update.searchLog).toEqual([]);
    expect(update).not.toHaveProperty('retireScenarios');
    expect(after.roles).toEqual(before.roles);
    expect(after.questions).toEqual(before.questions);
    expect(after.scenarioAliases).toEqual(before.scenarioAliases);
    expect(after.researchSearchLog).toEqual(before.researchSearchLog);
    expect(after.scenarios.filter((item) => item.id !== scenario.id)).toEqual(
      before.scenarios.filter((item) => item.id !== scenario.id),
    );
    expect(after.scenarios).toHaveLength(30);
    expect(after.roles).toHaveLength(202);
    expect(after.questions).toHaveLength(177);
    expect(questionReviews).toHaveLength(178);
    expect(
      questionReviews
        .filter((question) => question.number >= 76 && question.number <= 83)
        .map((question) => [question.number, question.verificationState]),
    ).toEqual([
      [76, 'version-dependent'],
      [77, 'partial'],
      [78, 'partial'],
      [79, 'version-dependent'],
      [80, 'partial'],
      [81, 'partial'],
      [82, 'partial'],
      [83, 'partial'],
    ]);
    for (const record of [...after.scenarios, ...after.roles]) expect(record.support).toBe('research');
    expect(scenario.fields[16]).toBe(oldScenario.fields[16]);
    expect(scenario.fields[19]).toBe('اجرا نشده');
    expect(scenario.fields[18]).toContain('سناریوی کامل قابل شروع یا اجرای خودکار نیست');
    expect(update).not.toHaveProperty('phases');
    expect(update).not.toHaveProperty('winRules');
  });

  it('closes current citations over sources without adding active content or private material', () => {
    const sourceIds = new Set(after.sources.map((item) => item.id));
    for (const id of scenario.sourceIds) expect(sourceIds.has(id), id).toBe(true);
    const cited = [
      ...Object.values(patch.fields)
        .join('\n')
        .matchAll(/\b(?:REP-[A-Z0-9-]+|CORE-[A-Z0-9-]+|S\d\d[a-z]?)\b/g),
    ].map(([id]) => id);
    for (const id of cited) expect(sourceIds.has(id), id).toBe(true);
    expect(JSON.stringify(update)).not.toMatch(/[\u2013\u2014]|<\/?(?:script|iframe|img|svg)|javascript:/iu);
    expect(JSON.stringify(update.sources)).not.toMatch(/coordinator|this child|connector|browser tool/iu);
    expect(update.audit.nativeCapture.path.startsWith('.local-work/')).toBe(true);
    expect(source.url.startsWith('https://')).toBe(true);
  });
});
