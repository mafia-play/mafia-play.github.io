import type { LocalizedText, RuleSource, ScenarioGuideV1 } from '../../domain/types';

const lessonUrl = 'https://www.youtube.com/watch?v=QH700C8VTTY';
const legendaryUrl = 'https://www.youtube.com/watch?v=E0MEA2l60p8';

export const mythic12SourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'MYREF-01',
    title: 'MafiaTube: Mythic role and table-procedure lesson',
    url: lessonUrl,
    locator:
      'Preserved Persian automatic-caption JSON retrieved December 1, 2026, through youtube_transcript_api; all 737 segments from 00:02.080 to 42:03.920 reread locally December 31, 2026. Original file: 108,157 bytes, SHA-256 d79ccb90577b1e63dcd1c8b3a4d0f46a228fa50901526613ba8daf57c3743044. Ballots/opening 05:27-09:06; Godfather/Consort/Ninja 09:13-14:27; Terrorist 14:29-18:12 and 32:07-33:47; Detective/Sniper 18:25-22:53; Doctor/Bodyguard 23:03-28:06; repeated role descriptions 34:41-40:43. The lesson gives conflicting eight-second and five-second Terrorist windows. No fresh remote access, independent audio check, full video viewing or separate website/rulebook reading is claimed.',
    accessedAt: null,
  },
  {
    id: 'MYREF-02',
    title: 'Mafia Legendary: Mythic semifinal second game, spoken twelve-player roster',
    url: legendaryUrl,
    locator:
      'Preserved Persian automatic-caption JSON retrieved December 1, 2026, through youtube_transcript_api; all 1,786 segments from 00:00.120 to 01:30:51.520 reread locally December 31, 2026. Original file: 257,597 bytes, SHA-256 f551586b355ee601206ff1e5e679049ac7179951c44372508b3caab18bbb5cdf. Spoken twelve-house roster 01:03-02:33; role narration 02:36-05:45; bounded moderator passages 43:26-44:05, 47:14-47:18, 52:01-52:17, 01:14:05-01:14:35 and 01:16:11-01:16:17. Reading every caption does not reveal unspoken hand counts, private choices or a complete ending rule. No fresh remote access, independent audio, full video or card-image verification is claimed.',
    accessedAt: null,
  },
];

export const mythic12SpokenRoster = {
  total: 12,
  mafiaAssociates: ['godfather', 'consort', 'ninja', 'terrorist'],
  poweredTown: ['detective', 'sniper', 'doctor', 'bodyguard'],
  ordinaryTown: 4,
  recognitionGroup: ['godfather', 'consort', 'ninja'],
  hiddenAssociate: 'terrorist',
  sourceId: 'MYREF-02',
  windows: ['01:03-02:33'],
  recognitionSourceId: 'MYREF-01',
  recognitionWindows: ['08:31-09:06', '14:33-15:17'],
} as const;

interface ReferenceExample {
  readonly id: string;
  readonly title: LocalizedText;
  readonly situation: LocalizedText;
  readonly result: LocalizedText;
  readonly limits: LocalizedText;
  readonly expected: Readonly<Record<string, string | number | boolean>>;
  readonly source: {
    readonly sourceId: string;
    readonly url: string;
    readonly windows: readonly string[];
    readonly basis: 'direct-source-clause' | 'consequence-of-explicit-clauses';
  };
}

