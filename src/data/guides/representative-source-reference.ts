import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const pdfUrl = 'https://t.me/Rofagha_Kanal/228';
const lessonUrl = 'https://www.youtube.com/watch?v=g8Y5AaqvAIc';
const playedUrl = 'https://www.youtube.com/watch?v=sk8iTtAdmPM';
const donUrl = 'https://www.youtube.com/watch?v=Sxw8r0VFv_M';
const pdfSha256 = '09e2e3bdbe00e96c8cd7959ab69f7d3cc97b6a94546ef438b3ebd219b3a99dfe';
const replyUrl = (id: string) => `${lessonUrl}&lc=${id}`;

export const representativeSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'RREF-01',
    title: 'Rofagha: actual Representative rolebook from publisher post 228',
    url: pdfUrl,
    locator: `Public attachment downloaded in the in-session browser December 30, 2026; all 15 rendered pages visually read by the author and a separate source reviewer, who also checked the original 20-section/eight-case reference before its played-source follow-up. Cover p. 1 credits preparation for Rofagha and scenario design to Don Club. File has 3,313,894 bytes and SHA-256 ${pdfSha256}. The edited post displays May 15, 2024; neither that date nor PDF metadata establishes a numbered rules edition. Pages 12 and 14 are image-only dividers. No complete ordinary-ballot, effect-order or victory table is supplied.`,
    accessedAt: null,
  },
  {
    id: 'RREF-02',
    title: 'Pinned Rofagha PDF: Boss and betrayal authority',
    url: pdfUrl,
    locator:
      'Page 3: Mafia leadership, final shot direction, negative inquiry and no betrayal on Boss own Representative position.',
    accessedAt: null,
  },
  {
    id: 'RREF-03',
    title: 'Pinned Rofagha PDF: Rebel activation and deadline',
    url: pdfUrl,
    locator:
      'Page 4: second Mafia rank, activation after Boss or Hacker leaves, action before first ballot and Guardian/prior-night-protected exceptions.',
    accessedAt: null,
  },
  {
    id: 'RREF-04',
    title: 'Pinned Rofagha PDF: directed silent Hacker',
    url: pdfUrl,
    locator:
      'Page 5: each-night block of a Town actor action toward another Town player; no disabled-action notice to that actor.',
    accessedAt: null,
  },
  {
    id: 'RREF-05',
    title: 'Pinned Rofagha PDF: mine, sacrifice and private night deaths',
    url: pdfUrl,
    locator:
      'Page 6: one night placement; ordinary Mafia shot excluding the neutral shot triggers the mine; Mafia chooses an additional sacrifice; next-day two-victim announcement has no specified order or role disclosure. Doctor rescue does not prevent mine activation. The page does not restrict placement to the first night or settle every Doctor damage-priority case.',
    accessedAt: null,
  },
  {
    id: 'RREF-06',
    title: 'Pinned Rofagha PDF: Guide recipient and repetition',
    url: pdfUrl,
    locator:
      'Page 7: one recipient each night may obtain one inquiry; selecting Mafia exposes Guide to Mafia; the same recipient cannot be guided on consecutive nights.',
    accessedAt: null,
  },
  {
    id: 'RREF-07',
    title: 'Pinned Rofagha PDF: Lawyer and two death branches',
    url: pdfUrl,
    locator:
      'Page 8: prior-night ward who reaches the required defense votes stays out of defense; a shot ward permits another selection next night; Lawyer departure preserves registered protection only through the following day. No separate forced-Representative-entry contract or complete use-cost rule is printed.',
    accessedAt: null,
  },
  {
    id: 'RREF-08',
    title: 'Pinned Rofagha PDF: Guardian excludes self and permits repeated other recipients',
    url: pdfUrl,
    locator:
      'Page 9, with p. 4: Guardian always resists Rebel personally, selects one other player each night, may repeat that other recipient, and makes Rebel leave alone when targeting Guardian or the prior-night protected recipient.',
    accessedAt: null,
  },
  {
    id: 'RREF-09',
    title: 'Pinned Rofagha PDF: Doctor and ordinary Town',
    url: pdfUrl,
    locator:
      'Page 10 gives one Mafia-shot rescue each night and two self-saves in the game. Page 11 names two ordinary Town with no special ability. It does not establish self-save charging, repeated rescues or every failed-save case.',
    accessedAt: null,
  },
  {
    id: 'RREF-10',
    title: 'Pinned Rofagha PDF: first-day elections and defense',
    url: pdfUrl,
    locator:
      'Pages 12-13: day-one two-Representative procedure, forward then reverse public choices, highest tally, midday pause, named targets and defense. Exit refers to a required minimum including betrayal, without a numeric formula, general tie rule or full voter-rights contract.',
    accessedAt: null,
  },
  {
    id: 'RREF-11',
    title: 'Pinned Rofagha PDF: betrayal timing and disclosure',
    url: pdfUrl,
    locator:
      'Pages 14-15, with p. 3: team consultation chooses plus or minus one for one Representative target during midday, before targets are known; moderator announces betrayal publicly after voting. No negative floor or same-target double-Representative formula is stated.',
    accessedAt: null,
  },
  {
    id: 'RREF-12',
    title: 'Rofagha: earlier ten-player teaching, kept separate from the PDF',
    url: lessonUrl,
    locator:
      'Published May 12, 2024; preserved native Persian automatic captions originally captured December 2, 2026 and all 124 rows reread locally December 30, 2026, 00:00-14:46. File has 15,585 bytes, SHA-256 4d9f9089afa871d97b144310239c1fa0e767bfebf72f3fc37999c248fda57cad. Roster 01:14-01:31; personal Boss neutral shot and shared NATO 02:12-03:01; one Doctor self-save 06:11-06:24; first-night mine 06:37-07:37. These are earlier caption clauses, not an independent audio check or a fresh retrieval.',
    accessedAt: null,
  },
  {
    id: 'RREF-13',
    title: 'Rofagha channel reply: Doctor suppresses the mine in that reply variant',
    url: replyUrl('UgwcWpRWZ-_InFDy7oV4AaABAg.A3RSuvJ46HdA3Rv6Vsj-N_'),
    locator:
      'Actual displayed @Mafia.Rofagha reply captured December 29, 2026 and reread locally December 30. It gives Doctor priority, no mine activation that night, and later activation after an unsaved shot. This differs from pinned PDF p. 6; relative comment age does not establish amendment order.',
    accessedAt: null,
  },
  {
    id: 'RREF-14',
    title: 'Rofagha channel reply: neutral shot still permits Doctor rescue',
    url: replyUrl('Ugw_KTo2Tfhk5LBUQnN4AaABAg.A3SHpXi25EUA3X2v4gDEtG'),
    locator:
      'Actual displayed parent and @Mafia.Rofagha reply captured December 29, 2026 and reread locally December 30: the neutral shot neutralizes the mine, while Doctor can prevent the shot from killing that target. Saved-shot charging/refund and the later mine state are not supplied.',
    accessedAt: null,
  },
  {
    id: 'RREF-15',
    title: 'Rofagha channel reply: mine before Mafia automatically neutralizes',
    url: replyUrl('UgxCZiWHiPnuyZwxtuR4AaABAg.A6MkZF8YBP5A6VM6rjlmIK'),
    locator:
      'Displayed @Mafia.Rofagha reply captured December 29, 2026 and reread locally December 30. Directly contradicts the own-team-shot reply RREF-16. No exact amendment chronology was established.',
    accessedAt: null,
  },
  {
    id: 'RREF-16',
    title: 'Rofagha channel reply: ordinary own-team shot can trigger the mine',
    url: replyUrl('UgytnEgYOkNeuky00xJ4AaABAg.A3Nu_fvL_qpA3O1MtP1UOs'),
    locator:
      'Displayed @Mafia.Rofagha reply captured December 29, 2026 and reread locally December 30. It says an ordinary shot at a mined Mafia teammate triggers a sacrifice, directly conflicting with RREF-15; it also restricts placement to the first night. An edited label does not establish which statement supersedes the other.',
    accessedAt: null,
  },
  {
    id: 'RREF-17',
    title: 'Rofagha channel reply: a day-vote exit does not trigger the mine',
    url: replyUrl('Ugyl8_7DWozCDAthuVR4AaABAg.A3MKJDnSxw_A3ObETwV8ND'),
    locator:
      'Displayed parent and @Mafia.Rofagha reply captured December 29, 2026 and reread locally December 30: mine activation is a night Mafia-shot event, not a day-vote exit. No new placement or resource return follows from this sentence.',
    accessedAt: null,
  },
  {
    id: 'RREF-18',
    title: 'Rofagha channel reply: mine persistence and fixed first-night placement',
    url: replyUrl('Ugw77_fzZixHJ89nFit4AaABAg.A3gwtX8Z7wJA3ilS4JkKhX'),
    locator:
      'Displayed @Mafia.Rofagha multi-question reply captured December 29, 2026 and reread locally December 30. The mine remains after Mine Layer leaves and cannot be relocated; placement is first night only in this reply. That first-night-only wording is not printed on PDF p. 6.',
    accessedAt: null,
  },
  {
    id: 'RREF-19',
    title: 'Rofagha: May 12, 2024 played-event moderator rulings',
    url: playedUrl,
    locator:
      'Native Persian automatic captions retrieved through the in-session browser December 30, 2026; all 1,246 rows, 00:00-2:34:30 of the observed 2:34:35 video, read locally. File has 154,222 bytes, SHA-256 3bef30e1743b6ec535f0b289f2a8a9c482d727c0b58ada1020b4e44b294df1b2. First-election 4-4 rerun 55:07-55:54; nine-living Lawyer intervention and four-vote exit 1:14:56-1:15:07, 1:34:29-1:34:52, 1:37:45; seven-living declared three-vote points 1:43:29-1:43:45, 1:57:50-1:58:37, 2:01:44-2:01:57; role/action recap 2:03:23-2:05:06. These are attributed event rulings and recorded actions, not a universal vote/death contract. Most night intervals are muted or music; no independent audio, all-card review or formal win table is claimed.',
    accessedAt: null,
  },
  {
    id: 'RREF-20',
    title: 'Don Complex: May 14, 2024 first-election tie instruction',
    url: donUrl,
    locator:
      'Fresh in-session native Persian automatic-caption retrieval December 30, 2026; all 834 rows, 00:00-1:19:30 of the observed 1:19:54 video, reread locally. The 113,684-byte file is byte-identical to the full December 29 reading, SHA-256 f3820e6582841182ea9830fbaba8c590095e3702cdb7ec9cd884376e7fd54b76, so it is not another independent authority. Closing instruction 1:17:52-1:18:21 gives both exactly two tied first-election leaders the Representative positions and reruns a tie of more than two among those leaders. This remains separate from the May 12 Rofagha event, the PDF silence and the unresolved two-way second-election tie. No new audio verification is claimed.',
    accessedAt: null,
  },
];

