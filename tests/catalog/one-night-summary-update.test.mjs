import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyResearchUpdates } from '../../scripts/research-updates.mjs';
import { oneNightBaseGuide, oneNightBaseGuideEntry } from '../../src/data/guides/one-night-base-guide';
import { oneNightStarterGuideEntry } from '../../src/data/one-night-guide';
import { questionReviews } from '../../src/features/catalog/questionReviews';

const filename = 'zzz-one-night-guides-launch-2026-12-02.json';
const read = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const update = read(`research/updates/${filename}`);
const patch = update.scenarioPatches[0];
const ids = (value) =>
  String(value || '')
    .split(/[,،؛;\s:]+/)
    .filter(Boolean);

// Reconcile actual files in memory, without writing the generated catalog.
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
  const additions = readdirSync(new URL('../../research/additions/', import.meta.url))
    .filter((file) => file.endsWith('.json'))
    .sort();
  for (const file of additions) {
    const addition = read(`research/additions/${file}`);
    for (const kind of ['scenarios', 'roles', 'sources'])
      value[kind].push(...structuredClone(addition[kind]));
  }
  return value;
}

const files = readdirSync(new URL('../../research/updates/', import.meta.url))
  .filter((file) => file.endsWith('.json'))
  .sort();
const oldUpdates = files.filter((file) => file !== filename).map((file) => read(`research/updates/${file}`));
const allUpdates = files.map((file) => read(`research/updates/${file}`));
const input = baseline();
const inputBefore = structuredClone(input);
const before = applyResearchUpdates(input, oldUpdates);
const after = applyResearchUpdates(input, allUpdates);
const oldScenario = before.scenarios.find((scenario) => scenario.id === 'onuw_base_2015');
const scenario = after.scenarios.find((scenario) => scenario.id === 'onuw_base_2015');

