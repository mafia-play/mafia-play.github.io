import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const pdfUrl = 'https://drive.google.com/file/d/1STX_BsQ13P-Fbr2qS0K0n8pqNdGDepDm/view';
const pdfSha256 = '1dab1815f0523574ef219e5edf3a8127244dc30d7c3da4222d940f3d98330b10';
const reviewedAt = '2026-12-03T06:10:59.000Z';
const playedUrl = 'https://www.youtube.com/watch?v=ZutG6ku6qqU';
const playedSha256 = 'bb39339a1eaf1f8992ba4cad298b6f7e754818ea9bc55633a9083d201ec5c30a';

export const rofaghaCapoReferenceSources: readonly RuleSource[] = [
  {
    id: 'RCR-01',
    title: 'Rofagha: pinned Capo PDF and source identity',
    url: pdfUrl,
    locator: `All 12 cached pages visually reread; cover p. 1 credits preparation for Rofagha and design to Don Club; 1633096 bytes; SHA-256 ${pdfSha256}; no numbered rules edition established; Telegram attachment bytes not compared`,
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-02',
    title: 'Rofagha: ten-player introduction',
    url: 'https://www.youtube.com/watch?v=ZutG6ku6qqU',
    locator:
      'Introduction 00:25-03:20, previously read Persian automatic captions; ten-player roster and correct-role-guess outline only; no independent audio verification or full-match claim',
    accessedAt: null,
  },
  {
    id: 'RCR-03',
    title: 'Rofagha PDF: Don',
    url: pdfUrl,
    locator: 'Page 3; Mafia authority, Detective result, personal antidote, Yakuza and live/blank order',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-04',
    title: 'Rofagha PDF: Witch',
    url: pdfUrl,
    locator: 'Page 4; Town action redirected to its owner and Don day-one antidote transfer',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-05',
    title: 'Rofagha PDF: Executioner',
    url: pdfUrl,
    locator:
      'Page 5; third Mafia rank, Bazpors NATO reference and one NATO night; full guess contract absent',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-06',
    title: 'Rofagha PDF: Detective and Suspect',
    url: pdfUrl,
    locator:
      'Pages 6 and 9; one nightly inquiry, Don and Suspect exceptions, Witch-hit Detective and recruitable targets',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-07',
    title: 'Rofagha PDF: Blacksmith',
    url: pdfUrl,
    locator: 'Page 7; one save per night, one ordinary self-save and forced self-save resource exception',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-08',
    title: 'Rofagha PDF: Heir',
    url: pdfUrl,
    locator:
      'Page 8; one introduction-night anchor, mortality, Town inheritance and no reset of spent abilities',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-09',
    title: 'Rofagha PDF: Apothecary and antidote vote',
    url: pdfUrl,
    locator:
      'Page 10; one poison/antidote, two recipient-presence checks, target-only voter exclusion, half plus one, favorable-vote veto, absent-Apothecary fallback and Witch self-poison example',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-10',
    title: 'Rofagha PDF: day-one trust and gun',
    url: pdfUrl,
    locator:
      'Pages 11-12 and p. 3 gun-order note; public trust in speaking order, no self-trust, highest total, two defenders, one live/one blank, at most one air shot, no repeated target, alignment then night; ties and live-first remainder not settled',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-11',
    title: 'Mafia Play: worked examples and private recording',
    url: null,
    locator:
      'Private moderator notes and the three worked-example sections in this reference; project-authored, not publisher presets, additional game rules or an executable scenario',
    accessedAt: reviewedAt,
  },
  {
    id: 'RCR-12',
    title: 'Rofagha: complete available Capo event captions, October 13, 2024',
    url: playedUrl,
    locator:
      'Played Sunday Funday season-two event eight, published October 13, 2024; visible duration 1:44:06. In-session native Persian automatic-caption export retrieved January 1, 2027 at 02:16:07 UTC, December 31 in Los Angeles. All 974 available rows, 00:05-1:44:01, read in order; 126,648 bytes; SHA-256 bb39339a1eaf1f8992ba4cad298b6f7e754818ea9bc55633a9083d201ec5c30a. Blank-first will/disclosure 47:05-48:00; poison announcement 48:36-48:44; private antidote vote 1:16:10-1:16:23; moderator action recap 1:17:28-1:17:55; eight-alive discussion and four-vote phrase 1:05:37-1:05:43 and 1:08:37-1:09:16. The historical opening-only RCR-02 reading stays dated and separate. This is one played source, not another independent authority, verified audio, full visual review or complete rules edition. The exit tally at 1:14:59 and final Yakuza phrase are damaged; neither supplies a rule.',
    accessedAt: null,
  },
  {
    id: 'RCR-13',
    title: 'Mafia Play: bounded PDF and played-source cases',
    url: null,
    locator:
      'Seven original or anonymized cases in this reference and research/verification/rofagha-capo-complete-readings-2026-12-31.json. Four PDF-based teaching positions remain separate from three attributed played-source cases. Structured expectations are inert documentation, not automatic execution, an official match transcript or a complete procedural profile.',
    accessedAt: null,
  },
];

interface ReferenceCase {
  readonly id: string;
  readonly title: { readonly fa: string; readonly en: string };
  readonly position: { readonly fa: string; readonly en: string };
  readonly result: { readonly fa: string; readonly en: string };
  readonly limits: { readonly fa: string; readonly en: string };
  readonly expected: Readonly<Record<string, string | number | boolean>>;
  readonly ruleRefs: readonly string[];
  readonly locators: readonly string[];
  readonly basis: 'authored-from-pdf' | 'anonymized-played-case' | 'declared-point';
}

