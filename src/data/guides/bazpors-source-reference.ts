import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';
import sourceCases from '../../../research/examples/bazpors-source-cases-2026-12-29.json';

export const bazporsSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'BZREF-01',
    title: 'Mafia Persian: detailed Bazpors procedure and role clauses',
    url: 'https://tgmafia.com/mafia-game/mafia-scenario/bazpors/',
    locator:
      'Fresh root in-session article captured and independently read December 29,2026; visible publication date November 24,2025. Complete substantive body through the comment form. Detailed interrogation line 51 excludes subjects and starts compulsory per-person voting from the speaking head; 72/76 give NATO replacement and Shiad repeats; 92 gives two nonself subjects, both surviving to the following day. The Yakuza recognition statements at 43/68 conflict. No full normal-ballot or effect-order procedure is inferred.',
    accessedAt: null,
  },
  {
    id: 'BZREF-02',
    title: 'Vigiato: Bazpors role table and investigation branches',
    url: 'https://vigiato.net/p/453561',
    locator:
      'Root in-session capture originally read December 29,2026 and independently reread locally in this follow-up. Article substantive lines 56-122: investigation 72-89; NATO and Shiad 99-104; role table 109-121. This local reread is not another fresh web fetch. Vigiato uses 30-second turns and role disclosure, and contradicts itself on Researcher day-only versus day/night exits.',
    accessedAt: null,
  },
  {
    id: 'BZREF-03',
    title: 'Vigiato: expanded tied-vote and NATO-target FAQ answers',
    url: 'https://vigiato.net/p/453561',
    locator:
      'Root expanded the FAQ December 29,2026; pinned visible answers independently reread locally: tied vote removes nobody at line 131 and every Town role can be NATO-targeted at line 136 of the expanded NATO-FAQ capture. These are views of the same article URL, not separate independent authorities. No hidden answer or fresh video is claimed.',
    accessedAt: null,
  },
  {
    id: 'BZREF-04',
    title: 'Mafia Show: previously captured Bazpors automatic captions',
    url: 'https://www.youtube.com/watch?v=ULYfn4dod0c',
    locator:
      'Previously captured automatic-caption JSON dated December 1,2026, all 164 rows reread locally December 29 from the noisy lead-in to 08:12.120. Relevant windows: Researcher 00:59.719-01:41.360, NATO and Doctor 06:56.879-07:09.120. No fresh retrieval, full audio or role-card image verification. This teaching includes ordinary Mafia among Researcher-linked exits, unlike Vigiato.',
    accessedAt: null,
  },
];

const section = (
  id: string,
  faTitle: string,
  enTitle: string,
  fa: string,
  en: string,
  ruleRefs: readonly string[],
) => ({ id, title: { fa: faTitle, en: enTitle }, body: { fa, en }, ruleRefs });

