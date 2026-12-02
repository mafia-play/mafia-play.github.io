import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const rulebookUrl = 'https://www.looneylabs.com/sites/default/files/literature/AYAW-Rules.pdf';
const accessedAt = '2026-12-02T19:18:05.000Z';

export const looneyWerewolfSources: readonly RuleSource[] = [
  {
    id: 'LWB-01',
    title: 'Looney Labs: Are You a Werewolf? English rules',
    url: 'https://www.looneylabs.com/lit/rules/are-you-werewolf-rules',
    locator:
      'Official rules page links AYAW-Rules.pdf; fresh PDF SHA-256 8bcdfcfd56f84b05ede81b21625a9350682c55f75128b8187083f61d6e4e6d26; both pages visually read',
    accessedAt,
  },
  {
    id: 'LWB-02',
    title: 'Looney Labs: printed group size and base cards',
    url: rulebookUrl,
    locator:
      'PDF p1, Number of Players and Setup; p2, Three Werewolves. Moderator inclusion in printed counts remains unspecified',
    accessedAt,
  },
  {
    id: 'LWB-03',
    title: 'Looney Labs: hidden cards and spoken claims',
    url: rulebookUrl,
    locator:
      'PDF p1, Setup and first Summary of the Game bullet: secret random identities, spoken claims and card revelation only after death',
    accessedAt,
  },
  {
    id: 'LWB-04',
    title: 'Looney Labs: one joint Werewolf victim',
    url: rulebookUrl,
    locator:
      'PDF p1, Summary of the Game night bullet and Moderator’s Script: silent shared victim choice and silent moderator confirmation',
    accessedAt,
  },
  {
    id: 'LWB-05',
    title: 'Looney Labs: the private Seer inquiry',
    url: rulebookUrl,
    locator:
      'PDF p1, Summary of the Game and Moderator’s Script: another player, thumbs up for Werewolf and down otherwise, after Werewolves and before dawn',
    accessedAt,
  },
  {
    id: 'LWB-06',
    title: 'Looney Labs: dawn, death and revelation',
    url: rulebookUrl,
    locator:
      'PDF p1, final Moderator’s Script paragraph: victim announced after Seer closes eyes, reveals card and remains silent',
    accessedAt,
  },
  {
    id: 'LWB-07',
    title: 'Looney Labs: daytime majority agreement',
    url: rulebookUrl,
    locator:
      'PDF p1, How to Play, Day and Summary: discussion, majority agreement, one elimination. No precise denominator, self-vote, abstention or ordinary deadlock procedure is supplied',
    accessedAt,
  },
  {
    id: 'LWB-08',
    title: 'Looney Labs: silence after elimination',
    url: rulebookUrl,
    locator:
      'PDF p1, Day, Nothing Means Nothing and final Moderator’s Script paragraph: no speech for the remainder of play',
    accessedAt,
  },
  {
    id: 'LWB-09',
    title: 'Looney Labs: equality, overrun and surviving winners',
    url: rulebookUrl,
    locator:
      'PDF p1, Summary ending conditions and How to Play, Game Over: zero Werewolves or equality with other survivors; open overrun kills remaining Villagers; survivors win',
    accessedAt,
  },
  {
    id: 'LWB-10',
    title: 'Looney Labs: recommendations separate from the main script',
    url: rulebookUrl,
    locator:
      'PDF p2, Recommendations: no first-night kill, night noise, third Werewolf above fourteen, odd numbers, blank cards and timed days; Types of Hunters are play styles',
    accessedAt,
  },
  {
    id: 'LWB-11',
    title: 'Looney Labs FAQ: Seer speech and survival',
    url: 'https://faq.looneylabs.com/question/1048',
    locator:
      'Current FAQ body: Seer may speak about identity/information, but cannot be a winner after dying. The body read supplies no separate doomed-Seer timing clause',
    accessedAt,
  },
  {
    id: 'LWB-12',
    title: 'Mafia Play: bounded manual Looney profile',
    url: null,
    locator:
      'research/verification/looney-werewolf-base-2026-12-02.md#application-mapping; project scope and app operations, not a publisher preset or automatic rule',
    accessedAt,
  },
];