interface ReferenceExample {
  readonly id: string;
  readonly title: { readonly fa: string; readonly en: string };
  readonly situation: { readonly fa: string; readonly en: string };
  readonly result: { readonly fa: string; readonly en: string };
  readonly limits: { readonly fa: string; readonly en: string };
  readonly expected: Readonly<Record<string, string | number | boolean>>;
  readonly source: {
    readonly sourceId: string;
    readonly url: string;
    readonly locators: readonly string[];
    readonly basis: 'direct-source-clause' | 'consequence-of-explicit-clauses';
    readonly scope?: 'single-event-ruling' | 'declared-point-exercise' | 'recorded-action-recap';
  };
}

export const representativeSourceReferenceExamples: readonly ReferenceExample[] = [
  {
    id: 'representative-guide-repeat',
    title: { fa: 'راهنمایی در دو شب پیاپی', en: 'Guide uses two consecutive nights' },
    situation: {
      fa: 'در نسخه همین PDF، راهنما شب گذشته به بازیکن الف راهنمایی داده و امشب هنوز زنده و بدون بلاک است.',
      en: 'In the pinned PDF version, Guide selected player A last night and remains alive and unblocked tonight.',
    },
    result: {
      fa: 'امشب نمی‌تواند دوباره الف را انتخاب کند؛ انتخاب بازیکن دیگری با منع تکرار همین صفحه ناسازگار نیست. متن توانایی را به شب‌های یک‌درمیان محدود نمی‌کند.',
      en: 'Guide cannot select A again tonight. Selecting a different player is permitted by this repetition clause; the page does not restrict all use to alternate nights.',
    },
    limits: {
      fa: 'خودانتخابی، هدف مرده و زمان دقیق پاسخ استعلام از این مثال تعیین نمی‌شوند.',
      en: 'This does not establish self-selection, dead targets or the exact inquiry-result checkpoint.',
    },
    expected: {
      sameRecipientNextNightAllowed: false,
      differentRecipientNextNightAllowed: true,
      mandatoryNightOff: false,
    },
    source: { sourceId: 'RREF-06', url: pdfUrl, locators: ['p. 7'], basis: 'direct-source-clause' },
  },
  {
    id: 'representative-guardian-repeat',
    title: { fa: 'حفاظت تکراری و یاغی', en: 'Repeated protection stops Rebel' },
    situation: {
      fa: 'محافظ دو شب پیاپی همان بازیکن دیگر را انتخاب کرده است. روز بعد یاغیِ فعال همان فرد را برای خروج همراه خود انتخاب می‌کند؛ اثر دیگری در این موقعیت نیست.',
      en: 'Guardian selected the same other player on two consecutive nights. The following day an active Rebel targets that player; no other effect is in this position.',
    },
    result: {
      fa: 'تکرار این هدف مجاز است. یاغی تنها خارج می‌شود و بازیکن حفاظت‌شده از این عمل خارج نمی‌شود. محافظ خودش هدف فعالِ مجاز برای زره‌دادن نیست، ولی مصونیت شخصی‌اش برقرار است.',
      en: 'The repeated other recipient is legal. Rebel leaves alone and this action does not remove the protected player. Guardian cannot select self for the active protection but retains personal immunity.',
    },
    limits: {
      fa: 'این حفاظت در برابر یاغی است؛ مصونیت از تیر، ناتو یا مرگ مستقل دیگری ایجاد نمی‌کند و زمان بررسی برد را تعیین نمی‌کند.',
      en: 'This is Rebel protection, not shot or NATO immunity or protection from unrelated death. It does not define the victory checkpoint.',
    },
    expected: {
      selfSelectionAllowed: false,
      repeatedOtherAllowed: true,
      rebelExits: true,
      protectedPlayerExits: false,
    },
    source: { sourceId: 'RREF-08', url: pdfUrl, locators: ['pp. 4, 9'], basis: 'direct-source-clause' },
  },
  {
    id: 'representative-lawyer-shot-ward',
    title: { fa: 'وکیل و هدفِ کشته‌شده شب', en: 'Lawyer ward is shot that night' },
    situation: {
      fa: 'وکیل زنده است و از بازیکنی وکالت گرفته، اما همان بازیکن کشته شب می‌شود.',
      en: 'Lawyer remains alive after selecting a ward, but that ward becomes a night victim.',
    },
    result: {
      fa: 'طبق صفحه وکیل، شب بعد می‌تواند بازیکن دیگری را انتخاب کند.',
      en: 'The Lawyer page expressly allows another ward selection on the next night.',
    },
    limits: {
      fa: 'این اجازه، حکم بازگشت فرصت در همه شکست‌ها یا همه نقش‌ها نیست.',
      en: 'This is not a general resource refund for every failed action or every role.',
    },
    expected: { nextNightNewWardAllowed: true },
    source: { sourceId: 'RREF-07', url: pdfUrl, locators: ['p. 8'], basis: 'direct-source-clause' },
  },
  {
    id: 'representative-lawyer-source-exit',
    title: { fa: 'وکالت پس از خروج وکیل', en: 'Registered protection after Lawyer exits' },
    situation: {
      fa: 'وکیل ابتدا وکالت بازیکنی را ثبت کرده و سپس خودش از بازی خارج شده است. بازیکن انتخاب‌شده در بازی می‌ماند.',
      en: 'Lawyer registered a ward before leaving the game. The ward remains in play.',
    },
    result: {
      fa: 'وکالت فقط برای فردای آن انتخاب باقی است و روزهای بعد از آن ادامه ندارد.',
      en: 'The registered protection remains only for the following day, not subsequent days.',
    },
    limits: {
      fa: 'وکالت تازه‌ای برای نقش مرده ثبت نمی‌شود. برخورد با ورود اجباری نماینده در این مثال حل نشده است.',
      en: 'This grants no new action to the departed role and does not settle forced Representative entry.',
    },
    expected: { followingDayProtected: true, laterDaysProtected: false, newDeadActorActionGranted: false },
    source: { sourceId: 'RREF-07', url: pdfUrl, locators: ['p. 8'], basis: 'direct-source-clause' },
  },
  {
    id: 'representative-ordinary-mine',
    title: { fa: 'تیر عادی به هدف مین', en: 'Ordinary shot hits the mined target' },
    situation: {
      fa: 'در نسخه PDF، بازیکن شهر جلوی خود مین دارد. مافیا او را با شات عادی می‌زند؛ نجات، خنثی‌سازی یا اثر دیگری در این موقعیت نیست.',
      en: 'In the PDF version a Town player has the mine. Mafia hits that player with an ordinary shot; no rescue, neutralization or other effect is present.',
    },
    result: {
      fa: 'مین فعال می‌شود و تیم مافیا یک عضو خود را برای فداشدن انتخاب می‌کند. هدف تیر و فدایی خارج می‌شوند؛ فردا دو کشته بدون ترتیب ویژه و بدون اعلام نقش معرفی می‌شوند.',
      en: 'The mine triggers and Mafia chooses one member to sacrifice. The shot target and sacrifice leave; the next day the moderator announces the two victims without a specified order or role disclosure.',
    },
    limits: {
      fa: 'این موقعیتِ بدون نجات است؛ از آن نتیجه همه برخوردهای پزشک، تیر خودی یا مرگ تصمیم‌گیرنده ساخته نمی‌شود.',
      en: 'This unsaved position does not resolve every Doctor, own-team-shot or decision-maker-death collision.',
    },
    expected: {
      mineTriggers: true,
      shotTargetExits: true,
      mafiaSacrificeRequired: true,
      announcedVictims: 2,
      rolesRevealed: false,
      victimOrderSpecified: false,
    },
    source: { sourceId: 'RREF-05', url: pdfUrl, locators: ['p. 6'], basis: 'direct-source-clause' },
  },
  {
    id: 'representative-pdf-doctor-mine',
    title: { fa: 'پزشک و فعال‌شدن مین در PDF', en: 'PDF Doctor note preserves mine activation' },
    situation: {
      fa: 'هدف مین را تیر عادی مافیا زده و پزشک هم برای همان بازیکن نجات ثبت کرده است. از یادداشت صریح همین PDF استفاده می‌کنیم.',
      en: 'An ordinary Mafia shot targets the mined player and Doctor has also selected that player. This position uses the pinned PDF note.',
    },
    result: {
      fa: 'نجات پزشک جلوی فعال‌شدن مین را نمی‌گیرد؛ الزام فدایی تیم برقرار است. پاسخ جداگانه کانال که فعال‌شدن را متوقف می‌کند، حکم این PDF نیست.',
      en: 'Doctor rescue does not prevent mine activation; the Mafia sacrifice requirement remains. The separate channel reply that suppresses activation is a different source variant.',
    },
    limits: {
      fa: 'این یادداشت، تقدم کامل خسارت و نجات یا نتیجه همه برخوردها را جدا تشریح نمی‌کند؛ از آن جدول عمومی حل شب نمی‌سازیم.',
      en: 'The note does not separately explain a complete damage/rescue precedence table or every collision; it is not a general night resolver.',
    },
    expected: {
      doctorStopsMineActivation: false,
      mineTriggers: true,
      mafiaSacrificeRequired: true,
      fullDamageOrderEstablished: false,
    },
    source: {
      sourceId: 'RREF-05',
      url: pdfUrl,
      locators: ['p. 6, Doctor note'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'representative-betrayal-timing',
    title: { fa: 'رأی خیانت مثبت و زمان اعلام', en: 'Positive betrayal and announcement timing' },
    situation: {
      fa: 'در خواب نیمروزی و پیش از معلوم‌شدن هدف‌ها، مافیا مثبت یک را برای نمایندگی غیر از نمایندگی خود رئیس ثبت می‌کند. هدف آن نماینده بعداً سه رأی عادی می‌آورد.',
      en: 'During midday, before targets are known, Mafia records plus one on a Representative other than Boss own Representative position. That Representative target later receives three ordinary votes.',
    },
    result: {
      fa: 'جمع اصلاح‌شده چهار است و گرداننده پس از رأی‌گیری، رأی خیانت را عمومی اعلام می‌کند. این جمع به‌تنهایی حکم خروج نیست؛ نصاب همان میز باید جدا مشخص باشد.',
      en: 'The adjusted total is four, and the moderator publicly announces betrayal after voting. This total alone does not establish an exit; the selected table needs its separate threshold.',
    },
    limits: {
      fa: 'حداقل صفر، رأی منفی، تساوی یا هدف مشترک دو نماینده در این محاسبه تعیین نمی‌شوند.',
      en: 'This does not decide a zero floor, negative totals, ties or a shared target of both Representatives.',
    },
    expected: {
      ordinaryVotes: 3,
      modifier: 1,
      adjustedVotes: 4,
      chosenBeforeTargetsKnown: true,
      announcedAfterVoting: true,
      exitInferredWithoutThreshold: false,
    },
    source: {
      sourceId: 'RREF-11',
      url: pdfUrl,
      locators: ['pp. 3, 13, 15'],
      basis: 'consequence-of-explicit-clauses',
    },
  },
  {
    id: 'representative-reply-neutral-rescue',
    title: { fa: 'نجات از شات خنثی در پاسخ کانال', en: 'Channel reply permits rescue from the neutral shot' },
    situation: {
      fa: 'در موقعیت همان پاسخ رفقا، هدفِ دارای مین با شات خنثی زده شده و پزشک هم او را نجات می‌دهد؛ اثر دیگری وجود ندارد.',
      en: 'In the channel reply position, the mined target receives a neutral shot and Doctor rescue, with no other effect.',
    },
    result: {
      fa: 'این تیر هدف را نمی‌کشد. خنثی در این پاسخ به معنای خنثی‌کردن مین است، نه دورزدن نجات پزشک.',
      en: 'This hit does not kill the target. Neutral means mine-neutralizing here, not bypassing Doctor rescue.',
    },
    limits: {
      fa: 'این مثال به پاسخ کانال متکی است؛ خرج یا بازگشت فرصت شات خنثی و وضعیت مین پس از شب در آن مشخص نشده است.',
      en: 'This relies on that channel reply. Special-use consumption or refund and the mine state after the night are not stated there.',
    },
    expected: {
      targetKilledByThisHit: false,
      doctorBypassed: false,
      specialUseCharging: 'not stated',
      laterMineState: 'not stated',
    },
    source: {
      sourceId: 'RREF-14',
      url: replyUrl('Ugw_KTo2Tfhk5LBUQnN4AaABAg.A3SHpXi25EUA3X2v4gDEtG'),
      locators: ['displayed channel reply'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'representative-rofagha-first-tie',
    title: { fa: 'تساوی چهارچهار در اجرای رفقا', en: 'Rofagha reruns the first-election 4-4 tie' },
    situation: {
      fa: 'در اجرای ۱۲ مه ۲۰۲۴ رفقا، دو نفر در صدر دور اول انتخاب نماینده، هرکدام چهار رأی آورده‌اند. این همان موقعیتی است که گرداننده اعلام می‌کند.',
      en: 'In Rofagha May 12, 2024 event, exactly two candidates lead the first Representative election with four votes each. This is the position explicitly announced by the moderator.',
    },
    result: {
      fa: 'گرداننده رأی‌گیری را فقط بین همان دو نفر تکرار می‌کند تا یک نماینده اول مشخص شود؛ سپس انتخاب جداگانه نماینده دوم در جهت عکس انجام می‌شود.',
      en: 'The moderator reruns the vote only between those two to select one first Representative, then holds the separate reverse-direction second election.',
    },
    limits: {
      fa: 'این حکمِ همین اجرای رفقاست؛ تساوی بیش از دو نفر، تساوی دور دوم و همه روزهای دیگر را تعیین نمی‌کند. درس دن برای تساوی دو نفر در دور اول روش دیگری دارد.',
      en: 'This is the ruling in that Rofagha event, not a rule for multiway ties, second-election ties or every later day. Don teaches a different two-way first-election branch.',
    },
    expected: {
      tiedLeaders: 2,
      votesEach: 4,
      rerunAmongTiedLeaders: true,
      firstRepresentativesAfterRerun: 1,
      separateSecondElectionHeld: true,
    },
    source: {
      sourceId: 'RREF-19',
      url: playedUrl,
      locators: ['55:07-56:58'],
      basis: 'direct-source-clause',
      scope: 'single-event-ruling',
    },
  },
  {
    id: 'representative-don-first-tie',
    title: { fa: 'همان تساوی در دستور درس دن', en: 'Don assigns both first-election leaders' },
    situation: {
      fa: 'در قرارداد توضیح پایانی دن، دقیقاً دو نفر در صدر رأی‌های دور اول انتخاب نماینده برابر شده‌اند؛ نفر سوم هم‌رأی نداریم.',
      en: 'Under Don closing instruction, exactly two leaders tie in the first Representative election, with no third co-leader.',
    },
    result: {
      fa: 'هر دو نفر نماینده همان روز می‌شوند؛ برای این شاخه، تکرار بین آن دو یا انتخاب جداگانه نماینده دوم لازم نیست.',
      en: 'Both become that day Representatives; this branch does not need a rerun between the two or a separate second election.',
    },
    limits: {
      fa: 'این بندِ درس دن است، نه قاعده چاپ‌شده PDF یا حکم اجرای رفقا. تساوی دقیقاً دو نفر در دور دوم از این بند حل نمی‌شود.',
      en: 'This is Don instruction, not a printed PDF rule or the Rofagha event ruling. It does not resolve exactly two tied candidates in the second election.',
    },
    expected: {
      tiedLeaders: 2,
      rerunAmongTiedLeaders: false,
      representativesSelected: 2,
      separateSecondElectionNeeded: false,
    },
    source: {
      sourceId: 'RREF-20',
      url: donUrl,
      locators: ['1:17:52-1:18:07'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'representative-nine-exit-point',
    title: { fa: 'تمرین حد خروجِ اعلام‌شده در نه زنده', en: 'Use the declared nine-living exit point' },
    situation: {
      fa: 'در اجرای رفقا، بعد از کشته اول نه نفر زنده‌اند. وکیل یکی از دو مدافعِ رأی عادی را کنار می‌گذارد و یک مدافع می‌ماند. گرداننده چهار رأی خروج اعلام می‌کند. حالا فقط برای تمرین، جمع سه و چهار رأی را با همین عدد مقایسه کنید.',
      en: 'After the first victim, Rofagha has nine living. Lawyer removes one of two ordinary defense entrants, leaving one defender; the moderator declares four exit votes. For this exercise, compare hypothetical totals of three and four with that declared point.',
    },
    result: {
      fa: 'سه رأی به حد اعلام‌شده نمی‌رسد و چهار رأی می‌رسد. این تمرین شمارش واقعی رأی‌های آن ویدیو را بازسازی نمی‌کند.',
      en: 'Three is below the declared minimum; four meets it. This exercise does not reconstruct the actual votes cast in the video.',
    },
    limits: {
      fa: 'از این یک عدد، مخرج رأی، حقوق رأی‌دهندگان یا فرمول همه تعدادها نتیجه نمی‌شود. ورود هدف وکیل در این نمونه با رأی عادی بوده، نه دستور نماینده.',
      en: 'This point supplies no universal denominator, voter rights or formula across counts. The Lawyer ward here entered through ordinary votes, not a Representative directive.',
    },
    expected: {
      living: 9,
      defendersAfterLawyer: 1,
      declaredExitVotes: 4,
      threeVotesMeetMinimum: false,
      fourVotesMeetMinimum: true,
      universalFormulaEstablished: false,
    },
    source: {
      sourceId: 'RREF-19',
      url: playedUrl,
      locators: ['1:14:56-1:15:07', '1:34:29-1:34:52', '1:37:45'],
      basis: 'consequence-of-explicit-clauses',
      scope: 'declared-point-exercise',
    },
  },
  {
    id: 'representative-seven-vote-points',
    title: { fa: 'ورود و خروجِ اعلام‌شده در هفت زنده', en: 'Keep the seven-living declared points bounded' },
    situation: {
      fa: 'گرداننده اجرای رفقا می‌گوید سه نفر از ده نفر خارج شده‌اند. در روز هفت‌نفره، سه رأی دفاع اعلام می‌کند و با سه مدافع، سه رأی خروج می‌گوید. برای تمرین، دو و سه رأی را با همین حدها بسنجید.',
      en: 'The Rofagha moderator states that three of the ten players have left. On the seven-living day she declares three defense votes and, with three defenders, three exit votes. Compare exercise totals of two and three with those declared points.',
    },
    result: {
      fa: 'دو رأی به این حدها نمی‌رسد و سه رأی می‌رسد. نتیجه تساوی یا تعداد خروج هم‌زمان از این مقایسه معلوم نمی‌شود.',
      en: 'Two is below these declared minima; three meets them. The comparison establishes neither a tied-exit result nor how many players may leave simultaneously.',
    },
    limits: {
      fa: 'این نقطه هفت‌نفره است، نه دستور گردکردن برای همه تعدادها. رأی‌های شنیده‌شده در کپشن برای بازسازی دقیق هر برگه کافی نیستند.',
      en: 'This is the seven-living point, not a rounding rule for all counts. The noisy caption tally is insufficient to reconstruct every ballot.',
    },
    expected: {
      living: 7,
      defenders: 3,
      declaredDefenseVotes: 3,
      declaredExitVotes: 3,
      twoVotesMeetMinimum: false,
      threeVotesMeetMinimum: true,
      universalFormulaEstablished: false,
    },
    source: {
      sourceId: 'RREF-19',
      url: playedUrl,
      locators: ['1:43:29-1:43:45', '1:57:50-1:58:37', '2:01:44-2:01:57'],
      basis: 'consequence-of-explicit-clauses',
      scope: 'declared-point-exercise',
    },
  },
  {
    id: 'representative-played-guide-death',
    title: { fa: 'اکت راهنما در گزارش شبِ مرگ خودش', en: 'A Guide action appears in the death-night recap' },
    situation: {
      fa: 'در اجرای رفقا، گرداننده بازیکنی را کشته شب اعلام می‌کند. در گزارش پس از بازی می‌گوید او راهنما بوده، همان شب راهنمایی را به بازیکنی داده و گیرنده از خود راهنما استعلام گرفته است.',
      en: 'In the Rofagha event, the moderator announces a player as a night victim. After the game she identifies that player as Guide and recounts that the inquiry recipient queried the Guide that night.',
    },
    result: {
      fa: 'این انتخاب و استعلام در گزارش همان شب ثبت شده‌اند، با اینکه راهنما همان شب کشته شده است. کپشن، جواب خصوصی و زمان تحویل آن را نشان نمی‌دهد.',
      en: 'That choice and inquiry are recorded in the same-night recap despite Guide being that night victim. The captions do not expose the private answer or its delivery checkpoint.',
    },
    limits: {
      fa: 'از این گزارش، قاعده عمومیِ اجرای همه توانایی‌های افراد کشته‌شده یا اعتبار همه جواب‌ها پس از مرگ هدف ساخته نمی‌شود.',
      en: 'This recap is not a universal rule that every victim ability executes or every private answer survives target death.',
    },
    expected: {
      guideWasNightVictim: true,
      guideChoiceRecordedInRecap: true,
      recipientQueriedGuide: true,
      privateResultCheckpoint: 'not exposed',
      universalDeathPolicyEstablished: false,
    },
    source: {
      sourceId: 'RREF-19',
      url: playedUrl,
      locators: ['1:43:29-1:43:45', '2:03:23-2:05:06'],
      basis: 'direct-source-clause',
      scope: 'recorded-action-recap',
    },
  },
];

const section = (
  id: string,
  faTitle: string,
  enTitle: string,
  fa: string,
  en: string,
  ruleRefs: readonly string[],
) => ({
  id,
  title: { fa: faTitle, en: enTitle },
  body: { fa, en },
  ruleRefs,
});

export const representativeSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: { fa: 'نماینده: نقش‌ها و روز اول رفقا', en: 'Representative: Rofagha roles and the first day' },
  sections: [
    section(
      'scope',
      'از قاعده‌نامه مشخص استفاده کنید',
      'Use the pinned rolebook',
      'این مرجع، قاعده‌نامه پانزده‌صفحه‌ای نماینده منتشرشده در گروه رفقا را توضیح می‌دهد. نقش‌ها، انتخاب نماینده در روز اول و رأی خیانت را می‌توان اینجا خواند. مثال‌ها فقط موقعیت نوشته‌شده را پوشش می‌دهند.\nاین مرجع تقسیم نقش یا اجرای خودکار ندارد؛ قواعد کامل رأی عادی، حل شب و پایان بازی در این سند نیامده‌اند و برای میز کامل باید جدا مشخص باشند.',
      'This reference explains the fifteen-page Representative rolebook published by Rofagha: roles, first-day Representative selection and betrayal. Each example covers only its stated position.\nThe reference provides no dealing or automatic execution. The document does not contain complete ordinary ballots, night resolution or victory rules; a full table needs those contracts separately.',
      ['RREF-01'],
    ),
    section(
      'source-boundaries',
      'سند خوانده‌شده و روایت‌های جدا',
      'Keep the read sources separate',
      'همه پانزده صفحه PDF، از جلد تا رأی خیانت، به‌صورت تصویری خوانده شده‌اند؛ دو صفحه فقط عنوان بخش‌اند. جلد، تهیه را برای رفقا و طراحی سناریو را برای مجموعه دن‌کلاب ذکر می‌کند. تاریخ پست، شماره ویرایش رسمی قواعد نیست.\nآموزش قدیمی‌تر رفقا و پاسخ‌های حساب کانال هم خوانده شده‌اند، اما بعضی بندهایشان با PDF تفاوت دارد. آن تفاوت‌ها در همین متن با نام منبع آمده‌اند؛ نمی‌توان با ترکیب بی‌نام آن‌ها نسخه تازه ساخت.',
      'All fifteen PDF pages were visually read from cover through betrayal; two pages are section dividers. The cover credits preparation for Rofagha and design to Don Club. The post date is not an official numbered rules edition.\nThe earlier Rofagha lesson and channel replies were also read, but some clauses differ from this PDF. The differences below retain their source names rather than forming an unnamed combined edition.',
      ['RREF-01', 'RREF-12', 'RREF-13'],
    ),
    section(
      'roster',
      'ده کارت در آموزش رفقا',
      'Identify the ten-card lesson roster',
      'آموزش رفقا ده کارت نام می‌برد: رئیس، یاغی و هکر برای مافیا؛ پزشک، مین‌گذار، راهنما، وکیل، محافظ و دو شهروند ساده برای شهر. صفحات نقش‌های PDF همین نام‌ها و دو شهروند ساده را نشان می‌دهند.\nناتو و سرباز کارت جداگانه این فهرست نیستند. این فهرست، ترکیب نسخه دوازده‌نفره یا جدول نقش برای همه تعدادها نیست.',
      'The Rofagha lesson names ten cards: Boss, Rebel and Hacker on Mafia; Doctor, Mine Layer, Guide, Lawyer, Guardian and two ordinary Town on Town. The PDF role pages show the same named roles and two ordinary Town.\nNATO and Soldier are not additional cards in this roster. This does not define a twelve-player deck or role copies for every size.',
      ['RREF-02', 'RREF-03', 'RREF-04', 'RREF-05', 'RREF-06', 'RREF-07', 'RREF-08', 'RREF-09', 'RREF-12'],
    ),
    section(
      'boss',
      'رئیس و محدودیت رأی خیانت',
      'Boss directs the shot and betrayal',
      'رئیس رهبر تیم مافیاست و دستور شلیک تیم را می‌دهد. استعلام او منفی است و رأی خیانت به دستور او ثبت می‌شود. اگر خودش نماینده انتخاب شود، رأی خیانت را روی نمایندگی خودش نمی‌گذارد.\nاین محدودیت، ممنوعیت عمومی رأی به خود یا پاسخِ همه حالت‌های نبود رئیس نیست.',
      'Boss leads Mafia, directs the team shot and returns a negative inquiry. Betrayal is recorded under Boss authority. If Boss is elected Representative, betrayal cannot be placed on Boss own Representative position.\nThis is not a general self-vote prohibition or a complete succession rule after Boss leaves.',
      ['RREF-02'],
    ),
    section(
      'rebel',
      'فعال‌شدن یاغی و مهلت اعلام',
      'Rebel activation and declaration window',
      'یاغی رتبه دوم مافیاست. با خروج رئیس یا هکر، قابلیت ترور او فعال می‌شود و پیش از شروع رأی‌گیری اول می‌تواند یک شهروند را همراه خود خارج کند.\nمحافظ و کسی که محافظ در شب گذشته حفاظت کرده، با این عمل همراه یاغی خارج نمی‌شوند. صفحه محافظ می‌گوید در این حالت یاغی تنها خارج می‌شود. قواعد کامل پایان بازی پس از این خروج جدا لازم‌اند.',
      'Rebel is the second Mafia rank. Boss or Hacker leaving activates the Terror action; before the first ballot starts, Rebel may take one Town player out with self.\nGuardian and the previous night protected recipient do not leave through this action. The Guardian page makes Rebel leave alone in that case. Complete ending rules after the exit remain separate.',
      ['RREF-03', 'RREF-08'],
    ),
    section(
      'hacker',
      'بلاک یک مسیر، بدون خبر دادن',
      'Block one directed action silently',
      'هکر هر شب می‌تواند عمل یک شهروند را روی یک شهروند دیگر بلاک کند؛ انتخاب بازیگر و مقصد هر دو اهمیت دارند. گرداننده خبر بلاک‌شدن را به همان نقش‌دار نمی‌دهد.\nاز این بند، استعلام تازه برای هکر، معکوس‌کردن جواب یا بلاک همه توانایی‌های یک نفر ساخته نمی‌شود. هدف مافیایی، عمل چندهدفه و برخورد با شات تیم در این صفحه کامل نشده‌اند.',
      'Each night Hacker can block one Town actor action toward another Town player. Both actor and destination matter, and the moderator does not notify the affected actor.\nThis grants no new inquiry to Hacker, result inversion or blanket block of every action by that player. Mafia destinations, multiple-target actions and the team shot are not fully defined on this page.',
      ['RREF-04'],
    ),
    section(
      'mine',
      'یک مین و یک فدایی اضافه',
      'One mine and an additional Mafia sacrifice',
      'PDF یک بار مین‌گذاری در فاز شب را روی یک بازیکن مجاز می‌داند. اگر مافیا آن بازیکن را با شات عادی و بدون شات خنثی بزند، مین فعال می‌شود و تیم مافیا یک نفر از اعضای خود را برای فداشدن انتخاب می‌کند.\nدر حالت عادیِ دو کشته توضیح‌داده‌شده، هدف شات و فدایی خارج می‌شوند؛ فردا دو کشته بدون ترتیب ویژه و بدون گفتن نقش معرفی می‌شوند. همین صفحه، مین‌گذاری را صریحاً به شب اول محدود نکرده است؛ آن محدودیت در آموزش و پاسخ قدیمی‌تر آمده و نباید بی‌نام به PDF افزوده شود.',
      'The PDF permits one placement on a player during a night phase. An ordinary Mafia shot at that player, without the neutral shot, activates the mine and requires Mafia to choose an additional member to sacrifice.\nIn the ordinary two-victim position described, the shot target and sacrifice leave; the next day both are announced without a specified order or role disclosure. This page does not expressly limit placement to the first night; that restriction belongs to the earlier lesson and replies and is not silently added to the PDF.',
      ['RREF-05', 'RREF-12', 'RREF-18'],
    ),
    section(
      'mine-and-doctor',
      'نجات پزشک و اختلاف فعال‌شدن مین',
      'Doctor and the mine activation difference',
      'یادداشت PDF صریح است: نجات پزشک جلوی فعال‌شدن مین را نمی‌گیرد. پس شرط فدایی را با نجات پزشک حذف نکنید. این سند، جدول جداگانه‌ای برای همه تقدم‌های خسارت و نجات ندارد.\nدر پاسخ جداگانه حساب رفقا، پزشک برعکس جلوی فعال‌شدن همان شب را می‌گیرد و مین برای تیرِ نجات‌نیافته در شب بعد می‌ماند. این پاسخ را کنار نام منبعش نگه دارید؛ تاریخ نسبی کامنت یا برچسب ویرایش، ترتیب اصلاح همه قواعد را ثابت نمی‌کند.',
      'The PDF expressly says Doctor rescue does not prevent mine activation. Do not cancel its sacrifice requirement because Doctor selected the target. The document provides no separate complete damage/rescue precedence table.\nA separately captured Rofagha account reply instead gives Doctor priority, suppresses activation that night and retains the mine for a later unsaved shot. Keep that reply beside its source name; relative comment ages and edited labels do not establish the amendment order of every clause.',
      ['RREF-05', 'RREF-13'],
    ),
    section(
      'guide',
      'راهنما و منع تکرار همان گیرنده',
      'Guide cannot repeat the same recipient consecutively',
      'راهنما هر شب یک نفر را انتخاب می‌کند تا آن بازیکن بتواند استعلام یک نفر را بگیرد. اگر انتخاب راهنما مافیا باشد، گرداننده نقش راهنما را برای مافیا آشکار می‌کند. رئیس طبق صفحه خودش استعلام منفی دارد.\nPDF دقیق می‌گوید همان گیرنده در دو شب پیاپی انتخاب نشود. این با اجبار به یک شب استراحت پس از هر استفاده فرق دارد؛ می‌توان در دو شب پیاپی گیرنده متفاوت داشت. خودانتخابی، بعضی هدف‌های نامعتبر و زمان پاسخ در این صفحه کامل نیستند.',
      'Each night Guide selects one recipient who may inquire about one player. Selecting Mafia exposes Guide role to Mafia. Boss returns negative under the Boss page.\nThe PDF specifically forbids the same recipient on consecutive nights. It does not require a night off after every use; different recipients can be chosen on consecutive nights. Self-selection, some invalid targets and the result checkpoint are not fully defined here.',
      ['RREF-06', 'RREF-02'],
    ),
    section(
      'lawyer',
      'وکالت و ورود با رأی به دفاع',
      'Lawyer and voted defense entry',
      'وکیل در شب وکالت یک بازیکن را ثبت می‌کند. اگر آن فرد فردا با رأی کافی وارد دفاع شود، گرداننده می‌گوید به‌دلیل وکالت امروز وارد دفاع نمی‌شود.\nصفحه از ورود با رسیدن به حداقل رأی حرف می‌زند؛ برخورد جداگانه با ورود اجباریِ هدف نماینده را کامل تعیین نمی‌کند. قانون مصرف همه انتخاب‌های ناموفق یا خودانتخابی هم از همین جمله نتیجه نمی‌شود.',
      'Lawyer registers one ward at night. If that player reaches the required defense votes the following day, the moderator announces that Lawyer prevents entry that day.\nThe page describes entry through the required votes; it does not fully specify forced entry as a Representative target. It also does not establish charging for every unsuccessful choice or self-selection.',
      ['RREF-07'],
    ),
    section(
      'lawyer-death',
      'دو حالت روشن مرگ در وکالت',
      'Two explicit Lawyer death branches',
      'اگر بازیکن انتخاب‌شده کشته شب شود، وکیل می‌تواند شب بعد بازیکن دیگری را انتخاب کند. اگر وکیل پس از ثبت وکالت خودش خارج شود، وکالت ثبت‌شده فقط برای روز بعد می‌ماند و روزهای بعدی ادامه ندارد.\nاین دو بند، استثناهای همین نقش‌اند؛ همه قدرت‌های مرده را معتبر نمی‌کنند و بازگشت منابع تمام نقش‌ها را تعیین نمی‌کنند.',
      'If the selected ward becomes a night victim, Lawyer may choose another player the next night. If Lawyer leaves after registering protection, that ward keeps it only for the following day, not subsequent days.\nThese are explicit branches for this role, not universal permission for dead actors or resource refunds across roles.',
      ['RREF-07'],
    ),
    section(
      'guardian',
      'مصونیت شخصی و یک هدف غیرخودی',
      'Personal immunity and one nonself recipient',
      'محافظ همیشه در برابر ترور یاغی مصون است. هر شب می‌تواند یک نفر دیگر، غیر از خودش، را هم در برابر یاغی حفاظت کند. انتخاب همان فرد دیگر در شب‌های پیاپی مجاز است.\nاگر یاغی خود محافظ یا بازیکن حفاظت‌شده شب گذشته را بزند، تنها خارج می‌شود. این زره، مصونیت عمومی از تیر یا ناتو نیست و دوام آن پس از مرگ محافظ در این سند کامل بیان نشده است.',
      'Guardian always has personal immunity to Rebel. Each night Guardian may protect one other player, excluding self, against Rebel; the same other recipient may be chosen on consecutive nights.\nRebel targeting Guardian or the previous night protected player leaves alone. This is not general shot or NATO immunity, and the document does not fully define its expiry after Guardian dies.',
      ['RREF-08', 'RREF-03'],
    ),
    section(
      'doctor',
      'یک نجات شبانه و دو خودنجات در PDF',
      'One nightly rescue and two self-saves in the PDF',
      'صفحه پزشک در PDF هر شب یک نجات از شات مافیا و در کل بازی دو خودنجات می‌دهد. این عددِ دو، بند همین سند است.\nآموزش قدیمی‌تر رفقا فقط یک خودنجات گفته بود. این دو را یک قاعده یکسان ننامید. تکرار نجات دیگران، زمان قطعی مصرف خودنجات و تمام برخوردهای هم‌زمان از عدد سهمیه به‌تنهایی تعیین نمی‌شوند.',
      'The PDF Doctor page gives one Mafia-shot rescue each night and two self-saves in the game. Two is the rule stated in this document.\nThe earlier Rofagha lesson says one self-save. Do not present those as identical contracts. Repeating other recipients, exact self-save charging and every simultaneous collision do not follow from the quota alone.',
      ['RREF-09', 'RREF-12'],
    ),
    section(
      'day-one-election',
      'انتخاب دو نماینده در روز اول',
      'Elect two Representatives on the first day',
      'در پایان روز اول، به‌جای رأی عادی، دو نماینده انتخاب می‌شوند. ابتدا از سر صحبت به انتها، هر نفر نماینده‌اش را معرفی می‌کند و بیشترین رأی، نماینده اول را مشخص می‌کند. سپس مسیر از انتهای صحبت به سر برمی‌گردد تا نماینده دوم انتخاب شود.\nPDF تساوی انتخاب، حق رأی نماینده اول در دور دوم و خودرأی را کامل توضیح نمی‌دهد؛ از بیشترین رأی، قانون دلخواه شکستن تساوی نسازید. روند روزهای بعد هم با همین یک صفحه کامل نمی‌شود.',
      'At the end of day one, elect two Representatives instead of an ordinary ballot. First, choices proceed from speaking head to tail, and the highest tally identifies the first Representative. Then reverse from tail to head to select the second.\nThe PDF does not fully define election ties, the first Representative voting rights in round two or self-voting. Highest tally does not authorize an invented tie-break, and this first-day page is not the complete later-day procedure.',
      ['RREF-10'],
    ),
    section(
      'played-election-ties',
      'دو روش متفاوت برای تساوی دور اول',
      'Two source-specific first-election tie branches',
      'در اجرای رفقا با تاریخ ۱۲ مه ۲۰۲۴، گرداننده تساوی چهارچهارِ دو نفر در صدر دور اول را اعلام می‌کند و فقط بین همان دو نفر دوباره رأی می‌گیرد تا نماینده اول مشخص شود؛ بعد دور جداگانه انتخاب نماینده دوم اجرا می‌شود.\nدر توضیح پایانی درس دن با تاریخ ۱۴ مه، دقیقاً دو نفرِ هم‌رأیِ صدر دور اول، هر دو نماینده همان روز می‌شوند. دن برای بیش از دو هم‌رأی، تکرار میان همان افراد را می‌گوید. این دو روایت را یک حکم یکسان ننامید. PDF درباره تساوی ساکت است و تساوی دقیقاً دو نفر در دور دوم هم از این مثال‌ها کامل نمی‌شود.',
      'In Rofagha May 12, 2024 event, the moderator declares a 4-4 tie between the two first-election leaders and reruns only among them to select one first Representative; a separate second election follows.\nIn Don May 14 closing instruction, exactly two tied first-election leaders both become that day Representatives. Don reruns among tied leaders when more than two tie. These are different source branches. The PDF is silent on ties, and these examples do not fully resolve exactly two tied candidates in the second election.',
      ['RREF-10', 'RREF-19', 'RREF-20'],
    ),
    section(
      'betrayal',
      'انتخاب خیانت پیش از هدف و اعلام پس از رأی',
      'Choose betrayal before targets and announce it after voting',
      'پس از انتخاب دو نماینده، خواب نیمروزی است. تیم مافیا با مشورت، برای هدف یکی از نماینده‌ها مثبت یک یا منفی یک ثبت می‌کند؛ این انتخاب باید پیش از معلوم‌شدن هدف‌ها باشد. رئیس هم نمی‌تواند خیانت را روی نمایندگی خودش بگذارد.\nپس از رأی‌گیری، گرداننده رأی خیانت را برای همه اعلام می‌کند. انتخاب خصوصی و اعلام عمومی دو زمان جدا دارند. حداقل صفر، رأی منفی و هدف مشترک دو نماینده در این صفحات حل نشده‌اند.',
      'After both Representatives are selected, take the midday pause. Mafia consults and records plus one or minus one for one Representative target before the targets are known. Boss cannot put betrayal on Boss own Representative position.\nAfter voting, the moderator announces betrayal to everyone. The private choice and public announcement are separate checkpoints. These pages do not settle a zero floor, negative totals or both Representatives selecting the same target.',
      ['RREF-11', 'RREF-02'],
    ),
    section(
      'defense',
      'معرفی هدف‌ها و حدنصابِ نوشته‌نشده',
      'Named targets and the unstated threshold',
      'پس از خواب نیمروزی، دو نماینده به‌نوبت ضمن صحبت یک هدف برای دفاع معرفی می‌کنند. رأی میان هدف‌های نماینده‌ها برگزار می‌شود و رأی خیانت در رسیدن به حداقل لازم خروج حساب می‌شود.\nاین سند عدد یا فرمول کامل حدنصاب را نمی‌دهد. حقوق مدافعان، رأی به خود، ممتنع، تساوی و همه حالت‌های دو هدف هم کامل نیستند. پیش از استفاده در میز کامل، قواعد همین موارد باید برای نسخه انتخاب‌شده مشخص باشند؛ صرف جمع‌زدن رأی، حکم قطعی خروج ایجاد نمی‌کند.',
      'After midday, each Representative speaks in turn and names one defense target. Voting is between those targets, with betrayal included in reaching the required exit minimum.\nThe document supplies no numeric threshold or complete formula. Defender rights, self-voting, abstention, ties and every two-target case are also incomplete. A full selected table needs those rules; arithmetic alone does not authorize an exit.',
      ['RREF-10', 'RREF-11'],
    ),
    section(
      'declared-vote-points',
      'عددهای گفته‌شده، بدون فرمول‌سازی',
      'Read the declared points without inventing a formula',
      'در اجرای رفقا، پس از اولین کشته، نه نفر زنده‌اند. وکیل یکی از دو مدافع رأی عادی را کنار می‌گذارد و گرداننده برای تک‌مدافع باقی‌مانده چهار رأی خروج اعلام می‌کند. روز بعد، با هفت زنده، سه رأی دفاع و با سه مدافع، سه رأی خروج می‌گوید.\nاین‌ها نقطه‌های مشخصِ اعلام‌شده‌اند. از آن‌ها فرمول نصف تعداد، مخرج رأی، حقوق مدافعان، همه تساوی‌ها یا همه تعدادهای میانی نسازید. شمارش بعضی رأی‌های ویدیو در کپشن نویزی است؛ مثال‌های این مرجع فقط جمع فرضی را با حد صریح مقایسه می‌کنند و برگه‌های واقعی را بازسازی نمی‌کنند.',
      'In the Rofagha event, nine players remain after the first victim. Lawyer removes one of two ordinary defense entrants, and the moderator declares four exit votes for the remaining single defender. The next day, with seven living, she declares three defense votes and, with three defenders, three exit votes.\nThese are explicitly declared points. They establish no half-living formula, denominator, defender rights, all ties or every intermediate count. Some caption tallies are noisy; the examples compare hypothetical totals with declared minima rather than reconstructing the actual ballots.',
      ['RREF-19'],
    ),
    section(
      'team-powers',
      'ناتو و شات خنثی در آموزش جدا',
      'Keep lesson NATO and neutral-shot clauses attributed',
      'PDF در صفحه مین از شات خنثی نام می‌برد، اما تعداد و هزینه تمام استفاده‌ها یا قرارداد کامل ناتو را نمی‌نویسد. آموزش قدیمی‌تر رفقا جدا می‌گوید ناتو یک فرصت مشترک تیم، جایگزین شات، و پس از خروج رئیس هم برای یاغی یا هکر باقی است؛ شات خنثی را یک فرصت شخصی رئیس معرفی می‌کند.\nپاسخ حساب کانال هم می‌گوید شات خنثی می‌تواند با نجات پزشک بی‌اثر شود؛ خنثی به معنای عبور از پزشک نیست. درباره مصرف پس از نجات یا هدف نامعتبر، قاعده تازه اضافه نکنید.',
      'The PDF names the neutral shot on the mine page but does not provide every use cost or a complete NATO contract. The earlier Rofagha lesson separately gives the team one NATO use replacing the shot, retained by Rebel or Hacker after Boss leaves; it presents the neutral shot as one personal Boss use.\nThe channel reply also permits Doctor to stop a neutral shot: neutral does not mean Doctor-bypassing. Do not invent saved-use or invalid-target charging rules.',
      ['RREF-05', 'RREF-12', 'RREF-14'],
    ),
    section(
      'source-differences',
      'مین: جواب معلوم و اختلافِ حل‌نشده',
      'Mine answers and the unresolved source conflict',
      'در پاسخ‌های خوانده‌شده رفقا، مین بعد از خروج مین‌گذار می‌ماند، فقط شب اول گذاشته می‌شود و جابه‌جایی ندارد؛ خروج روزانه هدف هم آن را منفجر نمی‌کند. این‌ها بندهای همان پاسخ‌ها هستند، نه جزئیاتی که تمامشان در صفحه مین PDF چاپ شده باشند.\nدو پاسخ خود حساب کانال درباره مین جلوی مافیا ناسازگارند: یکی خنثی‌شدن خودکار را می‌گوید، دیگری شات عادی به هم‌تیمی را فعال‌کننده مین و نیازمند فدایی می‌داند. هر دو را حفظ کنید. برچسب ویرایش یا تاریخ نسبی برای انتخاب یکی به‌عنوان اصلاح نهایی کافی نیست.',
      'The read Rofagha replies preserve the mine after Mine Layer departure, restrict fixed placement to the first night and exclude a day-vote trigger. These are reply clauses, not details all printed on the PDF mine page.\nTwo replies by the same channel conflict on a mine before Mafia: one automatically neutralizes it, while another makes an ordinary own-team shot trigger a sacrifice. Preserve both. An edited label or relative age is insufficient to select one as the final amendment.',
      ['RREF-15', 'RREF-16', 'RREF-17', 'RREF-18'],
    ),
    section(
      'played-action-recap',
      'گزارش اکت، جای قاعده عمومی مرگ نیست',
      'An action recap is not a universal death policy',
      'در اجرای رفقا، کناررفتن هدف وکیل از دفاع عادی واقعاً اعلام می‌شود؛ این نمونه، ورود اجباری هدف نماینده را تعیین نمی‌کند. گرداننده در گزارش پس از بازی هم می‌گوید راهنمای کشته‌شده در همان شب، راهنمایی را داده و گیرنده از خود او استعلام گرفته است.\nاین گزارشِ یک موقعیت است. جواب خصوصی، زمان تحویل آن و اعتبار تمام توانایی‌ها هنگام مرگ در کپشن دیده نمی‌شوند. بخش‌های زیادی از شب بی‌صدا یا با موسیقی‌اند؛ از ندیدن یا تکرار یک عمل، قانون عمومیِ لغو یا بقای اکت نسازید.',
      'The Rofagha event actually announces Lawyer removing a ward from ordinary defense; that does not decide forced Representative entry. In the postgame recap the moderator also records the shot Guide granting an inquiry that night, whose recipient queried the Guide.\nThis is a record of one position. The captions do not show the private answer, its delivery checkpoint or every ability validity on death. Many night intervals are muted or music; absence or repetition of a visible action is not a universal cancellation or survival rule.',
      ['RREF-07', 'RREF-19'],
    ),
    section(
      'worked-examples',
      'سیزده مثال با نتیجه محدود',
      'Thirteen bounded source cases',
      representativeSourceReferenceExamples
        .map(
          (value, index) =>
            `${index + 1}. ${value.title.fa}\n${value.situation.fa}\n${value.result.fa}\n${value.limits.fa}`,
        )
        .join('\n\n'),
      representativeSourceReferenceExamples
        .map(
          (value, index) =>
            `${index + 1}. ${value.title.en}\n${value.situation.en}\n${value.result.en}\n${value.limits.en}`,
        )
        .join('\n\n'),
      ['RREF-05', 'RREF-06', 'RREF-07', 'RREF-08', 'RREF-11', 'RREF-14', 'RREF-19', 'RREF-20'],
    ),
    section(
      'remaining-scope',
      'چه چیزهایی برای نسخه کامل مانده است؟',
      'What a complete edition still needs',
      'خودانتخابی محافظ و منع تکرار گیرنده راهنما در همین PDF روشن‌اند و دوباره پرسیدن اصل آن‌ها لازم نیست. بااین‌حال، رأی عادی همه تعدادها و روزها، حقوق رأی و تساوی، ترتیب کامل اثرهای شب، مصرف شکست‌ها و هدف‌های نامعتبر، مرگ هم‌زمان بازیگر و هدف، و شرط و زمان برد هنوز کامل نیستند.\nدک دوازده‌نفره دارای سرباز، نسخه دیگری است. قواعد کلاسیک یا مذاکره انتخاب‌شده گرداننده هم جای منبع همین نسخه را نمی‌گیرند. تا یک قرارداد کاملِ نسخه‌دار فراهم نشده، این مرجع را راهنمای خودکار یا سناریوی آماده تقسیم معرفی نکنید.',
      'Guardian nonself selection and Guide same-recipient repetition are explicit in this PDF; their existence need not be asked again. Ordinary ballots across all counts and days, voter rights and ties, full night effect order, failed-use and invalid-target charging, simultaneous actor/target death, and victory predicates/checkpoints remain incomplete.\nA twelve-player Soldier deck is another edition. The accepted Classic or Negotiation tables do not supply this source contract. This remains a reference until a complete versioned profile is established; no automatic powers or dealing profile are claimed.',
      ['RREF-01', 'RREF-06', 'RREF-08', 'RREF-10', 'RREF-11'],
    ),
  ],
};

export const representativeSourceReferenceEntry = {
  id: 'representative-source-reference',
  scenarioId: 'fa_representative',
  version: 'sources-2026-12-30-reference-2',
  support: 'source-reference',
  scope: {
    fa: 'مرجع قاعده‌نامه پانزده‌صفحه‌ای رفقا، نقش‌ها و روز اول، با تفاوت تساوی در دو آموزش، عددهای رأی اعلام‌شده و مثال‌های محدود.',
    en: 'Reference for the fifteen-page Rofagha rolebook and first day, with two attributed election-tie branches, declared ballot points and bounded examples.',
  },
  examples: representativeSourceReferenceExamples,
  sourcePins: [
    { sourceId: 'RREF-01', sha256: pdfSha256, bytes: 3313894 },
    {
      sourceId: 'RREF-12',
      sha256: '4d9f9089afa871d97b144310239c1fa0e767bfebf72f3fc37999c248fda57cad',
      bytes: 15585,
    },
    {
      sourceId: 'RREF-19',
      sha256: '3bef30e1743b6ec535f0b289f2a8a9c482d727c0b58ada1020b4e44b294df1b2',
      bytes: 154222,
    },
    {
      sourceId: 'RREF-20',
      sha256: 'f3820e6582841182ea9830fbaba8c590095e3702cdb7ec9cd884376e7fd54b76',
      bytes: 113684,
    },
  ],
  sources: representativeSourceReferenceSources,
  guide: representativeSourceReferenceGuide,
} as const;