export const bazporsSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'بازپرس: جلسه، رأی و تفاوت روایت‌ها',
    en: 'Bazpors: interrogation and source differences',
  },
  sections: [
    section(
      'scope',
      'از کدام روایت استفاده می‌کنید؟',
      'Keep the source version in view',
      'این مرجع، بندهای خوانده‌شده مافیا پرشین، ویجیاتو و کپشن آموزش Mafia Show را کنار نام منبعشان می‌آورد. برای فهمیدن جلسه بازپرسی، رأی ویژه، ناتو و شیاد از آن استفاده کنید. هر بند فقط در دامنه همان روایت معتبر است.\nاین مرجع تقسیم نقش یا اجرای خودکار ندارد. ترکیب کامل، رأی عادی، همه برخوردهای شب و پایان بازی را باید از نسخه مشخص میز بگیرید؛ طول این راهنما به‌معنای کامل‌شدن یک نسخه اجرایی نیست.',
      'This reference puts actually read Mafia Persian, Vigiato and Mafia Show caption clauses beside their source names. Use it to understand interrogation, its special ballot, NATO and Shiad. Keep every clause within that source version.\nThe reference provides no dealing or automatic execution. A selected table still needs its full deck, ordinary ballots, night collisions and ending procedure; the reference length does not certify a complete playable edition.',
      ['BZREF-01', 'BZREF-02', 'BZREF-04'],
    ),
    section(
      'source-boundaries',
      'شباهت متن‌ها، یکسانی همه قواعد نیست',
      'Shared wording does not make identical editions',
      'مقاله مافیا پرشین تازه در مرورگر داخل جلسه خوانده شد. متن و پاسخ‌های بازشده ویجیاتو از ثبت پیشین دوباره خوانده شدند. آموزش Mafia Show در این بررسی فقط کپشنِ ازقبل ثبت‌شده است؛ صدای تازه یا تصویر همه کارت‌ها تأیید نشده است.\nبرای نمونه، ویجیاتو نوبت دفاع سی‌ثانیه‌ای و افشای نقش می‌گوید؛ مافیا پرشین نوبت یک‌دقیقه‌ای و افشای تیم را می‌نویسد. این تفاوت‌ها را با میانگین‌گرفتن یا رأی اکثریت منابع حل نکنید.',
      'Mafia Persian was freshly read in the in-session browser. Previously captured Vigiato text and expanded answers were reread. Mafia Show was reviewed only through its pinned captions, with no fresh audio or complete card-image verification.\nFor example, Vigiato gives 30-second defense turns and role disclosure; Mafia Persian gives one-minute turns and team disclosure. Do not resolve those differences by averaging or counting sources.',
      ['BZREF-01', 'BZREF-02', 'BZREF-03', 'BZREF-04'],
    ),
    section(
      'two-subjects',
      'دو هدف غیرخودی و شرط روز بعد',
      'Choose nonself subjects and check next-day survival',
      'بند نقش بازپرس در مافیا پرشین، انتخاب دو نفر غیر از خودش در شب را می‌گوید. شروع جلسه روز بعد به زنده‌ماندن هر دو وابسته است. مقاله ویجیاتو هم حضور هر دو تا روز بعد را شرط اجرای جلسه می‌داند.\nاز این شرط، جلسه با یک نفر یا قانون تکرار هدف پس از بازگشت فرصت ساخته نمی‌شود. منع خودانتخابی مافیا پرشین را هم بدون نام‌بردن منبع، قانون همه روایت‌ها معرفی نکنید.',
      'Mafia Persian Investigator role paragraph selects two people other than self at night. The next-day session requires both to remain alive. Vigiato likewise requires both to remain in play the following day.\nThis does not define a one-subject session or repeated-candidate rights after a refunded use. Attribute the explicit nonself restriction to Mafia Persian rather than silently extending it to every edition.',
      ['BZREF-01', 'BZREF-02'],
    ),
    section(
      'morning',
      'اعلام شب، سپس جلسه',
      'Announce night results before interrogation',
      'در روند تفصیلی مافیا پرشین، گرداننده ابتدا کشته‌های شب را اعلام می‌کند و اگر اکثریت درخواست اعلام وضعیت دارند، آن را انجام می‌دهد. سپس دو هدفِ باقی‌مانده را به‌عنوان افراد بازپرسی معرفی می‌کند.\nکشته‌شدن خود بازپرس در شب، این جلسه ازقبل انتخاب‌شده را متوقف نمی‌کند. این استثنای همان نقش و روند است، نه مجوز عمل تازه برای تمام نقش‌های مرده.',
      'In Mafia Persian detailed procedure, first announce night victims, then perform a status inquiry if requested by the majority. Next identify the two surviving interrogation subjects.\nInvestigator being killed during that night does not stop the already selected session. This is a role-specific procedure, not permission for every dead role to take new actions.',
      ['BZREF-01', 'BZREF-02'],
    ),
    section(
      'defense-turns',
      'دو نوبت دفاع، با زمان همان منبع',
      'Use the source defense duration',
      'در هر دو متن، دو هدف به‌نوبت صحبت می‌کنند و هرکدام دو نوبت دارند. در حین این دفاع، دیگران لایک یا دیسلایک نمی‌دهند.\nویجیاتو هر نوبت را سی ثانیه می‌گوید. بند نقش مافیا پرشین هر نوبت را یک دقیقه می‌نویسد. برای یک اجرای مشخص، زمان نسخه انتخابی را نگه دارید و این دو را یک حکم یکسان ننامید.',
      'Both texts give the two subjects alternating turns, with two turns each. Other players give no likes or dislikes during this defense.\nVigiato specifies 30 seconds per turn. Mafia Persian role paragraph specifies one minute per turn. A selected edition should keep its own duration; these are not the same ruling.',
      ['BZREF-01', 'BZREF-02'],
    ),
    section(
      'midday-choice',
      'تصمیم خصوصی برای ادامه یا لغو',
      'Ask privately whether to proceed',
      'پس از صحبت‌ها، همه به خواب نیمروزی می‌روند و گرداننده از بازپرس می‌پرسد رأی‌گیری ادامه داشته باشد یا جلسه لغو شود. مافیا پرشین صریح می‌گوید این پرسش حتی با خروج شبانه خود بازپرس انجام می‌شود.\nبا لغو، رأی ویژه گرفته نمی‌شود و هر دو هدف می‌مانند. ویجیاتو جدا تصریح می‌کند لغو داوطلبانه در این مرحله، فرصت استفاده دوباره نمی‌دهد.',
      'After the speeches, everyone closes their eyes and the moderator privately asks Investigator to continue or cancel. Mafia Persian explicitly keeps this choice even when Investigator was removed that night.\nCancellation skips the special ballot and keeps both subjects. Vigiato separately states that voluntary cancellation at this stage does not restore the ability.',
      ['BZREF-01', 'BZREF-02'],
    ),
    section(
      'special-voters',
      'دو متهم رأی نمی‌دهند',
      'Exclude both subjects from the special ballot',
      'در روند تفصیلی مافیا پرشین، خود دو فردِ بازپرسی حق رأی ندارند. سایر بازیکنان حاضر باید به یکی از آن دو رأی بدهند. رأی‌گیری نفر‌به‌نفر از سرِ صحبت روز جدید شروع می‌شود.\nاین قاعده همان رأی ویژه بازپرسی است. حق رأیِ مدافعان در رأی عادی را از آن نتیجه نگیرید. ویجیاتو رأی را اجباری می‌نامد ولی این استثنای دو هدف را جدا و صریح نمی‌نویسد.',
      'Mafia Persian detailed procedure excludes both interrogation subjects from voting. The other players in play must choose one subject. Collect votes person by person from the new day speaking head.\nThis is the special interrogation ballot. It does not define ordinary-defense voting rights. Vigiato calls the vote compulsory but does not separately state this two-subject exception.',
      ['BZREF-01', 'BZREF-02'],
    ),
    section(
      'special-tally',
      'رأی بیشتر و تساوی',
      'Compare the two totals and preserve ties',
      'اگر بازپرس ادامه را انتخاب کرد، رأی بیشتر میان دو هدف، فرد خارج‌شونده را تعیین می‌کند. در تساوی هیچ‌کدام خارج نمی‌شوند؛ این بند در مافیا پرشین و پاسخ بازشده ویجیاتو صریح است.\nاین مقایسه، نصاب ورود به دفاع یا خروجِ رأی عادی نیست. عدد یا روش گردکردنِ رأی عادی، رأی ممتنع و مجازات رأی‌ندادن را از این دو مجموع نسازید.',
      'If Investigator proceeds, the greater of the two totals selects the departure. Equal totals remove neither subject; Mafia Persian and Vigiato expanded answer state this explicitly.\nThis comparison is not an ordinary nomination or exit threshold. It does not supply normal-ballot rounding, abstention rights or a penalty for refusing to vote.',
      ['BZREF-01', 'BZREF-02', 'BZREF-03'],
    ),
    section(
      'special-disclosure',
      'وصیت و افشا را با نام منبع ثبت کنید',
      'Keep the source disclosure rule',
      'در مافیا پرشین، فرد خارج‌شده از بازپرسی وصیت می‌کند و سپس تیمش اعلام می‌شود. ویجیاتو خروج از همین رأی را با اعلام نقش می‌نویسد.\nاعلام نقش کامل و اعلام فقط تیم، دو سیاست متفاوت‌اند. این بندها را به افشای همه مرگ‌های شب یا تمام خروج‌های عادی تعمیم ندهید و پاسخ‌های خصوصی را همراه آن عمومی نکنید.',
      'Mafia Persian gives the interrogation victim a will, then announces their side. Vigiato describes this departure with role disclosure.\nFull-role and team-only disclosure are different policies. Do not extend either clause to every night death or ordinary exit, or reveal private inquiry answers with it.',
      ['BZREF-01', 'BZREF-02'],
    ),
    section(
      'day-continuation',
      'پایان جلسه، پایان خودکار روز نیست',
      'Resume the day after the session',
      'مافیا پرشین پس از تساوی یا لغو، ادامه روز را می‌گوید و در خلاصه نقش نیز عبارت «در هر صورت روز ادامه پیدا می‌کند» دارد. پس بسته‌شدن جلسه بازپرسی به‌تنهایی فرمان ورود مستقیم به شب نیست.\nادامه روز، به‌تنهایی ثابت نمی‌کند یک خروج عادی دوم هم مجاز یا اجباری است. جدول رأی عادی، حقوق مدافعان و سقف خروج همان روز باید از نسخه کامل همان میز بیایند.',
      'Mafia Persian resumes the day after a tie or cancellation, and its role summary says the day continues in every case. Closing interrogation alone therefore is not an instruction to go straight to night.\nContinued day does not prove that a second ordinary exit is permitted or mandatory. Ordinary thresholds, defender rights and the daily exit limit still need the selected table full procedure.',
      ['BZREF-01'],
    ),
    section(
      'refund-branches',
      'بازگشت فرصت را با لغو اشتباه نگیرید',
      'Separate refund from voluntary cancellation',
      'ویجیاتو سه شاخه جدا دارد: شات شب به خود بازپرس جلسه را لغو نمی‌کند؛ شات شب به یکی از دو هدف فرصت را برمی‌گرداند؛ و لغو داوطلبانه پس از دفاع، فرصت تازه نمی‌دهد.\nمثال مطمئنِ بازپرداخت، خروج یکی از هدف‌ها با شات شب است. از این جمله، بازپرداخت برای هر علت خروج، نجات از شات یا هدف تکراری پس از بازپرداخت را قطعی نکنید.',
      'Vigiato gives three separate branches: Investigator night-shot does not cancel the session, a subject night-shot returns the opportunity, and voluntary post-defense cancellation gives no new use.\nA subject removed by a night shot is a bounded refund example. This does not settle every departure cause, saved-shot case or repeated target after a refund.',
      ['BZREF-02'],
    ),
    section(
      'nato',
      'ناتو یک بار و به‌جای شات',
      'NATO replaces the ordinary team shot',
      'ویجیاتو ناتو را یک بار در کل بازی می‌داند و می‌گوید در شب ناتویی تیم شات عادی ندارد. حدس غلط باعث خروج خود ناتو نمی‌شود. مافیا پرشین نیز یک‌باربودن و جایگزینی با شات را صریح می‌نویسد؛ جمله مستقل جریمه حدس غلط در آن نیست.\nپاسخ بازشده ویجیاتو همه نقش‌های شهر، حتی رویین‌تن و محقق، را قابل ناتویی می‌داند. کپشن Mafia Show هم در ۰۶:۵۶ تا ۰۷:۰۹ می‌گوید نجات پزشک حدس درست را متوقف نمی‌کند. از این بندها، امکان جمع ناتو با سوداگری یا همه قواعد مرگ عامل ساخته نمی‌شود.',
      'Vigiato grants NATO one use for the game and no ordinary team shot on that NATO night. A wrong guess does not eliminate NATO. Mafia Persian also explicitly gives one use instead of the shot, without a separate wrong-guess penalty sentence.\nVigiato expanded answer permits NATO against every Town role, including Invulnerable and Researcher. Mafia Show captions at 06:56-07:09 say Doctor rescue cannot stop a correct guess. These clauses do not settle combination with Yakuza or every source-death interaction.',
      ['BZREF-01', 'BZREF-02', 'BZREF-03', 'BZREF-04'],
    ),
    section(
      'shiad',
      'شیاد می‌تواند هدفش را تکرار کند',
      'Shiad may repeat the same target',
      'هر دو مقاله اجازه می‌دهند شیاد یک نفر را در دو شب پیاپی انتخاب کند. اگر آن فرد کارآگاه باشد، استعلامش از هر بازیکن در همان شب منفی می‌شود؛ حتی پرسیدن مافیای غیررئیس پاسخ مثبت نمی‌دهد.\nنیازی به ساختن شب خالی یا عوض‌کردن اجباری هدف میان این دو انتخاب نیست. این اجازه، حکم تکرار هدف برای نقش‌های دیگر یا اعتبار عمل با مرگ همان شب نیست.',
      'Both articles permit Shiad to choose the same person on consecutive nights. If that person is Detective, every inquiry that night returns negative, including a query of non-Boss Mafia.\nDo not add a skipped night or forced target change between these selections. This permission does not define other roles repeats or same-night source-death validity.',
      ['BZREF-01', 'BZREF-02'],
    ),
    section(
      'wake-order',
      'فراخوان را از حل اثر جدا نگه دارید',
      'Separate wake order from effect precedence',
      'فهرست صریح ویجیاتو: محقق، تیم مافیا، شیاد، کارآگاه، اسنایپر، پزشک و بازپرس. این یک ترتیب فراخوان است و وجود همه این کارت‌ها در هر اندازه بازی را ثابت نمی‌کند.\nاز این فهرست، زمان قطعی جذب نسبت به استعلام، لغو عمل با مرگ عامل، برخورد چند تیر و حفاظت یا ترتیب برد را نتیجه نگیرید. مثال‌های محدود این مرجع هم حل خودکار یک شب کامل نیستند.',
      'Vigiato explicit list is Researcher, Mafia team, Shiad, Detective, Sniper, Doctor and Investigator. This is a wake list and does not prove that every deck size contains every listed card.\nThe list does not establish conversion-versus-inquiry timing, actor-death cancellation, multiple damage/protection collisions or victory precedence. The bounded examples are not an automatic full-night resolution.',
      ['BZREF-02'],
    ),
    section(
      'researcher-conflicts',
      'پیوند محقق در روایت‌ها متفاوت است',
      'Preserve Researcher differences',
      'ویجیاتو فقط آخرین انتخاب شب قبل را معتبر می‌داند و پیوند مؤثر را به ناتو و شیاد محدود می‌کند؛ رئیس و مافیای ساده را نمی‌برد. اما یک شرح آن خروج با رأی روز را می‌گوید و جدول بعدی، شات شب را هم می‌آورد.\nکپشن Mafia Show در ۰۰:۵۹ تا ۰۱:۴۱، مافیای ساده را هم در میان هدف‌های مؤثر می‌آورد و رئیس را استثنا می‌کند. این شاهدها را یک قانون واحد نکنید؛ اثر تغییر تیم یا مرگ هم‌زمان و زمان بررسی بردِ زنجیره هنوز از آن‌ها کامل تعیین نمی‌شود.',
      'Vigiato keeps only the previous night latest link and limits affected Mafia to NATO and Shiad, excluding Boss and ordinary Mafia. Its first description uses day-vote departure while a later table also includes night-shot departure.\nMafia Show captions at 00:59-01:41 also include ordinary Mafia among affected targets and exclude Boss. Keep these separate. Conversion, simultaneous deaths and the linked-exit victory checkpoint are not fully resolved by these clauses.',
      ['BZREF-02', 'BZREF-04'],
    ),
    section(
      'yakuza-conflicts',
      'سوداگری و دو زمان ناسازگار',
      'Do not hide the Yakuza timing conflict',
      'ویجیاتو سوداگری را یک بار با حضور رئیس، قربانی‌شدن عضو مافیا و جذب شهروند ساده یا رویین‌تن می‌گوید. هدف نامعتبر، قربانی را خارج می‌کند ولی جایگزینی نمی‌دهد؛ رئیسِ تنها هم می‌تواند خود را قربانی کند.\nدر مافیا پرشین، شرح اجرا آشنایی عضو تازه با تیم را همان شب می‌گوید، ولی خلاصه نقش رئیس پیوستن را شب بعد می‌نویسد. ویجیاتو آشنایی همان شب را دارد. این اختلاف با رأی‌گرفتن بین منابع حل نمی‌شود؛ مرگ رئیس یا هدف و زمان سنجش برد بین قربانی و جذب هم جدا باقی‌اند.',
      'Vigiato gives one Yakuza use with a living Boss: sacrifice a Mafia and recruit ordinary Town or Invulnerable. An invalid-role target removes the sacrifice without a replacement; a lone Boss may sacrifice themself.\nMafia Persian detailed procedure gives same-night recognition, while its Boss summary says the following night. Vigiato uses same-night recognition. Counting sources does not resolve this internal difference. Boss/target death and victory between sacrifice and recruitment remain separate gaps.',
      ['BZREF-01', 'BZREF-02'],
    ),
    section(
      'worked-cases',
      'چهار مثال محدود برای اداره میز',
      'Four bounded moderator cases',
      '۱. مافیا پرشین: ده زنده و دو فرد بازپرسی داریم؛ فقط هشت نفر دیگر رأی می‌دهند. چهار به چهار یعنی هیچ خروج و ادامه روز، نه یک رأی عادیِ حل‌شده.\n۲. ویجیاتو: ناتو حدس غلط ثبت کرده است؛ خود ناتو از آن خطا خارج نمی‌شود و شات عادی تیم آن شب وجود ندارد.\n۳. شیاد در دو شب بدون برخورد مرگ یا جذب، همان کارآگاه را می‌گیرد. هر دو استعلام کارآگاه از مافیای غیررئیس منفی است و تکرار مجاز است.\n۴. ویجیاتو: خروج یکی از دو هدف با شات شب، فرصت را برمی‌گرداند؛ در حالت جدا، لغو داوطلبانه پس از دفاع، فرصت تازه نمی‌دهد. نتیجه را فقط در حد همین شاخه‌ها به کار ببرید.',
      '1. Mafia Persian: ten living and two interrogation subjects leave eight voters. Four-four means no exit and resumed day, not a fully defined normal ballot.\n2. Vigiato: NATO commits a wrong guess. NATO does not exit from that error and the ordinary team shot is unavailable that night.\n3. On two nights without death or recruitment collisions, Shiad selects the same Detective. Both queries of non-Boss Mafia are negative and the repeat is allowed.\n4. Vigiato: a subject removed by a night shot returns the opportunity. Separately, voluntary post-defense cancellation gives no new use. Keep every result within that specific branch.',
      ['BZREF-01', 'BZREF-02', 'BZREF-03'],
    ),
    section(
      'remaining-scope',
      'برای نسخه کامل چه چیزی باقی است؟',
      'What a full selected table still needs',
      'ترکیب دقیق و تعداد کارت‌ها برای یک اندازه مشخص، قواعد کامل رأی عادی، هدف تکراری پس از بازپرداخت، همه هزینه‌های لغو و مرگ عامل یا هدف، تقدم پیوند و جذب و حفاظت، و شرط برد پس از زنجیره خروج هنوز باید برای همان نسخه معلوم باشند.\nاین مرجع آن انتخاب‌ها را به‌جای میز انجام نمی‌دهد. پرسش‌های تاریخی و اختلاف نسخه‌ها حفظ می‌شوند؛ بندهای پاسخ‌گرفته‌شده، مثل منع رأی دو فرد در روند تفصیلی مافیا پرشین و تکرار هدف شیاد، نباید دوباره به‌عنوان مجهول عمومی مطرح شوند.',
      'A full table still needs an exact size/deck, complete ordinary ballots, repeated-target rules after a refund, all cancellation and actor/target-death costs, link/conversion/protection precedence and victory after linked departures.\nThis reference does not choose those rules for a table. Historical questions and edition conflicts remain. Answered clauses, such as Mafia Persian subject-vote exclusion and consecutive Shiad targeting, should no longer be repeated as universally unknown.',
      ['BZREF-01', 'BZREF-02', 'BZREF-04'],
    ),
  ],
};

