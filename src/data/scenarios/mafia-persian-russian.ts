import type { RuleSource, ScenarioDefinition, ScenarioGuideV1 } from '../../domain/types';

const russianUrl = 'https://tgmafia.com/mafia-game/mafia-scenario/russian/';

export const mafiaPersianRussianSources: readonly RuleSource[] = [
  {
    id: 'MPR-01',
    title: 'Mafia Persian: Russian base composition and opening',
    url: russianUrl,
    locator:
      'No-shot base, one-third simple Mafia, remaining simple Town, dealt cards and opening Mafia recognition. Optional variants excluded. Full article read by the coordinating reviewer on 2026-12-02; displayed author Ali Father and date 2023-03-31, while title mentions 2025',
    accessedAt: null,
  },
  {
    id: 'MPR-02',
    title: 'Mafia Persian: Russian voting and defense',
    url: russianUrl,
    locator:
      'First ballot described as half the players; second as half eligible voters; two defenders cannot vote for each other. Numeric rounding, complete voter eligibility and ties are not supplied by these clauses. Coordinating reviewer read on 2026-12-02',
    accessedAt: null,
  },
  {
    id: 'MPR-03',
    title: 'Mafia Persian: challenges, exit and physical facilitation',
    url: russianUrl,
    locator:
      'Unlimited challenges; exiting players announce their own roles; at least six people can play without a nonplaying moderator, with a participant facilitating the opening and votes. No card-display or last-will procedure inferred. Coordinating reviewer read on 2026-12-02',
    accessedAt: null,
  },
  {
    id: 'MPR-04',
    title: 'Mafia Persian: separately selected general victory clause',
    url: 'https://tgmafia.com/mafia-game/',
    locator:
      'General introductory Mafia rules section: all Mafia eliminated gives Town victory, equal Mafia and Town gives Mafia victory. Selected explicitly for this app profile; general-page night shots and moderator assumptions are not inherited. Full page read by coordinating reviewer on 2026-12-02; displayed date 2025-11-20 without datetime attribute',
    accessedAt: null,
  },
  {
    id: 'MPR-05',
    title: 'Mafia Play: Russian manual table profile',
    url: null,
    locator:
      'research/verification/russian-base-2026-12-02.md#application-mapping; app count bounds, Standard presets, Custom review, local voting conventions, repeated vote rounds, victory checks and a nonplaying private recorder are application choices',
    accessedAt: null,
  },
];

