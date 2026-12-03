import { describe, expect, it } from 'vitest';
import coreRules from '../../research/updates/core-rules-2026-11-23.json';
import update from '../../research/updates/zzz-rofagha-capo-2026-12-02.json';
import { research } from '../../src/features/catalog/research';
import { questionReviews } from '../../src/features/catalog/questionReviews';

const capo = research.scenarios.find((scenario) => scenario.id === 'fa_capo')!;
const patch = update.scenarioPatches[0];
const oldPatch = coreRules.scenarioPatches.find((scenario) => scenario.id === 'fa_capo')!;
const pdfId = 'P5-CAPO-ROFAGHA-PDF';
const videoId = 'P5-CAPO-ROFAGHA-VIDEO';
const announcementId = 'P5-CAPO-ROFAGHA-ANNOUNCEMENT';

describe('current Capo summary reconciliation', () => {
  it('applies the real update to the generated current summary', () => {
    expect(update.format).toBe('mafia-research-update');
    expect(update.scenarioPatches).toHaveLength(1);
    expect(patch.id).toBe('fa_capo');
    expect(capo.creator).toBe(patch.creator);
    for (const [index, value] of Object.entries(patch.fields)) {
      expect(capo.fields[Number(index)], `fa_capo:${index}`).toBe(value);
    }
    expect(capo.fields).toHaveLength(20);
    expect(capo.fields[0]).toContain('همه ۱۲ صفحه');
    expect(capo.fields[18]).toContain('۰۰:۲۵ تا ۰۳:۲۰');
    expect(capo.fields.join('\n')).not.toMatch(/محتوای آن خوانده نشد|PDF خوانده نشده|فقط در روایت وایت‌شو/);
  });

  it('shows the sourced Rofagha ten-player roster and known investigation exceptions', () => {
    for (const role of ['دن', 'ساحره', 'جلاد', 'آهنگر', 'کارآگاه', 'عطار', 'وارث', 'مظنون']) {
      expect(capo.fields[2], role).toContain(role);
    }
    expect(capo.fields[2]).toContain('دو شهروند ساده');
    expect(capo.fields[3]).toContain('دن را شهروند و مظنون را مافیا می‌بیند');
    expect(capo.fields[3]).toContain('اگر ساحره کارآگاه را بزند');
    expect(capo.fields[3]).toContain('خبرچین و کدخدا در این فایل شرح داده نشده‌اند');
    expect(capo.fields[14]).toContain('مظنون در این فایل شهروند با استعلام مافیایی است');
  });

  it('keeps the target-only antidote vote and both recipient-presence guards', () => {
    expect(capo.fields[9]).toContain('فقط فرد مسموم از رأی و مخرج حذف می‌شود');
    expect(capo.fields[9]).toContain('گردکردن تعداد فرد');
    expect(capo.fields[11]).toContain('اگر گیرنده هنوز در بازی باشد، صبح بعد فقط ورود زهر');
    expect(capo.fields[11]).toContain('اگر تا آغاز شب بعد بماند، معرفی و رأی پادزهر');
    expect(capo.fields[11]).toContain('پس از رأی موافقِ دارای نصاب');
    expect(capo.fields[11]).toContain('شاخه رأی زیر نصاب با عطار زنده مشخص نیست');
    expect(capo.fields[11]).toContain('با نبود عطار همان رأی مبناست');
    expect(capo.fields[11]).not.toContain('رأی مخفی');
  });

  it('records use-history exceptions without claiming a complete effect order', () => {
    expect(capo.fields[11]).toContain('نجات شخصی تحمیلی ساحره سهم شخصی آهنگر را مصرف نمی‌کند');
    expect(capo.fields[11]).toContain('مصرف‌های نقش ارثی وارث از نو شروع نمی‌شوند');
    expect(capo.fields[13]).toContain('وارث با انتخاب مافیا از همان شب میرا می‌شود');
    expect(capo.fields[6]).toContain('ترتیب کامل بیداری شب رفقا');
    expect(capo.fields[6]).toContain('تعیین نشده است');
    expect(capo.fields[7]).toContain('ترتیب کامل شات، زهر، حفاظت، بازتاب، تبدیل و وراثت روشن نیست');
  });

  it('scopes self-trust and gun rules to day one while leaving unresolved ballots and wins visible', () => {
    expect(capo.fields[8]).toContain('روز اول');
    expect(capo.fields[8]).toContain('رأی اعتماد به خود ممنوع است');
    expect(capo.fields[13]).toContain('حداکثر یک تیر هوایی');
    expect(capo.fields[13]).toContain('تکلیف تیر باقی‌مانده پس از خروج با تیر اول روشن نیست');
    expect(capo.fields[14]).toContain('رأی خروج عادی، تساوی اعتماد و جانشینی معتمد');
    expect(capo.fields[12]).toContain('شرایط کامل برد رفقا');
    expect(capo.fields[12]).toContain('تعیین نشده‌اند');
  });

  it('keeps Don, Filmnet, White Show and Telegram-byte boundaries explicit', () => {
    for (const profile of ['آموزش دن ۲۰۲۴', 'روایت برنامه در ۲۰۲۵', 'شرح وایت‌شو']) {
      expect(capo.fields[1], profile).toContain(profile);
    }
    expect(capo.fields[1]).toContain('بایت پیوست تلگرام با فایل Drive مقایسه نشده');
    expect(capo.fields[2]).toContain('این فایل ترکیب پانزده‌نفره آن‌ها را تعیین نمی‌کند');
    expect(capo.fields[18]).toContain('زیرنویس خودکار با صدا تطبیق مستقل نشده');
    expect(capo.fields[18]).toContain('بازی کامل بررسی نشده است');
  });

  it('retains every prior Capo source ID and the dated historical unread record', () => {
    expect(capo.sourceIds).toEqual(patch.sourceIds);
    for (const id of oldPatch.sourceIds) expect(capo.sourceIds, id).toContain(id);
    for (const id of [pdfId, videoId, announcementId]) expect(capo.sourceIds).toContain(id);
    const historical = coreRules.sources.find((source) => source.id === 'CORE-ROFAGHA-CAPO-PDF')!;
    expect(research.sources.find((source) => source.id === historical.id)).toEqual(historical);
    expect(historical.accessedAt).toBe('2026-11-23');
    expect(historical.limits).toContain('محتوای PDF خوانده نشده');
    const sourceIds = research.sources.map((source) => source.id);
    expect(new Set(sourceIds).size).toBe(sourceIds.length);
    for (const id of capo.sourceIds) expect(sourceIds, id).toContain(id);
  });

  it('publishes neutral source scope and the exact reviewed file pin', () => {
    expect(research.sources.find((source) => source.id === pdfId)).toMatchObject({
      url: 'https://drive.google.com/file/d/1STX_BsQ13P-Fbr2qS0K0n8pqNdGDepDm/view',
      accessedAt: '2026-12-02',
      artifactSha256: '1dab1815f0523574ef219e5edf3a8127244dc30d7c3da4222d940f3d98330b10',
      artifactBytes: 1_633_096,
    });
    expect(JSON.stringify(update.sources)).not.toMatch(/coordinator|this child|connector|browser tool/i);
    expect(update.sources.map((source) => source.id)).toEqual([pdfId, videoId, announcementId]);
    for (const source of update.sources)
      expect(research.sources.find((s) => s.id === source.id)).toEqual(source);
  });

  it('changes no roles, questions, aliases or execution-support classification', () => {
    expect(update.rolePatches).toEqual([]);
    expect(update.questions).toEqual([]);
    expect(update).not.toHaveProperty('retireScenarios');
    expect(research.scenarios).toHaveLength(30);
    expect(research.roles).toHaveLength(202);
    expect(research.questions).toHaveLength(177);
    expect(questionReviews).toHaveLength(178);
    expect(questionReviews.map((question) => question.number).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 178 }, (_, index) => index + 1),
    );
    for (const record of [...research.scenarios, ...research.roles]) {
      expect(record.support, record.id).toBe('research');
    }
    expect(capo.fields[16]).toContain('اجرای خودکار این نسخه تایید نشده');
    expect(capo.fields[19]).toBe('اجرا نشده');
  });
});
