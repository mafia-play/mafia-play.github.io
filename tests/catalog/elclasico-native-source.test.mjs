import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { projectScenarios } from '../../src/features/catalog/builtins';

const read = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const catalog = read('src/data/research.generated.json');
const update = read('research/updates/zzzzzz-elclasico-native-2026-12-14.json');
const receipt = read('research/verification/el-clasico-primary-2026-12-14.json');
const nativeId = 'ELCLASICO-FILMDIDI-NATIVE-20261214';
const announcementId = 'ELCLASICO-NAMAVA-ANNOUNCEMENT-20261214';
const role = (id) => catalog.roles.find((entry) => entry.id === id);
const comparison = (id) => update.audit.roleComparisons.find((entry) => entry.id === id);

describe('source-scoped El Clasico caption findings', () => {
  it('separates the rebroadcast reading from publisher identity and unperformed audio/card checks', () => {
    const native = catalog.sources.find((entry) => entry.id === nativeId);
    const announcement = catalog.sources.find((entry) => entry.id === announcementId);
    expect(native).toMatchObject({
      url: 'https://www.youtube.com/watch?v=7HFYGsqo5GQ',
      accessedAt: '2026-12-14',
      artifactBytes: 17203,
      artifactTimestampedRows: 124,
      artifactSha256: 'bf0952dcb2a0ac9b1144352aa0432b1860de2bc40805df61c4ee4fd691b4d526',
    });
    expect(announcement).toMatchObject({
      url: 'https://t.me/s/namava_ir/9848',
      artifactBytes: 10960,
      artifactSha256: 'e393edb755239ed27d6f1ebfdb8d8e9a57cefc9d0d6a99babdce3f4d73aaa6dc',
    });
    expect(update.audit).toMatchObject({
      freshInSessionBrowserAccess: true,
      audioVerified: false,
      completeVideoWatched: false,
      nativeCapture: { timestampRows: 124, firstTimestamp: '0:05', lastTimestamp: '11:54' },
    });
    expect(receipt.publisherAnnouncement.identityLimits).toContain('Does not make Filmdidi the publisher');
    expect(native.relationship).toContain('یکسانی فایل را اثبات نمی‌کند');
    expect(announcement.limits).toContain('به شناسه یوتیوب 7HFYGsqo5GQ لینک نمی‌دهد');
    expect(catalog.sources.find((entry) => entry.id === 'EXT-ELCLASICO-NAMAVA')).toMatchObject({
      url: 'https://t.me/s/namava_ir/9845',
      accessedAt: '2026-11-23',
    });
  });

  it('retains the two opposite Doctor opening sequences as attributed editions', () => {
    expect(comparison('R150').locators).toContain('05:27-05:54');
    expect(comparison('R150').fieldsEn['1']).toContain('self night 2 and self night 3 allowed');
    expect(comparison('R150').fieldsEn['1']).toContain('RoundGangs grants two self-saves and forbids');
    const uses = role('R150').fields[1];
    expect(uses).toContain('شرح RoundGangs');
    expect(uses).toContain('خودنجات شب دوم را مانع خودنجات شب سوم');
    expect(uses).toContain('نجات دیگری در شب اول، خودنجات شب دوم و مجازبودن خودنجات شب سوم');
    expect(role('R150').fields[3]).toContain('همه شلیک‌های همان شب');
    expect(role('R150').fields[3]).toContain('استنتاج نمی‌شود');
  });

  it('keeps Churchill shot/slaughter, prediction and first-night vest distinct from the secondary rest night', () => {
    expect(comparison('R156').locators).toContain('04:23-05:17');
    expect(role('R156').fields[0]).toContain('استراحت شب دوم');
    expect(role('R156').fields[0]).toContain('جلیقه شب اول در برابر تیر سیاه');
    expect(role('R156').fields[1]).toContain('حق شلیک به فرد پیش‌بینی‌شده ندارد');
    expect(role('R156').fields[1]).toContain('سلاخی یا جمع‌کردن رای علیه او مجاز');
    expect(role('R156').fields[4]).toContain('قرارداد دست‌دادن شرح RoundGangs به این بند تحمیل نمی‌شود');
  });

  it('records White-target blocking, the Martinez exception and Chaplin identity protection without extra immunity', () => {
    expect(role('R148').fields[2]).toContain('انتخاب یک نفر از تیم سفید');
    expect(role('R148').fields[6]).toContain('حتی با بسته‌شدن شلیک');
    expect(role('R148').fields[6]).toContain('امکان حدس نقش دارد');
    expect(role('R154').fields[3]).toContain('هم خرید بلانکو و هم تغییر هویت یا DNA');
    expect(role('R154').fields[6]).toContain('در برابر خرید و تغییر هویت');
    expect(role('R154').fields[6]).not.toMatch(/مصونیت شات|نجات از شلیک/);
    expect(comparison('R154').locators).toContain('09:33-09:54');
  });

  it('does not restrict the lesson vote-exit cards to ordinary Town or silently verify the General name', () => {
    expect(role('R155').fields[3]).toContain('همه بازیکنان خارج‌شده با رای');
    expect(role('R155').fields[3]).toContain('کارت برای حذف شب یا تفنگ روز را ثابت نمی‌کند');
    expect(role('R153').fields[6]).toContain('نام بناپارت در این کپشن گفته نشده');
    expect(role('R153').fields[0]).toContain('آغاز دقیق این قدرت');
    expect(role('R153').fields[1]).toContain('تایید یا رد قانون نسخه ثانویه نیست');
  });

  it('limits reconciliation to the named fields without promoting research into a playable definition', () => {
    expect(update.rolePatches.map((entry) => entry.id)).toEqual([
      'R148',
      'R150',
      'R153',
      'R154',
      'R155',
      'R156',
    ]);
    expect(update.scenarioPatches).toHaveLength(1);
    expect(Object.keys(update.scenarioPatches[0].fields).map(Number)).toEqual([0, 1, 2, 10, 12, 13, 14, 18]);
    expect(update.questions).toBeUndefined();
    expect(update.retireScenarios).toBeUndefined();
    expect(catalog.scenarios).toHaveLength(30);
    expect(catalog.roles).toHaveLength(202);
    expect(catalog.sources).toHaveLength(213);
    expect(projectScenarios.map((scenario) => scenario.id)).toEqual(
      expect.arrayContaining([
        'plotkin-werewolf-base',
        'looney-werewolf-base',
        'mafia-persian-russian-base',
        'mafia-play-classic10',
        'mafia-play-jester6-night',
        'mafia-play-jester6-any-vote',
        'mafia-play-dadestan10',
      ]),
    );
    expect(projectScenarios.some((entry) => /elclasico|el.classico/i.test(entry.id))).toBe(false);
    expect(catalog.scenarios.find((entry) => entry.id === 'fa_elclasico').support).toBe('research');
    expect(receipt.profileReady).toBe(false);
    for (const patch of update.rolePatches) {
      expect(
        Object.keys(patch).every((key) => ['id', 'fields', 'sourceIds', 'description'].includes(key)),
      ).toBe(true);
      expect(patch.sourceIds).not.toContain('PROJECT-ART-20261123');
      expect(role(patch.id).sourceIds).toContain('PROJECT-ART-20261123');
      expect(role(patch.id).support).toBe('research');
    }
  });
});