export const mafiaPersianRussianGuide: ScenarioGuideV1 = {
  version: 1,
  title: { fa: 'مافیای روسی: شناسایی آغازین و رأی', en: 'Russian Mafia: opening recognition and voting' },
  sections: [
    {
      id: 'scope',
      title: { fa: 'قواعد انتخابی این بازی', en: 'Choose this table profile' },
      body: {
        fa: 'مبنای این پروفایل، بخش پایه مافیای روسی در سایت مافیا پرشین است: نقش‌ها فقط مافیای ساده و شهروند ساده‌اند؛ تیر شب و توانایی ویژه ندارند و خروج با رأی انجام می‌شود. شناسایی آغازین مافیا فقط یک بار است. دو گونه اختیاری همان مقاله در این پروفایل نیستند.\nمقاله روسی شرط پایان جداگانه‌ای نمی‌دهد. این پروفایل آشکارا شرط برد از بخش عمومی همان سایت را انتخاب می‌کند: حذف همه مافیا، برد شهر؛ برابری مافیای زنده و شهروند زنده، برد مافیا. قواعد تیر شب یا سایر نقش‌های صفحه عمومی وارد این بازی نشده‌اند. پیش از تقسیم، قواعد رأی میز را طبق بخش بعد کامل کنید.',
        en: 'This profile follows the base Russian Mafia section published by Mafia Persian: only simple Mafia and simple Town roles, no night shots or special abilities, and exits decided by voting. Opening Mafia recognition happens once. The article’s two optional variants are outside this profile.\nThe Russian article gives no separate ending clause. This profile explicitly selects the same site’s general victory clause: eliminate all Mafia for a Town win; equal living Mafia and Town for a Mafia win. General-page night shots and other roles are not imported. Complete the table’s voting conventions below before dealing.',
      },
      ruleRefs: ['MPR-01', 'MPR-04', 'MPR-05'],
    },
    {
      id: 'counts',
      title: { fa: 'تعداد بازیکن و نسبت نقش‌ها', en: 'Count playing people and roles' },
      body: {
        fa: 'در بخش پایه منبع، یک‌سوم بازیکنان مافیای ساده و بقیه شهروند ساده‌اند؛ روش گردکردن این نسبت اعلام نشده است. ترکیب‌های آماده برنامه دقیق‌اند: ۶ بازیکن با ۲ مافیا و ۴ شهروند؛ ۹ بازیکن با ۳ مافیا و ۶ شهروند؛ ۱۲ بازیکن با ۴ مافیا و ۸ شهروند. فقط این ترکیب‌های آماده نسبت دقیق یک‌سوم را تضمین می‌کنند.\nبازه ۶ تا ۱۲ نفر محدودۀ همین پروفایل برنامه است، نه سقف اعلام‌شده منبع. برای تعداد دیگری، نسبت را بی‌توضیح گرد نکنید. گردانندۀ ثبت محرمانه در برنامه، بازیکن کارت‌گیر نیست؛ برای ترکیب‌های آماده به ترتیب ۶، ۹ یا ۱۲ بازیکن و یک نفر خارج از بازی نیاز دارید.',
        en: 'The source base uses one-third simple Mafia and the rest simple Town, without a rounding rule. The app presets are exact: 6 players with 2 Mafia and 4 Town; 9 with 3 Mafia and 6 Town; 12 with 4 Mafia and 8 Town. Only these bundled presets establish the exact one-third ratio.\nThe 6 to 12 range is this app profile’s limit, not a publisher maximum. Do not silently round the ratio for another count. The app’s private recorder receives no player card: each preset needs 6, 9 or 12 playing people plus one nonplaying recorder.',
      },
      ruleRefs: ['MPR-01', 'MPR-03', 'MPR-05'],
    },
    {
      id: 'custom',
      title: { fa: 'ترکیب آماده یا شخصی', en: 'Keep Standard and Custom distinct' },
      body: {
        fa: 'حالت استاندارد، ترکیب آماده انتخابی را دقیق نگه می‌دارد. با تغییر تعداد نقش‌ها در ترکیب شخصی، نسبت را خودتان بازبینی کنید؛ ترکیب شخصی استاندارد منبع محسوب نمی‌شود. برای نمونه، ۲ مافیا و ۷ شهروند در ۹ نفر، یک‌سوم مافیا نیست؛ ترکیب استاندارد نه‌نفره ۳ مافیا و ۶ شهروند دارد.\nمحدوده‌های انتخاب نقش در برنامه به‌تنهایی نسبت یک‌سوم را برای هر ترکیب شخصی برقرار نمی‌کنند. اگر نسبت یا قاعده‌ای را تغییر می‌دهید، آن را به‌عنوان قرارداد محلی روشن ثبت کنید. قبول‌شدن یک ترکیب شخصی به معنی تایید آن به نام قواعد پایه روسی نیست.',
        en: 'Standard mode keeps the selected preset exactly. After changing role counts in Custom mode, review the ratio yourself; a Custom deck is not claimed source-standard. For example, 2 Mafia and 7 Town among 9 players is not one-third Mafia; the Standard nine-player deck has 3 Mafia and 6 Town.\nThe app’s individual role bounds do not enforce the one-third ratio for every Custom deck. Record a changed ratio or rule as an explicit local convention. Acceptance of a Custom deck does not certify it as the Russian base composition.',
      },
      ruleRefs: ['MPR-01', 'MPR-05'],
    },
    {
      id: 'conventions',
      title: { fa: 'پیش از تقسیم، قواعد رأی را بنویسید', en: 'Write voting conventions before the deal' },
      body: {
        fa: 'منبع از نصف بازیکنان در رأی اول و نصف رأی‌دهندگان مجاز در رأی دوم می‌گوید؛ جدول عددی و قرارداد کامل نمی‌دهد. پیش از دیدن نقش‌ها مشخص و ثبت کنید: با هر تعداد باقی‌مانده، مخرج و حد دقیق ورود و خروج چیست؛ در تعداد فرد چگونه گرد می‌شود؛ چه کسانی مجازند رأی بدهند؛ رأی به خود یا چند نفر چه وضعی دارد؛ و با تساوی، نبود نامزد، یک مدافع یا بیش از دو مدافع چه می‌کنید.\nهمچنین ترتیب و زمان دفاع و ادامه بازی در نبود خروج را روشن کنید. این توافق‌ها تصمیم میز هستند، نه پاسخ اختراع‌شده به نام منبع. شرط صریح منبع را حفظ کنید: اگر دو نفر در دفاع‌اند، نمی‌توانند به یکدیگر رأی بدهند. از این جمله به‌تنهایی، حذف هر دو از تمام رأی‌گیری یا کم‌کردن خودکار آن‌ها از مخرج نتیجه نمی‌شود.',
        en: 'The source describes half the players in the first ballot and half eligible voters in the second, without a complete numeric table or procedure. Before seeing roles, record the denominator and exact entry/exit threshold for each remaining count, odd-count rounding, eligible voters, self-voting, multiple targets, ties, no candidate, one defender and more than two defenders.\nAlso settle defense order, timing and continuation without an exit. These are table decisions, not invented publisher answers. Preserve the source’s explicit restriction: two defenders cannot vote for each other. That sentence alone does not remove both from all voting or automatically subtract them from the denominator.',
      },
      ruleRefs: ['MPR-02', 'MPR-05'],
    },
    {
      id: 'recorder',
      title: { fa: 'گرداننده در بازی فیزیکی و در برنامه', en: 'Choose a recorder for app play' },
      body: {
        fa: 'متن منبع برای بازی فیزیکی شش‌نفره و بیشتر، گرداننده خارج از بازی را لازم نمی‌داند؛ یکی از بازیکنان می‌تواند فقط شناسایی آغازین و رأی‌ها را اداره کند. این شخص نقش عادی و یک جایگاه بازیکن دارد و از نقش دیگران بی‌دلیل باخبر نمی‌شود.\nبرای اجرای همین پروفایل با ثبت محرمانه برنامه، یک نفر خارج از بازی انتخاب کنید؛ بخش گرداننده می‌تواند فهرست نقش‌های مخفی را نشان دهد. این نفر در تعداد بازیکنان، رأی یا برد تیمی قرار نمی‌گیرد. اگر همه می‌خواهند بازی کنند، با کارت فیزیکی و همین راهنما پیش بروید و فهرست محرمانه گرداننده برنامه را در اختیار بازیکن شرکت‌کننده نگذارید.',
        en: 'For physical play with six or more, the source does not require a nonplaying moderator. A participant may facilitate only opening recognition and votes while holding an ordinary player role. That does not give them knowledge of every other role.\nFor this app profile, choose a nonplaying recorder because the moderator area can expose the secret role roster. Do not count that person as a player, voter or winning faction member. If everyone wants to play, use physical cards and this guide rather than giving a participating facilitator the app’s private moderator roster.',
      },
      ruleRefs: ['MPR-03', 'MPR-05'],
    },
    {
      id: 'opening',
      title: { fa: 'تقسیم و شناسایی آغازین', en: 'Deal and recognize Mafia once' },
      body: {
        fa: 'ترکیب و توافق‌های رأی را پیش از تقسیم مرور کنید. نقش هر بازیکن را محرمانه به خودش بدهید. همه چشم می‌بندند؛ مافیاها بیدار می‌شوند و هم‌تیمی‌های خود را می‌شناسند، سپس چشم می‌بندند و همه بیدار می‌شوند. شهروندان نقش دیگران را نمی‌بینند. در این مرحله کسی شلیک نمی‌کند و کسی حذف نمی‌شود.\nدر برنامه شناسایی را پس از اجرای فیزیکی با یک تصمیم دستی بدون تغییر وضعیت حل کنید و یک اعلان عمومی خنثی بدهید. نام مافیاها در اعلان نمی‌آید. این شناسایی در شروع انجام می‌شود و در چرخه رأی تکرار نمی‌شود.',
        en: 'Review the deck and voting conventions before dealing. Reveal each role only to its player. Everyone closes their eyes; Mafia open their eyes, recognize their partners and close their eyes; then everyone wakes. Town do not inspect other roles. Nobody shoots or is eliminated during this opening.\nAfter the physical recognition, resolve the app’s opening with a manual ruling that changes no status, then make a neutral public announcement. Do not name Mafia. This recognition happens at the start and is not repeated between voting rounds.',
      },
      ruleRefs: ['MPR-01', 'MPR-05'],
    },
    {
      id: 'discussion',
      title: { fa: 'گفت‌وگو و چالش', en: 'Discuss and challenge' },
      body: {
        fa: 'بازی پایه با گفت‌وگو، چالش و رأی پیش می‌رود. متن روسی شمار چالش را محدود نمی‌کند؛ از آن سهمیه ثابت یا نقش ویژه چالش‌گر نسازید. ترتیب صحبت، زمان‌ها و نظم دفاع را طبق توافق ثبت‌شده میز اجرا کنید. زمان‌سنج برنامه ابزار انتخابی شماست، نه مدت اجباری اعلام‌شده برای این پروفایل.\nبازیکنان خارج‌شده را در شمار باقی‌ماندگان و رأی‌های بعدی نیاورید. برای وصیت، نمایش کارت یا محدودیت‌های گفت‌وگوی پس از خروج، رویه‌ای را به منبع نسبت ندهید که در متن خوانده‌شده نیامده است؛ آن را پیشاپیش به‌عنوان تصمیم میز روشن کنید.',
        en: 'The base proceeds through discussion, challenges and voting. The Russian text gives no challenge quota; do not turn that into a fixed allowance or special challenger role. Use the table’s recorded speaking order, timing and defense procedure. An app timer is a table choice, not a compulsory duration established for this profile.\nDo not count exited players among those remaining or in later ballots. Set any will, card-display or post-exit discussion procedure in advance as a local convention; do not attribute it to an unread or absent source clause.',
      },
      ruleRefs: ['MPR-02', 'MPR-03', 'MPR-05'],
    },
    {
      id: 'first-ballot',
      title: { fa: 'رأی ورود به دفاع', en: 'Run the entry ballot' },
      body: {
        fa: 'منبع حد ورود به دفاع را نصف بازیکنان توصیف می‌کند. قبل از شروع رأی، تعداد فعلی، مخرج و عدد لازم طبق قرارداد میز را با صدای روشن اعلام کنید. از رأی ناقص نتیجه قطعی نسازید و بیشترین رأی را جای حد ورود قرار ندهید.\nدر تعداد فرد یا وضعیت‌هایی که متن نتیجه نداده، همان تصمیم محلی پیش از تقسیم را به کار ببرید. اگر قرارداد لازم هنوز روشن نشده، رأی را برای توافق متوقف کنید؛ برنامه پاسخ خودکار برای گردکردن یا تساوی ندارد.',
        en: 'The source describes the defense-entry threshold as half the players. Before voting, state the current count, denominator and required number under the table’s agreed convention. Do not settle a result from incomplete votes or substitute the highest count for the entry threshold.\nFor odd counts or other situations not resolved by the text, follow the convention chosen before the deal. If the needed convention is missing, pause for agreement; the app does not supply automatic rounding or tie results.',
      },
      ruleRefs: ['MPR-02', 'MPR-05'],
    },
    {
      id: 'second-ballot',
      title: { fa: 'دفاع و رأی خروج', en: 'Run defense and the exit ballot' },
      body: {
        fa: 'دفاع را طبق رویه روشن میز انجام دهید. منبع حد رأی دوم را نصف رأی‌دهندگان مجاز می‌گوید؛ مشخص کنید چه کسانی در همین رأی مجازند و عدد لازم را با همان مخرج و قرارداد گردکردن اعلام کنید. وقتی دو مدافع وجود دارند، رأی آن‌ها به یکدیگر مجاز نیست. این را با ممنوعیت تمام رأی‌های هر مدافع یکی نگیرید.\nنتیجه تساوی یا دفاع چندنفره را از نسخه دیگری وارد نکنید. گرداننده فقط خروجی را ثبت می‌کند که طبق همین قواعد منبع و توافق‌های روشن میز به دست آمده است. رأی‌های ثبت‌شده در برنامه ابزار شمارش دستی‌اند، نه تایید خودکار مراحل یا حقوق رأی این نسخه.',
        en: 'Run defense under the table’s stated procedure. The source gives the second threshold as half eligible voters: identify who is eligible in this ballot and announce the number using that denominator and the chosen rounding convention. With two defenders, neither may vote for the other. Do not equate this with a blanket ban on every defender’s vote.\nDo not import another edition’s tie or multi-defender result. The recorder enters only the exit decided under these source restrictions and explicit table conventions. App tally records assist manual counting; they do not automatically validate this edition’s stages or voting rights.',
      },
      ruleRefs: ['MPR-02', 'MPR-05'],
    },
    {
      id: 'exit',
      title: { fa: 'اعلام نقش خروجی و دور بعد', en: 'Announce the exit and check the next step' },
      body: {
        fa: 'بازیکن خارج‌شده نقش خودش را اعلام می‌کند. این بند، به‌خودی‌خود نمایش کارت یا زمان وصیت تعیین نمی‌کند. در برنامه حذف را با دلیل در تصمیم دستی ثبت کنید، مرحله رأی را حل کنید و نتیجه عمومی را جداگانه اعلام کنید. اگر نام و نقش اعلام‌شده خروجی را در متن اعلان می‌آورید، نقش زنده‌ها را همراه آن منتشر نکنید.\nپیش از دور بعد، شرط برد انتخابی را بررسی کنید. اگر بازی ادامه دارد، به دور گفت‌وگو و رأی بعدی بروید. شب حمله یا انتخاب قربانی بین دورها وجود ندارد؛ رویداد شناسایی آغازین را دوباره اجرا نکنید.',
        en: 'An exiting player announces their own role. This clause does not itself prescribe showing a card or a will duration. In the app, record the elimination with a reason in a manual ruling, resolve the voting round and announce its public result separately. If naming the announced exiting role, do not publish living roles alongside it.\nCheck the selected victory clause before another round. If play continues, move to the next discussion and voting round. There is no attack night or victim choice between rounds; do not repeat opening recognition.',
      },
      ruleRefs: ['MPR-01', 'MPR-03', 'MPR-04', 'MPR-05'],
    },
    {
      id: 'victory',
      title: { fa: 'شرط برد انتخابی این پروفایل', en: 'Apply the selected side-victory clause' },
      body: {
        fa: 'این پروفایل جداگانه شرط عمومی همان سایت را انتخاب می‌کند؛ آن را شرط صریح مقاله روسی معرفی نمی‌کند. پس از هر خروج عادی و پیش از دور بعد، مافیا و شهروندان باقی‌مانده را بشمارید. اگر همه مافیا خارج شده‌اند، شهر می‌برد. اگر شمار مافیای زنده و شهروند زنده برابر است، مافیا می‌برد. برابری را بی‌توضیح به بیشتر یا مساوی تبدیل نکنید.\nدر برنامه نتیجه تیم را با دلیل ثبت و پایان را تایید کنید؛ حل مرحله به‌تنهایی برد منتشر نمی‌کند. این بند برد فردی مستقل یا شرط فقط‌بازماندگان اضافه نمی‌کند. وضعیت خارج از روند عادی، مثل حذف همگان با اصلاح دستی، نتیجه قطعی از این دو جمله نمی‌گیرد؛ برای آن تصمیم روشن و جدا لازم است.',
        en: 'This profile separately selects the same site’s general clause; it does not present it as an explicit Russian-article ending. After each ordinary exit and before another round, count remaining Mafia and Town. If all Mafia are out, Town wins. If living Mafia and Town counts are equal, Mafia wins. Do not silently replace equality with greater-than-or-equal.\nRecord the winning side with a reason and confirm the finish; resolving a round alone publishes no victory. This clause adds neither an independent personal win nor a survivors-only requirement. A state outside ordinary play, such as everybody removed by a manual correction, is not given a unique outcome by these two sentences and needs a separate explicit decision.',
      },
      ruleRefs: ['MPR-04', 'MPR-05'],
    },
    {
      id: 'example-mafia',
      title: { fa: 'نمونه: رسیدن به برابری', en: 'Example: reaching equality' },
      body: {
        fa: 'با ترکیب آماده شش‌نفره، ۲ مافیا و ۴ شهروند داریم. فرض کنید طبق قواعد رأی ثبت‌شده میز، یک شهروند خارج شود: ۲ مافیا و ۳ شهروند باقی می‌مانند و هنوز برابری نداریم. اگر در دور بعد هم یک شهروند خارج شود، ۲ مافیا و ۲ شهروند می‌مانند؛ شرط برد انتخابی این پروفایل، برد مافیاست. بین این دو خروج هیچ تیر شبی رخ نداده است.\nاین مثال فقط شمارش پس از دو خروج معتبر را نشان می‌دهد؛ حد عددی رأی در تعداد پنج‌نفره را به جای گروه انتخاب نمی‌کند. هر خروج را جدا ثبت و نقش خروجی را اعلام کنید؛ پس از برابری، دور تازه‌ای شروع نکنید.',
        en: 'Start the six-player preset with 2 Mafia and 4 Town. Suppose one Town player exits under the table’s recorded voting procedure: 2 Mafia and 3 Town remain, so equality has not been reached. If another Town player exits next round, 2 Mafia and 2 Town remain and the selected victory clause gives Mafia the win. No night shot occurred between those exits.\nThis example counts the results of two valid exits; it does not choose a numeric threshold for the five-player ballot. Record each exit separately and announce the exiting role. Do not start another round after equality.',
      },
      ruleRefs: ['MPR-01', 'MPR-02', 'MPR-03', 'MPR-04', 'MPR-05'],
    },
    {
      id: 'example-town',
      title: { fa: 'نمونه: خروج همه مافیا', en: 'Example: removing all Mafia' },
      body: {
        fa: 'در همان ترکیب شش‌نفره، اگر دو خروج معتبر متوالی هر دو مافیا باشند، پس از اولی ۱ مافیا و ۴ شهروند و پس از دومی صفر مافیا و ۴ شهروند داریم. با شرط برد انتخابی، شهر می‌برد. رأی یا خروج را تنها به دلیل رسیدن به نتیجه دلخواه ثبت نکنید؛ مثال فرض می‌کند رویه رأی و دفاع میز قبلا رعایت شده است.\nدر نتیجه برنامه، تیم شهر را انتخاب کنید. از برد تیم، فهرست تازه‌ای از برندگان شخصی یا شرط زنده‌ماندن نسازید. نام‌ها، نقش‌های محرمانه زنده‌ها و یادداشت‌های رأی خصوصی را در دلیل یا نمایش عمومی بی‌اجازه منتشر نکنید.',
        en: 'In the same six-player deck, two successive valid Mafia exits leave 1 Mafia and 4 Town after the first, then 0 Mafia and 4 Town after the second. The selected clause gives Town the win. Do not enter an exit merely to obtain this outcome; the example assumes the agreed voting and defense procedure was followed.\nSelect the Town side in the app result. A side victory does not invent personal winner IDs or a survival requirement. Keep private notes and living role information out of a public announcement.',
      },
      ruleRefs: ['MPR-01', 'MPR-02', 'MPR-03', 'MPR-04', 'MPR-05'],
    },
    {
      id: 'app-use',
      title: { fa: 'ثبت دستی و ادامه مطمئن', en: 'Record the agreed game manually' },
      body: {
        fa: 'در آماده‌سازی، همین پروفایل و یکی از ترکیب‌های استاندارد را انتخاب کنید. قراردادهای رأی را در یادداشت میز نگه دارید، نقش‌ها را تقسیم کنید و کارت هر بازیکن را فقط به خودش نشان دهید. گرداننده غیرشرکت‌کننده، شناسایی و هر دور رأی را با تصمیم دستی و دلیل ثبت می‌کند. فرم تیر شب، مشاهده کارآگاه، رأی مرحله‌بندی‌شده خودکار و شرط برد خودکار برای این پروفایل وجود ندارد.\nاعلان عمومی از ثبت خصوصی جداست. پس از اعلان، برای تغییر نتیجه از مسیر اصلاح با دلیل استفاده کنید و تاریخچه را حفظ کنید. پیش از تغییر دستگاه یا مرورگر Backup بگیرید؛ بازشدن همان نشانی، بازی محلی را منتقل نمی‌کند. متن راهنما آفلاین همراه نسخه بازی می‌ماند و بازکردن پیوند منبع اینترنت می‌خواهد.',
        en: 'In setup, choose this profile and a Standard preset. Keep voting conventions in a table note, allocate roles and show each player only their own card. The nonplaying recorder enters opening recognition and each round through reasoned manual rulings. This profile has no night-shot form, Detective observation, configured staged ballot or automatic victory decision.\nPrivate records and public announcements are separate. After disclosure, use a reasoned correction and retain history. Export Backup before changing browser or device; opening the same address does not move local game data. The guide stays offline with the saved game version; source links require internet.',
      },
      ruleRefs: ['MPR-01', 'MPR-02', 'MPR-03', 'MPR-04', 'MPR-05'],
    },
  ],
};