describe('current One Night source and physical guide summary', () => {
  it('limits the real reconciliation to seven current summary fields', () => {
    expect(update.format).toBe('mafia-research-update');
    expect(update.scenarioPatches).toHaveLength(1);
    expect(patch.id).toBe('onuw_base_2015');
    expect(Object.keys(patch).sort()).toEqual(['fields', 'id', 'sourceIds']);
    expect(Object.keys(patch.fields).map(Number)).toEqual([0, 11, 13, 14, 16, 17, 18]);
    for (const [index, value] of Object.entries(patch.fields))
      expect(scenario.fields[Number(index)]).toBe(value);
    for (let index = 0; index < 20; index++)
      if (!Object.hasOwn(patch.fields, index)) expect(scenario.fields[index]).toBe(oldScenario.fields[index]);
    expect(input).toEqual(inputBefore);
  });

  it('corrects the current unread claim without altering dated failed-access records', () => {
    expect(oldScenario.fields[14]).toContain('متن اصلی هنوز قابل خواندن نبود');
    expect(scenario.fields[0]).toContain('حساب تاییدشده Bezier Games');
    expect(scenario.fields[0]).toContain('مستقیما خوانده شده‌اند');
    expect(scenario.fields[18]).toContain('شش صفحه قواعد نقش و چهار صفحه شروع');
    expect(scenario.fields.join('\n')).not.toContain('متن اصلی هنوز قابل خواندن نبود');
    for (const id of ['ONUW-S06', 'ONUW-S08', 'ONUW-S09', 'ONUW-S13', 'ONUW-S14']) {
      const oldSource = before.sources.find((source) => source.id === id);
      expect(after.sources.find((source) => source.id === id)).toEqual(oldSource);
      expect(oldSource.accessedAt).toBe('2026-11-23');
      expect(oldSource.limits).toContain('متن کامل پاسخ BGG همچنان در دسترس قرار نگرفت');
    }
  });

  it('keeps both real guides physical-only with three center cards outside the roster', () => {
    expect(oneNightStarterGuideEntry.playerCounts).toEqual([3, 4, 5]);
    expect(oneNightBaseGuideEntry.playerCounts).toEqual([3, 4, 5, 6, 7, 8, 9, 10]);
    expect(oneNightBaseGuideEntry.centerCards).toBe(3);
    expect(oneNightBaseGuideEntry).not.toHaveProperty('phases');
    expect(update.audit.physicalCardsOnly).toBe(true);
    expect(update.audit.runtimeDefinition).toBe(false);
    expect(scenario.fields[16]).toContain('سه کارت مرکز روی میز می‌مانند');
    expect(scenario.fields[16]).toContain('به‌جای بازیکن در برنامه ثبت نمی‌شوند');
    expect(scenario.fields[16]).toContain(
      'تعریف اجرایی مرکز کارت و داوری خودکار این بازی در برنامه موجود نیست',
    );
    expect(scenario.fields[16]).toContain('قبولی انتشار کامل ندارد');
    expect(scenario.support).toBe('research');
  });

  it('retains the conflicting years, deck exclusions and unknown printing', () => {
    expect(scenario.fields[14]).toContain('پاسخ مستقیم ۲۰۱۳');
    expect(scenario.fields[14]).toContain('حساب ناشر در ۲۰۲۱');
    expect(scenario.fields[14]).toContain('در نبود گرگ بین بازیکنان');
    expect(scenario.fields[14]).toContain('تعارض دارند');
    expect(scenario.fields[14]).toContain('تقدم یک چاپ بر دیگری تعیین نشده');
    expect(scenario.fields[14]).toContain('دستیار با دباغ و دستیار با همزاد');
    expect(scenario.fields[14]).toContain('حتی اگر یکی در مرکز بماند');
    expect(scenario.fields[14]).toContain('وعده چاپ بعدی شماره ویرایش فایل را ثابت نمی‌کند');
    expect(scenario.fields[1]).toContain('شماره ویرایش رسمی PDF نامعلوم');
    expect(oneNightBaseGuideEntry.excludedCombinations).toEqual([
      ['minion', 'tanner'],
      ['minion', 'doppelganger'],
    ]);
  });

  it('includes the surviving-Tanner result gap and personal copied-Tanner condition', () => {
    expect(scenario.fields[11]).toContain('هرکدام فقط با مرگ خودشان برنده می‌شوند');
    expect(scenario.fields[13]).toContain('در شاخه بدون دستیار بین بازیکنان');
    expect(scenario.fields[13]).toContain('هر دباغ مرده می‌برد و هر دباغ زنده می‌بازد');
    expect(scenario.fields[13]).toContain('بدون گرگ و بدون مرگ، روستا می‌برد');
    expect(scenario.fields[13]).toContain('با مرگ روستایی و بقای همه دباغ‌ها، کسی نمی‌برد');
    expect(scenario.fields[13]).toContain('نه مثال اختصاصی ناشر');
    expect(scenario.fields[13]).toContain('پروفایل تک‌دستیار و شرط بقای آن پیش از بازی جدا انتخاب می‌شود');
  });

  it('links the current 24-section examples without presenting teaching ballots as revotes or balance evidence', () => {
    expect(oneNightBaseGuide.sections).toHaveLength(24);
    expect(oneNightBaseGuide.sections.some((section) => section.id === 'example-two-tanners')).toBe(true);
    expect(scenario.fields[17]).toContain('۲۴ بخش');
    expect(scenario.fields[17]).toContain('دو حالت جدا');
    expect(scenario.fields[17]).toContain('نه رأی‌گیری دوباره در یک بازی');
    expect(scenario.fields[17]).toContain('جدول پیشنهادی ناشر یا شاهد تعادل نیستند');
    expect(update.audit.guidePaths).toEqual([
      'src/data/one-night-guide.ts',
      'src/data/guides/one-night-base-guide.ts',
    ]);
  });

  it('preserves every source object and all twenty-one scenario source IDs', () => {
    expect(update.sources).toEqual([]);
    expect(after.sources).toEqual(before.sources);
    expect(patch.sourceIds).toEqual(oldScenario.sourceIds);
    expect(patch.sourceIds).toHaveLength(21);
    expect(update.audit.preservedPriorSourceIds).toEqual(oldScenario.sourceIds);
    expect(scenario.sourceIds).toEqual(oldScenario.sourceIds);
    const sourceIds = new Set(after.sources.map((source) => source.id));
    for (const id of scenario.sourceIds) expect(sourceIds.has(id), id).toBe(true);
    const references = [
      ...Object.values(patch.fields)
        .join('\n')
        .matchAll(/\b(?:ONUW-S\d{2}|C\d{2})\b/g),
    ].map(([id]) => id);
    for (const id of references) expect(sourceIds.has(id), id).toBe(true);
  });

  it('changes no other scenario, role, original question, alias or support state', () => {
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
    expect(questionReviews.find((question) => question.number === 158).verificationState).toBe(
      'version-dependent',
    );
    expect(questionReviews.find((question) => question.number === 160).verificationState).toBe('unresolved');
    expect(scenario.fields[19]).toBe(oldScenario.fields[19]);
    for (const record of [...after.scenarios, ...after.roles]) expect(record.support).toBe('research');
  });
});
