import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const emadifyUrl = 'https://www.youtube.com/watch?v=SiDOwlpaBSY';
const mafibaazUrl = 'https://www.youtube.com/watch?v=-6cr3Sa0yJI';
const collisionReply =
  'https://www.youtube.com/watch?v=-6cr3Sa0yJI&lc=UgyoR0JpXmDVreknOuJ4AaABAg.A-TujBap8x7A-i_Bdthm7l';

export const maskedSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'MKREF-01',
    title: 'EMADIFY: Masked teaching, complete available native Persian captions',
    url: emadifyUrl,
    locator:
      'Independent teaching by EMADIFY (@emadify), visibly published October 18, 2022, duration 07:44. Root retrieved native Persian automatic captions in the in-session browser; all 83 available rows from 00:00 through 07:41 were independently read locally. Capture: 12,134 bytes; SHA-256 bb039aaa6e11edf4c7ab90a0a3606eff8e41ab33649b5bbd51919dacd1df405d. Yakuza 00:12-01:20; Alpha/Beta and succession 01:20-04:00; Detective/Doctor/Jupiter 04:04-05:09; Revenant 05:09-06:06; Avenger 06:06-07:36. Local reading date December 31, 2026, America/Los_Angeles, January 1, 2027 UTC. No independent audio, full video or card-image verification; this is not a complete Naqab-authorized rules edition.',
    accessedAt: null,
  },
  {
    id: 'MKREF-02',
    title: 'Same EMADIFY lesson: expanded description and exact ten-card roster',
    url: emadifyUrl,
    locator:
      'Complete expanded description, chapter list and visible October 18, 2022 metadata captured January 1, 2027 at 02:26:17.817 UTC, December 31 in Los Angeles. Description explicitly lists Boss, Yakuza, Masked, Detective, Doctor, Jupiter, Revenant, Avenger and two ordinary Town. Capture: 7,018 bytes; SHA-256 18836a2c4fba4f52e962fd01cedf64da2c8a63ff02f2df91b5ba9ac58a997e9b. This is the same teaching authority as MKREF-01, not independent corroboration. The roster supplies neither an eleven-player recipe nor missing ballot or ending rules.',
    accessedAt: '2027-01-01T02:26:17.817Z',
  },
  {
    id: 'MKREF-03',
    title: 'Mafibaaz: written Masked wake order in the expanded video description',
    url: mafibaazUrl,
    locator:
      'Independent channel Mafibaaz (@mafibaaz), visibly published June 19, 2023, duration 16:35. Entire expanded description and chapters read from the in-session capture of January 1, 2027 at 02:26:44.648 UTC, December 31 in Los Angeles. Written wake list: Jupiter, Masked, Mafia (shot or Yakuza), Detective, Doctor, Avenger, Revenant. Capture: 8,201 bytes; SHA-256 dc46f4b0ea46facb6ef802bc0b9abd62bd856eeec4f5d6652ebf34d879b18a38. Native transcript timed out and no spoken body or audio was obtained. The generic English Mafia description does not establish this scenario’s victory contract. Wake order is not a complete effect-resolution table.',
    accessedAt: '2027-01-01T02:26:44.648Z',
  },
  {
    id: 'MKREF-04',
    title: 'Mafibaaz creator reply: Jupiter and Yakuza both select Masked',
    url: collisionReply,
    locator:
      'All nine visible comments/replies and their author links were read from the in-session capture of January 1, 2027 at 02:27:00.192 UTC, December 31 in Los Angeles. In reply UgyoR0JpXmDVreknOuJ4AaABAg.A-TujBap8x7A-i_Bdthm7l, @mafibaaz answers the exact Jupiter-to-Masked plus Yakuza-to-Masked question: recruitment misses and Yakuza dies. Capture: 12,609 bytes; SHA-256 e103284d29aa17ed92db253cb107fcbc0760e9f2693037578cad2896e148e8a5. The page displays relative comment ages, not verified absolute reply dates. A separate creator affirmation of a user’s no-casualty deduction stays conditional; it is not a universal identity test. No spoken video body or audio was read.',
    accessedAt: '2027-01-01T02:27:00.192Z',
  },
  {
    id: 'MKREF-05',
    title: 'Gorgine: preserved Masked article, separate platform profile',
    url: 'https://gorgine.com/scenarios/masked-man/',
    locator:
      'Previously captured article with visible January 13, 2024 date, registered December 1, 2026. All retained article, role and supplementary text locally reread January 1, 2027 UTC, December 31 in Los Angeles. Capture: 17,792 bytes; SHA-256 f2c2413c0c2911176c322cafcffb018b102078bd2ac1be56c79a90a1b3d3814e. It describes Jupiter’s ordinary-Town protection, the special Masked recruitment, Avenger’s before-vote gun use and Revenant staying through voting then leaving at night. Its broader timing is not the EMADIFY before-night-announcement checkpoint. No fresh remote access, official edition equivalence, complete PDF or relevant signed rule replies are claimed.',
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
    readonly windows: readonly string[];
    readonly basis: 'direct-source-clause' | 'consequence-of-explicit-clauses';
  };
}

