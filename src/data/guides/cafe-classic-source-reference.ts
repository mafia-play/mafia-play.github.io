import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const filePostUrl = 'https://t.me/cafe_mafia_channel/4136';
const deckPostUrl = 'https://t.me/cafe_mafia_channel/4137';

export const cafeClassicSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'CAFREF-01',
    title: 'Cafe Mafia: Classic Advanced v2.0, actual seven-page PDF',
    url: filePostUrl,
    locator:
      'PDF acquired through the root in-session browser December 30, 2026 and independently read as seven complete rendered pages. 946,024 bytes; SHA-256 95c45e84e3f583d62690ba9098110541f9147c5382a26145d243972dd8e36b43. Every page heading says 24 players. Pages 1-4 contain Town roles, pages 5-6 Mafia roles and page 7 Nero plus Game Notes. Text extraction was checked against all page images. PDF metadata creation date September 11, 2021 is not a verified publication date. This reading does not supply missing exit ballots, full effect order or team-victory precedence.',
    accessedAt: null,
  },
  {
    id: 'CAFREF-02',
    title: 'Cafe Mafia: adjacent v2.0 file announcement',
    url: filePostUrl,
    locator:
      'Actual root in-session visible post captured and independently read December 30, 2026: forwarded attachment named Cafe Mafia_Classic_Advanced_v2.0.pdf, displayed 923.9 KB. Pinned visible text has 86 bytes; SHA-256 126381b491016d592a00a4f5d0257c4500b6bdbcc02b925a8811976d797c318d. The announcement identifies the attachment; its metadata is not a second reading of the rulebook or a separate authority.',
    accessedAt: null,
  },
  {
    id: 'CAFREF-03',
    title: 'Cafe Mafia: adjacent nineteen-card Advanced deck',
    url: deckPostUrl,
    locator:
      'Actual root in-session visible post captured and independently read December 30, 2026, including all six Mafia, twelve Town and Nero entries. Pinned text has 611 bytes; SHA-256 f7e9cea8a69c640242017a805199482503e4a7e268705c7b09683e80167cc3f5. The post gives two Doctor self-saves, three Sniper shots, three true Gunsmith rounds, three Mason additions and one three-person Spider weave. Its nineteen-card roster is kept separate from the PDF heading of 24 players; no undocumented adaptation is assumed.',
    accessedAt: null,
  },
];

export const cafeClassicAdvertisedDeck = {
  sourceId: 'CAFREF-03',
  total: 19,
  teams: {
    mafia: ['don', 'spy', 'terrorist', 'saboteur', 'riddler', 'pado'],
    town: [
      'hacker',
      'doctor',
      'sniper',
      'commander',
      'cowboy',
      'gunsmith',
      'mason',
      'tyler',
      'bodyguard',
      'vest-maker',
      'priest',
      'spider',
    ],
    independent: ['nero'],
  },
  publishedQuotas: {
    saboteurTargetsPerNight: 2,
    riddlerGuesses: 3,
    doctorSelfSaves: 2,
    sniperShots: 3,
    gunsmithTrueRounds: 3,
    masonAdditions: 3,
    spiderWeaves: 1,
    spiderPeoplePerWeave: 3,
    vestMakerArmor: 2,
  },
} as const;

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
    readonly pages: readonly number[];
    readonly basis: 'direct-source-clause' | 'consequence-of-explicit-clauses';
  };
}