export const mafiaPersianRussianBase: ScenarioDefinition = {
  schemaVersion: 1,
  engineContract: '1.0.0',
  id: 'mafia-persian-russian-base',
  familyId: 'mafia-persian-russian',
  version: '1.0.0',
  name: { fa: 'مافیای روسی؛ پایه مافیا پرشین', en: 'Russian Mafia; Mafia Persian base' },
  description: {
    fa: 'فقط گفت‌وگو و رأی، بدون تیر و اکشن شب. ترکیب‌های آماده ۶، ۹ و ۱۲ نفره، نسبت یک‌سوم مافیا را دارند. ترکیب شخصی به بازبینی دستی نسبت و قواعد رأی نیاز دارد و استاندارد منبع محسوب نمی‌شود. برای ثبت محرمانه در برنامه، یک گرداننده خارج از بازی داشته باشید.',
    en: 'Discuss and vote, with no night shots or abilities. Presets for 6, 9 and 12 players use one-third Mafia. Review the ratio and voting rules after any Custom edit; a Custom deck is not claimed source-standard. Use a nonplaying recorder for the app’s private roster.',
  },
  requiredCapabilities: [
    'setup.v1',
    'allocation.v1',
    'phase-graph.v1',
    'manual-ruling.v1',
    'predicate.v1',
    'vote-record.v1',
  ],
  execution: 'manual',
  teams: [
    { id: 'town', name: { fa: 'شهر', en: 'Town' }, symbol: 'shield' },
    { id: 'mafia', name: { fa: 'مافیا', en: 'Mafia' }, symbol: 'mask' },
  ],
  roles: [
    {
      id: 'citizen',
      name: { fa: 'شهروند ساده', en: 'Citizen' },
      description: {
        fa: 'عضو شهر، بدون توانایی شب. در گفت‌وگو، چالش و رأی طبق قواعد روشن میز شرکت کن. هنگام خروج، نقش خودت را اعلام کن. نتیجه تیم با شرط برد انتخابی همین پروفایل ثبت می‌شود.',
        en: 'A Town member with no night ability. Discuss, challenge and vote under the table’s agreed procedure. Announce your own role when you exit. The side result uses this profile’s explicitly selected victory clause.',
      },
      teamId: 'town',
      iconId: 'citizen',
      minCopies: 4,
      maxCopies: 8,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['MPR-01', 'MPR-02', 'MPR-03', 'MPR-04', 'MPR-05'],
    },
    {
      id: 'mafia',
      name: { fa: 'مافیای ساده', en: 'Mafia member' },
      description: {
        fa: 'عضو مافیا، بدون تیر یا توانایی شب. فقط در شناسایی آغازین با مافیاهای دیگر بیدار شو و هم‌تیمی‌ها را بشناس. ادامه بازی با بحث و رأی است. هنگام خروج، نقش خودت را اعلام کن.',
        en: 'A Mafia member without night shots or abilities. Wake with the other Mafia during opening recognition to identify partners. Continue through discussion and voting. Announce your own role when you exit.',
      },
      teamId: 'mafia',
      iconId: 'mafia',
      minCopies: 2,
      maxCopies: 4,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['MPR-01', 'MPR-02', 'MPR-03', 'MPR-04', 'MPR-05'],
    },
  ],
  phases: [
    {
      id: 'recognition',
      name: { fa: 'شناسایی آغازین مافیا', en: 'Opening Mafia recognition' },
      publicLabel: { fa: 'شناسایی آغازین', en: 'Opening recognition' },
      kind: 'intro',
      wakeOrder: ['mafia'],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      transitions: [{ to: 'day', when: { op: 'literal', value: true }, ruleRefs: ['MPR-01', 'MPR-05'] }],
      requiresAnnouncement: true,
    },
    {
      id: 'day',
      name: { fa: 'دور گفت‌وگو و رأی', en: 'Discussion and voting round' },
      publicLabel: { fa: 'گفت‌وگو و رأی', en: 'Discussion and voting' },
      kind: 'day',
      wakeOrder: [],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      transitions: [
        { to: 'day', when: { op: 'literal', value: true }, ruleRefs: ['MPR-01', 'MPR-02', 'MPR-05'] },
      ],
      requiresAnnouncement: true,
    },
  ],
  initialPhaseId: 'recognition',
  presets: [
    {
      id: 'russian-6',
      name: {
        fa: '۶ بازیکن و یک ثبت‌کننده؛ ۲ مافیا و ۴ شهروند',
        en: '6 players plus a recorder; 2 Mafia and 4 Town',
      },
      playerCount: 6,
      roles: [
        { roleId: 'mafia', count: 2 },
        { roleId: 'citizen', count: 4 },
      ],
    },
    {
      id: 'russian-9',
      name: {
        fa: '۹ بازیکن و یک ثبت‌کننده؛ ۳ مافیا و ۶ شهروند',
        en: '9 players plus a recorder; 3 Mafia and 6 Town',
      },
      playerCount: 9,
      roles: [
        { roleId: 'mafia', count: 3 },
        { roleId: 'citizen', count: 6 },
      ],
    },
    {
      id: 'russian-12',
      name: {
        fa: '۱۲ بازیکن و یک ثبت‌کننده؛ ۴ مافیا و ۸ شهروند',
        en: '12 players plus a recorder; 4 Mafia and 8 Town',
      },
      playerCount: 12,
      roles: [
        { roleId: 'mafia', count: 4 },
        { roleId: 'citizen', count: 8 },
      ],
    },
  ],
  winRules: [],
  provenance: {
    kind: 'adaptation',
    sources: mafiaPersianRussianSources,
    declaredRulesStatus: 'guide',
    unresolved: [
      'MPR-02: Odd-count rounding, complete voter eligibility, self/multiple votes, ties and zero/one/many-defender outcomes require explicit local conventions before dealing.',
      'MPR-03: Exact speech, defense, will and card-display procedures are not fully supplied by the selected source.',
      'MPR-04: The separately selected general victory clause gives no unique all-zero or other exceptional correction outcome.',
      'MPR-05: Custom role bounds do not enforce the source one-third ratio; only the bundled Standard presets establish it.',
    ],
  },
  guide: mafiaPersianRussianGuide,
};