export const bazporsSourceReferenceEntry = {
  id: 'bazpors-source-reference',
  scenarioId: 'fa_bazpors',
  version: 'sources-2026-12-29-reference-1',
  support: 'source-reference',
  scope: {
    fa: 'مرجع جلسه بازپرسی، رای ویژه، ناتو و شیاد با تفاوت روایت‌ها و مثال‌های محدود.',
    en: 'Source reference for interrogation, its special ballot, NATO and Shiad, with edition differences and bounded cases.',
  },
  examples: sourceCases.cases,
  sourcePins: [
    {
      sourceId: 'BZREF-01',
      sha256: '68f9ef1d5f198a3e69cc88372174b07a9a3aecbfe5572da74877b7bf258e6d12',
      bytes: 12695,
    },
    {
      sourceId: 'BZREF-02',
      sha256: '311cafca729d0732bfd905d8076fd9a85657641a7493fb020653d4f9b7a34fca',
      bytes: 18721,
    },
    {
      sourceId: 'BZREF-03',
      sha256: '456f56987bbe8506057c491479c040152912a544576c81a32c834a5e930e6c50',
      bytes: 18902,
    },
    {
      sourceId: 'BZREF-04',
      sha256: 'b7cb318c26b7c17549a60d8d2c93ed0d51751be45ffc250946d0b67e401c3fdf',
      bytes: 22820,
    },
  ],
  sources: bazporsSourceReferenceSources,
  guide: bazporsSourceReferenceGuide,
} as const;