export const cafeClassicSourceReferenceExamples: readonly ReferenceExample[] = [
  {
    id: 'cafe-defense-nineteen',
    title: { fa: 'ورود به دفاع با نوزده نفر', en: 'Nomination with nineteen in play' },
    situation: {
      fa: 'نوزده نفر در بازی حاضرند و بعداً دو نفر وارد دفاع می‌شوند.',
      en: 'Nineteen people are in play; later, two people enter defense.',
    },
    result: {
      fa: 'ورود به دفاع نه رأی می‌خواهد و هر دو مدافع حق رأی دارند.',
      en: 'Defense entry needs nine votes and both defenders may vote.',
    },
    limits: {
      fa: 'این مثال نصاب خروج، رأی به خود، تساوی یا نتیجه رأی دوم را تعیین نمی‌کند.',
      en: 'This does not determine the exit threshold, self-voting, ties or the final ballot result.',
    },
    expected: { nominationVotes: 9, twoDefendersMayVote: true },
    source: { sourceId: 'CAFREF-01', url: filePostUrl, pages: [7], basis: 'consequence-of-explicit-clauses' },
  },
  {
    id: 'cafe-hacker-white-list',
    title: { fa: 'هکر و استثنای گادفادر', en: 'Hacker and the Godfather exception' },
    situation: {
      fa: 'هکر یک شهروند، گادفادر و نرونِ قبل از فندک را در لیست سه‌نفره می‌گذارد. در یک حالت جدا، لیست شامل سه مافیای غیرگادفادر است.',
      en: 'Hacker lists a Town player, Godfather and Nero before ignition. A separate list contains three non-Godfather Mafia.',
    },
    result: {
      fa: 'لیست اول سفید و لیست دوم غیرسفید است؛ یکسان‌بودن تیم هر سه مافیا آن را سفید نمی‌کند.',
      en: 'The first list is white and the second is nonwhite. Three Mafia sharing a team does not make their list white.',
    },
    limits: {
      fa: 'پاسخ نرون پس از فندک و همه قواعد تکرار یا خودانتخابی در این مثال حل نمی‌شوند.',
      en: 'Nero after ignition and all repeat or self-selection permissions remain outside this case.',
    },
    expected: { exceptionList: 'white', threeOrdinaryMafia: 'nonwhite' },
    source: { sourceId: 'CAFREF-01', url: filePostUrl, pages: [1], basis: 'direct-source-clause' },
  },
  {
    id: 'cafe-commander-target',
    title: { fa: 'اسنایپر نام فرمانده را می‌دهد', en: 'Sniper names Commander' },
    situation: {
      fa: 'اسنایپر خود فرمانده را برای شلیک انتخاب کرده است؛ هنوز نجات و مرگ نهایی حل نشده‌اند.',
      en: 'Sniper selects Commander for the shot; rescue and final deaths have not yet been resolved.',
    },
    result: {
      fa: 'گرداننده تأیید را از فرمانده نمی‌پرسد؛ شات فرمانده و فایربک اسنایپر در همین شاخه مطرح‌اند.',
      en: 'The moderator does not ask Commander for approval. This branch has the Commander shot and Sniper fireback.',
    },
    limits: {
      fa: 'بند پزشک درباره نجات در برابر تیر اسنایپر به مافیاست و نجات فایربکِ خود اسنایپر را جدا تعیین نمی‌کند. این مثال مرگ نهایی هر دو یا هزینه تیر ردشده را ادعا نمی‌کند.',
      en: 'The Doctor clause concerns rescue against Sniper fire hitting Mafia; it does not separately define rescue of the firing Sniper from fireback. This case asserts neither both final deaths nor a rejected-proposal cost.',
    },
    expected: { commanderApprovalAsked: false, commanderShot: true, sniperFireback: true },
    source: { sourceId: 'CAFREF-01', url: filePostUrl, pages: [1, 2], basis: 'direct-source-clause' },
  },
  {
    id: 'cafe-mortar-ends-day',
    title: { fa: 'خمپاره به تروریست بدون جلیقه', en: 'Mortar hits an unvested Terrorist' },
    situation: {
      fa: 'اولین تیر اصلیِ خرابکاری‌نشده به تروریستِ بدون جلیقه می‌خورد و حفاظت دیگری در مثال نیست.',
      en: 'The first unsabotaged true round hits an unvested Terrorist, with no other protection in this case.',
    },
    result: {
      fa: 'هدف خارج و شب شروع می‌شود. تروریست فرصت اکت روزانه بعدی ندارد و تیم هدف همان لحظه اعلام نمی‌شود.',
      en: 'The target exits and night starts. Terrorist gets no subsequent day action, and the target side is not announced immediately.',
    },
    limits: {
      fa: 'این نتیجه از قطع صریح اکت‌های روز با خمپاره است؛ برخورد زنجیره عنکبوت یا همه تقدم‌های برد را تعیین نمی‌کند.',
      en: 'This follows the explicit mortar interruption of day actions. Spider chains and all victory precedence are not determined.',
    },
    expected: {
      targetExits: true,
      nightStarts: true,
      terroristDayAction: false,
      immediateSideDisclosure: false,
    },
    source: { sourceId: 'CAFREF-01', url: filePostUrl, pages: [2], basis: 'direct-source-clause' },
  },
  {
    id: 'cafe-masonic-spy-nero',
    title: { fa: 'جاسوس در دو نوع مرگ ماسونی', en: 'Spy in two Masonic-death branches' },
    situation: {
      fa: 'جاسوس قبلاً به گروه ماسونی اضافه شده است. در یک حالت مافیای غیرجاسوس اضافه می‌شود و در حالت جدا نرون اضافه می‌شود.',
      en: 'Spy is already in the Masonic group. One branch adds non-Spy Mafia; a separate branch adds Nero.',
    },
    result: {
      fa: 'جاسوس از مرگ ماسونیِ معمول مستثناست، اما در مرگ ماسونی ناشی از اضافه‌شدن نرون می‌میرد.',
      en: 'Spy is exempt from ordinary Masonic death but dies when Nero addition causes that death.',
    },
    limits: {
      fa: 'ورود خود جاسوس، به‌تنهایی مرگ ماسونی ایجاد نمی‌کند. این مثال تقدم مرگ هم‌زمان اعضا یا پایان بازی را نمی‌سازد.',
      en: 'Adding Spy alone causes no Masonic death. This case does not supply simultaneous-death order or the game ending.',
    },
    expected: { spySurvivesOrdinaryMasonicDeath: true, spySurvivesNeroMasonicDeath: false },
    source: { sourceId: 'CAFREF-01', url: filePostUrl, pages: [3, 5, 7], basis: 'direct-source-clause' },
  },
  {
    id: 'cafe-invested-doctor',
    title: { fa: 'سرمایه‌گذاری روی پزشکِ سه‌نجاته', en: 'Investing in a three-save Doctor' },
    situation: {
      fa: 'در نسخه دارای سرمایه‌گذار، پزشک آن شب سه نجات دارد و هدف سرمایه‌گذاری است.',
      en: 'In the version containing Investor, Doctor has three saves that night and receives investment.',
    },
    result: {
      fa: 'مثال خود PDF شش نجات می‌دهد، چون یک اکت اضافه می‌شود؛ افزایش فقط به چهار نجات نیست.',
      en: 'The PDF example grants six saves because an extra act is available, rather than merely increasing the total to four.',
    },
    limits: {
      fa: 'سرمایه‌گذار در اعلان نوزده‌نفره نیست. این مثال سهم نجات خود و برخورد سرمایه‌گذاری با همه نقش‌های دیگر را مشخص نمی‌کند.',
      en: 'Investor is absent from the nineteen-card announcement. Self-save charging and investment against every other role remain unspecified here.',
    },
    expected: { baseSaves: 3, investedSaves: 6, investorInAdvertisedNineteen: false },
    source: { sourceId: 'CAFREF-01', url: filePostUrl, pages: [3], basis: 'direct-source-clause' },
  },
  {
    id: 'cafe-priest-revival',
    title: { fa: 'بازگشت پزشک با کشیش', en: 'Priest brings back Doctor' },
    situation: {
      fa: 'کشیش در روز با رأی خارج شده و یک پزشکِ ازقبل مرده را برمی‌گرداند. خروج کشیش ناشی از ترور یا کابوی نیست.',
      en: 'Priest exits through a day vote and returns a previously dead Doctor. The Priest exit was not caused by Terrorist or Cowboy.',
    },
    result: {
      fa: 'کشیش خارج می‌ماند و فرد برگشته به‌عنوان شهروند ساده ادامه می‌دهد؛ قدرت پزشک بازنمی‌گردد.',
      en: 'Priest remains out and the returned player continues as ordinary Town. Doctor powers do not return.',
    },
    limits: {
      fa: 'خروج با رأی در صورت مسئله پذیرفته شده است؛ این مثال نصاب رأی یا همه برخوردهای احیا و پیوند را تعیین نمی‌کند.',
      en: 'The vote exit is a stated premise. This does not define its threshold or every revival/link interaction.',
    },
    expected: { priestInPlay: false, revivedRole: 'ordinary-town', doctorPowerRestored: false },
    source: { sourceId: 'CAFREF-01', url: filePostUrl, pages: [3], basis: 'consequence-of-explicit-clauses' },
  },
  {
    id: 'cafe-pado-choice',
    title: { fa: 'انتخاب نقش جایگزین توسط پادو', en: 'Pado chooses the replacement role' },
    situation: {
      fa: 'بیش از یک نقش مافیا خارج شده و پادو باید نقش جایگزین را انتخاب کند. تروریستِ شناسایی‌شده نیز میان خروجی‌هاست.',
      en: 'More than one Mafia role has exited and Pado must choose a replacement. An identified Terrorist is among those departures.',
    },
    result: {
      fa: 'انتخاب با خود پادو است و تروریستِ شناسایی‌شده قابل انتخاب نیست؛ پادو ادامه توانایی نقش انتخابی را می‌گیرد.',
      en: 'Pado makes the choice and cannot choose the identified Terrorist. Pado continues the chosen role abilities.',
    },
    limits: {
      fa: 'زمان انتخاب، سهم باقیمانده هر منبع و امکان انتقال دوباره در متن کامل تعیین نشده‌اند.',
      en: 'Exact choice timing, every remaining-resource counter and repeated succession are not fully specified.',
    },
    expected: { chooser: 'pado', identifiedTerroristEligible: false, continuedRoleAbilities: true },
    source: { sourceId: 'CAFREF-01', url: filePostUrl, pages: [5], basis: 'direct-source-clause' },
  },
];