export const rofaghaCapoReferenceCases: readonly ReferenceCase[] = [
  {
    id: 'capo-trust-plurality',
    title: { fa: 'اعتماد بدون نصاب ساختگی', en: 'Trust by the highest total' },
    position: {
      fa: 'در مثال تألیفیِ ده صندلی، C چهار اعتماد و D دو اعتماد دارد و هیچ‌کس به خودش اعتماد نداده است.',
      en: 'In the authored ten-seat position C has four trust votes, D has two, and nobody chooses self.',
    },
    result: {
      fa: 'C با بیشترین اعتمادِ بدون تساوی انتخاب می‌شود؛ لازم نیست برای این مثال حدنصاب شش بسازیم.',
      en: 'C has the unique highest total. No six-vote threshold is introduced.',
    },
    limits: {
      fa: 'این مثال، تساوی اعتماد یا رأی عادی روز بعد را حل نمی‌کند.',
      en: 'This settles neither tied trust nor the next ordinary ballot.',
    },
    expected: { players: 10, highestVotes: 4, nextVotes: 2, selfVotes: 0, trusted: 'C' },
    ruleRefs: ['RCR-10', 'RCR-11'],
    locators: ['PDF p12'],
    basis: 'authored-from-pdf',
  },
  {
    id: 'capo-even-antidote',
    title: { fa: 'رأی موافق با هشت رأی‌دهنده', en: 'An even antidote denominator' },
    position: {
      fa: 'نه نفر مانده‌اند و گیرنده زهر با عطار فرق دارد. فقط همان گیرنده از رأی و مخرج کنار است.',
      en: 'Nine remain and the poisoned recipient is not Apothecary. Only that recipient is excluded.',
    },
    result: {
      fa: 'هشت رأی‌دهنده، شامل عطار، داریم و پنج رأی موافق همان نصف به‌علاوه یک است. اختیارِ ندادن پادزهر پس از این رأی موافق باقی است.',
      en: 'Eight voters include Apothecary; five favorable votes are half plus one. Apothecary still has the stated favorable-branch veto.',
    },
    limits: {
      fa: 'مخرج فرد و رأی ناموافق با عطار حاضر از این مثال تعیین نمی‌شوند.',
      en: 'Odd rounding and a negative vote with Apothecary present remain open.',
    },
    expected: {
      present: 9,
      excluded: 1,
      eligible: 8,
      favorableVotes: 5,
      threshold: 5,
      apothecaryIncluded: true,
    },
    ruleRefs: ['RCR-09', 'RCR-11'],
    locators: ['PDF p10'],
    basis: 'authored-from-pdf',
  },
  {
    id: 'capo-forced-self-save',
    title: { fa: 'خودنجات تحمیل‌شده', en: 'A forced self-save preserves the ordinary use' },
    position: {
      fa: 'آهنگر هنوز خودنجات عادی را خرج نکرده است و ساحره نجات همان شب او را به خودش برمی‌گرداند.',
      en: 'Blacksmith has not spent the ordinary self-save when Witch redirects the night save to Blacksmith.',
    },
    result: {
      fa: 'یک نجات روی خود آهنگر انجام می‌شود و یک فرصت عادی برای بعد باقی می‌ماند.',
      en: 'One save reaches Blacksmith; the one ordinary self-save remains available later.',
    },
    limits: {
      fa: 'این استثنا، دو نجات در یک شب یا حفاظت از زهر ایجاد نمی‌کند.',
      en: 'This creates neither two simultaneous saves nor poison immunity.',
    },
    expected: { savesThisNight: 1, ordinarySelfSavesRemaining: 1, secondSaveCreated: false },
    ruleRefs: ['RCR-07', 'RCR-11'],
    locators: ['PDF p7'],
    basis: 'authored-from-pdf',
  },
  {
    id: 'capo-spent-inheritance',
    title: { fa: 'ارث با مصرف قبلی', en: 'Inherited use stays spent' },
    position: {
      fa: 'وارث، آهنگر را انتخاب کرده است. آهنگر پس از خرج خودنجات عادی از بازی خارج می‌شود.',
      en: 'Heir chose Blacksmith, who spent the ordinary self-save before departing.',
    },
    result: {
      fa: 'وارث نقش آهنگر را بدون شارژ تازه خودنجات می‌گیرد.',
      en: 'Heir receives Blacksmith without a new self-save charge.',
    },
    limits: {
      fa: 'مرگ هم‌زمان یا تغییر نقش پیوند در این موقعیت بررسی نمی‌شود.',
      en: 'This position does not decide simultaneous death or a changed anchor role.',
    },
    expected: { inheritedRole: 'blacksmith', ordinarySelfSavesRemaining: 0, resourceReset: false },
    ruleRefs: ['RCR-08', 'RCR-11'],
    locators: ['PDF p8'],
    basis: 'authored-from-pdf',
  },
  {
    id: 'capo-played-blank-first-will',
    title: { fa: 'وصیت پیش از اعلان تیم در اجرای دیده‌شده', en: 'The played will precedes team disclosure' },
    position: {
      fa: 'در بازنویسی بی‌نامِ اجرای رفقا، معتمد ابتدا مدافع A را می‌زند و تیر مشقی است. تیر بعد به مدافع B می‌رسد.',
      en: 'In an anonymized account of the Rofagha event, the trustee first shoots defender A with a blank. The next shot reaches defender B.',
    },
    result: {
      fa: 'گرداننده از B وصیت می‌خواهد. پس از صحبت او، تیم مافیا اعلام و شب آغاز می‌شود.',
      en: 'The moderator asks B for a will. After that speech, Mafia side is announced and night begins.',
    },
    limits: {
      fa: 'این ترتیبِ همان اجرای مشقیِ اول است؛ وصیت همه خروج‌ها، تساوی اعتماد، تیر جنگیِ اول یا برد تیمی را تعیین نمی‌کند.',
      en: 'This is the observed blank-first branch, not a universal will rule, trust tie, live-first remainder or team-win condition.',
    },
    expected: {
      firstShot: 'blank',
      firstTargetExits: false,
      secondTargetSide: 'mafia',
      willBeforeTeamDisclosure: true,
      nightAfterTeamDisclosure: true,
      liveFirstRemainderResolved: false,
    },
    ruleRefs: ['RCR-12', 'RCR-13'],
    locators: ['47:05-48:00'],
    basis: 'anonymized-played-case',
  },
  {
    id: 'capo-played-reflected-poison',
    title: { fa: 'زهر برگشته و نجات آهنگر در یک شب', en: 'Reflected poison alongside a Blacksmith save' },
    position: {
      fa: 'طبق گزارش پایانی گرداننده، ساحره عطار را گرفته، زهر انتخابی عطار به خودش برگشته و آهنگر نیز همان شب عطار را نجات داده است. هدف تیر عادی مافیا فرد دیگری بوده است.',
      en: 'The moderator recap says Witch selected Apothecary, the chosen poison returned to Apothecary, and Blacksmith also saved Apothecary that night. The ordinary Mafia victim was another player.',
    },
    result: {
      fa: 'صبح فقط ورود زهر اعلام شد. پیش از شب بعد، همان عطار به‌عنوان گیرنده زهر معرفی و رأی خصوصی پادزهر خواسته شد. آن نجات، وجود زهر را در این اجرای دیده‌شده پاک نکرد.',
      en: 'Dawn announced poison without the recipient name. Before the next night, that Apothecary was named as poisoned and private antidote votes requested. The save did not erase the poison status in this observed case.',
    },
    limits: {
      fa: 'این نمونه، حفاظت در برابر مرگ بعدیِ زهر، نتیجه رأی، مصرف در مرگ هدف یا ترتیب عمومی همه اثرهای شب را حل نمی‌کند. فراخوان کلی رأی، منعِ رأی‌دادن گیرنده در PDF را بازنویسی نمی‌کند.',
      en: 'This settles no protection against the later poison death, vote result, dead-target charge or universal night order. The general vote call does not rewrite the PDF recipient exclusion.',
    },
    expected: {
      reflectedPoisonRecipient: 'apothecary',
      ordinarySaveRecipient: 'apothecary',
      ordinaryShotVictimDifferent: true,
      poisonPresenceAnnounced: true,
      recipientNamedLater: true,
      antidoteVoteRequested: true,
    },
    ruleRefs: ['RCR-12', 'RCR-13'],
    locators: ['48:36-48:44', '1:16:10-1:16:23', '1:17:28-1:17:55'],
    basis: 'anonymized-played-case',
  },
  {
    id: 'capo-eight-alive-number',
    title: { fa: 'عدد چهار در یک روز هشت‌نفره', en: 'Four is named in an eight-alive round' },
    position: {
      fa: 'در این روزِ اجرا، هشت نفر زنده‌اند و گرداننده پیش از شمارش نامزدها عبارت «چهار رأی» را می‌گوید.',
      en: 'Eight players remain in this played day, and the moderator says four votes before counting candidates.',
    },
    result: {
      fa: 'عددِ گفته‌شده برای همین موقعیت ثبت می‌شود، بدون ساختن جدول همه تعدادها یا مخرج رأی خروج.',
      en: 'Retain that announced number for this position without constructing an all-count formula or exit denominator.',
    },
    limits: {
      fa: 'شمارِ اول رأی خروج در کپشن آسیب دیده است. از آن نتیجه قطعیِ سه در برابر چهار، تساوی، خودرأی یا فرمول عمومی ساخته نمی‌شود.',
      en: 'The first exit tally is damaged. It does not establish an exact three-versus-four outcome, a tie rule, self-vote or universal formula.',
    },
    expected: {
      livingPlayers: 8,
      announcedVoteNumber: 4,
      universalFormulaEstablished: false,
      exactFirstExitTallyKnown: false,
    },
    ruleRefs: ['RCR-12', 'RCR-13'],
    locators: ['1:05:37-1:05:43', '1:08:37-1:09:16'],
    basis: 'declared-point',
  },
];