export const looneyWerewolfGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'آیا شما گرگینه‌اید؟ لوونی، راهنمای بازی دستی',
    en: 'Are You a Werewolf? Looney manual guide',
  },
  sections: [
    {
      id: 'scope',
      title: { fa: 'نسخه و دامنه این راهنما', en: 'Use this exact profile' },
      body: {
        fa: 'مبنای این راهنمای مستقل، قاعده‌نامه انگلیسی دوصفحه‌ای Looney Labs است که در ۲ دسامبر ۲۰۲۶ از پیوند رسمی بررسی شد. فایل با اثرانگشت ثبت‌شده شناسایی می‌شود؛ شماره و تاریخ رسمی ویرایش روی آن نیامده است. نسخه ۱.۰.۰، نسخه این تعریف مافیابازی است، نه شماره چاپ ناشر.\nاین تعریف دستی عمدا فقط ۷ تا ۱۳ بازیکن کارت‌گیر و یک گرداننده جدا را پوشش می‌دهد. این محدودیت انتخاب برنامه است، نه حل ابهام تعداد نفرات در متن ناشر. نقش‌های خانگی، گرگ سوم، شب اول بی‌قربانی و روز زمان‌دار در این تعریف فعال نیستند. این نسخه را با پلاتکین یا گرگینه یک‌شب یکی نگیرید؛ برد بازیکنان حذف‌شده نیز یکسان نیست.',
        en: 'This original guide follows the two-page English Looney Labs rule sheet checked through its official link on December 2, 2026. A recorded file fingerprint identifies the source; it gives no official revision number or date. Version 1.0.0 identifies this Mafia Play definition, not a publisher printing.\nThis manual definition deliberately covers only 7 through 13 dealt players plus one separate moderator. That is an app scope restriction, not a resolution of the publisher’s headcount ambiguity. Home roles, a third Werewolf, a first night without a victim and timed days are not enabled here. Keep this edition separate from Plotkin and One Night; eliminated-player victory is different too.',
      },
      ruleRefs: ['LWB-01', 'LWB-02', 'LWB-09', 'LWB-10', 'LWB-12'],
    },
    {
      id: 'composition',
      title: { fa: 'بازیکنان، گرداننده و ترکیب', en: 'Choose people and cards' },
      body: {
        fa: 'یک گرداننده بیرون از فهرست بازیکنان تعیین کنید. در این تعریف، از ۷ تا ۱۳ نفر کارت بازیکن می‌گیرند: همیشه ۲ گرگینه و ۱ پیشگو، و برای بقیه کارت روستایی. پیشگو عضو روستا است. گرداننده رای، هدف شب یا سهمی از برد بازیکنان ندارد.\nنمونه‌های آماده برنامه برای ۷، ۹ و ۱۱ بازیکن کارت‌گیر، به ترتیب ۴، ۶ و ۸ روستایی عادی دارند و با گرداننده به ۸، ۱۰ و ۱۲ نفر نیاز دارند. این نمونه‌ها جدول رسمی یا توصیه تعادل ناشر نیستند. PDF بازه ۷ تا ۱۶ نفر و توصیه گرگ سوم برای گروه بیشتر از ۱۴ را چاپ کرده، اما روشن نمی‌کند گرداننده را در این عددها می‌شمارد یا نه. دامنه انتخابی این تعریف در هر دو برداشت داخل بازه می‌ماند و از ۱۴ نفر کل بیشتر نمی‌شود.',
        en: 'Choose one moderator outside the player roster. Deal cards to 7 through 13 players in this definition: exactly 2 Werewolves, 1 Seer and ordinary Villagers for the rest. The Seer belongs to the Village side. The moderator has no vote, night target or player victory.\nThe app examples for 7, 9 and 11 dealt players contain 4, 6 and 8 ordinary Villagers and need 8, 10 and 12 people with the moderator. They are not an official preset or balance table. The PDF prints 7 to 16 players and recommends a third Werewolf above fourteen, without stating whether those totals include the moderator. Every count in this app scope fits either reading and never exceeds fourteen people in total.',
      },
      ruleRefs: ['LWB-02', 'LWB-12'],
    },
    {
      id: 'setup',
      title: { fa: 'تقسیم نقش و پنهان ماندن کارت', en: 'Deal secretly' },
      body: {
        fa: 'فقط کارت‌های همین ترکیب را بر بزنید و به هر بازیکن یک کارت پوشیده بدهید. هر نفر نقش خودش را خصوصی ببیند و دوباره پوشیده بگذارد. منبع انتخاب داوطلبانه گرداننده یا تعیین او با کارت را هم توضیح می‌دهد؛ در برنامه، گرداننده از ابتدا جدا انتخاب شده و کارت بازیکن نمی‌گیرد.\nتا وقتی زنده هستید کارتتان را نشان ندهید. می‌توانید درباره نقش خود حرف بزنید، اطلاعات را پنهان کنید یا ادعای دروغ داشته باشید. ادعای پیشگو بودن، کارت زنده را به مدرک عمومی تبدیل نمی‌کند. هنگام مرگ، همان کارت آشکار می‌شود؛ نه کارت دیگران یا کل ترکیب محرمانه.',
        en: 'Shuffle only this deck and deal one face-down card to each player. Each person checks their own identity privately and covers it again. The source also describes volunteering for moderator or assigning that duty by card; in the app the moderator is chosen separately and receives no player card.\nKeep a living card hidden. You may speak about your role, withhold information or bluff. Claiming to be the Seer does not permit exposing a living card as proof. A death reveals that person’s card, not someone else’s identity or the whole hidden allocation.',
      },
      ruleRefs: ['LWB-03', 'LWB-11', 'LWB-12'],
    },
    {
      id: 'night',
      title: { fa: 'شب و انتخاب مشترک گرگینه‌ها', en: 'Collect one Werewolf choice' },
      body: {
        fa: 'با شب شروع کنید. همه بازیکنان چشم‌ها را می‌بندند. گرگینه‌های زنده بیدار می‌شوند، شریک خود را می‌شناسند و بی‌صدا بر یک قربانی روستا توافق می‌کنند. گرداننده با اشاره بی‌صدا انتخاب را تایید می‌کند و گرگینه‌ها چشم‌ها را می‌بندند. اگر تنها یک گرگینه مانده باشد، همان بازمانده انتخاب را انجام می‌دهد.\nاین فقط یک قربانی گروهی است. برای هر گرگینه یک حمله جدا نسازید و پیش از نوبت پیشگو کسی را حذف نکنید. انتخاب را در یادداشت خصوصی گرداننده نگه دارید. برای نبود توافق، پاس اختیاری یا حمله به خود و هم‌گرگ، از متن پایه نتیجه تازه نسازید؛ خلاصه منبع قربانی را از روستا می‌خواهد. در این تعریف، توصیه جداگانه شب اول بی‌قربانی فعال نیست.',
        en: 'Begin with night. Everyone closes their eyes. Living Werewolves wake, recognize their partner and silently agree on one Village victim. The moderator silently confirms the choice, then the Werewolves close their eyes. A lone surviving Werewolf makes the later choice alone.\nThere is one shared victim. Do not create one attack per Werewolf or eliminate anyone before the Seer turn. Keep the choice in private moderator notes. Do not invent a non-agreement outcome, voluntary pass or self/partner attack rule; the source summary directs the victim choice at the Village. This definition does not enable the separate first-night-no-kill recommendation.',
      },
      ruleRefs: ['LWB-04', 'LWB-05', 'LWB-06', 'LWB-10', 'LWB-12'],
    },
    {
      id: 'seer',
      title: { fa: 'پرسش خصوصی پیشگو', en: 'Answer the Seer privately' },
      body: {
        fa: 'پس از بسته شدن چشم گرگینه‌ها، پیشگوی زنده بیدار می‌شود و یک بازیکن دیگر را نشان می‌دهد. اگر آن فرد گرگینه است، گرداننده شست را بالا می‌برد؛ در غیر این صورت شست را پایین می‌برد. پاسخ فقط گرگینه یا غیرگرگینه است. سپس پیشگو چشم‌ها را می‌بندد. پاسخ را در اعلان عمومی یا صفحه بازیکنان ننویسید.\nترتیب اسکریپت، پرسش را پیش از طلوع و معرفی قربانی قرار داده است. اگر قربانی انتخاب‌شده همین پیشگو باشد، ابتدا پرسش همان شب انجام می‌شود و سپس در طلوع حذف می‌شود. این نتیجه از ترتیب اسکریپت است؛ به FAQ مربوط به برد بازماندگان نسبت داده نشده است. پیشگویی که پیش‌تر حذف شده، دیگر در شب عمل نمی‌کند.',
        en: 'After the Werewolves close their eyes, the living Seer wakes and indicates one other player. The moderator gives a thumbs up for a Werewolf and a thumbs down otherwise. The answer is Werewolf or not Werewolf, then the Seer closes their eyes. Do not put the answer in the public announcement or player display.\nThe script places this inquiry before dawn and the victim announcement. A Seer chosen as that night’s victim therefore makes the inquiry first and is eliminated at dawn. This follows the script sequence; it is not attributed to the FAQ about surviving winners. A Seer eliminated earlier no longer acts at night.',
      },
      ruleRefs: ['LWB-05', 'LWB-06'],
    },
    {
      id: 'dawn',
      title: { fa: 'طلوع، حذف و افشای کارت', en: 'Announce dawn' },
      body: {
        fa: 'پس از بسته شدن چشم پیشگو، همه چشم‌ها را باز می‌کنند. گرداننده قربانی را اعلام می‌کند؛ او حذف می‌شود، کارت خود را نشان می‌دهد و از همان لحظه تا پایان بازی ساکت می‌ماند. پیش از ورود به روز، شرط پایان بازی را بررسی کنید.\nدر برنامه، بعد از پاسخ خصوصی پیشگو، حذف قربانی را با یک تصمیم دستی ثبت و شب را حل‌شده کنید. سپس نتیجه عمومی را جدا اعلام کنید. نقش فرد حذف‌شده را با کارت فیزیکی یا اعلام روشن گرداننده افشا کنید؛ نمایش عمومی برنامه نقش‌های محرمانه را خودکار کپی نمی‌کند. انتخاب هنوز اعلام‌نشده، پاسخ پیشگو و کارت زنده نباید در متن عمومی باشد.',
        en: 'After the Seer closes their eyes, everyone wakes. The moderator names the victim, who is eliminated, reveals their card and becomes silent for the rest of the game. Check the ending conditions before beginning the day.\nIn the app, answer the Seer privately first, then save one manual ruling that eliminates the victim and resolves night. Announce the public result separately. Reveal that eliminated role through a physical card or explicit moderator announcement; the public board does not copy hidden roles automatically. Keep an unannounced choice, the Seer answer and living cards out of public text.',
      },
      ruleRefs: ['LWB-06', 'LWB-08', 'LWB-09', 'LWB-12'],
    },
    {
      id: 'day',
      title: { fa: 'روز و توافق اکثریت', en: 'Discuss and reach a majority' },
      body: {
        fa: 'بازیکنان باقی‌مانده درباره فردی که می‌خواهند حذف کنند بحث و رای می‌کنند. وقتی اکثریت بر حذف یک نفر توافق کرد، آن فرد حذف می‌شود، کارت خود را نشان می‌دهد و دیگر حرف نمی‌زند. پس از بررسی برد، اگر بازی ادامه دارد شب بعد آغاز می‌شود.\nمتن پایه فرمول دقیق مخرج اکثریت، رای به خود، امتناع، نامزدسازی رسمی یا روش شکستن بن‌بست را مشخص نکرده است. بیشترین رای را بدون اکثریت، نتیجه قطعی معرفی نکنید. پیش از بازی، هر رویه لازم برای این حالت‌ها را روشن و به عنوان قرارداد محلی ثبت کنید. این تعریف نه رای مرحله‌بندی‌شده دارد، نه دور دوم و نه پایان زمان‌دار خودکار؛ شمارش آرا جای تصمیم مستند گرداننده را نمی‌گیرد.',
        en: 'The remaining players discuss and vote on whom to eliminate. When a majority agrees on one person, eliminate that person, reveal the card and require silence. Check for the end of the game, then begin another night only if play continues.\nThe base text does not give a precise majority denominator, self-vote, abstention, formal nomination or deadlock-breaking procedure. Do not turn a mere plurality into a settled result. Before play, state and record any needed procedure as a local convention. This definition has no staged ballot, runoff or automatic timed-day ending; tally records do not replace a documented moderator ruling.',
      },
      ruleRefs: ['LWB-07', 'LWB-09', 'LWB-10', 'LWB-12'],
    },
    {
      id: 'silence',
      title: { fa: 'سکوت پس از حذف', en: 'Keep eliminated players silent' },
      body: {
        fa: 'حذف‌شده برای باقی بازی حرف نمی‌زند؛ سخن پایانی، وصیت یا راهنمایی بعد از مرگ ندارد. دیگر در بحث، رای یا انتخاب شب شرکت نمی‌کند. از حرکت، اشاره یا تصحیح ادعای دیگران برای رساندن اطلاعات استفاده نکند. منبع تاکید می‌کند اگر کسی نمی‌تواند سکوت کند، از محل بازی فاصله بگیرد.\nدیدن و افشای کارت هنگام مرگ فقط هویت همان فرد را آشکار می‌کند؛ اجازه ادامه همکاری با تیم نیست. پیشگو هم پس از حذف این محدودیت را دارد، حتی اگر اطلاعات مفیدی بداند.',
        en: 'An eliminated player stays silent for the remainder of play, without a final speech, testament or advice from the dead. They no longer discuss, vote or choose at night. Do not pass information through gestures or corrections. The source asks players who cannot keep quiet after death to leave the playing area.\nRevealing a card at death reveals that one identity; it does not permit further coaching. The Seer follows the same restriction after elimination even when holding useful information.',
      },
      ruleRefs: ['LWB-08', 'LWB-11'],
    },
    {
      id: 'endings',
      title: { fa: 'پایان روستا یا یورش نهایی گرگینه‌ها', en: 'Apply the exact ending conditions' },
      body: {
        fa: 'اگر هیچ گرگینه‌ای باقی نماند، روستا پیروز می‌شود. اگر تعداد گرگینه‌های زنده با دیگر بازماندگان برابر شود، گرگینه‌ها بر روستا غلبه می‌کنند و باقی روستاییان را آشکارا می‌کشند. شرط متن برابری است؛ آن را بی‌توضیح به بیشتر یا مساوی تبدیل نکنید.\nدر پایان فقط بازماندگان برنده‌اند. وقتی روستا پیروز می‌شود، روستایی و پیشگوی زنده برنده‌اند، اما عضو روستا که پیش‌تر مرده برنده شخصی نیست. وقتی گرگینه‌ها در برابری غلبه می‌کنند، ابتدا باقی انسان‌ها در یورش نهایی حذف می‌شوند؛ فقط گرگینه‌های زنده برنده شخصی‌اند. گرگینه‌ای که پیش‌تر حذف شده نیز برنده شخصی نیست. این تفاوت را از قواعد نسخه‌های دیگر قرض نگیرید یا حذف نکنید.',
        en: 'When no Werewolves remain, the Village wins. If the living Werewolves equal the other survivors, the Werewolves overrun the Village and openly kill the remaining Villagers. The text specifies equality; do not silently replace it with greater-than-or-equal.\nOnly survivors win personally. On a Village victory, living Villagers and a living Seer win, but an earlier dead Village member is not an individual winner. At Werewolf parity, eliminate the remaining Humans in the terminal overrun first; only the living Werewolves are individual winners. A Werewolf eliminated earlier does not receive a personal win either. Preserve this edition’s distinction rather than importing another edition’s treatment of dead teammates.',
      },
      ruleRefs: ['LWB-09', 'LWB-11'],
    },
    {
      id: 'finish',
      title: { fa: 'ثبت پایان و برندگان در برنامه', en: 'Record side and surviving winners' },
      body: {
        fa: 'در پایان دستی، طرف برنده را ثبت کنید و در بخش برندگان فردی فقط بازیکنان زنده همان طرف را انتخاب کنید. پیشگوی مرده یا هر هم‌تیمی مرده را به فهرست برندگان فردی اضافه نکنید. عضویت در تیم پیروز با برد شخصی یکی نیست. دلیل نتیجه باید شرط پایان و بازماندگان را روشن کند.\nاگر حذف عادی برابری گرگینه و انسان را ایجاد کرد، پیش از اعلان، با یک تصمیم دستی جدا و دلیل روشن، حذف باقی انسان‌ها در یورش نهایی را ثبت کنید. سپس نتیجه را اعلام و پایان را تایید کنید. اگر نتیجه قبلا اعلام شده، از مسیر اصلاح مستند استفاده کنید؛ تاریخچه را بازنویسی نکنید. بعد از پایان بازی به شب یا روز تازه نروید.',
        en: 'For a manual finish, record the winning side and select only its surviving players as individual winners. Do not include a dead Seer or another dead teammate in the personal-winner list. Winning-team membership and personal victory are separate. Explain the ending condition and survivors in the result reason.\nIf an ordinary elimination reaches Werewolf/Human parity, before announcement save a separate reasoned manual ruling for the remaining Humans killed in the terminal overrun. Then announce and confirm the finish. If a result was already announced, use the documented correction path rather than rewriting history. Do not advance into another night or day after the game ends.',
      },
      ruleRefs: ['LWB-09', 'LWB-11', 'LWB-12'],
    },
    {
      id: 'recommendations',
      title: { fa: 'توصیه‌هایی که در این تعریف فعال نیستند', en: 'Keep recommendations separate' },
      body: {
        fa: 'صفحه دوم توصیه می‌کند در شب اول گرگینه‌ها فقط یکدیگر را بشناسند و قربانی واقعی نباشد. همچنین از گرگ سوم برای گروه بیشتر از ۱۴، تعداد فرد برای کاهش بن‌بست، کارت‌های خالی برای نقش خانگی و روز زمان‌دار صحبت می‌کند. روز زمان‌دار توصیه‌شده تایمر مخفی ۱۰ یا ۱۵ دقیقه دارد؛ با زنگ آن و نبود توافق، شب بدون حذف آغاز می‌شود.\nاین‌ها بخش توصیه‌ها هستند و در تعریف حاضر خودکار یا پیش‌فرض نشده‌اند. این تعریف اسکریپت اصلی با قربانی واقعی در شب اول را دنبال می‌کند و روز زمان‌دار ندارد. برای انتخاب یکی از توصیه‌ها، پیش از تقسیم کارت یک نسخه شخصی روشن بسازید. ابهام شمارش گرداننده را با فعال کردن خودکار گرگ سوم پنهان نکنید.',
        en: 'Page two recommends letting Werewolves recognize each other on the first night without a real victim. It also discusses a third Werewolf above fourteen, odd group sizes to reduce deadlocks, blank cards for home roles and timed days. Its timed-day recommendation uses a secret ten- or fifteen-minute timer; with no agreement at the alarm, night begins without an elimination.\nThose recommendations are not automatic or default rules in this definition. It follows the main script with a real first-night victim and has no timed-day procedure. Choose a separate, clearly described custom version before dealing if using an option. Do not hide the moderator-count ambiguity by automatically adding a third Werewolf.',
      },
      ruleRefs: ['LWB-02', 'LWB-10', 'LWB-12'],
    },
    {
      id: 'moderation',
      title: { fa: 'پوشاندن صدا و اداره بازی', en: 'Moderate without giving clues' },
      body: {
        fa: 'توصیه کمکی ناشر این است که هنگام بستن چشم‌ها، بازیکنان با ضربه یکنواخت به میز یا زانو، صدای ناخواسته حرکت گرگینه‌ها، پیشگو یا گرداننده را بپوشانند. انتخاب و پاسخ شب را بی‌صدا و بدون سرنخ به دیگران انجام دهید.\nگرداننده باید ترتیب اسکریپت را نگه دارد و مرده‌ها را وارد بحث نکند. توضیح‌های Detective و Avenger در صفحه دوم درباره سبک بازیکن‌اند، نه نقش مخفی، کارت با توانایی یا دستور افزودن کارآگاه و انتقام‌جو. کارت خالی و تبلیغ محصول دیگر هم به این ترکیب نقش تازه نمی‌افزایند.',
        en: 'The publisher suggests steady table or knee tapping when eyes close to cover accidental movement sounds from Werewolves, Seer or moderator. Confirm choices and answer silently without giving clues to the rest of the table.\nKeep the script order and keep the dead out of discussion. Page two’s Detective and Avenger descriptions are player styles, not hidden cards or powers. They do not add Detective or Avenger roles. Blank cards and the advertisement for another game likewise add nothing to this deck.',
      },
      ruleRefs: ['LWB-04', 'LWB-05', 'LWB-08', 'LWB-10'],
    },
    {
      id: 'limits',
      title: { fa: 'رویه‌های هنوز نامشخص', en: 'Know what remains unspecified' },
      body: {
        fa: 'این PDF شمارش گرداننده در بازه نفرات و مرز گرگ سوم را صریح نمی‌کند. روش کامل رای، مخرج دقیق اکثریت، رای به خود، امتناع، نامزدسازی، بن‌بست رای در بازی بدون تایمر، عدم توافق گرگینه‌ها و صرف‌نظر اختیاری از قربانی نیز به یک الگوریتم کامل تبدیل نشده‌اند. از سکوت منبع اجازه یا ممنوعیت تازه نسازید.\nقربانی قبلی در روند عادی دیگر زنده نیست؛ این بازی پایه حفاظت، احیا، تبدیل، تعویض نقش یا حذف هم‌زمان مستقل ندارد. قواعد نسخه‌های دیگر را برای حل این حالت‌ها به لوونی نسبت ندهید. هر قرارداد محلی را پیش از شروع روشن و جدا ثبت کنید. این محدودیت‌ها دلیل انتخاب گردانندگی دستی‌اند، نه اجازه تولید نتیجه حدسی.',
        en: 'This PDF does not explicitly settle moderator counting in the group limits or third-Werewolf threshold. A complete ballot protocol, exact majority denominator, self-vote, abstention, nomination, untimed voting deadlock, Werewolf non-agreement and voluntary attack omission are not defined as a total procedure. Silence is not a new permission or prohibition.\nA previous victim is no longer alive in ordinary play. The base game has no protection, revival, conversion, role exchange or independent simultaneous elimination. Do not attribute another edition’s rules for those situations to Looney. State any local convention separately before starting. These limits justify manual moderation, not a guessed result.',
      },
      ruleRefs: ['LWB-02', 'LWB-04', 'LWB-07', 'LWB-10', 'LWB-12'],
    },
    {
      id: 'example-village',
      title: { fa: 'نمونه پایان روستا و پیشگوی مرده', en: 'A Village ending with a dead Seer' },
      body: {
        fa: 'نمونه هفت بازیکن کارت‌گیر: A و B گرگینه، C پیشگو و D تا G روستایی‌اند. شب اول گرگینه‌ها C را انتخاب می‌کنند؛ C پیش از طلوع پرسش خود را می‌گیرد و سپس حذف می‌شود. ۶ نفر باقی می‌مانند: ۲ گرگینه و ۴ روستایی. روز گروه با اکثریت روشن A را حذف می‌کند.\nشب بعد B یکی از روستایی‌ها، مثلا D، را می‌کشد. اکنون B و سه روستایی زنده‌اند. اگر روز بعد گروه با اکثریت B را حذف کند، هیچ گرگینه‌ای نمانده است. روستا پیروز می‌شود، اما فقط E و F و G برندگان فردی هستند؛ C و D پیش‌تر مرده‌اند. این مثال روش شمارش رای اختراع نمی‌کند و ادعای نمونه منتشرشده ناشر ندارد.',
        en: 'Seven dealt players: A and B are Werewolves, C is Seer and D through G are Villagers. On the first night the Werewolves choose C. C receives that inquiry before dawn, then dies. Six remain: two Werewolves and four Villagers. A clear majority eliminates A during day.\nThe next night B kills a Villager, D. B and three Villagers remain. If a majority eliminates B on the next day, no Werewolves remain. The Village wins, but only E, F and G are individual winners; C and D died earlier. This original example supplies no new ballot algorithm and is not presented as a publisher example.',
      },
      ruleRefs: ['LWB-04', 'LWB-05', 'LWB-06', 'LWB-07', 'LWB-09', 'LWB-11', 'LWB-12'],
    },
    {
      id: 'example-overrun',
      title: { fa: 'نمونه برابری و یورش نهایی', en: 'A parity and overrun ending' },
      body: {
        fa: 'با همان ترکیب هفت‌نفره، فرض کنید شب اول پیشگو C و روز بعد روستایی D حذف شوند. ۵ نفر باقی‌اند: A و B گرگینه و E و F و G روستایی. شب بعد گرگینه‌ها E را انتخاب می‌کنند؛ با مرگ او در طلوع، ۲ گرگینه در برابر ۲ روستایی داریم.\nهمین برابری پایان عادی را فعال می‌کند. F و G در یورش آشکار گرگینه‌ها حذف می‌شوند و A و B تنها بازماندگان و برندگان فردی‌اند. C و D و E نیز برنده شخصی نیستند. پیش از ثبت برندگان، حذف‌های یورش نهایی را با دلیل جدا ثبت کنید؛ بازی را برای یک رای‌گیری روز دیگر ادامه ندهید.',
        en: 'With the same seven-player deck, suppose Seer C dies on night one and Villager D during the next day. Five remain: Werewolves A and B and Villagers E, F and G. The Werewolves choose E on the next night. At dawn, E’s death leaves two Werewolves against two Villagers.\nThat equality triggers the ordinary ending. F and G die in the open overrun, leaving A and B as the only survivors and individual winners. C, D and E are not personal winners either. Record the terminal-overrun eliminations with a separate reason before recording survivors; do not continue into another daytime ballot.',
      },
      ruleRefs: ['LWB-04', 'LWB-06', 'LWB-09', 'LWB-11', 'LWB-12'],
    },
    {
      id: 'app',
      title: { fa: 'نگهداری بازی و مرز اجرای دستی', en: 'Keep the manual game recoverable' },
      body: {
        fa: 'این تعریف فقط روز و شب دستی دارد. نه حمله جدا برای هر گرگینه می‌سازد، نه پاسخ خودکار پیشگو، نه رای مرحله‌بندی‌شده و نه اعلام برد خودکار. انتخاب قربانی و پاسخ پیشگو را خصوصی نگه دارید؛ پاسخ را با علامت فیزیکی منبع بدهید. رویدادهای حذف، یورش نهایی و پایان را گرداننده با دلیل ثبت می‌کند.\nپیش از اعلام عمومی، وضعیت‌ها را بررسی و ذخیره کنید. بعد از اعلان، اصلاح را با مسیر مستند انجام دهید و تاریخچه را حذف نکنید. برای رفتن به مرورگر، دستگاه یا نشانی دیگر، Backup مستقل بگیرید و در مقصد Restore کنید؛ داده با باز کردن همان لینک خودکار منتقل نمی‌شود. متن راهنما آفلاین همراه تعریف می‌ماند، ولی باز کردن پیوند ناشر اینترنت می‌خواهد.',
        en: 'This definition contains manual day and night phases only. It creates no separate Werewolf attacks, automatic Seer observations, staged vote or automatic victory. Keep the victim choice and Seer information private; give the source’s physical signal. The moderator records eliminations, terminal overrun and finish with reasons.\nReview and save status changes before public announcement. After disclosure, use the documented correction path and preserve history. Export independent Backup before moving browser, device or origin, then Restore at the destination; the same link does not transfer data. The guide stays offline with the definition, while opening publisher links needs internet.',
      },
      ruleRefs: ['LWB-04', 'LWB-05', 'LWB-06', 'LWB-09', 'LWB-12'],
    },
    {
      id: 'attribution',
      title: { fa: 'انتساب و حقوق منبع', en: 'Source identity and rights' },
      body: {
        fa: 'ناشر فایل Looney Labs است و یادداشت صفحه دوم، تم گرگینه را به اندرو پلاتکین نسبت می‌دهد. شماره یا تاریخ رسمی ویرایش قواعد در فایل تعیین نشده است. متن FAQ بررسی‌شده اجازه صحبت پیشگو و محدودیت برد بازماندگان را توضیح می‌دهد؛ بند جداگانه‌ای درباره زمان پرسش پیشگوی قربانی ندارد.\nمتن فارسی و انگلیسی این راهنما و دو نمونه دور، نوشته مستقل پروژه‌اند؛ ترجمه رسمی ناشر یا تایید او نیستند. تصویر کارت، صفحه PDF و اسکریپت کامل ناشر در برنامه بازنشر نشده‌اند. در این تعریف دستی، گرداننده انتخاب‌ها، نتیجه‌ها و پایان بازی را مدیریت می‌کند.',
        en: 'The file is published by Looney Labs. Page two credits Andrew Plotkin for the Werewolf theme. The file establishes no official rules revision number or date. The reviewed FAQ explains Seer speech and surviving winners; it has no separate clause about the inquiry timing of a doomed Seer.\nThe English and Persian guide and its two worked sequences are original project writing, not an official translation or publisher approval. No card art, PDF page or full publisher script is redistributed in the app. The moderator manages choices, outcomes and the finish in this manual profile.',
      },
      ruleRefs: ['LWB-01', 'LWB-05', 'LWB-06', 'LWB-10', 'LWB-11', 'LWB-12'],
    },
  ],
};