const section = (
  id: string,
  faTitle: string,
  enTitle: string,
  fa: string,
  en: string,
  ruleRefs: readonly string[] = ['CAFREF-01'],
) => ({ id, title: { fa: faTitle, en: enTitle }, body: { fa, en }, ruleRefs });

export const cafeClassicSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'کلاسیک پیشرفته کافه مافیا: مرجع نسخه ۲',
    en: 'Cafe Mafia Advanced Classic: v2 source reference',
  },
  sections: [
    section(
      'scope',
      'مرجع همین فایل و همین اعلان',
      'Keep the file and announcement in view',
      'این مرجع از هفت صفحه کامل PDF کافه مافیا و دو پست کنار آن تهیه شده است. برای مرور قدرت‌ها و برخوردهای صریح همان متن از آن استفاده کنید. قواعد گرگینه یا میز کلاسیک مافیابازی با آن ترکیب نشده‌اند.\nاین مرجع تقسیم نقش، ثبت خودکار قدرت یا نسخه کامل قابل‌اجرا نیست. بندهای معلوم در ادامه آمده‌اند و جاهای واقعاً تعیین‌نشده در پایان جدا مشخص‌اند.',
      'This reference comes from all seven PDF pages and the two adjacent Cafe Mafia posts. Use it to review powers and interactions explicitly stated there. Gorgine and the Mafia Play Classic table are kept separate.\nIt provides no dealing, automatic powers or complete playable edition. Known clauses follow; genuinely unspecified procedures are separated at the end.',
      ['CAFREF-01', 'CAFREF-02', 'CAFREF-03'],
    ),
    section(
      'edition-and-deck',
      'عنوان ۲۴نفره و اعلان نوزده کارت',
      'A 24-player heading and a nineteen-card announcement',
      'پست فایل، نام نسخه ۲ را دارد؛ سربرگ خود PDF دک ۲۴نفره را می‌نویسد. پست بعدی، جداگانه نوزده کارت می‌دهد: دان، جاسوس، تروریست، خرابکار، ریدلر و پادو؛ هکر، پزشک، اسنایپر، فرمانده، کابوی، تفنگدار، ماسون، تایلر، بادیگارد، جلیقه‌ساز، کشیش و عنکبوت؛ و نرون. این همان ۶ مافیا، ۱۲ شهر و یک مستقل است.\nاعلان نوزده‌نفره برای پزشک دو خودنجات، اسنایپر سه تیر، تفنگدار سه تیر اصلی، ماسون سه افزودن و عنکبوت یک بافت سه‌نفره می‌دهد. دو زره جلیقه‌ساز را کنار ظرفیت شبانه یک یا دو جلیقه در PDF بخوانید، نه دو مصرف در کل بازی. سرمایه‌گذار، عقده‌ای، شهروند ساده، مافیای ساده و قلدر در این فهرست نیستند. وجودشان در PDF مجوز افزودنشان به این دک نیست.',
      'The file post names version 2; the PDF itself has a 24-player heading. The next post separately lists nineteen cards: Don, Spy, Terrorist, Saboteur, Riddler and Pado; Hacker, Doctor, Sniper, Commander, Cowboy, Gunsmith, Mason, Tyler, Bodyguard, Vest Maker, Priest and Spider; plus Nero. That is six Mafia, twelve Town and one independent.\nThe nineteen-card post gives two Doctor self-saves, three Sniper shots, three true Gunsmith rounds, three Mason additions and one three-person Spider weave. Read its two Vest Maker armor beside the PDF nightly capacity of one or two vests, not as two lifetime uses. Investor, Aghdei, ordinary Town, ordinary Mafia and Bully are absent from this roster; their PDF entries do not authorize adding them to this deck.',
      ['CAFREF-01', 'CAFREF-02', 'CAFREF-03'],
    ),
    section(
      'hacker',
      'هکر یک لیست می‌پرسد',
      'Hacker queries a list',
      'هکر هر شب یک لیست خصوصی سه‌نفره می‌دهد. پاسخ سفید وقتی است که همه اعضا شهروند باشند، با استثنای سفیدبودن گادفادر و نرون پیش از فندک. در غیر این صورت پاسخ غیرسفید است. حتی سه مافیا در یک لیست هم آن را سفید نمی‌کنند.\nاین نتیجه، شمار دقیق مافیا یا نقش تک‌تک اعضا را اعلام نمی‌کند. کارآگاه تک‌هدف را جای هکر نگذارید؛ پاسخ نرون پس از فندک و همه محدودیت‌های خودانتخابی و تکرار در همین بند مشخص نشده‌اند.',
      'Each night Hacker privately submits three names. The answer is white when all are Town, with Godfather and pre-ignition Nero also treated as white. Otherwise it is nonwhite. Even an all-Mafia list is nonwhite.\nThe answer supplies neither an exact Mafia count nor individual roles. Do not replace Hacker with a single-target Detective. Nero after ignition and all self-selection/repeat restrictions are not specified in this paragraph.',
    ),
    section(
      'doctor',
      'ظرفیت پزشک و تیر اسنایپر به مافیا',
      'Doctor capacity and Sniper fire against Mafia',
      'صفحه یک ظرفیت‌ها را به‌ترتیب تا ۲۴ نفر چهار نجات، تا ۱۵ نفر سه، تا ۱۰ نفر دو و زیر ۱۰ نفر یک نجات می‌نویسد. تعداد خودنجات‌ها را وابسته به تعداد بازیکنان و اعلام راوی در ابتدای بازی می‌داند؛ اعلان نوزده‌نفره مشخصاً دو خودنجات دارد.\nبند پزشک امکان نجات در برابر تیر اسنایپرِ برخوردکرده به مافیا را می‌گوید؛ نجاتِ خود تیرانداز از فایربک در آن صریح نیست. زمان بازشماری ظرفیت با کم‌شدن بازیکنان، منع نجات تکراری و تقدم نجات در برابر همه قدرت‌ها در این متن کامل تعیین نشده‌اند.',
      'Page 1 lists four saves up to 24 players, three up to 15, two up to 10 and one below 10. It leaves the size-dependent self-save quota to the moderator opening announcement; the nineteen-card post specifically gives two self-saves.\nThe Doctor clause permits rescue against Sniper fire hitting Mafia; it does not explicitly grant rescue of the firing Sniper from fireback. The capacity recalculation checkpoint, repeated-save restrictions and rescue precedence against every power are not fully specified.',
      ['CAFREF-01', 'CAFREF-03'],
    ),
    section(
      'bodyguard-and-cowboy',
      'بادیگارد با کابوی تفاوت دارد',
      'Bodyguard and Cowboy have distinct jobs',
      'بادیگارد در شب نامیراست و هنگام برخاستن تروریست در روز می‌تواند برای حفاظت از شهر مقابل ترور برخیزد. متن صریح می‌گوید بادیگارد کابوی نیست، ولی سرنوشت دقیق دو طرف این مقابله را جدا نمی‌نویسد.\nکابوی در جریان عادی بازی، پیش از رأی، می‌تواند یک نفر را همراه خودش خارج کند. تروریستِ خارج‌شده با کابوی هنوز قدرتش را دارد. تیم قربانی کابوی فوراً اعلام می‌شود و گادفادر هم در این اعلام مافیاست.',
      'Bodyguard is immortal at night and may rise against the day Terrorist to protect the town. The text explicitly distinguishes Bodyguard from Cowboy, but does not separately specify the final state of either participant in that interception.\nDuring normal play before voting, Cowboy can remove one person together with self. Terrorist removed by Cowboy still has its power. Announce the Cowboy victim side immediately, including Godfather as Mafia.',
    ),
    section(
      'sniper-and-commander',
      'تأیید فرمانده و یک انتخاب جایگزین',
      'Commander approval and one replacement proposal',
      'اسنایپر هر شب حداکثر یک شلیک می‌کند. راوی نام هدف را به فرمانده می‌دهد و تأیید یا رد را به اسنایپر برمی‌گرداند؛ پس از رد، اسنایپر یک فرصت تعویض هدف دارد. اگر خود فرمانده هدف باشد، بدون پرسیدن از او شات و فایربک اسنایپر مطرح است.\nپس از خروج اسنایپر، فرمانده کار او را ادامه می‌دهد و تیر فرمانده هم فایربک دارد. متن انتقال وظیفه را می‌گوید، ولی همه حساب‌های تیر باقیمانده یا هزینه پیشنهاد ردشده و مرگ هم‌زمان را کامل نمی‌کند. اعلان نوزده‌نفره سه تیر برای اسنایپر دارد.',
      'Sniper fires at most once per night. The moderator relays the target to Commander and returns approval or rejection; a rejection gives Sniper one chance to change the proposal. A Commander target is shot without asking Commander, with Sniper fireback.\nAfter Sniper exits, Commander continues the job and also has fireback. Succession is stated, but every remaining-shot counter, rejected-proposal cost and simultaneous-death branch is not fully defined. The nineteen-card post gives Sniper three shots.',
      ['CAFREF-01', 'CAFREF-03'],
    ),
    section(
      'gunsmith-distribution',
      'دو تحویل، حداکثر یک تیر اصلی',
      'Two deliveries with at most one true round',
      'تفنگدار تیر اصلی محدود و تیر مشقی نامحدود دارد. هر شب می‌تواند دو تیر تحویل دهد: دو مشقی یا یک مشقی و یک اصلی. به خودش فقط مشقی می‌دهد. تعداد اصلی‌ها وابسته به اندازه است و پست نوزده‌نفره سه اصلی می‌گوید.\nاولین تیر اصلیِ خرابکاری‌نشده خمپاره است. اگر تیر اصلی خرابکاری شود، متن تیر دوم را خمپاره می‌داند. از این دو جمله، همه حالت‌های خرابکاری چند تیر یا بازگشت منابع را فراتر از بند صریح بعدی نسازید.',
      'Gunsmith has limited true rounds and unlimited blanks. Each night permits two deliveries: two blanks or one blank and one true round. Self may receive only a blank. True-round count depends on size; the nineteen-card post supplies three.\nThe first unsabotaged true round is a mortar. If the true round is sabotaged, the text makes the second round the mortar. This does not settle every multiple-sabotage or returned-resource branch.',
      ['CAFREF-01', 'CAFREF-03'],
    ),
    section(
      'mortar-interruption',
      'خمپاره روز را قطع می‌کند',
      'Mortar interrupts the day',
      'با اصابت خمپاره، قربانی فوراً خارج و شب شروع می‌شود. اکت روزانه بعدی، از جمله کابوی، تروریست و تیر اصلی دومِ ناشی از سرمایه‌گذاری، انجام نمی‌شود. جلیقه در برابر خمپاره مقاومت دارد.\nتیم کسی که تیر می‌خورد همان لحظه اعلام نمی‌شود؛ متن آن را به استعلام وضعیت روز بعد می‌سپارد. زمان‌بندی استعلام و برخورد خمپاره با همه پیوندها و بردها در این بند کامل نیست.',
      'A mortar victim exits immediately and night begins. Further day actions, including Cowboy, Terrorist and an invested second true round, do not occur. A vest resists the mortar.\nThe shot victim side is not announced immediately; the text leaves it to the next day status inquiry. Status-inquiry procedure and every link/victory collision are not fully defined here.',
    ),
    section(
      'gun-cost-and-return',
      'نزدن تیر هم ممکن است آن را بسوزاند',
      'Withholding a true round can still spend it',
      'دارنده‌ای که به خرابکاری شک دارد می‌تواند تیر اصلی را نزند، ولی تیر می‌سوزد. اگر دارنده تیر اصلی همان شب شات شود، تیر به تفنگدار بازمی‌گردد. این جمله، همه انواع خروج یا نجات از شات را جدا طبقه‌بندی نمی‌کند.\nPDF یک استثنای دیگر هم دارد: تیر اصلیِ شلیک‌شده توسط گروه مافیا، قلدر را خارج می‌کند؛ این را با مصونیت قلدر از شات معمول شب یکی نکنید. قلدر در دک نوزده‌نفره اعلان‌شده نیست.',
      'A holder suspecting sabotage may withhold the true shot, but the round burns. If the true-round holder is shot that same night, the round returns to Gunsmith. The sentence does not separately classify every departure or rescued-shot case.\nThe PDF also says a Mafia-fired true round removes Bully. Keep that distinct from Bully immunity to the ordinary Mafia night shot. Bully is absent from the advertised nineteen cards.',
    ),
    section(
      'mason-and-tyler',
      'آشنایی ماسون و تایلر، سپس افزودن',
      'Mason and Tyler recognize before additions',
      'ماسون و تایلر در شب معارفه آشنا می‌شوند. ماسون از شب اول به بعد هر شب یک نفر به گروه اضافه می‌کند و بعد از خروج ماسون، تایلر راهش را ادامه می‌دهد. تعداد افزودن‌ها در ابتدای بازی اعلام می‌شود و پست نوزده‌نفره سه مورد دارد.\nافزودن مافیای غیرجاسوس مرگ ماسونی ایجاد می‌کند. اعلام نقش در گروه ممنوع است. این متن همه زمان‌های دقیق انتقال، مانده فرصت‌ها و مشورت مجاز گروه را نمی‌نویسد.',
      'Mason and Tyler recognize each other on introduction night. From the first night onward Mason adds one person per night; Tyler continues after Mason exits. Announce the addition quota at the start; the nineteen-card post gives three.\nAdding non-Spy Mafia causes Masonic death. Role disclosure inside the group is forbidden. Exact succession checkpoints, all remaining-use transfers and permitted group consultation are not fully stated.',
      ['CAFREF-01', 'CAFREF-03'],
    ),
    section(
      'spy-and-masonic-death',
      'استثنای جاسوس، با استثنای نرون',
      'Spy exemption has a Nero exception',
      'افزودن جاسوس به گروه ماسونی مرگ گروهی ایجاد نمی‌کند و جاسوس عضو می‌شود. در مرگ ماسونی معمول، جاسوس نمی‌میرد. اما صفحه پنج صریحاً او را از این مصونیت در مرگ ناشی از افزودن نرون مستثنا می‌کند.\nپس جمله کلیِ مصونیت جاسوس در صفحه سه را به ورود نرون تعمیم ندهید. این یک استثنای مشخص همین PDF است، نه قانون همه نسخه‌های ماسون.',
      'Adding Spy causes no Masonic death and Spy joins the group. Spy survives ordinary Masonic death. Page 5 explicitly removes that exemption when adding Nero causes the death.\nDo not extend the general page 3 Spy exemption to Nero addition. This is a specific exception in this PDF, not a rule for every Mason edition.',
    ),
    section(
      'vest-maker',
      'جلیقه برای روز بعد است',
      'The vest protects the following day',
      'جلیقه‌ساز هر شب یک یا دو جلیقه روزانه، وابسته به تعداد آغازین، می‌دهد و خودش را انتخاب نمی‌کند. جلیقه به‌تنهایی شات شب را نمی‌گیرد. در روز آتی در برابر رأی، تیر و خرابکاری حفاظت دارد؛ کابوی و تروریست آن را دور می‌زنند.\nپست نوزده‌نفره دو زره می‌نویسد، اما این عبارت به‌تنهایی دفتر مصرف کامل یا همه برخوردهای چندضربه‌ای را مشخص نمی‌کند. حفاظت روز را به نامیرایی شب تبدیل نکنید.',
      'Vest Maker gives one or two day vests each night according to starting size and cannot choose self. A vest alone does not stop a night shot. It protects the following day against vote, gunfire and sabotage, while Cowboy and Terrorist bypass it.\nThe nineteen-card post says two armor, but that phrase alone is not a complete charging ledger or multiple-hit policy. Do not turn day protection into night immortality.',
      ['CAFREF-01', 'CAFREF-03'],
    ),
    section(
      'priest',
      'نطق اضافه و بازگشت شهروند ساده',
      'An extra speech and ordinary-Town revival',
      'کشیش هر شب به یک نفر نطق اضافه می‌دهد: یک دقیقه جمع‌بندی در انتهای روز. اگر خود کشیش در روز خارج شود، به‌جز خروج با تروریست یا کابوی، می‌تواند یک مرده را برگرداند و خودش خارج بماند.\nفرد برگشته شهروند ساده است. از بازگشت، حفظ نقش قبلی یا توانایی‌هایش نتیجه نمی‌شود؛ برخورد همه پیوندها، افشا و زمان بررسی برد پس از این جابه‌جایی در متن کامل نیست.',
      'Each night Priest grants one person an extra one-minute closing speech. If Priest exits during the day, except through Terrorist or Cowboy, Priest may return one dead person while remaining out.\nThe returned person is ordinary Town. Revival therefore does not retain the old role or its powers. Every link, disclosure and post-revival victory checkpoint is not fully specified.',
    ),
    section(
      'investor',
      'اکت اضافه، نه فقط یک هدف اضافه',
      'An extra act rather than one extra target',
      'سرمایه‌گذار دو بار در بازی و حداکثر یک بار در هر شب عمل می‌کند. هدفِ نقش‌دار همان شب مطلع می‌شود و یک بار بیشتر اکت می‌زند. مثال خود PDF پزشکِ سه‌نجاته را به شش نجات می‌رساند.\nسرمایه‌گذار در فهرست نوزده‌نفره نیست. این بند هر منبع مستقل، سهم خودنجات، هدف بی‌قدرت یا مرگ هم‌زمان را تعیین نمی‌کند.',
      'Investor has two game-long uses and at most one per night. A powered recipient learns that night and can perform one extra act. The PDF example changes a three-save Doctor to six saves.\nInvestor is absent from the nineteen-card roster. This paragraph does not define every independent resource, self-save charge, powerless recipient or simultaneous-death case.',
    ),
    section(
      'spider',
      'بافت، تغییر پیش از عمل و ماندگاری',
      'Weave changes and persistence before activation',
      'عنکبوت یک یا دو بار، وابسته به تعداد، بافت می‌سازد. خروج هر عضو با هر علت، دیگر اعضای همان بافت را هم خارج می‌کند. تا بافت عمل نکرده، عنکبوت می‌تواند شب‌ها آن را عوض کند.\nاگر خود عنکبوت پیش از عمل بافت خارج شود، بافت دو شب آتی می‌ماند و بعد از بین می‌رود. اعلان نوزده‌نفره یک بافت سه‌نفره دارد. همه برخوردهای احیا، بافت تودرتو، جایگزینی یا پایان زنجیره در متن تعیین نشده‌اند.',
      'Spider makes one or two weaves according to size. A member leaving for any cause removes the other members of that weave. Spider may change an untriggered weave on later nights.\nIf Spider exits before activation, the weave persists for the next two nights and then ends. The nineteen-card post gives one three-person weave. Revival, nested links, replacement and every chain-ending interaction are not fully defined.',
      ['CAFREF-01', 'CAFREF-03'],
    ),
    section(
      'aghdei-and-ordinary-town',
      'دو شرح بیرون از اعلان نوزده‌نفره',
      'Two descriptions outside the nineteen-card roster',
      'عقده‌ای هر شب یک نام به راوی می‌دهد و با خروج خودش، آن فرد نیز خارج می‌شود. متن تشخیص عمومیِ خروج دوتایی ناشی از عقده‌ای یا عنکبوت را به استدلال بازیکنان می‌سپارد؛ این جمله افشای خصوصی نقش را تجویز نمی‌کند.\nصفحه چهار شهروند ساده را نیز شرح می‌دهد. نه عقده‌ای و نه شهروند ساده در فهرست نوزده‌نفره حضور ندارند؛ از این شرح‌ها کارت اضافه یا زمان‌بندی کامل پیوند نسازید.',
      'Aghdei gives the moderator one name each night and that person also exits when Aghdei exits. The text leaves players to reason whether a paired departure came from Aghdei or Spider; it does not authorize private-role disclosure.\nPage 4 also describes ordinary Town. Neither role appears in the nineteen-card list. Their descriptions supply no extra card or complete link-timing policy.',
    ),
    section(
      'godfather',
      'شات گادفادر و مصونیت مشخص',
      'Godfather shot and stated immunity',
      'گادفادر مسئول شات شب مافیاست، برای هکر سفید محسوب می‌شود و تیر اسنایپر او را خارج نمی‌کند. شات او قلدر را هم خارج نمی‌کند.\nپست نوزده‌نفره نام دان مافیا را می‌آورد. یکسانی این نام با شرح گادفادر PDF یا انتقال اختیار شات پس از خروج او، به‌تنهایی از همان نام ثابت نمی‌شود؛ هدف مجاز شات، حق گذشتن و همه برخوردهای شات هم در این بند کامل نیست.',
      'Godfather controls the Mafia night shot, reads white to Hacker and is not removed by Sniper fire. Godfather shooting Bully does not remove Bully either.\nThe nineteen-card post names Don Mafia. That name alone does not prove complete identity with the PDF Godfather or shot-authority succession after departure. Legal shot targets, passing and every collision are not fully stated.',
      ['CAFREF-01', 'CAFREF-03'],
    ),
    section(
      'terrorist',
      'تروریست و قطع قدرت با خمپاره',
      'Terrorist and the mortar interruption',
      'تروریست هنگام خروج تا ده می‌شمارد و یک نفر را همراه خود خارج می‌کند؛ حتی ممکن است قلدر را انتخاب کند. کابوی قدرت او را نمی‌گیرد و جلیقه مانع ترور نیست. بادیگارد می‌تواند مقابل ترور برخیزد.\nخمپاره استثنای صریح دارد: روز را می‌بندد و فرصت اکت بعدیِ تروریست را نمی‌دهد. از این استثنا قانون مرگ هر عامل شب یا همه جزئیات مقابله بادیگارد را نتیجه نگیرید.',
      'At departure Terrorist counts to ten and takes one person out, possibly Bully. Cowboy does not cancel that power and a vest does not stop it. Bodyguard may rise to intercept.\nMortar is an explicit exception: it closes the day and prevents a subsequent Terrorist action. This does not define every night actor death or every Bodyguard-interception detail.',
    ),
    section(
      'saboteur',
      'خرابکاری دو تیر و مرز نام ناتاشا',
      'Two sabotages and the Natasha wording limit',
      'خرابکار هر شب تیر دو نفر را خرابکاری می‌کند. اگر هدف تیر اصلی داشته باشد، خودش خارج می‌شود؛ قلدر خرابکاری نمی‌شود. جلیقه روز در برابر خرابکاری حفاظت دارد و دارنده می‌تواند با نزدن تیر، سوختن آن را بپذیرد.\nیک جمله PDF، فردی را که تیر خرابکاری‌شده به خودش برنگشته ناتاشا می‌نامد، در حالی که شرح مستقلی برای ناتاشا ندارد. این جمله را به شناسایی قطعی یکی از کارت‌های دک نوزده‌نفره یا قانون تازه‌ای برای خرابکار تبدیل نکنید.',
      'Saboteur sabotages the rounds of two players per night. A true-round holder then exits; Bully cannot be sabotaged. A day vest protects against sabotage, and a holder may withhold the shot while burning the round.\nOne PDF sentence calls a player whose sabotaged shot did not return to self Natasha, without defining a separate Natasha role. Do not turn that sentence into certain identification of a nineteen-card role or a new Saboteur rule.',
    ),
    section(
      'riddler',
      'حدس ریدلر و نتایج مجموعه حدس‌ها',
      'Riddler guesses and aggregate outcomes',
      'ریدلر هر شب حداکثر یک نقش حدس می‌زند و حدس درست هدف را خارج می‌کند. اگر تمام حدس‌هایش درست باشند یک حدس جایزه می‌گیرد؛ اگر همه غلط باشند خودش خارج می‌شود. پست نوزده‌نفره سه ناتویی می‌دهد.\nPDF نمی‌گوید حدس جای شات است یا علاوه بر آن، همه انواع هدف و حفاظت را کامل مشخص نمی‌کند و برای مجموعه ترکیبیِ درست و غلط، جریمه تازه‌ای نمی‌سازد. قاعده یک ناتوییِ جایگزین شات از نسخه دیگر را اینجا وارد نکنید.',
      'Riddler guesses at most one role per night; a correct guess removes the target. If every guess succeeds, Riddler earns one bonus guess; if all fail, Riddler exits. The nineteen-card post grants three guesses.\nThe PDF does not say whether this replaces or accompanies the shot, fully define every target/protection interaction, or specify a new penalty for mixed successes and failures. Do not import another edition single NATO replacing the shot.',
      ['CAFREF-01', 'CAFREF-03'],
    ),
    section(
      'pado',
      'پادو خودش نقش جایگزین را انتخاب می‌کند',
      'Pado chooses the inherited role',
      'با خروج مافیا، پادو می‌تواند نقش او را بگیرد و ادامه توانایی‌هایش را انجام دهد. انتخاب این‌که کدام مافیا شود با خود پادو است. اگر تروریست مشخص شده باشد، پادو نمی‌تواند آن نقش را بگیرد.\nادامه توانایی، قرارداد کامل همه سهم‌های مصرف‌شده نیست؛ زمان انتقال، تکرار انتقال، چند خروج هم‌زمان و حکم انتقال مصونیت‌ها در متن جدا کامل نشده‌اند. این‌ها را به‌عنوان منابع تازه یا تصمیم راوی ثبت نکنید.',
      'When Mafia exits, Pado can take that role and continue its abilities. Pado chooses which Mafia role to become. An identified Terrorist cannot be taken.\nContinuing abilities is not a complete contract for every spent counter. Transfer timing, repeated succession, simultaneous departures and every inherited immunity are not fully stated. Do not invent fresh resources or assign the choice to the moderator.',
    ),
    section(
      'bully-and-ordinary-mafia',
      'قلدرِ بیرون از ترکیب نوزده‌نفره',
      'Bully is outside the nineteen-card roster',
      'قلدر و هم‌تیمی‌هایش یکدیگر را نمی‌شناسند. از شات معمول مافیا و خرابکاری مصون است. هر شب هدفی می‌گیرد و حضور هدف در دفاع می‌تواند بدون نصاب خروج، او را خارج کند. هم‌تیمی قابل قلدری نیست و ناموفق‌بودن قلدری، هم‌تیمی‌بودن را به قلدر می‌فهماند.\nقدرت یک بار عمل می‌کند و تا پیش از عمل می‌تواند هدف عوض کند. متن جدا می‌گوید اگر هدف در دفاع رأی خروج بگیرد، قدرت مصرف نمی‌شود. مافیای ساده هم فقط شرح همراهی تیم دارد. هیچ‌کدام در اعلان نوزده‌نفره نیستند؛ تیر اصلی مافیا به قلدر را با شات معمول یکی نکنید.',
      'Bully and teammates do not recognize each other. Bully is immune to the ordinary Mafia shot and sabotage. A nightly target entering defense can exit without meeting the normal exit vote. Teammates cannot be bullied; failed bullying tells Bully that the target is a teammate.\nThe power activates once, with target changes allowed beforehand. A separate sentence says a target receiving an exit vote in defense does not spend it. Ordinary Mafia has only a team-support description. Both roles are absent from the nineteen-card announcement; keep a Mafia-fired true round against Bully distinct from the ordinary shot.',
    ),
    section(
      'nero',
      'نفت، فندک و شرط‌های برد نرون',
      'Nero oil, ignition and stated victory triggers',
      'نرون هر شب یک نفر را نفتی می‌کند و تا استفاده از فندک در شب نامیراست. با فندک، همه نفتی‌ها خارج می‌شوند و نرون از همان شب میرا می‌شود. پیش از فندک برای هکر سفید است و ورودش به گروه ماسونی مرگ ماسونی ایجاد می‌کند، شامل جاسوسِ حاضر.\nمتن سه موقعیت برد مستقل را می‌آورد: رسیدن بازی به سه نفر، برابری شهر و مافیا، و حذف همه مافیا در حالی که نرون با شهر در بازی است. شمارش دقیق مستقل‌ها در برابری، زمان بررسی و تقدم این برد بر همه بردهای تیمی را کامل مشخص نمی‌کند. نجات از نفت، تکرار هدف و اثر احیا بر نفت نیز از این بند ساخته نمی‌شوند.',
      'Nero oils one person per night and is immortal at night until using the lighter. Ignition removes all oiled people and makes Nero mortal from that night. Before ignition Nero reads white to Hacker. Nero joining Mason causes Masonic death, including an existing Spy.\nThe text lists three independent-victory situations: the game reaching three people, Town and Mafia becoming equal, and all Mafia leaving while Nero remains with Town. Exact independent counting, the victory checkpoint and precedence over every team victory are not fully defined. Rescue from oil, repeated targets and revival effects on oil are not supplied here.',
    ),
    section(
      'ballots-and-conduct',
      'رأی ورود معلوم است، رأی خروج هنوز کامل نیست',
      'Nomination is stated; the exit ballot remains incomplete',
      'ورود به دفاع نصف تعداد حاضر، گرد به پایین است. همه مدافعان، حتی اگر فقط دو نفر باشند، حق رأی دارند. لایک و دیسلایک در دفاع آزاد است؛ نشان‌دادن عدد در دفاع ممنوع و با سایلنت‌شدن همراه است. متن برای نزدیک‌شدن به نقش و نسبت‌دادن نقش شهروندی توسط شهروندان، اخراج انضباطی می‌گذارد و نسبت‌دادن نقش منفی را آزاد می‌داند.\nاین‌ها رأی خروج را کامل نمی‌کنند: نصاب خروج، تساوی، رأی به خود یا چند نفر، ممتنع، دور دوباره و اختیار روز بدون خروج در هفت صفحه نوشته نشده‌اند. مدت سایلنت و همه حدود تخلف نیز دقیق نشده‌اند. حقوق مدافعانِ میز کلاسیک مافیابازی را جای این بند نگذارید.',
      'Defense entry requires half of those in play, rounded down. Every defender may vote, even when there are only two. Likes and dislikes are allowed during defense; showing a number is forbidden and leads to silence. The text assigns disciplinary removal to role-hinting and Town players attributing a Town role, while allowing negative-role attribution.\nThese clauses do not complete the exit ballot: exit threshold, ties, self/multiple votes, abstention, another round and a day without removal are not written in the seven pages. Silence duration and every misconduct boundary are also unspecified. Do not substitute the Mafia Play Classic defender rules.',
    ),
    section(
      'worked-examples',
      'هشت مثال محدود با نتیجه مشخص',
      'Eight bounded source cases',
      cafeClassicSourceReferenceExamples
        .map(
          (value, index) =>
            `${index + 1}. ${value.title.fa}\n${value.situation.fa}\n${value.result.fa}\n${value.limits.fa}`,
        )
        .join('\n\n'),
      cafeClassicSourceReferenceExamples
        .map(
          (value, index) =>
            `${index + 1}. ${value.title.en}\n${value.situation.en}\n${value.result.en}\n${value.limits.en}`,
        )
        .join('\n\n'),
    ),
    section(
      'remaining-scope',
      'مرزهای یک نسخه کامل و مشخص',
      'Boundaries of a complete selected edition',
      'فایل واقعی اکنون کامل خوانده شده است؛ بندهای موجودش دیگر صرفاً نام فایل یا حدس از روی دک نیستند. اما برای نسخه اجرایی، نسبت دقیق سربرگ ۲۴نفره با اعلان نوزده‌نفره، نام دان و گادفادر، تعداد و بازه بعضی منابع و قواعد کامل رأی خروج هنوز به قرارداد همان نسخه نیاز دارند.\nآغاز عمومی بازی و همه فراخوان‌ها، تقدم حل اثر، هدف و حق گذشتن همه نقش‌ها، اعتبار عمل با مرگ عامل یا هدف، هزینه لغو یا حفاظت و همه انتقال‌ها کامل نیستند. جایگزینی ناتویی با شات یا جمع آن‌ها، تقدم برد نرون و تیم‌ها و همه پایان‌های زنجیره‌ای هم قطعی نمی‌شوند. این مرجع پرسش‌های تاریخی یا پشتیبانی سناریو را تغییر نمی‌دهد و خلأها را با قواعد نسخه دیگر پر نمی‌کند.',
      'The actual file has now been fully read; its existing clauses are no longer mere attachment metadata or guesses from a deck. A playable edition still needs the exact relationship between the 24-player heading and nineteen-card post, Don/Godfather identity, some resource counts/intervals and the full exit ballot.\nGeneral opening and complete wake order, effect precedence, all target/pass rights, actor/recipient-death validity, cancellation/protection costs and all transfers remain incomplete. Shot-versus-Riddler combination, Nero/team victory precedence and every chained ending are also unsettled. This reference changes no historical question state or scenario support and fills no gap with another edition.',
      ['CAFREF-01', 'CAFREF-02', 'CAFREF-03'],
    ),
  ],
};