export const rofaghaCapoReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: { fa: 'کاپو رفقا: نقش‌ها و روز نخست', en: 'Rofagha Capo: roles and the first day' },
  sections: [
    {
      id: 'scope',
      title: { fa: 'این مرجع چه چیزی را پوشش می‌دهد؟', en: 'Use this source reference' },
      body: {
        fa: 'این مرجع، نقش‌ها و روز اول را از فایل دوازده‌صفحه‌ای کاپو رفقا توضیح می‌دهد. سناریوی قابل اجرای برنامه یا راهنمای کامل یک بازی نیست. برای اجرای یک بازی کامل، رای‌گیری روزهای بعد، ترتیب حل شب، قواعد کامل سوداگری و پایان بازی باید جداگانه مشخص باشند. مثال‌های این متن فقط همان موقعیت توضیح‌داده‌شده را تمرین می‌کنند و قاعده تازه‌ای به منبع اضافه نمی‌کنند.\nسه نمونه با انتساب جدا از اجرای رفقا نیز آمده‌اند: ترتیب وصیت پس از تیر مشقی، زهرِ برگشته هم‌زمان با نجات آهنگر، و عدد رأی در یک روز هشت‌نفره. متن کامل کپشنِ موجود خوانده شده است؛ رفتار یک دور، توضیح همه قواعد نیست.',
        en: 'This reference explains the roles and first day in the twelve-page Rofagha Capo PDF. It is not an executable app scenario or a complete game procedure. Before playing a full game, obtain a separate complete rules profile for later-day ballots, night resolution, recruitment and victory. The worked examples cover only their stated positions and add no publisher rule.\nThree separately attributed played-source cases cover the blank-first will, reflected poison alongside Blacksmith protection, and a vote number in one eight-alive round. All available captions were read; a finite round is not a complete procedural contract.',
      },
      ruleRefs: ['RCR-01', 'RCR-11', 'RCR-12', 'RCR-13'],
    },
    {
      id: 'roster',
      title: { fa: 'ترکیب ده‌نفره معرفی رفقا', en: 'Identify the ten-player roster' },
      body: {
        fa: 'معرفی ویدیویی رفقا این ده کارت را نام می‌برد: دن، ساحره و جلاد در تیم مافیا؛ آهنگر، کارآگاه، عطار، وارث، مظنون و دو شهروند ساده در تیم شهر. هر نقش نام‌دار یک کارت دارد و شهروند ساده دو کارت. این فهرست برای همین معرفی ده‌نفره است، نه ترکیب پانزده‌نفره یا روایت دیگری از کاپو. منبع ویدیویی این فهرست، زیرنویس خودکار معرفی است.',
        en: 'Rofagha’s video introduction names ten cards: Don, Witch and Executioner on Mafia; Blacksmith, Detective, Apothecary, Heir, Suspect and two plain Citizens on Town. Each named role has one card; plain Citizen has two. This is the introduction’s ten-player roster, not a fifteen-player deck or another Capo version. Its video evidence is automatic introductory captions.',
      },
      ruleRefs: ['RCR-01', 'RCR-02'],
    },
    {
      id: 'private-recording',
      title: { fa: 'یادداشت خصوصی گرداننده', en: 'Keep a private moderator record' },
      body: {
        fa: 'پیشنهاد اجرایی مافیابازی: نقش‌ها، هدف زهر، ترتیب تیرها و مصرف توانایی‌ها را در یادداشت خصوصی نگه دار. پیش از نشان دادن صفحه به جمع، هر اطلاعات محرمانه را ببند. اعلان عمومی را از ثبت خصوصی جدا کن. این مرجع به تنهایی اکشن، زهر، مصونیت یا رای‌گیری خودکار ایجاد نمی‌کند؛ متن منبع باید همراه قواعد کامل میز استفاده شود.',
        en: 'Mafia Play moderator advice: keep roles, poison target, shot order and spent abilities in private notes. Cover private information before showing a screen to the group. Keep public announcements separate from private recording. This reference does not create automatic actions, poison, immunity or ballots; use its source instructions alongside the table’s complete rules.',
      },
      ruleRefs: ['RCR-11'],
    },
    {
      id: 'don',
      title: { fa: 'دن مافیا', en: 'Don' },
      body: {
        fa: 'دن رئیس تیم مافیاست و دستور اکشن تیم با اوست. کارآگاه برای او پاسخ شهروندی می‌گیرد. دن یک پادزهر شخصی دارد و اگر عطار به او زهر بدهد، می‌تواند از آن استفاده کند. او قابلیت یاکوزا دارد و ترتیب تیر جنگی و مشقی تفنگ معتمد را تعیین می‌کند. این صفحه، هزینه و شکست سوداگری، جانشین دن و همه محدودیت‌های انتخاب هدف را توضیح نمی‌دهد.',
        en: 'Don leads Mafia and directs its team action. Detective receives a Town result for Don. Don has one personal antidote to use if Apothecary poisons him. He has Yakuza recruitment and determines the trusted player’s live/blank shot order. This page does not define recruitment cost or failure, Don’s successor, or every legal target.',
      },
      ruleRefs: ['RCR-03'],
    },
    {
      id: 'witch',
      title: { fa: 'ساحره', en: 'Witch' },
      body: {
        fa: 'ساحره رتبه دوم مافیاست. شب یک شهروند را انتخاب می‌کند؛ اگر آن شهروند توانایی داشته باشد، توانایی همان شب روی خودش اجرا می‌شود. نمونه منبع، زهر خوردن خود عطار است. متن می‌گوید اگر دن در روز اول خارج شود، پادزهرش به ساحره می‌رسد. این عبارت را به شرط مخصوص تفنگ یا همه مرگ‌های روزهای دیگر تبدیل نکن؛ جزئیات آن حالت‌ها در این فایل نیست.',
        en: 'Witch is Mafia’s second rank. At night she chooses a Town player; that player’s role action is turned onto its owner. The printed example is Apothecary poisoning themself. The PDF says Don’s day-one exit passes his antidote to Witch. It does not narrow that sentence to a gun-only exit or define every later death case.',
      },
      ruleRefs: ['RCR-04'],
    },
    {
      id: 'executioner',
      title: { fa: 'جلاد', en: 'Executioner' },
      body: {
        fa: 'جلاد رتبه سوم مافیاست. فایل، او را معادل ناتوی بازپرس معرفی می‌کند و یک شب ناتویی به تیم می‌دهد. معرفی ویدیویی رفقا از خروج با حدس درست نقش صحبت می‌کند. این اشاره‌ها، جدول کامل حدس اشتباه، مصرف فرصت، ترکیب با شلیک تیم یا استثناهای نجات را نمی‌دهند. قواعد یک سناریوی دیگر را فقط به خاطر نام ناتو به این نسخه منتقل نکن.',
        en: 'Executioner is Mafia’s third rank. The PDF refers to Bazpors NATO and gives the team one NATO night. Rofagha’s introductory captions describe an exit after a correct role guess. These references do not provide a complete rule for wrong guesses, spending the opportunity, combining it with the team shot or rescue exceptions. The NATO name does not import another scenario’s full rules.',
      },
      ruleRefs: ['RCR-02', 'RCR-05'],
    },
    {
      id: 'detective-and-suspect',
      title: { fa: 'کارآگاه، مظنون و شهروند ساده', en: 'Detective, Suspect and plain Citizen' },
      body: {
        fa: 'کارآگاه هر شب یک نفر را استعلام می‌کند. پاسخ دن شهروندی است؛ پاسخ مظنون مافیایی است. مظنون، با وجود این پاسخ، شهروندِ بدون توانایی است. اگر ساحره کارآگاه را بزند، پاسخ هر هدفی برای آن شب شهروندی می‌شود. دو شهروند ساده توانایی ویژه ندارند. متن، مظنون و دو شهروند ساده را قابل یاکوزایی می‌داند؛ این فهرست، روند کامل تبدیل نیست. خوداستعلام، تکرار هدف و زمان اثر تبدیل هنوز به قاعده جدا نیاز دارند.',
        en: 'Detective queries one player each night. Don returns Town; Suspect returns Mafia. Suspect is nevertheless Town with no special ability. A Witch-hit Detective receives Town for any queried target that night. The two plain Citizens have no special power. The PDF names Suspect and the two plain Citizens as recruitable; it does not give the complete conversion procedure. Self-query, repeated targets and conversion timing need further rules.',
      },
      ruleRefs: ['RCR-06'],
    },
    {
      id: 'blacksmith',
      title: { fa: 'آهنگر', en: 'Blacksmith' },
      body: {
        fa: 'آهنگر هر شب یک نفر را نجات می‌دهد و در حالت عادی فقط یک بار در بازی می‌تواند خودش را نجات دهد. اگر ساحره او را انتخاب کند، نجات همان شب روی خود آهنگر انجام می‌شود؛ این نجات اجباری از فرصت عادی خودنجات کم نمی‌کند. این استثنا دو نجات در یک شب نمی‌سازد و به تنهایی مصونیت از زهر یا همه حمله‌ها را ثابت نمی‌کند.',
        en: 'Blacksmith saves one player each night and has one ordinary self-save for the game. If Witch targets Blacksmith, that night’s save is forced onto Blacksmith without spending the ordinary self-save. This exception does not create two saves that night or establish protection against poison or every attack.',
      },
      ruleRefs: ['RCR-07'],
    },
    {
      id: 'heir',
      title: { fa: 'وارث', en: 'Heir' },
      body: {
        fa: 'وارث در شب معارفه یک نفر را انتخاب می‌کند. منبع تا وقتی شخص انتخاب‌شده در بازی است، از نامیرایی وارث صحبت می‌کند؛ اگر هدف مافیا باشد، وارث از همان شب میراست. با خروج یک شهروند توانمند، نقش او به وارث می‌رسد و مصرف‌های قبلی دوباره شارژ نمی‌شوند. انتخاب مظنون یا یکی از دو شهروند ساده، توانایی تازه‌ای برای ارث بردن ندارد. متن، نامیرایی را به یک نوع حمله محدود نمی‌کند و جدول همه علت‌های مرگ را هم نمی‌دهد. انتخاب مافیا به خودی خود به معنی مافیا شدن وارث نیست.',
        en: 'Heir chooses one player on introduction night. The PDF describes Heir as immortal while that chosen player remains; choosing Mafia makes Heir mortal from that night. When a powered Town anchor leaves, Heir takes that role without resetting spent abilities. Suspect or either plain Citizen provides no inherited power. The PDF neither limits immortality to one attack kind nor supplies an all-cause death table. Choosing Mafia does not itself say that Heir becomes Mafia.',
      },
      ruleRefs: ['RCR-08'],
    },
    {
      id: 'apothecary',
      title: { fa: 'زهر و پادزهر عطار', en: 'Apothecary’s resources' },
      body: {
        fa: 'عطار یک زهر و یک پادزهر دارد و در شبی که زهر را استفاده می‌کند، یک نفر را هدف می‌گیرد. می‌تواند پادزهر را به خودش بدهد. اگر ساحره عطار را انتخاب کند، زهر وارد بدن خود عطار می‌شود و او همچنان می‌تواند پادزهر را به خودش بدهد. مصرف این منابع، حضور هدف و مرحله اعلان را جدا یادداشت کن؛ زمان حل برخورد زهر با شلیک یا حفاظت در فایل کامل نشده است.',
        en: 'Apothecary has one poison and one antidote, choosing one recipient when using poison. Self-antidote is allowed. Witch targeting Apothecary makes Apothecary poison themself, with self-antidote still possible. Record resource use, recipient presence and disclosure stage separately. The PDF does not complete poison’s ordering against shots or protection.',
      },
      ruleRefs: ['RCR-09', 'RCR-11'],
    },
    {
      id: 'poison-disclosure',
      title: { fa: 'چه زمانی زهر را اعلام کنیم؟', en: 'Separate the two poison announcements' },
      body: {
        fa: 'اگر گیرنده زهر هنوز در بازی باشد، صبح بعد فقط اعلام می‌شود که زهر وارد بازی شده است؛ نام او در آن اعلان گفته نمی‌شود. اگر تا آغاز شب بعد از بازی خارج نشده باشد، در ابتدای آن شب هویت گیرنده اعلام و رای پادزهر گرفته می‌شود. هر دو شرطِ ماندن در بازی را رعایت کن. «خواب نیمروزی» یا زمان‌بندی روایت دیگری را جای عبارت شبِ این فایل نگذار.',
        en: 'If the poisoned recipient remains in play, the next dawn announces only that poison has entered the game, without naming the recipient. If that player has not left by the following night, identify the recipient at that night’s start and hold the antidote vote. Both presence checks matter. Do not replace this PDF’s night timing with another narration’s midday or pre-night wording.',
      },
      ruleRefs: ['RCR-09'],
    },
    {
      id: 'antidote-vote',
      title: { fa: 'رای شبانه پادزهر', en: 'Read the antidote vote narrowly' },
      body: {
        fa: 'فقط گیرنده زهر حق رای ندارد و در تعداد رای‌دهندگان حساب نمی‌شود. عطار به عنوان یک نقش جداگانه از رای محروم نشده است؛ اگر خودش گیرنده زهر باشد، همان استثنای گیرنده شامل اوست. متن، حدنصاب را نصف به‌علاوه یک می‌گوید و روش گرد کردن تعداد فرد را مشخص نمی‌کند. پس از رای موافقِ دارای این حدنصاب، عطار حاضر هنوز می‌تواند پادزهر را بدهد یا ندهد؛ در صورت ندادن، فرد کشته شب است. شاخه رای ناموافق یا کمتر از حدنصاب با عطار حاضر کامل نشده است. اگر عطار در بازی نباشد، ملاک دادن پادزهر، رای همان شب است. این رای را قاعده رای‌گیری عادی روز حساب نکن.',
        en: 'Only the poisoned recipient is excluded from voting and the voter count. Apothecary is not separately excluded; a self-poisoned Apothecary is excluded as the recipient. The printed threshold is half plus one, with no odd-number rounding method. After favorable approval at that threshold, a present Apothecary may still grant or withhold antidote; withholding makes the recipient a night victim. A negative or below-threshold vote with Apothecary present is not fully specified. If Apothecary is out, that night’s vote determines the antidote. This is not an ordinary daytime ballot rule.',
      },
      ruleRefs: ['RCR-09'],
    },
    {
      id: 'trust-vote',
      title: { fa: 'روز اول: انتخاب معتمد', en: 'Day one: choose the trusted player' },
      body: {
        fa: 'در پایان روز اول، به جای رای‌گیری عادی، همه معتمد خود را معرفی می‌کنند. معرفی‌ها از ابتدای نوبت صحبت و در پایان صحبت هر نفر انجام می‌شود. نمی‌توان به خود رای اعتماد داد. کسی که بیشترین اعتماد را دارد، معتمد و صاحب تفنگ می‌شود. فایل، برنده تساوی یا شیوه شکستن تساوی را تعیین نمی‌کند؛ «بیشترین» را خودسرانه به حدنصاب نصف یا قرعه تبدیل نکن.',
        en: 'At the end of day one, players identify a trusted player instead of holding the ordinary ballot. Follow speaking order, with each nomination at the end of that person’s turn. Self-trust is forbidden. The highest total becomes the trusted player and gun holder. The PDF gives no trust-tie procedure; highest total must not be replaced by a half threshold or a random tie-break.',
      },
      ruleRefs: ['RCR-10'],
    },
    {
      id: 'defenders-and-order',
      title: { fa: 'دو مدافع و ترتیب تیرها', en: 'Choose two defenders and set the shot order' },
      body: {
        fa: 'معتمد دو نفر را برای دفاع انتخاب می‌کند و یک تفنگ با یک تیر جنگی و یک تیر مشقی دارد. در خواب نیمروزی، مافیا ترتیب تیر جنگی و مشقی را به گرداننده می‌گوید؛ صفحه دن تعیین این ترتیب را به او می‌دهد. سپس دو نفر دفاع می‌کنند و معتمد هدف شلیک را انتخاب می‌کند. برای گردانندگی، ترتیب را خصوصی یادداشت کن؛ این توصیه ثبت است و حق افشای اطلاعات تازه‌ای نمی‌سازد.',
        en: 'The trusted player chooses two defenders and receives one live and one blank shot. During the midday closed-eye interval, Mafia tells the moderator the live/blank order; Don’s page assigns that choice to him. The two players then defend and the trusted player chooses a shot target. Keep the order in a private moderator note; that recording advice grants no extra disclosure.',
      },
      ruleRefs: ['RCR-03', 'RCR-10', 'RCR-11'],
    },
    {
      id: 'shots-and-exit',
      title: { fa: 'شلیک و پایان این مرحله', en: 'Apply only the stated gun limits' },
      body: {
        fa: 'پس از دفاع‌ها، متن شلیک‌ها را الزامی می‌داند. معتمد حداکثر یک تیر می‌تواند هوایی بزند و نمی‌تواند دو بار به یک نفر شلیک کند. اگر کسی با تیر خارج شود، گرداننده ساید او را اعلام می‌کند و بازی وارد شب می‌شود. فایل در این بند وصیت نمی‌گوید. الزام جمعِ شلیک‌ها و رفتن به شب پس از خروج، تکلیف تیر دومِ باقی‌مانده پس از تیر جنگی اول را روشن نمی‌کند. آن شاخه و حالت بدون خروج را پیش از بازی کامل با قاعده مشخص کنید.',
        en: 'After the defenses, the PDF makes the shots obligatory. At most one may be fired into the air, and the same person cannot be shot twice. A gun exit is followed by an alignment announcement and entry into night. This passage states no will. Its plural shot obligation and exit-to-night wording do not settle the unused second shot after a live first shot. That branch and a no-exit ending need a fixed rule before a full game.',
      },
      ruleRefs: ['RCR-10'],
    },
    {
      id: 'day-one-example',
      title: { fa: 'مثال ساخته‌شده: معتمد بدون تساوی', en: 'Authored example: a non-tied trust vote' },
      body: {
        fa: 'این مثال را مافیابازی برای تمرین همین بندها ساخته است، نه ناشر. ده صندلی A تا J داریم: A و B و D و E به C اعتماد می‌کنند؛ C و F به D؛ G به E؛ H به F؛ I به G؛ J به H. جمع آرا ۱۰ است، خودرای نداریم و C با ۴ رای، بالاتر از D با ۲ رای، معتمد می‌شود. C دو مدافع A و B را انتخاب می‌کند. برای همین مثال، ترتیب اعلام‌شده مافیا «اول مشقی، دوم جنگی» است. C اول A را می‌زند؛ تیر مشقی است و A از این تیر خارج نمی‌شود. سپس B را می‌زند؛ تیر جنگی است و B خارج می‌شود. در این مثال B شهروند ساده است؛ گرداننده ساید شهر را می‌گوید و به شب می‌رویم. تمرین همین‌جا تمام می‌شود؛ نه برد تیمی نتیجه می‌گیریم و نه از این مسیر، قاعده تیر جنگی اول یا تساوی می‌سازیم.',
        en: 'Mafia Play authored this example to practise these clauses; it is not a publisher example. Use seats A-J. A, B, D and E trust C; C and F trust D; G trusts E; H trusts F; I trusts G; J trusts H. There are ten votes and no self-votes. C wins with four, ahead of D’s two. C chooses defenders A and B. For this example, Mafia specifies blank first, live second. C shoots A first: the blank causes no exit. C then shoots B: the live shot eliminates B. B is a plain Citizen in this example, so the moderator announces Town and enters night. Stop the exercise here. It establishes no team victory, live-first remainder rule or tie procedure.',
      },
      ruleRefs: ['RCR-10', 'RCR-11'],
    },
    {
      id: 'antidote-example',
      title: { fa: 'مثال ساخته‌شده: رای موافق پادزهر', en: 'Authored example: favorable antidote approval' },
      body: {
        fa: 'مثال مافیابازی: ۹ نفر در بازی مانده‌اند. گیرنده زهر با عطار فرق دارد و از رای و مخرج حذف می‌شود؛ پس ۸ رای‌دهنده داریم و عطار یکی از آن‌هاست. ۵ رای موافق، نصف به‌علاوه یکِ ۸ است. پس از اعلام موافقت، عطار حاضر تصمیم می‌گیرد: دادن پادزهر، این خروج ناشی از زهر را متوقف می‌کند؛ ندادن آن، گیرنده را کشته شب می‌کند. این مثال فقط شاخه موافق را نشان می‌دهد. رای منفی با عطار حاضر، مخرج فرد و برخورد با شلیک را حل نمی‌کند.',
        en: 'Mafia Play example: nine players remain. The poisoned recipient is not Apothecary and is excluded, leaving eight voters including Apothecary. Five favorable votes equal half of eight plus one. After approval is announced, the present Apothecary decides: granting antidote prevents this poison exit; withholding makes the recipient a night victim. This example covers only the favorable branch. It does not settle a negative vote with Apothecary present, an odd denominator or interaction with a shot.',
      },
      ruleRefs: ['RCR-09', 'RCR-11'],
    },
    {
      id: 'resource-examples',
      title: { fa: 'دو مثال درباره فرصت‌های مصرف‌شده', en: 'Keep spent abilities spent' },
      body: {
        fa: 'مثال‌های مافیابازی بر پایه صفحات آهنگر و وارث: اگر آهنگر هنوز خودنجات عادی را خرج نکرده باشد و ساحره نجاتش را به خودش برگرداند، همان یک فرصت عادی برای بعد باقی می‌ماند؛ این به معنی دو نجات در آن شب نیست. در مثال جداگانه، آهنگر خودنجاتش را قبلا خرج کرده و بعد از بازی خارج می‌شود. وارثی که او را انتخاب کرده بود، نقش را با خودنجاتِ مصرف‌شده می‌گیرد و فرصت تازه دریافت نمی‌کند. این مثال‌ها درباره ترتیب مرگ و ارث بردن در برخورد چند اثر حکمی نمی‌دهند.',
        en: 'Mafia Play examples based on the Blacksmith and Heir pages: if Blacksmith has not spent the ordinary self-save, Witch forcing a self-save leaves that ordinary opportunity available later; it does not give two saves that night. In a separate example, Blacksmith has already spent the self-save and then leaves. Heir, having chosen Blacksmith, inherits the role with that self-save still spent. These examples do not decide death/inheritance ordering when several effects collide.',
      },
      ruleRefs: ['RCR-07', 'RCR-08', 'RCR-11'],
    },
    {
      id: 'played-will-order',
      title: rofaghaCapoReferenceCases[4].title,
      body: {
        fa: [
          rofaghaCapoReferenceCases[4].position.fa,
          rofaghaCapoReferenceCases[4].result.fa,
          rofaghaCapoReferenceCases[4].limits.fa,
        ].join('\n'),
        en: [
          rofaghaCapoReferenceCases[4].position.en,
          rofaghaCapoReferenceCases[4].result.en,
          rofaghaCapoReferenceCases[4].limits.en,
        ].join('\n'),
      },
      ruleRefs: ['RCR-12', 'RCR-13'],
    },
    {
      id: 'played-poison-and-save',
      title: rofaghaCapoReferenceCases[5].title,
      body: {
        fa: [
          rofaghaCapoReferenceCases[5].position.fa,
          rofaghaCapoReferenceCases[5].result.fa,
          rofaghaCapoReferenceCases[5].limits.fa,
        ].join('\n'),
        en: [
          rofaghaCapoReferenceCases[5].position.en,
          rofaghaCapoReferenceCases[5].result.en,
          rofaghaCapoReferenceCases[5].limits.en,
        ].join('\n'),
      },
      ruleRefs: ['RCR-12', 'RCR-13'],
    },
    {
      id: 'ordinary-vote-point',
      title: rofaghaCapoReferenceCases[6].title,
      body: {
        fa: [
          rofaghaCapoReferenceCases[6].position.fa,
          rofaghaCapoReferenceCases[6].result.fa,
          rofaghaCapoReferenceCases[6].limits.fa,
        ].join('\n'),
        en: [
          rofaghaCapoReferenceCases[6].position.en,
          rofaghaCapoReferenceCases[6].result.en,
          rofaghaCapoReferenceCases[6].limits.en,
        ].join('\n'),
      },
      ruleRefs: ['RCR-12', 'RCR-13'],
    },
    {
      id: 'before-full-play',
      title: {
        fa: 'پیش از یک بازی کامل چه چیزهایی لازم است؟',
        en: 'Complete the table rules before full play',
      },
      body: {
        fa: 'یک برگه قواعد کامل و جدا لازم دارید: نصاب، رای‌دهندگان، نامزدها و تساویِ رای عادی روز؛ ترتیب بیداری و ترتیب حل اثرهای شب؛ هدف‌های مجاز و برخورد مرگ، زهر، حفاظت و نامیرایی؛ هزینه و شکست و زمان تبدیل در سوداگری؛ شرط برد و زمان بررسی آن؛ و شاخه‌های ناقص روز اول و پادزهر. برای این‌ها قاعده منبع یا انتخاب صریح میز را پیش از تقسیم کارت بنویسید. نام نقش، ترتیب صفحه‌های فایل یا یک دور نمونه، پاسخ این پرسش‌ها نیست.',
        en: 'A full game needs a separate complete rules card: ordinary-day thresholds, voters, candidates and ties; wake order and night effect order; legal targets and death/poison/protection/immunity interactions; recruitment cost, failure and conversion timing; victory conditions and checkpoints; and the incomplete day-one and antidote branches. Obtain the source rule or write an explicit table choice before dealing. Role names, PDF page order and one sample round do not supply those rules.',
      },
      ruleRefs: ['RCR-01', 'RCR-11', 'RCR-12'],
    },
    {
      id: 'source-boundary',
      title: { fa: 'همین فایل را با روایت دیگری یکی نکنیم', en: 'Keep the source versions separate' },
      body: {
        fa: 'این متن، بازنویسی مستقلِ نکات فایل رفقاست و تصویر، متن کامل یا گویندگی ناشر را بازنشر نمی‌کند. فایل برای رفقا تهیه شده و روی جلد، طراحی به مجموعه دن کلاب نسبت داده شده است؛ شماره چاپ رسمی مشخص نیست. درس دن ۲۰۲۴، روایت برنامه ۲۰۲۵ و ترکیب‌های بزرگ‌تر را قواعد یکسان فرض نکنید. به‌ویژه تعداد افراد محروم از رای پادزهر، شرط انتقال پادزهر، وصیت و محدودیت تیر هوایی را از روایت دیگری به این مرجع نیاورید.\nنمونه‌های اجرای رفقا با زمان خودشان جدا آمده‌اند. دریافت تازه ۹۷۴ قطعه متنِ همان اجراست، نه مرجع مستقل دوم یا بررسی صدا. شمار ناقص رأی خروج و عبارت آسیب‌دیده یاکوزا را به قانونِ تساوی، شکست جذب یا برد تبدیل نکنید.',
        en: 'This is an original paraphrase of the Rofagha file, without publisher art, full text or narration. The cover says it was prepared for Rofagha and credits design to Don Club; no numbered printing is established. Do not treat the 2024 Don lesson, 2025 program narration or larger decks as identical rules. In particular, do not import another source’s antidote voter exclusions, transfer condition, will or air-shot limits.\nThe Rofagha played cases retain their own timestamps. The new 974-row capture is the same event, not a second independent authority or audio review. Its damaged exit tally and Yakuza phrase establish no tie, failed-recruitment or victory rule.',
      },
      ruleRefs: ['RCR-01', 'RCR-12'],
    },
  ],
};