export const maskedSourceReferenceExamples: readonly ReferenceExample[] = [
  {
    id: 'masked-ordinary-town-recruitment',
    title: { fa: 'جذب شهروند ساده در درس امادیفای', en: 'EMADIFY recruits ordinary Town' },
    situation: {
      fa: 'در درس امادیفای، یاکوزا به‌جای شات تیم، یک شهروند ساده را جذب می‌کند. ژوپیتر یا اثر دیگری مانع این تلاش نشده است.',
      en: 'In the EMADIFY lesson, Yakuza recruits ordinary Town instead of the team shot. Jupiter and other effects do not prevent this attempt.',
    },
    result: {
      fa: 'یاکوزا کشته همان شب است. فرد جذب‌شده از همان شب برای کارآگاه مثبت می‌شود، ولی شب بعد با تیم مافیا چشم باز می‌کند.',
      en: 'Yakuza is that night’s casualty. The recruit is positive to Detective that same night but first wakes with Mafia on the following night.',
    },
    limits: {
      fa: 'تغییر تیم، نتیجه استعلام و زمان شناخت یارها سه موضوع جدا هستند. این مثال حکم مرگ عامل، بلاک یا انتقال منابع نقش دیگر را تعیین نمی‌کند.',
      en: 'Team change, inquiry result and teammate recognition are distinct. This does not settle actor death, blocking or another role’s resource transfer.',
    },
    expected: {
      yakuzaExits: true,
      teamShotOccurs: false,
      inquiryPositiveSameNight: true,
      recognitionNight: 'next',
    },
    source: {
      sourceId: 'MKREF-01',
      url: emadifyUrl,
      windows: ['00:12-01:20'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'masked-unprotected-team-recognition',
    title: { fa: 'یاکوزاییِ نقاب‌دار، بدون برخورد دیگر', en: 'Unprotected Masked joins the team meeting' },
    situation: {
      fa: 'در مثال امادیفای، یاکوزا نقاب‌دار را انتخاب کرده است. هیچ دخالت ژوپیتر یا اثر دیگری در این مثال نیست.',
      en: 'In the EMADIFY case, Yakuza selects Masked. No Jupiter intervention or other effect is present.',
    },
    result: {
      fa: 'یاکوزا نمی‌میرد و نقاب‌دار از شب بعد با تیم بیدار می‌شود. نقاب‌دار از ابتدا مافیا بود؛ این شناختِ تیم است، نه تبدیل شهروند به مافیا.',
      en: 'Yakuza survives and Masked wakes with the team from the next night. Masked was already Mafia; this creates recognition rather than converting Town.',
    },
    limits: {
      fa: 'برخوردِ ژوپیتر در پاسخ جداگانه مافیباز، مثال دیگری دارد و به این نتیجه بی‌شرط افزوده نمی‌شود.',
      en: 'Mafibaaz’s Jupiter collision is a separate example and is not silently folded into this unopposed case.',
    },
    expected: {
      yakuzaExits: false,
      maskedOriginalTeam: 'mafia',
      recognitionNight: 'next',
      townConverted: false,
    },
    source: {
      sourceId: 'MKREF-01',
      url: emadifyUrl,
      windows: ['00:40-01:10'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'masked-alpha-query-freeze',
    title: { fa: 'آلفا، استعلام همین هدف را می‌بندد', en: 'Alpha freezes this inquiry recipient' },
    situation: {
      fa: 'کارآگاه همان شب بازیکن هشتم را استعلام کرده و نقاب‌دار از آلفا استفاده کرده است. استعلامی واقعاً انجام شده؛ مرگ یا اثر دیگری در مثال نیست.',
      en: 'Detective actually queries player eight on the night Masked uses Alpha. No death or other effect is involved.',
    },
    result: {
      fa: 'پاسخ خنثی است و کارآگاه تا پایان بازی دوباره آن فرد را استعلام نمی‌کند. خنثی‌بودن، تیم آن فرد را معلوم نمی‌کند.',
      en: 'The answer is neutral and Detective may not query that recipient again for the rest of the game. Neutral does not identify the recipient’s team.',
    },
    limits: {
      fa: 'این همان مثال دارای استعلام است. مصرف یا برگشت آلفا در صورت گذشتن کارآگاه، هدف مرده یا اقدام باطل از آن معلوم نمی‌شود.',
      en: 'This is the taught completed-inquiry case. It does not determine Alpha charging when Detective passes, the target dies or the action is void.',
    },
    expected: {
      inquiryResult: 'neutral',
      laterInquiryOnRecipientAllowed: false,
      recipientTeamRevealed: false,
    },
    source: {
      sourceId: 'MKREF-01',
      url: emadifyUrl,
      windows: ['01:38-02:18'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'masked-beta-correct-role',
    title: { fa: 'بتای درست روی پزشک', en: 'Beta correctly names Doctor' },
    situation: {
      fa: 'در درس امادیفای، نقاب‌دار نقش پزشکِ شهروند را درست حدس می‌زند. این مثال درباره انتخابِ از قبل ثبت‌شده پزشک داوری نمی‌کند.',
      en: 'In the EMADIFY lesson, Masked correctly guesses the Town Doctor role. This example does not adjudicate a previously submitted Doctor choice.',
    },
    result: {
      fa: 'از همان شب، هدف شهروند ساده می‌شود؛ خودش از تغییر باخبر می‌شود و نقاب‌دار پاسخ مثبت می‌گیرد. هدف به تیم مافیا منتقل نمی‌شود.',
      en: 'The recipient becomes ordinary Town that same night, is privately informed and Masked receives confirmation. The recipient does not join Mafia.',
    },
    limits: {
      fa: 'توانایی نقاب‌دار با هدف جابه‌جا نمی‌شود. تقدم با انتخاب ثبت‌شده، هزینه حدس غلط و همه مصرف‌های قبلی هنوز قرارداد کامل ندارند.',
      en: 'Masked does not exchange abilities with the recipient. Submitted-action precedence, wrong-guess charging and every previous resource remain incomplete.',
    },
    expected: {
      targetRole: 'ordinary-town',
      targetTeam: 'town',
      targetPrivatelyInformed: true,
      maskedReceivesConfirmation: true,
    },
    source: {
      sourceId: 'MKREF-01',
      url: emadifyUrl,
      windows: ['02:18-02:52'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'masked-revenant-day-rights',
    title: { fa: 'رونانت تا پایان رأی حضور دارد', en: 'Revenant keeps the day’s ballot rights' },
    situation: {
      fa: 'تیر عادی مافیا به رونانت خورده و پزشک او را نجات نداده است. روز بعد، گرداننده نقش او را اعلام می‌کند؛ روز هم یک رأی عادی دارد.',
      en: 'An ordinary Mafia shot hits Revenant without Doctor rescue. The following day the moderator announces the role and the ordinary day ballot proceeds.',
    },
    result: {
      fa: 'رونانت حق صحبت و رأی اول و دوم دارد. در پایان رأی‌گیریِ توصیف‌شده، وصیت می‌کند و پیش از اعلام فاز شب خارج می‌شود.',
      en: 'Revenant may speak and vote in both ballot rounds. After the described ballot, Revenant gives a will and exits before night is announced.',
    },
    limits: {
      fa: 'این حق رأی، زنده‌شمردن برای برابری یا تقدم برد را ثابت نمی‌کند. خروج زودتر با رأی یا قدرت دیگر، برخورد جداگانه‌ای است.',
      en: 'These voting rights do not define parity counting or victory priority. An earlier vote or power removing Revenant is a separate collision.',
    },
    expected: {
      maySpeak: true,
      mayVoteRoundOne: true,
      mayVoteRoundTwo: true,
      givesWill: true,
      exitCheckpoint: 'before-night-announcement',
    },
    source: {
      sourceId: 'MKREF-01',
      url: emadifyUrl,
      windows: ['05:09-06:06'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'masked-avenger-revenant-no-gun',
    title: { fa: 'حدس رونانت، تفنگ نمی‌دهد', en: 'Predicting Revenant earns no gun' },
    situation: {
      fa: 'هفت نفر زنده‌اند و حدس اونجر، رونانت است. مافیا به رونانت شلیک کرده، پزشک او را نجات نداده و کشته قطعی دیگری برای این مثال نداریم.',
      en: 'Seven remain and Avenger predicts Revenant. Mafia shoots Revenant, Doctor does not save it and there is no other immediate casualty in this case.',
    },
    result: {
      fa: 'با این حدس، تفنگی به اونجر نمی‌رسد؛ رونانت کشته قطعی همان شب نیست و خروجش یک روز عقب افتاده است.',
      en: 'That prediction earns no gun because Revenant is not an immediate night casualty; its exit is delayed by a day.',
    },
    limits: {
      fa: 'این پاسخ، حالت چند کشته، چند حدس درست یا اعتبار انتخابِ عامل مرده را تعیین نمی‌کند.',
      en: 'This does not settle multiple casualties, several correct guesses or validity after the actor dies.',
    },
    expected: { avengerReceivesGun: false, revenantImmediateNightCasualty: false },
    source: {
      sourceId: 'MKREF-01',
      url: emadifyUrl,
      windows: ['06:19-06:33', '07:19-07:36'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'masked-avenger-different-recipient',
    title: { fa: 'طرف گفت‌وگو، هدف اجباری تیر نیست', en: 'The conversation partner need not be shot' },
    situation: {
      fa: 'اونجر تفنگ دارد و در زمان مجازِ روز با یک بازیکن یک دقیقه صحبت کرده است. می‌خواهد به یک بازیکن زنده دیگر، غیر از خودش، شلیک کند؛ اثر محافظتی دیگری فرض نشده است.',
      en: 'An armed Avenger has spoken with one player for a minute at a permitted day moment. It chooses another living, nonself player with no additional protection effect assumed.',
    },
    result: {
      fa: 'مدرس اجازه می‌دهد اونجر همان طرف گفت‌وگو یا فرد دیگری را هدف بگیرد. با شلیکِ توصیف‌شده، تیم هدف اعلام می‌شود.',
      en: 'The lesson permits shooting the conversation partner or another player. The described shot is followed by announcing the recipient’s team.',
    },
    limits: {
      fa: 'این مثال، مجوز شلیک به خود یا هنگام دفاع و همه برخوردهای مصونیت را نمی‌سازد؛ زمان دقیق پایان فرصت هم باید از نسخه انتخابی روشن شود.',
      en: 'This creates no self-shot or during-defense permission and resolves no exceptional immunity. The exact cutoff still needs the chosen edition’s rule.',
    },
    expected: {
      differentRecipientAllowed: true,
      conversationPartnerMustBeShot: false,
      recipientTeamAnnounced: true,
    },
    source: {
      sourceId: 'MKREF-01',
      url: emadifyUrl,
      windows: ['06:33-07:19'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'masked-mafibaaz-jupiter-collision',
    title: { fa: 'برخورد مشخص در پاسخ مافیباز', en: 'Mafibaaz’s specific Jupiter collision' },
    situation: {
      fa: 'فقط در حالت پرسیده‌شده از مافیباز، ژوپیتر نقاب‌دار را انتخاب کرده و یاکوزا هم با همان نقاب‌دار یاکوزایی می‌کند. راه دیگری برای شناخت تیم فرض نشده است.',
      en: 'In the exact Mafibaaz question, Jupiter selects Masked and Yakuza also recruits that Masked player. No separate route to recognition is assumed.',
    },
    result: {
      fa: 'پاسخ خود کانال می‌گوید یاکوزایی ناموفق می‌شود و یاکوزا کشته می‌شود؛ این تلاش، نقاب‌دار را به جمع یارها معرفی نمی‌کند.',
      en: 'The channel reply says recruitment misses and Yakuza dies; this attempt does not introduce Masked to the team.',
    },
    limits: {
      fa: 'این پاسخ درباره همین برخورد در همین کانال است. از آن، حمایت همگانی ژوپیتر از هر مافیا، ترتیب کامل اثرها یا قانون همه ناشران نتیجه نمی‌شود.',
      en: 'This belongs to this channel’s exact collision. It does not establish Jupiter protection for every Mafia role, complete effect order or another publisher’s rule.',
    },
    expected: { recruitmentSucceeds: false, yakuzaExits: true, maskedIntroducedByThisAttempt: false },
    source: {
      sourceId: 'MKREF-04',
      url: collisionReply,
      windows: ['Creator reply to Jupiter/Masked/Yakuza question'],
      basis: 'consequence-of-explicit-clauses',
    },
  },
];

const section = (
  id: string,
  faTitle: string,
  enTitle: string,
  fa: string,
  en: string,
  ruleRefs = ['MKREF-01'],
) => ({
  id,
  title: { fa: faTitle, en: enTitle },
  body: { fa, en },
  ruleRefs,
});

export const maskedSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: { fa: 'نقاب‌دار: نقش‌ها و برخوردهای دو آموزش', en: 'Masked: roles and cases from two teachings' },
  sections: [
    section(
      'scope',
      'این مرجع کدام قواعد را توضیح می‌دهد؟',
      'Read each channel within its scope',
      'نقش‌ها و مثال‌های اصلی از درس امادیفای هستند. ترتیب بیداریِ نوشته‌شده و یک پاسخِ مشخص درباره ژوپیتر، از مافیباز جدا نقل می‌شوند. مقاله گرگینه هم یک پروفایل مستقل برای مقایسه است.\nاین مرجع برای خواندن قواعد مستند است؛ ترکیب ده‌کارتِ معرفی‌شده، به‌تنهایی دستور کامل اجرای بازی نیست. رأی عادی، همه هزینه‌ها و برخوردهای مرگ و پایان بازی هنوز کامل نشده‌اند. اینجا تقسیم نقش یا اجرای خودکار این سناریو ارائه نمی‌شود.',
      'The main roles and cases follow EMADIFY. Mafibaaz’s written wake order and one specific Jupiter reply remain separately named. Gorgine is another platform profile for comparison.\nThis reference explains documented clauses. The named ten-card roster alone does not provide a full game procedure: ordinary ballots, all costs/death collisions and endings remain incomplete. It offers no dealing or automatic execution.',
      ['MKREF-01', 'MKREF-02', 'MKREF-03', 'MKREF-04', 'MKREF-05'],
    ),
    section(
      'ten-card-roster',
      'ده کارتِ توضیح امادیفای',
      'EMADIFY’s ten listed cards',
      'توضیح ویدیو سه کارت مافیا دارد: رئیس، یاکوزا و نقاب‌دار. هفت کارت شهر، کارآگاه، پزشک، ژوپیتر، رونانت، اونجر و دو شهروند ساده‌اند. این فهرست، ده کارت است؛ نقش مستقلی در آن نام برده نشده است.\nاین شمارش، ترکیب یازده‌نفره یا افزودن یک کارت دلخواه را تأیید نمی‌کند. قواعد یک ناشر دیگر هم فقط به دلیل یکسان‌بودن نام نقش‌ها، بخشی از این فهرست نمی‌شوند.',
      'The description lists three Mafia cards: Boss, Yakuza and Masked. Seven Town cards are Detective, Doctor, Jupiter, Revenant, Avenger and two ordinary Town. That is ten named cards, with no independent role listed.\nThis does not establish an eleven-player edition or authorize an extra card. Matching role names do not import another publisher’s rules.',
      ['MKREF-02'],
    ),
    section(
      'hidden-mafia',
      'نقاب‌دار، مافیای ناشناخته برای یارهاست',
      'Masked begins without teammate recognition',
      'در درس امادیفای، نه نقاب‌دار یارهایش را می‌شناسد و نه آن‌ها او را. شات عادی تیم مافیا هم نقاب‌دار را خارج نمی‌کند. این ندانستن، شهروندبودن او نیست؛ از ابتدا عضو مافیاست. استعلام رئیس برای کارآگاه منفی است.\nمصونیت گفته‌شده را به تفنگ روز، رأی یا هر اثر دیگری تعمیم ندهید. این توضیح نیز برنامه کامل معارفه و زمان خصوصیِ شناخت همه نقش‌ها را تعیین نمی‌کند.',
      'EMADIFY says Masked and the other Mafia do not know one another. The ordinary Mafia shot does not remove Masked. Lack of recognition does not make it Town; it is Mafia from the start. Boss returns negative to Detective.\nDo not extend this shot immunity to a day gun, voting or every other effect. The lesson does not provide the complete introduction/recognition procedure.',
    ),
    section(
      'night-shot-or-recruit',
      'شات تیم یا یاکوزایی',
      'Choose the team shot or recruitment',
      'درس برای یاکوزا یک شبِ یاکوزایی در طول بازی معرفی می‌کند. در آن شب، تیم به‌جای شات سراغ یاکوزایی می‌رود. پزشک و اونجر در همان شب بیدار نمی‌شوند.\nدر تلاش معمول، موفق یا ناموفق‌بودن جذب، مرگ خود یاکوزا را برنمی‌دارد؛ انتخاب نقاب‌دار استثنای جداست. هدف مرده، مرگ عامل پیش از اجرا، حق گذشتن و همه مصرف‌های نامعتبر در این درس کامل نشده‌اند.',
      'The lesson describes one recruitment night for Yakuza during the game. It replaces the team shot, and Doctor and Avenger do not wake on that night.\nIn an ordinary attempt, success or failure does not prevent Yakuza’s own death; selecting Masked is a separate exception. Dead targets, actor death before execution, passing and every invalid-use charge are not fully defined.',
    ),
    section(
      'ordinary-town-recruitment',
      'جذب و شناخت، هم‌زمان نیستند',
      'Conversion and recognition happen at different times',
      'وقتی یاکوزا شهروند ساده را جذب می‌کند، خودش کشته همان شب است. فرد تازه از همان شب برای کارآگاه مثبت می‌شود، ولی از شب بعد با تیم چشم باز می‌کند.\nپس زمان تغییر تیم و جواب استعلام را با زمان آشنایی یارها یکی نکنید. انتقال اطلاعات خصوصی، منابع نقش دیگر و همه برخوردهای مرگ از این مثال به دست نمی‌آیند.',
      'When Yakuza recruits ordinary Town, Yakuza is that night’s casualty. The recruit becomes positive to Detective that same night but wakes with the team from the following night.\nKeep team/inquiry timing separate from teammate recognition. This does not define private-knowledge transfer, another role’s resources or every death collision.',
    ),
    section(
      'masked-recruitment',
      'یاکوزایی با نقاب‌دار، استثنای مرگ دارد',
      'Recruiting Masked has a survival exception',
      'در مثال بدون برخوردِ امادیفای، اگر یاکوزا نقاب‌دار را انتخاب کند، یاکوزا نمی‌میرد و نقاب‌دار شب بعد با تیم بیدار می‌شود. خود نقاب‌دار از ابتدا مافیا بوده است.\nاین بند را با پاسخِ ژوپیتر در کانال مافیباز یکی نکنید؛ آن پاسخ برای یک برخورد مشخص است و جدا آمده است.',
      'In EMADIFY’s unopposed case, Yakuza survives when selecting Masked, and Masked wakes with the team next night. Masked was already Mafia.\nMafibaaz’s specific Jupiter collision is listed separately; it is not silently added to this unopposed case.',
    ),
    section(
      'alpha',
      'آلفا و استعلام خنثیِ همان هدف',
      'Alpha freezes the queried recipient',
      'نقاب‌دار برای یک شب از آلفا استفاده می‌کند. اگر کارآگاه همان شب استعلام فردی را گرفته باشد، پاسخ خنثی می‌گیرد و تا پایان بازی نمی‌تواند دوباره همان فرد را استعلام کند. هدفِ مثال می‌تواند شهر یا مافیا باشد؛ خنثی، معرفی تیم نیست.\nدرس، مصرف یا بازگشت فرصت در صورت اقدام‌نکردن کارآگاه، مرگ هدف یا استعلام باطل را مشخص نمی‌کند. یک بار معرفی‌شدن قدرت، جای تعریف آن شاخه‌ها را نمی‌گیرد.',
      'Masked can use Alpha for one night. When Detective queries someone that night, the answer is neutral and that recipient cannot be queried again for the rest of the game. The lesson’s target can be Town or Mafia; neutral identifies neither team.\nCharging or returning the opportunity when Detective does not act, the target dies or the inquiry is void remains unspecified. A one-use description does not resolve those branches.',
    ),
    section(
      'beta',
      'بتا، هدفِ شهروند را ساده می‌کند',
      'Beta makes the Town recipient ordinary',
      'درس، یک فرصت حدس نقش برای بتا معرفی می‌کند. با حدس درستِ نقش شهروند، هدف از همان شب شهروند ساده می‌شود؛ هم خودش از تغییر باخبر می‌شود و هم نقاب‌دار تأیید خصوصی می‌گیرد. با حدس غلط، فقط به نقاب‌دار پاسخ منفی داده می‌شود و تغییری شرح داده نشده است.\nنقش نقاب‌دار با هدف جابه‌جا نمی‌شود و شهروند به مافیا تبدیل نمی‌شود. هزینه دقیق تلاش غلط یا بسته‌شده و تقدم بر انتخابی که از قبل ثبت شده، هنوز کامل نیست.',
      'The lesson describes one Beta role-guess opportunity. A correct Town-role guess makes the recipient ordinary Town that same night, privately informs the recipient and confirms success to Masked. A wrong guess receives a private negative answer, with no change described.\nMasked does not exchange roles and the Town recipient does not become Mafia. Exact failed/prevented-use charging and precedence over an already submitted choice remain incomplete.',
    ),
    section(
      'shot-succession',
      'تیر بعد از خروج رئیس و یاکوزا',
      'The shot after Boss and Yakuza leave',
      'امادیفای می‌گوید پس از خروج رئیس و یاکوزا، گرداننده جانشینی نقاب‌دار برای شات را اعلام می‌کند. در مثالِ دقیق‌تر، رئیس قبلاً خارج شده و یاکوزا یک شهروند ساده را جذب می‌کند: یاکوزا کشته آن شب است و شب بعد، نقاب‌دار و فرد تازه با هم بیدار می‌شوند. اعلان جانشینی هم در همان شب بعد است.\nاین توضیح را به افشای عمومی نام بازیکن، سنجش فوری برد یا جدول همه مرگ‌های هم‌زمان تبدیل نکنید.',
      'EMADIFY announces Masked as shot successor after Boss and Yakuza leave. Its detailed example has Boss already out and Yakuza recruiting ordinary Town: Yakuza dies that night, then Masked and the recruit meet on the following night, when succession is announced.\nThis does not establish public disclosure of a player’s name, an immediate victory check or every simultaneous-death order.',
    ),
    section(
      'unused-powers',
      'ورود به جمع یارها، قدرت مصرف‌نشده را نمی‌گیرد',
      'Joining the team preserves unused powers',
      'اگر نقاب‌دار هنوز از قدرتش استفاده نکرده و با یاکوزایی به جمع یارها وارد شود، در درس امادیفای همچنان می‌تواند از آن استفاده کند.\nاین بند، فرصت مصرف‌شده را برنمی‌گرداند و انتقال خودکار منبع، تاریخچه یا دانسته‌ها میان دو بازیکن را تعریف نمی‌کند. «هنوز استفاده نکرده» را از «دوباره شارژ شده» جدا نگه دارید.',
      'The EMADIFY lesson lets Masked keep using a power not yet used when recruitment brings it into the team meeting.\nThis grants no refill of a spent opportunity and defines no automatic resource, history or knowledge transfer between players. An unused power is distinct from a reset power.',
    ),
    section(
      'detective',
      'استعلام و لحظه مثبت‌شدن فرد جذب‌شده',
      'Inquiry results and the recruit’s timing',
      'کارآگاه هر شب یک نفر را استعلام می‌کند. در این درس، رئیس و شهروندان منفی‌اند؛ یاکوزا، نقاب‌دار و شهروند ساده‌ای که جذب شده مثبت‌اند. مثبت‌شدن فرد تازه از همان شبِ جذب است، نه فقط پس از آشنایی شب بعد. آلفا پاسخ خنثیِ جداگانه‌ای دارد.\nخوداستعلام، هدف مرده، تکرارهای مجاز و اعتبار عملِ فرد کشته‌شده در همان شب، قرارداد کامل ندارند.',
      'Detective queries one person each night. In this lesson Boss and Town return negative; Yakuza, Masked and recruited ordinary Town return positive. The recruit is positive that same night, before the next-night recognition. Alpha creates a separate neutral result.\nSelf-inquiry, dead targets, permitted repeats and same-night actor-death validity are not fully defined.',
    ),
    section(
      'doctor',
      'پزشک: یک نجات، دو انتخاب خود',
      'Doctor: one save, two self-choices',
      'امادیفای برای پزشک یک نجات در هر شب و دو نجات خود در کل بازی می‌گوید. در شب یاکوزایی، پزشک بیدار نمی‌شود.\nاین عددها دوباره مجهول نیستند، اما زمان مصرف خودنجات، تکرار هدف، نجات چند اثر هم‌زمان و اعتبار انتخاب پس از مرگ پزشک، در این درس کامل شرح داده نشده‌اند.',
      'EMADIFY gives Doctor one save each night and two lifetime self-saves. Doctor does not wake on the recruitment night.\nThose counts are known. Self-save charging, target repeats, multiple concurrent harms and choice validity after Doctor dies are not fully described.',
    ),
    section(
      'jupiter',
      'ژوپیتر در توضیح امادیفای',
      'Jupiter in the EMADIFY lesson',
      'ژوپیتر هر شب از یک نفر در برابر یاکوزایی محافظت می‌کند. توضیح امادیفای این توانایی را برای جلوگیری از جذب شهروند ساده بیان می‌کند؛ با حفاظت درست، آن فرد شهروند می‌ماند.\nهدف‌های خاص، انتخاب خود و برخورد بتای همان شب با انتخاب ژوپیتر در این توضیح کامل نیستند. پاسخ مافیباز درباره انتخاب نقاب‌دار، بند جداگانه همان کانال است.',
      'Jupiter protects one person per night against recruitment. EMADIFY describes preventing ordinary Town from being recruited; a protected recipient remains Town.\nExceptional recipients, self-selection and the same-night Beta/Jupiter collision are not fully specified. Mafibaaz’s Masked-recipient reply is a separately attributed clause.',
    ),
    section(
      'revenant-day',
      'رونانت صحبت و هر دو رأی را دارد',
      'Revenant keeps speech and both ballots',
      'اگر شات مافیا به رونانت بخورد و پزشک او را نجات نداده باشد، گرداننده ابتدای روز نقش او را علنی می‌کند. امادیفای صریحاً حق صحبت و حق رأی اول و دوم را برای آن روز نگه می‌دارد.\nبعد از رأی‌گیریِ توصیف‌شده، چه آن رأی خروج دیگری داشته باشد چه نداشته باشد، رونانت وصیت می‌کند و پیش از اعلام فاز شب خارج می‌شود. حق رأی، پاسخِ شمارش برای برد نیست؛ برابری، خروج زودتر همان فرد و برخورد با اثرهای دیگر هنوز تعریف کامل ندارند.',
      'If Mafia shoots Revenant and Doctor does not save it, the moderator publicly announces the role at daybreak. EMADIFY explicitly preserves speech and voting in both rounds that day.\nAfter the described ballot, with or without another ballot exit, Revenant gives a will and leaves before night is announced. Voting rights do not establish victory counting: parity, that player’s earlier removal and other-effect collisions remain incomplete.',
    ),
    section(
      'avenger-reward',
      'اونجر، کشته قطعی همان شب را حدس می‌زند',
      'Avenger predicts an immediate night casualty',
      'اونجر با حدس درستِ کشته قطعی شب، تفنگِ انتقام می‌گیرد. در تعداد ده، نه و هشت نفر دو حق حدس و در هفت نفر یا کمتر یک حق حدس در هر شب گفته شده است. در شب یاکوزایی، اونجر بیدار نمی‌شود.\nرونانتی که شات خورده و نجات نگرفته، کشته قطعی آن شب نیست؛ امادیفای صریحاً برای حدس او تفنگ نمی‌دهد، چون خروجش یک روز عقب افتاده است. چند کشته، هدف تکراری و مرگ خود اونجر هنوز قرارداد کامل ندارند.',
      'Avenger earns a gun by correctly predicting an immediate night casualty. The lesson gives two guesses with ten, nine or eight players and one with seven or fewer. Avenger does not wake on the recruitment night.\nAn unsaved, Mafia-shot Revenant is not that night’s immediate casualty and explicitly earns no gun for that prediction, because its exit is delayed by a day. Multiple casualties, repeated targets and Avenger’s own death remain incomplete.',
    ),
    section(
      'avenger-gun',
      'مشورت یک‌دقیقه‌ای، سپس انتخاب هدف',
      'A minute of conversation before the shot',
      'امادیفای فرصت تفنگ را از دریافت آن تا زمانی که اونجر در بازی است توضیح می‌دهد. اونجر در روز اعلام تفنگ می‌کند، یک نفر را برای مشورت یا بازخواست انتخاب می‌کند و یک دقیقه با او صحبت می‌کند. سپس می‌تواند همان فرد یا بازیکن دیگری را هدف بگیرد؛ تیمِ قربانی شلیکِ توصیف‌شده اعلام می‌شود.\nاین درس، مهلت دقیق نسبت به آغاز رأی، مجوز شلیک در دفاع، خودتیراندازی و همه مصونیت‌ها را تعیین نمی‌کند. گرگینه به‌طور جداگانه از پیش از رأی سخن می‌گوید؛ آن قید را بی‌نام وارد این درس نکنید.',
      'EMADIFY describes holding the gun from receipt while Avenger remains in play. In the day, Avenger announces the gun, chooses one person for consultation or questioning and speaks with that person for a minute. It may then shoot that person or another player; the described victim’s team is announced.\nThe exact cutoff relative to voting, during-defense use, self-shooting and every immunity are not settled here. Gorgine separately specifies before-vote use; that limit is not silently imported into this lesson.',
      ['MKREF-01', 'MKREF-05'],
    ),
    section(
      'mafibaaz-wake',
      'ترتیب نوشته‌شده در توضیح مافیباز',
      'Mafibaaz’s written wake sequence',
      'در توضیح نوشته‌شده کانال مافیباز، ترتیب چنین است: ژوپیتر، نقاب‌دار، مافیا با شات یا یاکوزایی، کارآگاه، پزشک، اونجر، رونانت. پاسخ خود کانال به پرسش ترتیب هم به همین توضیح ارجاع می‌دهد.\nاین شاهد، متن توضیح و نظرهای کانال است؛ زیرنویس یا صوتِ بدنه ویدیوی مافیباز دریافت نشده است. ترتیب بیداری را به تقدم کامل بتا، خرید، نجات و مرگ تبدیل نکنید.',
      'Mafibaaz’s written description lists Jupiter, Masked, Mafia choosing shot or recruitment, Detective, Doctor, Avenger and Revenant. The channel’s reply to a wake-order question points back to that description.\nThe evidence is written description/comments; no Mafibaaz spoken body or audio was obtained. Wake order alone does not establish full Beta, recruitment, rescue and death precedence.',
      ['MKREF-03', 'MKREF-04'],
    ),
    section(
      'mafibaaz-jupiter-collision',
      'ژوپیتر و یاکوزا هر دو نقاب‌دار را انتخاب کرده‌اند',
      'Jupiter and Yakuza both select Masked',
      'در یک پرسش مشخص، ژوپیتر نقاب‌دار را انتخاب کرده و یاکوزا هم همان فرد را برای یاکوزایی گرفته است. پاسخ حساب مافیباز می‌گوید یاکوزایی ناموفق می‌شود و یاکوزا کشته می‌شود.\nاین یک برخورد مشخص در همان آموزش است؛ مجوز حمایت از تمام نقش‌های مافیا یا حکم همه ناشران نیست. تأیید جداگانه کانال بر یک استنتاجِ کاربر درباره نبود کشته هم با فرض‌های همان گفت‌وگو خوانده می‌شود، نه به‌عنوان تست همیشگیِ هویت نقاب‌دار.',
      'One question specifically has Jupiter selecting Masked while Yakuza recruits that same player. The Mafibaaz account answers that recruitment misses and Yakuza dies.\nThis is one interaction in that teaching, not protection for every Mafia role or a rule for every publisher. A separate channel affirmation of a user’s no-casualty deduction keeps that conversation’s assumptions; it is not a universal Masked-identity test.',
      ['MKREF-04'],
    ),
    section(
      'source-differences',
      'نام یکسان، قرارداد یکسان نیست',
      'Shared names do not merge these profiles',
      'گرگینه نقش‌ها و نکته‌های پروفایل خودش را دارد: ژوپیتر برای شهروند ساده، استثنای یاکوزایی نقاب‌دار، تفنگ اونجر پیش از رأی و ماندن رونانت تا پایان رأی و خروج در شب. امادیفای برای رونانت، حق هر دو رأی و خروج پیش از اعلام شب را دقیق‌تر بیان می‌کند.\nاین متن‌ها بدون تأیید نسخه یکی نمی‌شوند. از بندهای مشابه، حکم برخوردِ ژوپیتر مافیباز را برای دو منبع دیگر نسازید؛ شماره فصل، مجوز ناشر اصلی و هم‌ارزی کامل این آموزش‌ها احراز نشده‌اند.',
      'Gorgine describes its own ordinary-Town Jupiter protection, special Masked recruitment, before-vote Avenger gun and Revenant staying through the ballot then leaving at night. EMADIFY separately states both ballot rights and a before-night-announcement departure.\nThese are not merged without matching edition evidence. Similar clauses do not import Mafibaaz’s Jupiter collision into the other two. A numbered edition, original-publisher authorization and full equivalence have not been established.',
      ['MKREF-01', 'MKREF-04', 'MKREF-05'],
    ),
    section(
      'worked-examples',
      'مثال‌ها را با فرض‌هایشان بخوان',
      'Keep each example’s assumptions',
      maskedSourceReferenceExamples
        .map((item) => `${item.title.fa}\n${item.situation.fa}\n${item.result.fa}\n${item.limits.fa}`)
        .join('\n\n'),
      maskedSourceReferenceExamples
        .map((item) => `${item.title.en}\n${item.situation.en}\n${item.result.en}\n${item.limits.en}`)
        .join('\n\n'),
      ['MKREF-01', 'MKREF-04'],
    ),
    section(
      'remaining-scope',
      'چه چیزهایی برای اجرای یک میز کامل مانده است؟',
      'What a full table still needs',
      'ترکیب ده‌کارتِ امادیفای روشن است، اما آغاز کامل، نصاب ورود و خروج، حق رأی به خود یا چند نفر، تساوی و رأی ناموفق، ترتیب کامل حل شب و شمارش رونانت در برد هنوز کامل نیستند. انتخابِ مرده، مرگ عامل همان شب، مصرف یا برگشت قدرت در بلاک و شکست، مهلت دقیق تفنگ و پایان‌های بدون بازمانده هم قاعده کامل ندارند.\nابتدا یک روایت مشخص را انتخاب کنید و بندهای باقی‌مانده را از همان منبع یا به‌عنوان تصمیم صریح یک میز کامل روشن کنید. این مرجع، پاسخ‌های قبلیِ مستند را دوباره مجهول نمی‌کند و به‌تنهایی سطح پشتیبانی، پرسش‌های تاریخی یا پذیرش انتشار را تغییر نمی‌دهد.',
      'EMADIFY’s ten-card roster is known, but the complete opening, entry/exit thresholds, self/multiple-vote rights, ties/failed ballots, full night resolution and Revenant victory counting are incomplete. Dead targets, same-night actor death, blocked/failed-use charging or refunds, the exact gun cutoff and zero-survivor endings also lack a full contract.\nChoose one teaching and obtain the remaining clauses from that source or an explicitly agreed complete table. This reference does not reopen known clauses or change support, historical question states or release acceptance.',
      ['MKREF-01', 'MKREF-02', 'MKREF-03', 'MKREF-04', 'MKREF-05'],
    ),
  ],
};

export const maskedSourceReferenceEntry = {
  id: 'masked-source-reference',
  scenarioId: 'fa_masked',
  version: 'sources-2026-12-31-reference-1',
  support: 'source-reference',
  scope: {
    fa: 'مرجع نقش‌ها و هشت مثالِ آموزش نقاب‌دار، با جداسازی درس امادیفای، متن و پاسخ مافیباز و پروفایل گرگینه.',
    en: 'Roles and eight bounded Masked cases, with EMADIFY teaching, Mafibaaz written replies and Gorgine kept separate.',
  },
  examples: maskedSourceReferenceExamples,
  sourcePins: [
    {
      sourceId: 'MKREF-01',
      bytes: 12134,
      sha256: 'bb039aaa6e11edf4c7ab90a0a3606eff8e41ab33649b5bbd51919dacd1df405d',
    },
    {
      sourceId: 'MKREF-02',
      bytes: 7018,
      sha256: '18836a2c4fba4f52e962fd01cedf64da2c8a63ff02f2df91b5ba9ac58a997e9b',
    },
    {
      sourceId: 'MKREF-03',
      bytes: 8201,
      sha256: 'dc46f4b0ea46facb6ef802bc0b9abd62bd856eeec4f5d6652ebf34d879b18a38',
    },
    {
      sourceId: 'MKREF-04',
      bytes: 12609,
      sha256: 'e103284d29aa17ed92db253cb107fcbc0760e9f2693037578cad2896e148e8a5',
    },
    {
      sourceId: 'MKREF-05',
      bytes: 17792,
      sha256: 'f2c2413c0c2911176c322cafcffb018b102078bd2ac1be56c79a90a1b3d3814e',
    },
  ],
  sources: maskedSourceReferenceSources,
  guide: maskedSourceReferenceGuide,
} as const;