export const cafeClassicSourceReferenceEntry = {
  id: 'cafe-classic-source-reference',
  scenarioId: 'fa_advanced',
  version: 'sources-2026-12-30-reference-1',
  support: 'source-reference',
  scope: {
    fa: 'مرجع هفت صفحه واقعی کافه مافیا نسخه ۲، با تفکیک اعلان نوزده‌نفره، رأی و برخوردهای صریح قدرت‌ها.',
    en: 'Reference for the actual seven-page Cafe Mafia v2 PDF, its separate nineteen-card announcement, voting clauses and stated power interactions.',
  },
  advertisedDeck: cafeClassicAdvertisedDeck,
  examples: cafeClassicSourceReferenceExamples,
  sourcePins: [
    {
      sourceId: 'CAFREF-01',
      sha256: '95c45e84e3f583d62690ba9098110541f9147c5382a26145d243972dd8e36b43',
      bytes: 946024,
    },
    {
      sourceId: 'CAFREF-02',
      sha256: '126381b491016d592a00a4f5d0257c4500b6bdbcc02b925a8811976d797c318d',
      bytes: 86,
    },
    {
      sourceId: 'CAFREF-03',
      sha256: 'f7e9cea8a69c640242017a805199482503e4a7e268705c7b09683e80167cc3f5',
      bytes: 611,
    },
  ],
  sources: cafeClassicSourceReferenceSources,
  guide: cafeClassicSourceReferenceGuide,
} as const;