export const rofaghaCapoReferenceEntry = {
  id: 'rofagha-capo-role-reference',
  scenarioId: 'fa_capo',
  version: 'pdf-1dab1815f052-reference-2',
  support: 'source-reference',
  scope: {
    fa: 'مرجع نقش‌ها و هفت نمونه محدود از PDF و اجرای رفقا؛ برای بازی کامل به قواعد جدا نیاز دارد.',
    en: 'Role reference with seven bounded PDF and played-source cases; a full game needs separate rules.',
  },
  referenceRoster: [
    { roleId: 'don', count: 1, side: 'mafia' },
    { roleId: 'witch', count: 1, side: 'mafia' },
    { roleId: 'executioner', count: 1, side: 'mafia' },
    { roleId: 'blacksmith', count: 1, side: 'town' },
    { roleId: 'detective', count: 1, side: 'town' },
    { roleId: 'apothecary', count: 1, side: 'town' },
    { roleId: 'heir', count: 1, side: 'town' },
    { roleId: 'suspect', count: 1, side: 'town' },
    { roleId: 'citizen', count: 2, side: 'town' },
  ],
  dayOneExample: {
    kind: 'project-authored',
    seats: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
    trustVotes: { A: 'C', B: 'C', C: 'D', D: 'C', E: 'C', F: 'D', G: 'E', H: 'F', I: 'G', J: 'H' },
    trusted: 'C',
    defenders: ['A', 'B'],
    shots: [
      { target: 'A', ammunition: 'blank', exits: false },
      { target: 'B', ammunition: 'live', exits: true },
    ],
    victimSide: 'town',
    stopAt: 'night-entry',
  },
  antidoteExample: {
    kind: 'project-authored',
    presentPlayers: 9,
    excludedPoisonedRecipients: 1,
    eligibleVoters: 8,
    apothecaryIncluded: true,
    favorableVotes: 5,
    threshold: 5,
    branch: 'favorable-only',
  },
  cases: rofaghaCapoReferenceCases,
  sourcePins: [
    { sourceId: 'RCR-01', sha256: pdfSha256, bytes: 1633096 },
    { sourceId: 'RCR-12', sha256: playedSha256, bytes: 126648 },
  ],
  sources: rofaghaCapoReferenceSources,
  guide: rofaghaCapoReferenceGuide,
} as const;