export const mythic12SourceReferenceExamples: readonly ReferenceExample[] = [
  {
    id: 'mythic-eleven-player-ballot',
    title: { fa: 'شش رأی در یازده نفر', en: 'Six votes with eleven living players' },
    situation: {
      fa: 'در روش رأی مافیاتیوب، یازده نفر زنده‌اند و یک بازیکن پنج رأی ورود گرفته است.',
      en: 'Under the MafiaTube ballot, eleven players are alive and one player receives five nomination votes.',
    },
    result: {
      fa: 'نصاب شش است؛ پنج رأی برای ورود کافی نیست. همین درس برای خروج هم نصاب شش را می‌گوید.',
      en: 'The threshold is six, so five votes do not qualify. The lesson also states six as the exit threshold.',
    },
    limits: {
      fa: 'این مثال درباره نصاب است و نتیجه تساوی یا خروج هم‌زمان چند مدافع را تعیین نمی‌کند.',
      en: 'This establishes the threshold, not a tied result or simultaneous removal of several defenders.',
    },
    expected: { living: 11, nominationVotes: 6, exitVotes: 6, fiveVotesQualify: false },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['06:14-07:17'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-two-defenders-vote',
    title: { fa: 'دو مدافع، با حق رأی', en: 'Both defenders retain their vote' },
    situation: {
      fa: 'در میز دوازده‌نفره مافیاتیوب، دو نفر وارد دفاع شده‌اند و هر دو هنوز زنده‌اند.',
      en: 'Two living players enter defense at the twelve-player MafiaTube table.',
    },
    result: {
      fa: 'هر دو می‌توانند رأی بدهند. رأی به خود هم در همین روش مجاز است و نصاب خروج شش می‌ماند.',
      en: 'Both may vote. Self-voting is also allowed in this procedure and the exit threshold remains six.',
    },
    limits: {
      fa: 'قانون کلاسیکِ سلب رأی از دو مدافع به این میز منتقل نمی‌شود. این مثال سیاست تساوی را اضافه نمی‌کند.',
      en: 'The Classic table rule excluding two defenders does not apply here. This example adds no tie policy.',
    },
    expected: { defenders: 2, defendersMayVote: true, selfVoteAllowed: true, exitVotes: 6 },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['05:49-06:58', '33:38-33:47'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-ninja-meets-bodyguard',
    title: { fa: 'نینجا از هدف حفاظت‌شده برمی‌گردد', en: 'Ninja retreats from the protected target' },
    situation: {
      fa: 'نینجا مجری شات مافیاست و هدف همان کسی است که بادیگارد از او محافظت کرده است. حمله یا اثر دیگری نداریم.',
      en: 'Ninja executes the Mafia shot against the Bodyguard recipient. There is no other attack or effect.',
    },
    result: {
      fa: 'شات انجام نمی‌شود؛ هدف، بادیگارد و نینجا زنده می‌مانند. نینجا تیر جداگانه‌ای ندارد.',
      en: 'The shot is not carried out. Target, Bodyguard and Ninja survive. Ninja has no additional independent shot.',
    },
    limits: {
      fa: 'داستانِ فهمیدن حضور محافظ، اعلام خصوصی هویت محافظ به نینجا نیست. برخورد هم‌زمان با تیر دیگری در این مثال نیست.',
      en: 'The story about noticing a guard does not establish a private identity disclosure to Ninja. A simultaneous second attack is outside this case.',
    },
    expected: { targetSurvives: true, bodyguardSurvives: true, attackerSurvives: true, mafiaShotHits: false },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['24:32-25:34'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-consort-meets-bodyguard',
    title: { fa: 'مجری غیرنینجا و محافظ', en: 'An ordinary attacker meets Bodyguard' },
    situation: {
      fa: 'نینجا از بازی رفته و کانسورت شات تیم را به هدفِ تحت حفاظت بادیگارد اجرا می‌کند. پزشک، بلاک و حمله دیگری در مثال نیست.',
      en: 'Ninja has left and Consort executes the team shot against a Bodyguard recipient. There is no Doctor, block or other attack in this case.',
    },
    result: {
      fa: 'هدف می‌ماند؛ کانسورت و بادیگارد هر دو خارج می‌شوند. گرداننده علت خروج را طبق همین درس اعلام می‌کند.',
      en: 'The target survives while Consort and Bodyguard both leave. The lesson instructs the moderator to announce the exit causes.',
    },
    limits: {
      fa: 'امکان نجات مرگ محافظ یا ضدحمله با پزشک از این مثال به دست نمی‌آید.',
      en: 'This case does not establish whether Doctor could prevent the sacrifice or counterkill.',
    },
    expected: { targetSurvives: true, bodyguardSurvives: false, attackerSurvives: false },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['25:37-26:26'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-sniper-meets-bodyguard',
    title: { fa: 'تیر اسنایپر به هدف محافظ', en: 'Sniper attacks the guarded player' },
    situation: {
      fa: 'اسنایپر، شهروندی را هدف می‌گیرد که بادیگارد از او محافظت کرده است. پزشک یا اثر دیگری دخالت ندارد.',
      en: 'Sniper targets a Town player guarded by Bodyguard. No Doctor or other effect intervenes.',
    },
    result: {
      fa: 'هدف می‌ماند و اسنایپر و بادیگارد هر دو خارج می‌شوند؛ این همان برخورد محافظ است.',
      en: 'The recipient survives and both Sniper and Bodyguard leave through the Bodyguard interaction.',
    },
    limits: {
      fa: 'این مرگ اسنایپر را با خودکشی معوقِ پس از کشتن شهروند یکی نکنید؛ زمان و مجوز تیر بعدی از این مثال ساخته نمی‌شود.',
      en: 'This is distinct from the delayed suicide after killing Town. It supplies no new timing or entitlement for another shot.',
    },
    expected: {
      targetSurvives: true,
      bodyguardSurvives: false,
      sniperSurvives: false,
      townKillCompleted: false,
    },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['22:15-22:50', '26:51-27:02'],
      basis: 'consequence-of-explicit-clauses',
    },
  },
  {
    id: 'mythic-bodyguard-self-save',
    title: { fa: 'خودحفاظتی، بدون ضدحمله', en: 'Self-protection has no counterkill' },
    situation: {
      fa: 'بادیگارد از همان یک خودحفاظتیِ اجازه‌داده‌شده در درس مافیاتیوب استفاده می‌کند. کانسورت مجری تنها شات آن شب به خود بادیگارد است.',
      en: 'Bodyguard uses the one self-protection allowed by the MafiaTube lesson. Consort executes the only shot that night against Bodyguard.',
    },
    result: {
      fa: 'بادیگارد و کانسورت هر دو می‌مانند؛ حفاظت از خود مانند نجات پزشک است، نه نبردی که مهاجم را هم خارج کند.',
      en: 'Both remain alive. Self-protection works like a Doctor save, not a fight that also removes the attacker.',
    },
    limits: {
      fa: 'این مثال قاعده مصرف در خودحفاظتیِ بی‌حمله یا تقدم پزشک و محافظ را تعیین نمی‌کند.',
      en: 'This does not define charging for an unattacked self-protection or priority between Doctor and Bodyguard.',
    },
    expected: { bodyguardSurvives: true, attackerSurvives: true, counterkill: false },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['23:49-24:16', '26:31-27:02'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-doctor-saves-sniper-town-target',
    title: { fa: 'نجات هدف شهروندِ اسنایپر', en: 'Doctor saves the Sniper Town target' },
    situation: {
      fa: 'تیر اول اسنایپر به یک شهروند می‌رسد و پزشک همان شهروند را نجات داده است. بادیگارد یا بلاکی نداریم.',
      en: 'Sniper fires the first shot at Town and Doctor has saved that recipient. There is no Bodyguard or block.',
    },
    result: {
      fa: 'شهروند نمی‌میرد و این تیرِ نجات‌یافته باعث خودکشی اسنایپر در شب بعد نمی‌شود.',
      en: 'The Town player survives and this saved shot does not cause Sniper suicide on the following night.',
    },
    limits: {
      fa: 'آموزش در این شاخه مجوز تیر دوم، بازپرداخت تیر یا قطعیت رئیس‌بودن هدف را نمی‌گوید.',
      en: 'This branch does not establish a second-shot entitlement, a shot refund or proof that the recipient is Godfather.',
    },
    expected: { targetSurvives: true, delayedSuicideFromThisShot: false, secondShotEstablished: false },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['21:00-22:11'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-sniper-town-kill-delay',
    title: { fa: 'خودکشی در شب بعد', en: 'Suicide follows on the next night' },
    situation: {
      fa: 'اسنایپر با تیر اول یک شهروند را می‌کشد. نجات، محافظ و اثر دیگری در این مثال نیست و اسنایپر تا شب بعد می‌ماند.',
      en: 'Sniper kills Town with the first shot. No rescue, Bodyguard or other effect intervenes and Sniper remains until the next night.',
    },
    result: {
      fa: 'مرگ هدف در صبح اعلام می‌شود؛ خودکشی اسنایپر مربوط به شب بعد است و گرداننده آن را عمومی اعلام می‌کند.',
      en: 'The target death is announced in the morning. Sniper suicide belongs to the following night and is announced publicly.',
    },
    limits: {
      fa: 'ترتیب خودکشی نسبت به همه عمل‌های شب بعد یا مرگ زودتر اسنایپر در این بند کامل نیست.',
      en: 'The complete ordering against other actions on that next night or an earlier Sniper death is not stated.',
    },
    expected: {
      townTargetLeaves: true,
      suicideSameNight: false,
      suicideFollowingNight: true,
      publicSuicideAnnouncement: true,
    },
    source: {
      sourceId: 'MYREF-02',
      url: legendaryUrl,
      windows: ['04:38-05:17'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-sniper-first-mafia-kill',
    title: { fa: 'تیر دوم پس از قتل مافیا', en: 'A Mafia kill unlocks the second shot' },
    situation: {
      fa: 'تیر اول اسنایپر، نینجا را بدون نجات یا محافظ می‌کشد و اسنایپر تا شب بعد زنده می‌ماند.',
      en: 'The first Sniper shot kills Ninja without rescue or Bodyguard, and Sniper survives until the following night.',
    },
    result: {
      fa: 'تیر دوم از شب بعد در دسترس است؛ سقف دو تیر کل بازی و حداکثر یک تیر در هر شب در درس مافیاتیوب بیان شده است.',
      en: 'The second shot becomes available from the next night. The MafiaTube lesson states two shots in the game and at most one per night.',
    },
    limits: {
      fa: 'این شاخه قتل موفق است؛ از آن برای تیرِ نجات‌یافته، رئیس مصون یا تیر بلاک‌شده استفاده نکنید.',
      en: 'This is a completed kill. It does not answer a saved shot, immune Godfather or blocked shot.',
    },
    expected: { mafiaTargetLeaves: true, secondShotNextNight: true, maximumPerNight: 1, maximumInGame: 2 },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['19:18-19:55'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-terrorist-ordinary-town',
    title: { fa: 'ترورِ شهروند ساده', en: 'Terrorist chooses ordinary Town' },
    situation: {
      fa: 'تروریست پیش از شروع رأی خروج، در فرصت معتبرِ انتخاب هدف، شهروند ساده را معرفی می‌کند.',
      en: 'Before the exit ballot starts, Terrorist names ordinary Town within a valid target-choice window.',
    },
    result: {
      fa: 'فقط تروریست خارج می‌شود، شهروند ساده می‌ماند، وصیتی انجام نمی‌شود و شب شروع می‌شود.',
      en: 'Only Terrorist leaves. Ordinary Town survives, no will is given and night starts.',
    },
    limits: {
      fa: 'این مثال بین مهلت پنج و هشت ثانیه انتخاب نمی‌کند و شرط بردِ آخرین مافیای تروریست را تعیین نمی‌کند.',
      en: 'This does not choose between the five-second and eight-second limits or settle a last-Terrorist ending.',
    },
    expected: { terroristLeaves: true, targetLeaves: false, willGiven: false, nightStarts: true },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['17:03-17:32', '33:21-33:36'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'mythic-terrorist-godfather',
    title: { fa: 'تروریست هم‌تیمی خود را می‌برد', en: 'Terrorist can take a Mafia associate' },
    situation: {
      fa: 'تروریستِ ناآگاه، در فرصت معتبر پیش از رأی خروج، بازیکن گادفادر را اشتباهاً هدف می‌گیرد.',
      en: 'The uninformed Terrorist mistakenly selects Godfather within a valid window before the exit ballot.',
    },
    result: {
      fa: 'تروریست و گادفادر هر دو بدون وصیت خارج می‌شوند و شب شروع می‌شود. مصونیت گادفادر در برابر تیر اسنایپر این ترور را خنثی نمی‌کند.',
      en: 'Terrorist and Godfather both leave without wills and night starts. Godfather immunity to Sniper fire does not stop this stated Terrorist case.',
    },
    limits: {
      fa: 'مثال خود درس نام گادفادر را دارد؛ از آن مصونیت یا آسیب‌پذیری کلی در برابر هر نوع خروج، یا زمان برد، ساخته نمی‌شود.',
      en: 'The lesson expressly includes Godfather. This establishes neither universal immunity/vulnerability to other exits nor a victory checkpoint.',
    },
    expected: { terroristLeaves: true, targetLeaves: true, willGiven: false, nightStarts: true },
    source: {
      sourceId: 'MYREF-01',
      url: lessonUrl,
      windows: ['16:12-17:03'],
      basis: 'direct-source-clause',
    },
  },
];

function section(
  id: string,
  faTitle: string,
  enTitle: string,
  fa: string,
  en: string,
  ruleRefs: readonly string[] = ['MYREF-01'],
): ScenarioGuideV1['sections'][number] {
  return { id, title: { fa: faTitle, en: enTitle }, body: { fa, en }, ruleRefs };
}

export const mythic12SourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: { fa: 'میتیک دوازده‌نفره، مرجع درس و اجرای مشخص', en: 'Mythic twelve-player source reference' },
  sections: [
    section(
      'scope',
      'مرجع توانایی و رأی',
      'Use the named lesson and narration',
      'این مرجع برای مراجعه به نقش‌ها، رأی و برخوردهای مشخص میتیک دوازده‌نفره است. روش توضیحی مافیاتیوب و معرفی اجرای لجندری، جدا نسبت داده شده‌اند. مثال‌ها فقط به بندهای روشن همان منبع تکیه دارند.\nاین مرجع تقسیم نقش، اجرای خودکار توانایی یا یک نسخه کامل قابل‌بازی در برنامه ندارد. تساوی خروج، چند برخورد پزشک و محافظ، برخی هزینه‌ها و پایان‌های خاص هنوز قرارداد کامل ندارند. قواعد کلاسیک، مذاکره یا میتیکِ ده‌نفره آن‌ها را پر نمی‌کنند.',
      'Use this reference for roles, ballots and defined interactions in twelve-player Mythic. The MafiaTube teaching procedure and Legendary match narration remain separately attributed. Examples use only explicit clauses from the named source.\nIt provides no dealing, automatic powers or complete playable app profile. Exit ties, some Doctor/Bodyguard collisions, several costs and special endings still lack a complete contract. Classic, Negotiation or a claimed ten-player Mythic edition does not supply those rules.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'twelve-card-roster',
      'ترکیب واقعاً دوازده‌نفره',
      'The spoken twelve-card roster',
      'معرفی لجندری صریحاً دوازده خانه دارد: گادفادر، کانسورت، نینجا و تروریست در چهار جایگاه مرتبط با مافیا؛ کارآگاه، اسنایپر، پزشک و بادیگارد در شهر؛ و چهار شهروند ساده. در روش مافیاتیوب سه مافیای بیدار همدیگر را می‌شناسند، اما تروریست در این شناخت شرکت ندارد.\nاین فهرست، دستور حذف دو کارت برای ساختن میتیک ده‌نفره نیست. هویت و قواعد یک نسخه مستقل ده‌نفره همچنان باید از همان نسخه به دست بیاید.',
      'Legendary explicitly narrates twelve houses: Godfather, Consort, Ninja and Terrorist as four Mafia-associated identities; Detective, Sniper, Doctor and Bodyguard as powered Town; and four ordinary Town. In the MafiaTube procedure, three Mafia recognize each other while Terrorist does not join that recognition.\nThis roster is not a recipe for removing two cards to create ten-player Mythic. A separate ten-player edition still requires its own identities and rules.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'source-profiles',
      'درس مدرس با معرفی مسابقه یکی نیست',
      'Keep teacher details separate from the match',
      'درس مافیاتیوب، رأی، تکرار هدف کانسورت، خودحفاظتی بادیگارد و چند برخورد را بیشتر توضیح می‌دهد. معرفی لجندری ترکیب، نقش‌ها و شرط قتل برای تیر دوم را بیان می‌کند، اما خودحفاظتی بادیگارد و جدول رأی را کامل نمی‌گوید. سکوت معرفی، تأیید آن جزئیات برای اجرای لجندری نیست.\nهر دو فایل کپشن خودکار قبلاً نگهداری‌شده، این بار کامل خوانده شده‌اند. ادعای شنیدن مستقل صدا، دیدن کامل ویدیو، خواندن جداگانه سایت میتیک یا احراز همه کارت‌ها وجود ندارد.',
      'The MafiaTube lesson adds ballots, repeated Consort targets, Bodyguard self-protection and several interactions. Legendary narration supplies the roster, roles and kill condition for the second shot, but not a complete ballot or Bodyguard self-protection rule. Its silence does not confirm teacher details for that match.\nBoth preserved automatic-caption files were reread in full. This is not independent audio verification, full video viewing, a separate reading of the Mythic website or verification of every card image.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'opening',
      'شناخت، سپس روز اول با رأی',
      'Recognition precedes the first voting day',
      'طبق مافیاتیوب، روز معارفه جداگانه نداریم. نقش‌ها با چشم بسته یا تصویر بسته داده می‌شوند و گروه مافیای بیدار همدیگر را می‌شناسند؛ سپس روز اول آغاز می‌شود و در پایان همان روز رأی داریم. تروریست با تیم بیدار نمی‌شود.\nاین شناخت اولیه را شب فعالِ دارای شات فرض نکنید. اسم «شب صفر» یا شماره‌گذاری دلخواه فازها، قانون توانایی اضافه ایجاد نمی‌کند؛ معرفی لجندری هم جدول کامل فراخوان و حل شب را نمی‌دهد.',
      'MafiaTube has no separate introduction day. Roles are received with eyes or cameras closed and the recognizing Mafia meet; then day one starts and ends with a ballot. Terrorist does not wake with the team.\nDo not treat recognition as an active shooting night. Calling it night zero or choosing phase numbers creates no additional action. Legendary narration also supplies no complete wake and resolution table.',
    ),
    section(
      'claims-and-conduct',
      'اعلام نقش آزاد، با استثنای تروریست',
      'Open claims have a Terrorist exception',
      'مافیاتیوب اعلام راست یا دروغِ نقش و حرف‌زدن درباره اتفاقات شب را مجاز می‌داند. استثنا این است که فقط خود تروریست حق اعلام نقش تروریست دارد؛ دیگران با چنین ادعایی طبق درس مستقیم کیک می‌شوند. امکان حدس یا اتهام‌زدن را با ادعای داشتن نقش یکی نگیرید.\nهر نفر در هر روز یک چالش دارد. مدرس برای اکت در دفاع هم خروج مستقیم، بدون مرحله اخطار، بیان می‌کند؛ این جمله جدول کامل رفتار و داوری برای همه موقعیت‌ها نیست.',
      'MafiaTube permits true or false role claims and discussion of night events. Only the actual Terrorist may claim to hold Terrorist; the lesson describes direct removal for another player making that claim. Accusing or speculating about a role is distinct from claiming to hold it.\nEach player has one challenge per day. The teacher also describes direct removal without a warning stage for gesturing during defense; this is not a complete conduct and adjudication table.',
    ),
    section(
      'ordinary-ballots',
      'نصف گرد به بالا، در هر دو رأی',
      'Ceiling-half thresholds in both ballots',
      'در روش مافیاتیوب، ورود به دفاع و خروج هر دو به نصف تعداد بازیکنان زنده، گرد به بالا، نیاز دارند: دوازده یا یازده نفر، شش رأی؛ ده یا نه، پنج؛ هشت یا هفت، چهار؛ شش یا پنج، سه؛ چهار یا سه، دو. این شمارش بر تعداد زنده‌هاست، نه کم‌کردن مدافعان از مخرج.\nرأی به خود مجاز است و دو مدافع هم می‌توانند رأی بدهند. اختلاف رأی با نفر بالاتر، کسی را که خودش نصاب ورود دارد از دفاع حذف نمی‌کند. تساوی خروج، رأی به چند نفر و ترتیب حل چند مدافعِ دارای نصاب کامل تصریح نشده‌اند.',
      'In the MafiaTube procedure, defense entry and exit both require half the living players rounded up: six votes at twelve or eleven, five at ten or nine, four at eight or seven, three at six or five and two at four or three. This uses the living count, not a denominator reduced by defenders.\nSelf-voting is allowed and both defenders may vote when there are two. A higher candidate total does not disqualify another candidate who meets the entry threshold. Exit ties, multiple-target votes and resolution of several qualifying defenders are not fully specified.',
    ),
    section(
      'three-player-ballot',
      'سه‌نفره هم صحبت و رأی دارد',
      'Three players still discuss and vote',
      'درس مافیاتیوب، سه‌نفره را دست‌دادن آزاد نمی‌داند: صحبت نوبتی و چالش انجام می‌شود، دو رأی ورود به دفاع لازم است و پس از دفاع هم دو رأی خروج. مدرس در همین حالت، خروج مافیا را برد شهر و خروج شهروند را برد مافیا می‌گوید.\nاین توضیح، نتیجه حالت‌های ویژه با تروریستِ تنها، مرگ هم‌زمان یا اثر معوق را تعیین نمی‌کند. برای آن‌ها از همین مثال شرط بردِ کلی استخراج نکنید.',
      'The MafiaTube lesson keeps scheduled turns, challenges and a ballot at three players rather than free-form handshaking. Two votes enter defense and two votes remove after defense. In that taught case, removing Mafia gives Town the win and removing Town gives Mafia the win.\nThis does not settle a lone Terrorist, simultaneous deaths or deferred effects. It supplies no universal victory rule for those special states.',
    ),
    section(
      'godfather',
      'رئیس، استعلام و وصیت‌بستن',
      'Godfather inquiry and will suppression',
      'گادفادر دستوردهنده شات تیم است. استعلام او منفی است و تیر اسنایپر او را خارج نمی‌کند. هر دو معرفی این دو استثنا را جدا از بقیه نقش‌ها می‌گویند؛ مصونیت در برابر تمام نوع‌های خروج از آن نتیجه نمی‌شود.\nرئیس یک بار می‌تواند وصیتِ مقتول شات مافیا را ببندد. مافیاتیوب می‌گوید این توانایی با خروج رئیس به هم‌تیمی‌ها ارث نمی‌رسد. این بند، مصرف در شات نجات‌یافته یا بلاک‌شده و انتقال به وصیت شخص دیگری را تعیین نمی‌کند.',
      'Godfather orders the team shot, returns a negative inquiry and cannot be removed by Sniper fire. Both introductions state those specific exceptions. They do not establish immunity to every kind of exit.\nOnce, Godfather can suppress the will of the Mafia-shot victim. MafiaTube says this power is not inherited when Godfather leaves. It does not define charging after a saved or blocked shot or moving suppression to a different victim.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'consort',
      'بلاک همان شب، با تکرار هدف',
      'Consort blocks the selected role',
      'کانسورت، توانایی فرد انتخاب‌شده را برای همان شب می‌بندد. مافیاتیوب صریحاً اجازه می‌دهد یک هدف، مثلاً پزشک یا کارآگاه، هر شب دوباره انتخاب شود. بادیگارد نگهبان توانایی نیست و حفاظت او این بلاک را باز نمی‌کند.\nعبارت کلیِ «محدودیت انتخاب ندارد» در معرفی لجندری، به‌تنهایی حکم خودهدف‌گیری، هدف هم‌تیمی یا بلاک مجری شات را کامل نمی‌کند. این استثناها و مصرف تواناییِ بلاک‌شده همچنان به قاعده روشن نیاز دارند.',
      'Consort blocks the ability of the selected player for that night. MafiaTube expressly permits choosing the same player, such as Doctor or Detective, every night. Bodyguard protects life rather than the ability and does not remove this block.\nLegendary narration saying selection has no limit does not by itself define self-selection, allied targets or blocking the team-shot executor. Those exceptions and charging of a blocked power still require explicit rules.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'shot-authority',
      'دستوردهنده با مجری شات فرق دارد',
      'Shot authority and execution are different',
      'در درس مافیاتیوب، رئیس هدف قتل را تعیین می‌کند و نینجا مجری شات است. پس از خروج رئیس، دستور کانسورت برای گرداننده ملاک است. در همین وضعیتِ جانشینی، مدرس می‌گوید کانسورت در یک شب هم بلاک و هم شات ندارد و یکی از این دو عمل را انجام می‌دهد. شاخه جانشینی در حالی که نینجا هنوز زنده است جداگانه توضیح داده نشده؛ از زنده‌بودن نینجا، مجوز هم‌زمانی بلاک و شات نسازید.\nبا نبود نینجا، کانسورت و در نبود هر دو، خود رئیس می‌تواند مجری حمله باشد. حضور یا نبود همین مجری در برخورد با بادیگارد مهم است؛ انتخاب هدف، تیر اضافه برای نینجا ایجاد نمی‌کند. همه شاخه‌های جانشینی و شات‌نزدن در درس مشخص نیستند.',
      'In the MafiaTube lesson, Godfather chooses the kill target and Ninja executes the shot. After Godfather leaves, Consort makes the choice followed by the moderator. In that successor situation, the teacher says Consort cannot block and shoot in the same night; one of those actions is performed. Succession while Ninja remains alive is not separately explained. Ninja surviving is not permission to combine a block and team shot.\nWithout Ninja, Consort can execute the attack; without both, Godfather can do so. The identity of the executor matters against Bodyguard. Target authority creates no extra Ninja shot. The lesson does not specify every succession and no-shot branch.',
    ),
    section(
      'ninja',
      'برگشت نینجا، بدون حمله دوم',
      'Ninja retreats without a second attack',
      'اگر هدف شات نینجا زیر حفاظت بادیگارد باشد، نینجا حمله نمی‌کند و برمی‌گردد. در مثال صریح مافیاتیوب، خود نینجا، بادیگارد و هدف می‌مانند و شات آن شب انجام نمی‌شود. معرفی لجندری هم همین پرهیز از حمله را می‌گوید.\nمدرس تأکید می‌کند که فهمیدن حضور محافظ، داستان نقش است و به معنی گفتن هویت بادیگارد توسط گرداننده به نینجا نیست. آن را استعلام یا حق عوض‌کردن هدف پس از دیدن نتیجه نکنید.',
      'When the Ninja shot recipient is guarded by Bodyguard, Ninja retreats without attacking. MafiaTube explicitly keeps Ninja, Bodyguard and the recipient alive and the shot is not carried out. Legendary narration also states this retreat.\nThe teacher says noticing the guard is role fiction, not the moderator revealing Bodyguard identity to Ninja. It creates neither an inquiry nor permission to select another target after learning the result.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'terrorist-identity',
      'یار خاموش با شمارش متفاوت',
      'Terrorist affiliation and counting differ',
      'تروریست عضو وابسته به مافیاست، اما با تیم بیدار نمی‌شود؛ در درس مافیاتیوب نه او یاران را می‌شناسد و نه یاران او را. استعلام او برای کارآگاه مثبت است. همین درس می‌گوید در شمار عددی بازی شهروند حساب می‌شود.\nوابستگی مافیایی و شمارشِ شهروندی را یکی نکنید. از این جمله، برد یا باخت هنگامی که تنها تروریست باقی مانده، شرط برابری عمومی یا زمان سنجش برد به دست نمی‌آید.',
      'Terrorist is Mafia-associated but does not wake with the team. MafiaTube says neither side knows the other identities and Detective receives a positive inquiry on Terrorist. The same lesson counts Terrorist on the Town side of the numerical tally.\nMafia affiliation and Town-side counting are distinct. This does not establish a lone-Terrorist result, a general parity formula or the victory checkpoint.',
    ),
    section(
      'terrorist-window',
      'تا قبل از آغاز رأی خروج',
      'The day-action window ends before the exit ballot',
      'طبق مافیاتیوب، تروریست می‌تواند از شروع روز اول تا پیش از آغاز رأی خروج، حتی در دفاع، نقش خود و هدف را اعلام کند. وقتی گرداننده شروع رأی خروج را اعلام کرد، این فرصت تمام است؛ ادعای دیرهنگام مجوز بردن هدف نمی‌دهد.\nترور معتبر روز را قطع می‌کند و پس از خروج‌های همان عمل، بدون وصیت، شب شروع می‌شود. این بند برای همه وقفه‌های انضباطی، مرگ‌های روزانه یا اثر معوق حکم نمی‌سازد.',
      'Under MafiaTube, Terrorist may act from the start of day one until the exit ballot begins, including during defense. The window closes when the moderator announces the exit vote; a late claim does not allow taking a recipient.\nA valid Terrorist action ends the day. After its departures there are no wills and night starts. This is not a rule for every conduct interruption, day death or deferred effect.',
    ),
    section(
      'terrorist-targets',
      'شهروند ساده با بقیه هدف‌ها فرق دارد',
      'Ordinary Town survives the Terrorist choice',
      'تروریست دنبال شهروند نقش‌دار است، اما ممکن است اشتباهاً یکی از مافیاها، حتی گادفادر، را با خودش ببرد. مافیاتیوب برای این شاخه خروج هر دو بدون وصیت را صریح می‌گوید. اگر هدف شهروند ساده باشد، فقط خود تروریست خارج می‌شود و آن شهروند می‌ماند؛ گرداننده با همین نتیجه او را روشن می‌کند.\nمعرفی لجندری هم آسیب به مافیا و زنده‌ماندن شهروند ساده را از هم جدا می‌کند. این‌ها خودهدف‌گیری، هدف مرده، همه حفاظت‌ها یا پایانِ آخرین مافیا را تعیین نمی‌کنند.',
      'Terrorist seeks powered Town but may mistakenly take a Mafia associate, expressly including Godfather. MafiaTube removes both without wills in that branch. Selecting ordinary Town removes only Terrorist and leaves the recipient alive; the moderator result makes that recipient clear.\nLegendary narration also distinguishes hurting Mafia from ordinary Town surviving. These clauses do not define self-selection, dead targets, every protection or a last-Mafia ending.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'terrorist-time-conflict',
      'مهلت پنج یا هشت ثانیه حل نشده است',
      'The lesson gives two different target deadlines',
      'مدرس در ۱۵:۲۳ تا ۱۵:۲۸ برای انتخاب هدف پس از اعلام، هشت ثانیه می‌گوید؛ در مرور ۳۳:۲۸ تا ۳۳:۳۶ همان ویدیو، پنج ثانیه می‌گوید و با تمام‌شدن فرصت فقط تروریست خارج می‌شود. این دو عدد یک قاعده واحد نیستند.\nاین مرجع یکی را به‌عنوان عدد قطعی انتخاب نمی‌کند. برای استفاده از همین روش در میز کامل، مدت فرصت را با نسخه یا توضیح معتبر روشن و پیش از بازی اعلام کنید. کپشنِ معرفی لجندری هم این تعارض را حل نمی‌کند.',
      'At 15:23-15:28 the teacher allows eight seconds after the claim to select the target. The same video recap at 33:28-33:36 says five seconds, with Terrorist leaving alone after the deadline. Those are different limits.\nThis reference selects neither as an established default. A complete table using this procedure must settle and announce its valid deadline before play. Legendary introductory captions do not resolve the conflict.',
    ),
    section(
      'detective',
      'چه کسی مثبت و چه کسی منفی است',
      'Detective inquiry results',
      'کارآگاه هر شب یک استعلام دارد. در مافیاتیوب، کانسورت، نینجا و تروریست مثبت‌اند؛ گادفادر و شهروندها منفی‌اند. مثبت‌بودن تروریست، شناخت او توسط تیم مافیا یا شمارش او به‌عنوان مافیای عادی را ایجاد نمی‌کند.\nتکرار هدف، خوداستعلامی، انتخاب مرده، اعتبار جواب با مرگ همان شب و همه زمان‌های اعلام در درس کامل تعیین نشده‌اند. بلاک کانسورت را با جواب منفی یک استعلام انجام‌شده اشتباه نکنید.',
      'Detective has one inquiry each night. MafiaTube returns positive for Consort, Ninja and Terrorist, and negative for Godfather and Town. A positive Terrorist result does not create team recognition or ordinary-Mafia numerical counting.\nRepeated targets, self-inquiry, dead targets, validity after same-night death and every disclosure time are not fully defined. Consort blocking an inquiry is distinct from a completed inquiry returning negative.',
    ),
    section(
      'sniper-resources',
      'دو تیر، با شرط قتل برای تیر دوم',
      'Two shots and a completed-kill condition',
      'مافیاتیوب برای اسنایپر دو تیر در کل بازی و حداکثر یک تیر در هر شب می‌گوید. با قتل مافیا در تیر اول، تیر دوم از شب بعد فعال می‌شود و الزام استفاده فوری ندارد. معرفی لجندری هم شرط «مافیا باشد و کشته شود» را بیان می‌کند. تیر به گادفادر او را خارج نمی‌کند.\nمجوز تیر دوم پس از تیر بی‌خروج، نجات هدف یا بلاک، و سوختن یا بازپرداخت هر فرصت در این منابع کامل نیست. بی‌خروج‌بودن تیر هم مدرک قطعی رئیس‌بودن هدف نیست؛ پزشک می‌تواند هدف را نجات داده باشد.',
      'MafiaTube gives Sniper two shots per game and at most one per night. Killing Mafia with the first activates the second from the following night without requiring immediate use. Legendary narration also requires the Mafia recipient to be killed. Godfather survives Sniper fire.\nSecond-shot entitlement after no elimination, a saved target or a block, and every charging/refund branch remain unspecified. No elimination is not proof of Godfather because Doctor may have saved the recipient.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'sniper-delayed-death',
      'قتل شهروند با نجات او یکی نیست',
      'A Town kill and a saved Town shot differ',
      'اگر اسنایپر شهروند را بکشد، خودکشی او مربوط به شب بعد است، نه خودِ شب تیر اشتباه. معرفی لجندری از اطلاع در شب بعد و اعلام عمومی خودکشی می‌گوید؛ مافیاتیوب هم همین تأخیر را توضیح می‌دهد.\nمافیاتیوب صریحاً می‌گوید اگر پزشک هدفِ شهروند را نجات داده باشد، هدف نمی‌میرد و این خودکشی منتفی است. برخورد مرگبار اسنایپر و بادیگارد، علت دیگری دارد. زمان دقیق خودکشی در میان همه عمل‌های شب بعد و مرگ زودتر اسنایپر کامل گفته نشده است.',
      'If Sniper kills Town, suicide occurs on the next night rather than the night of the mistaken shot. Legendary narration describes notification that next night and a public suicide announcement; MafiaTube teaches the same delay.\nMafiaTube expressly cancels this suicide when Doctor saves the Town recipient and the recipient does not die. The lethal Sniper/Bodyguard interaction is a different cause. Exact suicide ordering among all next-night actions and an earlier Sniper death are not fully specified.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'doctor',
      'یک نجات شب و یک خودنجات',
      'Doctor saves one player per night',
      'هر دو معرفی برای پزشک یک نجات در هر شب و فقط یک نجات خود در کل بازی می‌گویند. مافیاتیوب نجات در برابر تیر مافیا و اسنایپر را بیان می‌کند و هدف مافیایی را هم قابل نجات می‌داند. این سهم را با دو خودنجاتِ میز کلاسیک یا مذاکره عوض نکنید.\nمصرف خودنجات در انتخابِ بی‌حمله، نجات تکراری، مرگ همان شب پزشک، اثر هم‌زمان دو تیر و تقدم پزشک بر فداکاری یا ضدحمله بادیگارد کامل تعیین نشده‌اند.',
      'Both introductions give Doctor one save per night and one self-save in the game. MafiaTube covers Mafia and Sniper shots and allows a Mafia recipient to be saved. The two self-saves in the Classic or Negotiation owner tables do not replace this quota.\nCharging an unattacked self-selection, repeated saves, Doctor same-night death, two simultaneous shots and priority over Bodyguard sacrifice or counterkill are not fully specified.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'bodyguard-interception',
      'حفاظت از جان، نه بازکردن توانایی',
      'Bodyguard intercepts an attack',
      'در توضیح مافیاتیوب، بادیگارد با مهاجم غیرنینجا درگیر می‌شود: هدف می‌ماند، مهاجم و محافظ هر دو می‌روند. همین حکم صریحاً برای شلیک اسنایپر هم توضیح داده شده است، حتی اگر اسنایپر یک مافیا را درست هدف گرفته باشد. نینجا استثنای عقب‌نشینی است.\nحفاظت، بلاک کانسورت را باز نمی‌کند و به نقشِ بلاک‌شده امکان عمل نمی‌دهد. نجات پزشک برای مرگ محافظ یا ضدحمله، دو مهاجم هم‌زمان و همه زمان‌های مرگ اینجا قرارداد کامل ندارند.',
      'MafiaTube has Bodyguard fight a non-Ninja attacker: the recipient survives and attacker and guard both leave. It expressly applies this to Sniper, even if Sniper correctly selected Mafia. Ninja has the separate retreat exception.\nProtection does not remove Consort blocking or let a blocked role act. Doctor rescue of the guard or counterkill, two simultaneous attackers and every death timing are not fully defined.',
    ),
    section(
      'bodyguard-self-protection',
      'خودحفاظتیِ نسخه توضیح‌داده‌شده',
      'The taught self-protection is a separate branch',
      'مدرس اجازه یک خودحفاظتی بادیگارد را در کل بازی می‌دهد. وقتی خود را حفاظت کرده باشد، شات مانند نجات پزشک خنثی می‌شود و مجری شات به‌خاطر ضدحمله نمی‌میرد. او این را به تیر اسنایپر هم تعمیم می‌دهد.\nدر پایان درس، مدرس بین متن قدیمیِ سایت که خودحفاظتی را منع می‌کرد و نسخه به‌روزشده با یک خودحفاظتی فرق می‌گذارد. این گزارش مدرس است؛ سایت، بات یا قاعده‌نامه جداگانه اینجا خوانده نشده‌اند. معرفی لجندری هم به‌تنهایی همین سهم را تأیید نمی‌کند.',
      'The teacher permits one Bodyguard self-protection in the game. Self-protection cancels the shot like a Doctor save and does not counterkill the executor. The teacher also applies this distinction to Sniper fire.\nLater, the teacher distinguishes older website wording forbidding self-protection from an updated version allowing it once. This reports what the teacher says, not a separate reading of the website, bot or rulebook. Legendary narration alone does not confirm that quota.',
    ),
    section(
      'played-boundaries',
      'وصیت و اعلان گرداننده',
      'Wills and moderator announcements',
      'مافیاتیوب استعلام وضعیت عمومی ندارد. خارج‌شده‌های رأی روز و شات شب وصیت دارند، با استثنای ترور و وصیتی که گادفادر بسته است. در توضیح برخورد محافظ هم گرداننده علت خروج را اعلام می‌کند؛ ادعای نقش در وصیت به‌تنهایی تأیید گرداننده نیست.\nدر اجرای لجندری، اعلان‌های گرداننده برای وصیت پس از رأی و شات دیده می‌شوند؛ یک خروج دونفره روزانه بلافاصله با فراخوان مافیا دنبال می‌شود. در ۱:۱۶:۱۱ تا ۱:۱۶:۱۷ هم گرداننده شات مافیا با وصیت بسته را اعلام می‌کند. نام شرکت‌کنندگان به مثال‌ها منتقل نشده است.\nصحبت‌های بازیکنان درباره نقش خود، هدف شب، مثبت استعلام یا برد و باخت، به‌تنهایی تصمیم گرداننده نیستند. کپشن پایان، تعداد دست‌ها و همه انتخاب‌های خصوصی را ثبت نمی‌کند؛ از تمام‌خواندن آن، قانون تساوی یا فرمول پایان استخراج نشده است.',
      'MafiaTube has no public status inquiry. Day-vote and night-shot exits have wills, except the Terrorist departures and a will suppressed by Godfather. The Bodyguard explanation also has the moderator announce exit causes. A role claimed in a will is not itself moderator confirmation.\nThe Legendary moderator announces wills after vote and shot exits, and one two-person day departure is followed immediately by the Mafia call. At 01:16:11-01:16:17 the moderator also announces a Mafia shot with the will suppressed. Participant names are not reused in examples.\nPlayers claiming roles, night targets, positive inquiries or victory are not themselves moderator rulings. Closing captions do not record every raised hand or private choice. Reading the full file has not supplied a tie policy or ending formula.',
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'worked-examples',
      'یازده مثال از بندهای روشن',
      'Eleven bounded cases',
      mythic12SourceReferenceExamples
        .map(
          (value, index) =>
            `${index + 1}. ${value.title.fa}\n${value.situation.fa}\n${value.result.fa}\n${value.limits.fa}`,
        )
        .join('\n\n'),
      mythic12SourceReferenceExamples
        .map(
          (value, index) =>
            `${index + 1}. ${value.title.en}\n${value.situation.en}\n${value.result.en}\n${value.limits.en}`,
        )
        .join('\n\n'),
      ['MYREF-01', 'MYREF-02'],
    ),
    section(
      'remaining-scope',
      'برای یک میز کامل چه چیزهایی کم است',
      'What the complete edition still needs',
      'نصاب و حق رأیِ روش مافیاتیوب، شناخت اولیه، تیر مشترک نینجا و برخوردهای صریح بالا معلوم‌اند؛ این بندها سؤال دوباره نیستند. اما تساوی خروج و چند مدافعِ هم‌نصاب، زمان معتبر انتخاب ترور، پایان با تروریستِ تنها، همه شرط‌های برد و نقطه سنجش آن، و ترتیب کامل انتخاب و حل اثرها هنوز روشن نیستند.\nنجات پزشک در فداکاری یا ضدحمله محافظ، اعتبار با مرگ همان شب، مصرف و بازپرداخت توانایی بلاک‌شده یا تیر بی‌خروج، مجوز تیر دوم پس از نجات و چند هدف استثنایی هم باز می‌مانند. نسخه ده‌نفره یک پرونده جداست. این مرجع، راهنمای خودکار یا تصمیم محلیِ تأییدنشده برای پرکردن این فاصله‌ها نیست.',
      'MafiaTube thresholds and voting rights, opening recognition, the shared Ninja shot and the explicit interactions above are known clauses, not questions to repeat. Exit ties and several qualifying defenders, the valid Terrorist deadline, a lone-Terrorist ending, all victory conditions/checkpoints and the complete collection/resolution order remain unsettled.\nDoctor rescue of guard sacrifice or counterkill, same-night death validity, charging/refunding blocked powers or no-exit shots, the second shot after rescue and several exceptional targets also remain open. The ten-player edition is a separate dossier. This reference supplies neither automatic rules nor unapproved table choices for those gaps.',
      ['MYREF-01', 'MYREF-02'],
    ),
  ],
};

export const mythic12SourceReferenceEntry = {
  id: 'mythic12-source-reference',
  scenarioId: 'fa_mythic12',
  version: 'sources-2026-12-31-reference-1',
  support: 'source-reference',
  scope: {
    fa: 'مرجع جداگانه درس مافیاتیوب و معرفی دوازده‌نفره لجندری، با رأی، برخوردهای مشخص و مثال‌های محدود؛ بدون تقسیم نقش.',
    en: 'Separate MafiaTube teaching and Legendary twelve-player narration, with ballots, defined interactions and bounded cases; no dealing.',
  },
  examples: mythic12SourceReferenceExamples,
  sourcePins: [
    {
      sourceId: 'MYREF-01',
      sha256: 'd79ccb90577b1e63dcd1c8b3a4d0f46a228fa50901526613ba8daf57c3743044',
      bytes: 108157,
    },
    {
      sourceId: 'MYREF-02',
      sha256: 'f551586b355ee601206ff1e5e679049ac7179951c44372508b3caab18bbb5cdf',
      bytes: 257597,
    },
  ],
  sources: mythic12SourceReferenceSources,
  guide: mythic12SourceReferenceGuide,
} as const;
