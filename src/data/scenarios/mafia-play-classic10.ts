import type { RuleSource, ScenarioDefinition, ScenarioGuideV1 } from '../../domain/types';

const ownerRecord = 'docs/classic10-table-rules.md';

export const mafiaPlayClassic10Sources: readonly RuleSource[] = [
  {
    id: 'MPC10-01',
    title: 'Mafia Persian: ten-card Classic roster',
    url: 'https://t.me/mafia_persian_ch/976',
    locator:
      'Ten-card roster only: Don, two Mafia, Doctor, Detective and five Town. Entire post read in-session on 2026-12-02 by the coordinating reviewer; post timestamp 2025-07-29T06:35:05+00:00. Its different opening and ballot clauses are not this owner table.',
    accessedAt: null,
  },
  ...[
    [
      'MPC10-02',
      'Opening sequence',
      'Introduction day, recognition-only Mafia night without powers, then ordinary day.',
    ],
    [
      'MPC10-03',
      'Mafia shot',
      'One living target including own side or the shooter, or pass; Don decides, otherwise surviving Mafia agree or pass.',
    ],
    [
      'MPC10-04',
      'Doctor',
      'One living target or pass; two self-saves charged on choice; repeat targets; same-night actor death does not cancel.',
    ],
    [
      'MPC10-05',
      'Detective and Don',
      'One living nonself target or pass, repeats allowed; first Don query negative, all later positive; same-night actor/target death does not cancel.',
    ],
    [
      'MPC10-06',
      'Defense entry',
      'Ten living: four endorsements; otherwise floor(living/2). Multiple approvals, abstention, no self-votes.',
    ],
    [
      'MPC10-07',
      'Exit ballot',
      'Every ordinary day with defenders; zero defenders leads to night; one/two defenders excluded, more than two may vote; ceil(eligible/2), multiple approvals, abstention, no self-votes.',
    ],
    [
      'MPC10-08',
      'Tied exit totals',
      'Highest qualifying votes first, then greatest cumulative defense appearances including today; a remaining tie causes no exit, with no lower candidate substituted.',
    ],
    [
      'MPC10-09',
      'Public exit disclosure',
      'After any exit disclose team only, not full role; night victims have a will.',
    ],
    [
      'MPC10-10',
      'Team endings',
      'After every phase completes: all Mafia gone gives Town victory, equal living Mafia and Town gives Mafia victory. No undefined red status or additional powers.',
    ],
    [
      'MPC10-11',
      'Host timing choices',
      'Before dealing, announce speaking, defense and will durations and challenge quota. These are host settings, not fixed published durations.',
    ],
    [
      'MPC10-12',
      'Application recording',
      'Manual four-phase mapping, one joint Mafia call followed by Doctor and Detective; all choices before deaths; private notes, physical approval counts and explicit outcomes. Collection order is an app convention, not publisher effect precedence.',
    ],
  ].map(([id, title, locator]) => ({
    id: id!,
    title: `Mafia Play owner table: ${title}`,
    url: null,
    locator: `${ownerRecord}; owner decisions received 2026-12-02. ${locator}`,
    accessedAt: null,
  })),
  {
    id: 'MPC10-13',
    title: 'Mafia Persian: general Detective team results only',
    url: 'https://tgmafia.com/mafia-game/mafia-roles/detective/',
    locator:
      'Opening Detective description and FAQ: ordinary Mafia give a positive inquiry and Town a negative inquiry. Only these ordinary results are selected. The generic always-negative Don clause is excluded and replaced by MPC10-05. Full article read in-session by the coordinating reviewer on 2026-12-02; displayed author Ali Father and date 2025-11-23. See research/verification/classic10-profile-readiness-2026-12-02.md.',
    accessedAt: null,
  },
];

export const mafiaPlayClassic10Guide: ScenarioGuideV1 = {
  version: 1,
  title: { fa: 'کلاسیک ۱۰نفره مافیابازی؛ راهنمای گرداننده', en: 'Mafia Play Classic10 moderator guide' },
  sections: [
    {
      id: 'profile',
      title: { fa: 'نسخه میز مافیابازی', en: 'Use this exact table version' },
      body: {
        fa: 'این نسخه قواعد میز مافیابازی است. ترکیب ده‌کارت آن با فهرست مافیا پرشین یکسان است، اما قواعد آغاز، رأی و توانایی‌ها را مطابق همین راهنما اجرا کنید؛ این نسخه بازتولید کامل قواعد ربات مافیا پرشین نیست.\nگرداننده انتخاب‌های شب، شمار رأی‌ها، مصرف خودنجات و پرسش‌های دان را دستی نگه می‌دارد و نتیجه را با دلیل ثبت می‌کند. شمارش و پاسخ استعلام خودکار نیست. نقش اضافه، تغییر تیم، وضعیت قرمز یا تیر مستقل برای هر مافیا وجود ندارد.',
        en: 'This is the Mafia Play table version. Its ten-card roster matches the Mafia Persian list, but follow this guide for opening, votes and powers; this is a separate table version, rather than a complete reproduction of that bot edition.\nThe moderator manually tracks night choices, approval counts, self-saves and Don queries, then records a reasoned result. Tallying and inquiries are manual. There are no extra roles, conversions, red status or separate shots for each Mafia member.',
      },
      ruleRefs: ['MPC10-01', 'MPC10-02', 'MPC10-12'],
    },
    {
      id: 'deck',
      title: { fa: '۱۰ بازیکن و یک گرداننده جدا', en: 'Prepare ten players and a separate moderator' },
      body: {
        fa: 'ترکیب ثابت: ۱ دان، ۲ مافیای ساده، ۱ پزشک، ۱ کارآگاه و ۵ شهروند ساده. سه نفر مافیا و هفت نفر شهر هستند. گرداننده کارت، رأی یا سهمی در شمار زنده‌ها ندارد. ترکیب آماده «کلاسیک ۱۰نفره» همین ده کارت را نگه می‌دارد.\nنقش هر بازیکن را فقط به خودش نشان دهید. گوشی یا نمایشگر گرداننده شامل اطلاعات محرمانه است؛ برای جمع از نمایش عمومی استفاده کنید. با تغییر ترکیب یا توانایی‌ها در سازنده، بازی شما نسخه شخصی جدیدی است.',
        en: 'The fixed deck is 1 Don, 2 Mafia, 1 Doctor, 1 Detective and 5 ordinary Town: three Mafia and seven Town. The nonplaying moderator has no card, vote or place in living counts. The Classic10 preset retains exactly these ten cards.\nShow each role only to its player. The moderator screen contains private information; use the public display for the group. A changed deck or power in Builder creates a separate custom version.',
      },
      ruleRefs: ['MPC10-01', 'MPC10-12'],
    },
    {
      id: 'before-deal',
      title: { fa: 'پیش از تقسیم توافق کنید', en: 'Announce timing before the deal' },
      body: {
        fa: 'پیش از دیدن نقش‌ها، گرداننده مدت صحبت عادی، دفاع و وصیت و سهمیه چالش را مشخص و برای همه اعلام می‌کند. این زمان‌ها و سهمیه، تنظیم میز هستند؛ این نسخه عدد ثابت دیگری برای آن‌ها ندارد. زمان‌سنج برنامه را با همان توافق تنظیم کنید.\nترتیب صحبت و علامت‌های محرمانه انتخاب، گذشتن و پاسخ مثبت یا منفی را روشن کنید. در دفتر خصوصی، فهرست حضور در دفاع، دو فرصت خودنجات پزشک و تعداد استعلام‌های انجام‌شده از دان را آماده کنید. هیچ نقش یا انتخاب شب را در متن عمومی این توافق ننویسید.',
        en: 'Before roles are seen, the host sets and announces ordinary speaking, defense and will durations plus the challenge quota. These are table settings; this version supplies no other fixed durations or quota. Set the app timer accordingly.\nExplain speaking order and private signals for choosing, passing and positive/negative answers. Prepare a private ledger for defense appearances, the Doctor’s two self-saves and completed Don inquiries. Keep roles and night choices out of public setup text.',
      },
      ruleRefs: ['MPC10-08', 'MPC10-11', 'MPC10-12'],
    },
    {
      id: 'intro-day',
      title: { fa: 'روز معارفه', en: 'Run introduction day' },
      body: {
        fa: 'بازی از روز معارفه آغاز می‌شود. هر بازیکن معرفی می‌شود؛ در این بخش رأی خروج یا توانایی شب اجرا نکنید. با زمان و نظم اعلام‌شده پیش بروید.\nدر برنامه پایان معارفه را با تصمیم دستی بدون تغییر وضعیت ثبت کنید و یک اعلان عمومی خنثی بدهید. سپس به شناسایی مافیا بروید. این روز معارفه با قاعده «بدون روز معارفه» نسخه ربات یکسان نیست.',
        en: 'Begin with introduction day. Players introduce themselves; this opening is not an exit ballot or an active night. Use the announced timing and speaking procedure.\nResolve the app’s introduction with a manual ruling that changes no status, make a neutral announcement and advance to Mafia recognition. This selected opening differs from the bot source’s no-introduction-day clause.',
      },
      ruleRefs: ['MPC10-02', 'MPC10-11', 'MPC10-12'],
    },
    {
      id: 'recognition',
      title: { fa: 'شب شناسایی؛ بدون تیر، نجات یا استعلام', en: 'Recognize Mafia without active powers' },
      body: {
        fa: 'همه چشم می‌بندند. دان و دو مافیای ساده با هم بیدار می‌شوند، هم‌تیمی‌ها را می‌شناسند و دوباره چشم می‌بندند. در این شب شلیک، نجات پزشک یا استعلام کارآگاه انجام نمی‌شود؛ هیچ مصرفی ثبت نکنید.\nپایان شناسایی را در برنامه بدون حذف ثبت و خنثی اعلام کنید، سپس وارد روز عادی شوید. این مرحله فقط آغاز بازی است؛ شب‌های بعد مرحله «شب فعال» هستند.',
        en: 'Everyone closes their eyes. Don and both Mafia wake together, recognize their partners, then close their eyes. There is no shot, Doctor save or Detective inquiry, and no use is spent.\nRecord recognition without an elimination, announce it neutrally and advance to ordinary day. This opening happens once. Later nights use the active-night phase.',
      },
      ruleRefs: ['MPC10-02', 'MPC10-12'],
    },
    {
      id: 'discussion',
      title: { fa: 'روز عادی و آماده‌سازی رأی', en: 'Discuss and prepare both ballots' },
      body: {
        fa: 'روز عادی را با صحبت و چالش طبق زمان و سهمیه پیش از تقسیم اداره کنید. قبل از رأی اول، شمار بازیکنان زنده و حد ورود به دفاع را اعلام کنید. هر دو رأی‌گیری تأییدی‌اند: یک رأی‌دهنده می‌تواند چند نفر را تأیید کند یا اصلاً رأی ندهد؛ رأی به خود ممنوع است.\nاختیاری‌بودن رأی یعنی هر فرد می‌تواند ممتنع باشد. مرحله دوم را در روزهای بعد حذف نکنید: هر روز عادی که مدافع دارد، دفاع و رأی دوم برگزار می‌شود.',
        en: 'Run ordinary discussion and challenges using the pre-deal timing and quota. Before the first ballot, announce the living count and entry threshold. Both ballots use approvals: an eligible voter may support several candidates or abstain, but may never vote for themselves.\nOptional participation means individual abstention. It does not permit skipping the second ballot: every ordinary day with defenders includes defense and the exit ballot.',
      },
      ruleRefs: ['MPC10-06', 'MPC10-07', 'MPC10-11'],
    },
    {
      id: 'entry',
      title: { fa: 'رأی ورود به دفاع', en: 'Count defense-entry approvals' },
      body: {
        fa: 'همه بازیکنان زنده در رأی ورود حق شرکت دارند، اما به خود رأی نمی‌دهند. در ۱۰ نفر زنده، ۴ تأیید برای ورود کافی است. در هر شمار دیگر، نصف زنده‌ها را رو به پایین گرد کنید: برای ۹، ۸، ۷، ۶، ۵، ۴ و ۳ نفر، حد به‌ترتیب ۴، ۴، ۳، ۳، ۲، ۲ و ۱ است.\nهر کس به حد برسد مدافع است؛ فقط صاحب بیشترین رأی را انتخاب نکنید. نام تمام مدافعان را ثبت کنید و برای هر کدام، شمار کل حضور در دفاع را همین امروز یک واحد زیاد کنید. اگر مدافعی ندارید، روز بدون خروج پایان می‌یابد و پس از بررسی پایان بازی به شب بروید.',
        en: 'Every living player may participate in entry voting, without self-votes. With 10 living players, 4 approvals suffice. At every other count, round half the living count down: for 9, 8, 7, 6, 5, 4 and 3 players, the thresholds are 4, 4, 3, 3, 2, 2 and 1.\nEvery candidate reaching the threshold enters defense; do not select only the highest. Record all defenders and add today’s appearance to each cumulative defense count. With no defenders, finish the day without an exit, check the ending and continue to night if play continues.',
      },
      ruleRefs: ['MPC10-06', 'MPC10-07', 'MPC10-08'],
    },
    {
      id: 'defense',
      title: { fa: 'حق رأی پس از دفاع', en: 'Identify eligible exit voters' },
      body: {
        fa: 'دفاع را با مدت اعلام‌شده انجام دهید. اگر فقط یک مدافع دارید، همان فرد در رأی خروج شرکت نمی‌کند. با دقیقاً دو مدافع، هیچ‌کدام رأی نمی‌دهند. با بیش از دو مدافع، همه بازیکنان زنده از جمله مدافعان می‌توانند رأی بدهند، همچنان بدون رأی به خود.\nمخرج رأی دوم، تعداد افراد مجاز است، نه تعداد کسانی که واقعاً دست بلند می‌کنند. ممتنع‌ها از این مخرج کم نمی‌شوند. بازیکن خارج‌شده در هیچ رأی بعدی شرکت ندارد.',
        en: 'Run defense using the announced duration. With one defender, exclude only that player from the exit ballot. With exactly two, exclude both. With more than two, every living player, including defenders, may vote, still without self-votes.\nThe second ballot’s denominator is the number of eligible voters, not the number who actually raise a hand. Abstentions do not reduce it. Exited players do not participate in later ballots.',
      },
      ruleRefs: ['MPC10-07', 'MPC10-11'],
    },
    {
      id: 'exit',
      title: { fa: 'حد رأی خروج', en: 'Apply the exit threshold' },
      body: {
        fa: 'نصف شمار رأی‌دهندگان مجاز را رو به بالا گرد کنید. با ۱ تا ۱۰ فرد مجاز، حد لازم به‌ترتیب ۱، ۱، ۲، ۲، ۳، ۳، ۴، ۴، ۵ و ۵ است. برای نمونه، ۸ فرد مجاز ۴ رأی و ۷ فرد مجاز نیز ۴ رأی لازم دارند.\nهر فرد مجاز می‌تواند چند مدافع را تأیید کند یا ممتنع بماند؛ خودرأی مجاز نیست. اگر هیچ مدافعی به حد نرسد، کسی خارج نمی‌شود. اگر چند نفر به حد رسیده‌اند، بالاترین شمار رأی تعیین‌کننده است؛ تساوی بالاترین‌ها را طبق بخش بعد حل کنید. در یک رأی خروج، بیش از یک نفر حذف نکنید.',
        en: 'Round half the eligible-voter count up. For 1 through 10 eligible voters, the thresholds are 1, 1, 2, 2, 3, 3, 4, 4, 5 and 5. Thus 8 eligible voters need 4 approvals, and 7 also need 4.\nEach eligible voter may approve several defenders or abstain; self-approval is forbidden. If no defender reaches the threshold, nobody exits. If several qualify, use the highest approval total, then resolve a tie under the next section. An exit ballot eliminates at most one player.',
      },
      ruleRefs: ['MPC10-07', 'MPC10-08'],
    },
    {
      id: 'ties',
      title: { fa: 'تساوی و سابقه دفاع', en: 'Resolve tied leaders using defense history' },
      body: {
        fa: 'فقط میان مدافعان دارای بالاترین رأیِ رسیده به حد، شمار کل حضور در دفاع را مقایسه کنید؛ حضور امروز هم حساب می‌شود. فردی که بیشترین سابقه دفاع را دارد خارج می‌شود.\nاگر چند نفر هم در بالاترین رأی و هم در بیشترین سابقه برابر بمانند، هیچ‌کدام خارج نمی‌شوند. نفر کم‌رأی‌تر را جایگزین نکنید. شمار دفاع امروز حتی وقتی روز بدون خروج تمام می‌شود، در سابقه باقی می‌ماند. سابقه را در یادداشت خصوصی نگه دارید تا دور بعد قابل بازبینی باشد.',
        en: 'Among candidates tied for the highest qualifying vote total, compare cumulative defense appearances, including today. The one with the greatest history exits.\nIf several remain tied for both the leading vote total and greatest history, none of them exits. Do not substitute a lower-vote candidate. Today’s defense remains part of history even when nobody exits. Keep the ledger privately so the next round can be checked.',
      },
      ruleRefs: ['MPC10-08', 'MPC10-12'],
    },
    {
      id: 'physical-votes',
      title: { fa: 'ثبت دستی رأی‌های چندتأییدی', en: 'Record physical approval voting honestly' },
      body: {
        fa: 'رأی‌های این نسخه را فیزیکی یا در یک جدول دستی بشمارید. شمار تأیید هر نامزد، افراد مجاز و سابقه دفاع را ثبت کنید. فرم رأی تک‌انتخابی برنامه نماینده این رأی‌گیری چندتأییدی نیست؛ برای شبیه‌سازی آن، رأی‌های یک نفر را روی هم بازنویسی نکنید.\nپس از تعیین نتیجه، تصمیم دستی با دلیل ثبت کنید: یا حذف همان فرد، یا بدون تغییر وضعیت برای نبود خروج. مرحله را حل کنید و فقط اطلاعات مجاز نتیجه را عمومی اعلام کنید. یادداشت خصوصی می‌تواند محاسبه کامل را نگه دارد.',
        en: 'Count this version’s approvals physically or in a manual table. Record each candidate’s approvals, eligible voters and defense history. The app’s one-target vote form does not represent this multiple-approval ballot; do not overwrite a voter’s record to imitate it.\nAfter deciding the result, enter a reasoned manual ruling: eliminate the selected player, or make no status change for a no-exit result. Resolve the phase and announce only permitted information. Keep the complete calculation in a private note.',
      },
      ruleRefs: ['MPC10-06', 'MPC10-07', 'MPC10-08', 'MPC10-12'],
    },
    {
      id: 'night-collection',
      title: {
        fa: 'شب فعال؛ همه انتخاب‌ها پیش از مرگ',
        en: 'Collect all active-night choices before deaths',
      },
      body: {
        fa: 'پس از روز عادی، شب فعال شروع می‌شود. همه چشم می‌بندند. برای نظم کار برنامه، ابتدا مافیا را با هم، سپس پزشک و بعد کارآگاه را صدا کنید؛ هر گروه پس از انتخاب چشم می‌بندد. این ترتیب جمع‌آوری برنامه است، نه ادعای تقدم اثر از منبع دیگری.\nهمه انتخاب‌ها و گذشتن‌ها را محرمانه بگیرید، سپس تیر و نجات را یک‌جا حل کنید. تا پایان جمع‌آوری کسی را از انتخاب محروم نکنید: پزشک و کارآگاه حتی اگر همان شب کشته شوند کار خود را انجام می‌دهند. فقط بازیکنان زنده در آغاز انتخاب‌های آن شب هدف مجازند.',
        en: 'After ordinary day, begin active night with all eyes closed. As an app workflow, call Mafia together, then Doctor, then Detective; each closes their eyes after choosing. This is a collection order, not an imported effect-priority rule.\nPrivately collect every choice or pass before resolving the shot and save together. Do not deny an action because its actor will die that night: Doctor and Detective still act. Legal targets are living when that night’s choices are made.',
      },
      ruleRefs: ['MPC10-03', 'MPC10-04', 'MPC10-05', 'MPC10-12'],
    },
    {
      id: 'mafia-shot',
      title: { fa: 'یک تیر مشترک مافیا', en: 'Choose one shared Mafia shot' },
      body: {
        fa: 'مافیا در هر شب فعال حداکثر یک هدف زنده انتخاب می‌کند یا می‌گذرد. هدف می‌تواند از هر تیم، حتی هم‌تیمی یا خود شلیک‌کننده باشد. دان تصمیم نهایی را می‌گیرد؛ پس از خروج دان، مافیاهای باقی‌مانده باید توافق کنند و در نبود توافق آن شب شلیک نمی‌کنند. هر مافیا تیر جدا ندارد.\nاگر پزشک همان هدف را نجات داده باشد، تیر کسی را حذف نمی‌کند؛ وگرنه همان هدف در نتیجه پایان شب حذف می‌شود. این ترکیب توانایی حمله یا مصونیت دیگری ندارد. هدف و تصمیم مافیا در اعلان عمومی فاش نمی‌شود.',
        en: 'Each active night, Mafia choose at most one living target or pass. A target may belong to either side, including a teammate or the shooter. Don has the final decision. After Don exits, surviving Mafia must agree; without agreement, pass that night. Individual Mafia do not receive separate shots.\nIf Doctor protected that same target, the shot eliminates nobody; otherwise that target is eliminated in the completed night result. This deck has no other attack or immunity. Do not publish the target selection or Mafia decision in the public announcement.',
      },
      ruleRefs: ['MPC10-03', 'MPC10-04', 'MPC10-12'],
    },
    {
      id: 'doctor',
      title: { fa: 'پزشک؛ یک نجات و دو خودنجات', en: 'Use Doctor’s one save and two self-saves' },
      body: {
        fa: 'پزشک در هر شب فعال یک بازیکن زنده را نجات می‌دهد یا می‌گذرد. خود، شهروند یا مافیا همگی هدف مجازند. انتخاب یک نفر در شب‌های پیاپی مجاز است. در کل بازی فقط دو انتخابِ خود مجاز است.\nهمان لحظه انتخاب خود، یک خودنجات مصرف می‌شود، حتی اگر تیر به پزشک نخورده باشد؛ پس از دو بار، دیگر خود را انتخاب نکند ولی همچنان می‌تواند دیگران را نجات دهد یا بگذرد. اگر پزشک هدف تیر باشد اما شخص دیگری را نجات داده باشد، نجات آن فرد معتبر است و پزشک در پایان شب خارج می‌شود.',
        en: 'Each active night, Doctor protects one living player or passes. Self, Town and Mafia are all legal targets. Consecutive nights may repeat a target. Doctor may choose self only twice in the entire game.\nSpend one self-save when self is chosen, even without an incoming shot. After two, Doctor can still protect others or pass, but cannot choose self. If Mafia shoot Doctor while Doctor protected someone else, that protection remains valid and Doctor exits at night’s completion.',
      },
      ruleRefs: ['MPC10-04', 'MPC10-12'],
    },
    {
      id: 'detective',
      title: { fa: 'کارآگاه؛ استعلام خصوصی', en: 'Give Detective a private inquiry' },
      body: {
        fa: 'کارآگاه در هر شب فعال یک بازیکن زنده دیگر را استعلام می‌کند یا می‌گذرد. خود را انتخاب نمی‌کند و می‌تواند در شب بعد همان فرد را دوباره بپرسد. شهروند، پزشک و کارآگاه نتیجه منفی دارند؛ مافیای ساده مثبت است.\nبرای دان فقط نخستین استعلام انجام‌شده منفی است و تمام استعلام‌های بعدی مثبت‌اند. شمار استعلام دان را نگه دارید؛ گذشتن یا پرسش از دیگری آن را زیاد نمی‌کند. پاسخ را فقط به کارآگاه بدهید، حتی اگر خودش یا هدف در نتیجه همان شب کشته شود. پاسخ خصوصی را در اعلان صبح ننویسید.',
        en: 'Each active night, Detective queries one other living player or passes. Self-targeting is forbidden; the same other player may be queried again on later nights. Town roles give negative results; ordinary Mafia give positive results.\nOnly the first completed Don inquiry is negative; every later Don inquiry is positive. Track those inquiries: passing or querying someone else does not increase Don’s count. Deliver the answer only to Detective, even if Detective or the target dies in that night’s result. Keep it out of the dawn announcement.',
      },
      ruleRefs: ['MPC10-05', 'MPC10-12', 'MPC10-13'],
    },
    {
      id: 'dawn',
      title: { fa: 'طلوع، وصیت و اعلام تیم', en: 'Resolve dawn, will and team disclosure' },
      body: {
        fa: 'پس از دریافت همه انتخاب‌ها، نجات و تیر را حل کنید، مصرف خودنجات و شمار استعلام دان را به‌روز کنید و پاسخ کارآگاه را خصوصی تحویل دهید. سپس حذف نهایی را با تصمیم دستی ثبت کنید؛ اگر کسی نمی‌میرد، تصمیم بدون تغییر وضعیت ثبت کنید.\nقربانی شب وصیت دارد، با مدتی که پیش از تقسیم اعلام شده است. پس از هر خروج، روز یا شب، فقط تیم خروجی اعلام می‌شود؛ نام نقش کامل مثل پزشک یا دان را عمومی نکنید و کارت کامل را جای اعلام تیم نگذارید. اعلان برنامه فقط نام خروجی و تیم مجاز را بگوید، یا بی‌قربانی‌بودن شب را اعلام کند.',
        en: 'After all choices, resolve the save and shot, update self-save use and Don’s query count, and privately deliver the inquiry. Record the final elimination with a manual ruling, or use a no-status-change ruling when nobody dies.\nNight victims have a will using the pre-announced duration. After every exit, by day or night, announce only the exited player’s team. Do not publish their full role, such as Doctor or Don, or show the full card instead. The app announcement should name the exited player and permitted team only, or state that the night had no victim.',
      },
      ruleRefs: ['MPC10-04', 'MPC10-05', 'MPC10-09', 'MPC10-11', 'MPC10-12'],
    },
    {
      id: 'endings',
      title: { fa: 'بررسی پایان پس از تکمیل مرحله', en: 'Check the ending after the whole phase' },
      body: {
        fa: 'پس از حل همه اثرهای روز یا شب، شمار واقعی بازیکنان زنده هر تیم را بشمارید. اگر هیچ مافیایی نمانده، شهر می‌برد. اگر شمار مافیای زنده و شهر زنده برابر است، مافیا می‌برد. پیش از پایان جمع‌آوری و حل شب، با مرگ موقت یک نقش نتیجه اعلام نکنید.\nدر برنامه پایان را دستی و با دلیل ثبت و همان تیم برنده را انتخاب کنید. این نسخه برد فردی جدا یا شرط زنده‌ماندن برنده ندارد. وضعیت قرمزِ تعریف‌نشده منبع در این میز به کار نمی‌رود. اگر هیچ شرطی برقرار نیست، پس از اعلان نتیجه مرحله به مرحله بعد بروید.',
        en: 'After all effects of the day or night finish, count the actual living players on each side. If no Mafia remain, Town win. If living Mafia and Town are equal, Mafia win. Do not declare an ending from a provisional death before all night choices and effects are complete.\nRecord the finish manually with a reason and select the winning team. This version has no separate individual or survivor-only win requirement. It does not use the source’s undefined red status. If neither ending applies, announce the completed phase and advance.',
      },
      ruleRefs: ['MPC10-10', 'MPC10-12'],
    },
    {
      id: 'private-ledger',
      title: { fa: 'دفتر خصوصی گرداننده', en: 'Keep the moderator ledger private' },
      body: {
        fa: 'برای هر شب، هدف یا گذشتن مافیا، انتخاب پزشک، خودنجات‌های باقی‌مانده، هدف و پاسخ کارآگاه و شمار استعلام دان را در یادداشت خصوصی ثبت کنید. در روز، مدافعان، رأی‌های تأییدی، افراد مجاز و مجموع سابقه دفاع را نگه دارید.\nتوانایی‌ها را با علامت‌های خصوصی و مطابق توضیح نقش اجرا کنید. یادداشت گرداننده، دلیل تصمیم و نسخه راهنما با بازی و Backup ذخیره می‌شوند؛ آن‌ها را در پیام، چاپ یا نمایش عمومی وارد نکنید.',
        en: 'For each night, privately record the Mafia target or pass, Doctor choice and remaining self-saves, Detective target/answer and Don inquiry count. During day, retain defenders, approval totals, eligible voters and cumulative defense history.\nUse private signals to perform powers as described on each role. Moderator notes, ruling reasons and the pinned guide travel with the game and Backup. Keep them out of public messages, prints and display.',
      },
      ruleRefs: ['MPC10-04', 'MPC10-05', 'MPC10-08', 'MPC10-12'],
    },
    {
      id: 'vote-example',
      title: { fa: 'نمونه تألیفی رأی و سابقه', en: 'Work through an authored voting example' },
      body: {
        fa: 'مثال برنامه: با ۱۰ نفر زنده، الف و ب هر کدام با دست‌کم ۴ تأیید وارد دفاع می‌شوند. هر دو از رأی خروج کنارند؛ ۸ نفر مجاز و حد خروج ۴ است. اگر با ۹ زنده همین دو مدافع باشند، ۷ نفر مجاز و حد هنوز ۴ است. ممتنع‌شدن یک نفر آن را کم نمی‌کند.\nاگر الف و ب هر دو ۴ رأی خروج بگیرند و سابقه کل دفاعشان با امروز به‌ترتیب ۳ و ۲ باشد، الف خارج می‌شود. اگر سابقه هر دو ۳ باشد، هیچ‌کدام خارج نمی‌شوند. مثال جدا: با ۱۰ زنده و سه مدافع، همه حق رأی دارند و حد ۵ است؛ دو مدافع با ۵ رأی و سابقه برابر خارج نمی‌شوند و مدافع سوم با ۴ رأی جایگزینشان نیست.',
        en: 'App-authored example: with 10 alive, A and B each enter defense with at least 4 approvals. Both are excluded from exit voting, leaving 8 eligible voters and a threshold of 4. With 9 alive and those same two defenders, 7 are eligible and the threshold is still 4. One abstention does not lower it.\nIf A and B each receive 4 exit approvals and their cumulative defense counts including today are 3 and 2, A exits. If both histories are 3, neither exits. Separate example: with 10 alive and three defenders, everyone may vote and the threshold is 5; two leaders with 5 approvals and equal history do not exit, and a third defender with 4 cannot replace them.',
      },
      ruleRefs: ['MPC10-06', 'MPC10-07', 'MPC10-08', 'MPC10-12'],
    },
    {
      id: 'night-example',
      title: { fa: 'نمونه تألیفی مصرف و استعلام', en: 'Work through authored night examples' },
      body: {
        fa: 'مثال برنامه: پزشک در نخستین شب فعال خودش را انتخاب می‌کند ولی مافیا از شلیک می‌گذرد؛ یک خودنجات مصرف شده است. در شب بعد هم خود را انتخاب می‌کند؛ دومین فرصت مصرف می‌شود، حتی اگر هدف تیر فرد دیگری باشد. شب سوم فقط دیگران را نجات می‌دهد یا می‌گذرد.\nاگر کارآگاه در سه شب فعال دان را بپرسد، پاسخ‌ها به‌ترتیب منفی، مثبت، مثبت‌اند. اگر در شب دوم مافیا کارآگاه را بزند و پزشک او را نجات ندهد، همان پاسخ مثبت خصوصی پیش از پایان شب تحویل می‌شود و سپس خروج کارآگاه با اعلام فقط تیم شهر ثبت می‌شود؛ در این حالت دیگر شب سومی برای کارآگاه زنده وجود ندارد.',
        en: 'App-authored example: Doctor chooses self on the first active night while Mafia pass; one self-save is spent. Doctor chooses self again next night; the second is spent even if Mafia target someone else. On the third night, Doctor may only protect someone else or pass.\nIf Detective queries Don on three active nights, the answers are negative, positive, positive. If Mafia shoot Detective on the second and Doctor does not save them, deliver that private positive answer, then record Detective’s exit with only Town publicly disclosed. In that branch Detective has no third living night.',
      },
      ruleRefs: ['MPC10-04', 'MPC10-05', 'MPC10-09', 'MPC10-12'],
    },
    {
      id: 'correction',
      title: { fa: 'ادامه، اصلاح و حفظ حریم بازی', en: 'Resume or correct without exposing roles' },
      body: {
        fa: 'پیش از رهاکردن گوشی، صفحه نقش خصوصی را بپوشانید و در صورت نیاز فضای کار را قفل کنید. بازکردن دوباره بازی، تقسیم تازه نیست؛ همان نسخه و همان دفتر را ادامه دهید. Backup شامل اطلاعات خصوصی است و فقط به گرداننده مورد اعتماد داده شود.\nدر اشتباه ثبت یا خروج اداری، بازی را مکث کنید و تصمیم اصلاحی را با دلیل بنویسید؛ از آن توانایی یا شرط برد تازه نسازید. پیش از اعلام عمومی، اصلاح مجاز را انجام دهید؛ پس از انتشار، از مسیر اصلاح ثبت‌شده استفاده کنید و اطلاعات منتشرشده را با Undo پاک‌شده فرض نکنید.',
        en: 'Cover the private card before leaving the device and lock the workspace when needed. Reopening a game continues the same allocation, version and ledger; it does not redeal. Backup contains private information and belongs with a trusted moderator.\nFor a recording error or administrative departure, pause and document a reasoned correction rather than inventing a power or ending. Correct before public announcement where possible; after disclosure, use the recorded correction path and do not treat Undo as erasing information people have seen.',
      },
      ruleRefs: ['MPC10-09', 'MPC10-10', 'MPC10-12'],
    },
    {
      id: 'attribution',
      title: { fa: 'مرز منبع و قرارداد میز', en: 'Keep source and table choices distinct' },
      body: {
        fa: 'فهرست ده‌کارت از پست ۹۷۶ مافیا پرشین شناسایی شده است. پاسخ مثبت مافیای ساده و منفی شهر از راهنمای عمومی کارآگاه همان سایت انتخاب شده؛ قاعده همواره‌منفی دان در آن راهنما وارد این نسخه نشده است. معارفه، هدف‌گیری، مصرف، رأی، استثنای دان و اعلام تیم مطابق همین میز مافیابازی‌اند. متن راهنما و مثال‌ها تألیف مستقل پروژه هستند؛ متن کامل یا تصویر کارت ناشر بازنشر نشده است.\nبرای بازی با نسخه ناشر یا میز دیگر، راهنمای همان نسخه را انتخاب کنید. گرداننده مسئول اجرای توافق پیش از تقسیم، ثبت محرمانه درست و اعلام عمومی محدود به اطلاعات مجاز است.',
        en: 'The ten-card roster is identified in Mafia Persian post 976. Ordinary Mafia-positive and Town-negative inquiries are selected from the same site’s general Detective guide; its always-negative Don clause is excluded. This Mafia Play table supplies the opening, targets, uses, voting, Don exception and team disclosure. The guide and examples are original project writing; they do not reproduce the publisher’s complete text or card art.\nChoose that edition’s own guide when playing another publisher or table version. The moderator is responsible for the pre-deal agreement, accurate private recording and public disclosure limited to permitted information.',
      },
      ruleRefs: ['MPC10-01', 'MPC10-12', 'MPC10-13'],
    },
  ],
};

export const mafiaPlayClassic10: ScenarioDefinition = {
  schemaVersion: 1,
  engineContract: '1.0.0',
  id: 'mafia-play-classic10',
  familyId: 'mafia-play-classic10',
  version: '1.0.0',
  name: { fa: 'کلاسیک ۱۰نفره مافیابازی', en: 'Mafia Play Classic10' },
  description: {
    fa: '۱۰ بازیکن و یک گرداننده جدا؛ دان، دو مافیا، پزشک با دو خودنجات، کارآگاه و پنج شهروند. روز معارفه و شب شناسایی، سپس روز و شب فعال. رأی چندتأییدی، انتخاب‌های خصوصی شب و پایان همین نسخه میز را گرداننده ثبت می‌کند.',
    en: 'Ten players plus a separate moderator: Don, two Mafia, Doctor with two self-saves, Detective and five Town. Introduction and recognition lead to ordinary day and active night. The moderator records approval ballots, private night choices and this table’s endings.',
  },
  requiredCapabilities: ['setup.v1', 'allocation.v1', 'phase-graph.v1', 'manual-ruling.v1', 'predicate.v1'],
  execution: 'manual',
  teams: [
    { id: 'mafia', name: { fa: 'مافیا', en: 'Mafia' }, symbol: 'moon' },
    { id: 'town', name: { fa: 'شهر', en: 'Town' }, symbol: 'shield' },
  ],
  roles: [
    {
      id: 'don',
      name: { fa: 'دان', en: 'Don' },
      teamId: 'mafia',
      iconId: 'don',
      description: {
        fa: 'عضو مافیا و تصمیم‌گیر نهایی یک تیر مشترک شب. هدف هر بازیکن زنده از جمله مافیا می‌تواند باشد؛ گذشتن مجاز است. در شب شناسایی تیر ندارید. نخستین استعلام کارآگاه از تو منفی و تمام استعلام‌های بعدی مثبت است. بعد از خروجت، مافیاهای باقی‌مانده باید بر یک هدف توافق کنند یا بگذرند. هنگام خروج فقط تیمت اعلام می‌شود.',
        en: 'Mafia member with final say over the one shared nightly shot. Any living player, including Mafia, is legal; passing is allowed. There is no shot on recognition night. Detective’s first inquiry of you is negative, every later inquiry positive. After your exit, remaining Mafia agree on one target or pass. Only your team is disclosed when you exit.',
      },
      minCopies: 1,
      maxCopies: 1,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['MPC10-01', 'MPC10-02', 'MPC10-03', 'MPC10-05', 'MPC10-09'],
    },
    {
      id: 'mafia',
      name: { fa: 'مافیای ساده', en: 'Mafia member' },
      teamId: 'mafia',
      iconId: 'mafia',
      description: {
        fa: 'در شب شناسایی با دان و مافیای دیگر بیدار شو. شب فعال فقط یک تیر مشترک دارید، نه تیر جدا برای هر نفر. دان تصمیم نهایی را می‌گیرد؛ پس از خروج او باید توافق کنید یا از شلیک بگذرید. هر هدف زنده، حتی هم‌تیمی، مجاز است. با برابری مافیای زنده و شهر زنده پس از تکمیل مرحله، مافیا می‌برد.',
        en: 'Recognize Don and the other Mafia during the opening. Active nights have one shared shot, not one per member. Don decides; after Don exits, agree or pass. Any living target, including a teammate, is legal. Mafia win at equal living Mafia and Town after the completed phase.',
      },
      minCopies: 2,
      maxCopies: 2,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['MPC10-01', 'MPC10-02', 'MPC10-03', 'MPC10-10'],
    },
    {
      id: 'doctor',
      name: { fa: 'پزشک', en: 'Doctor' },
      teamId: 'town',
      iconId: 'doctor',
      description: {
        fa: 'هر شب فعال یک بازیکن زنده از هر تیم، از جمله خودت، را نجات بده یا بگذر. تکرار هدف مجاز است. فقط دو بار در کل بازی خودت را انتخاب می‌کنی؛ انتخاب خود حتی بدون تیر یک فرصت مصرف می‌کند. اگر همان شب کشته شوی، نجات انتخاب‌شده‌ات معتبر می‌ماند. شب شناسایی نجات نداری. مصرف‌ها را گرداننده خصوصی ثبت می‌کند.',
        en: 'Each active night, protect one living player of either team, including self, or pass. Targets may repeat. You may choose self twice in the whole game; each choice spends one even without a shot. Your selected protection remains valid if you die that night. No save occurs on recognition night. The moderator tracks uses privately.',
      },
      minCopies: 1,
      maxCopies: 1,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['MPC10-01', 'MPC10-02', 'MPC10-04', 'MPC10-12'],
    },
    {
      id: 'detective',
      name: { fa: 'کارآگاه', en: 'Detective' },
      teamId: 'town',
      iconId: 'detective',
      description: {
        fa: 'هر شب فعال یک بازیکن زنده غیر از خودت را استعلام کن یا بگذر؛ تکرار در شب‌های بعد مجاز است. مافیای ساده مثبت و شهر منفی است؛ دان نخستین بار منفی و هر بار بعد مثبت است. پاسخ فقط به تو می‌رسد، حتی اگر خودت یا هدف همان شب کشته شوید. شب شناسایی استعلام نداری.',
        en: 'Each active night, query one other living player or pass; later nights may repeat the target. Ordinary Mafia are positive, Town negative; Don is negative only on the first inquiry and positive thereafter. Receive the answer privately even if you or the target dies that night. No inquiry occurs on recognition night.',
      },
      minCopies: 1,
      maxCopies: 1,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['MPC10-01', 'MPC10-02', 'MPC10-05', 'MPC10-12', 'MPC10-13'],
    },
    {
      id: 'citizen',
      name: { fa: 'شهروند ساده', en: 'Ordinary Town' },
      teamId: 'town',
      iconId: 'citizen',
      description: {
        fa: 'توانایی ویژه شب نداری. با گفت‌وگو و رأی تأییدی طبق راهنما به یافتن مافیا کمک کن. خودرأی ممنوع است؛ می‌توانی چند نامزد را تأیید کنی یا ممتنع باشی. حق رأی مدافعان و تساوی را گرداننده مطابق همین نسخه حساب می‌کند. شهر با خروج همه مافیا پس از تکمیل مرحله می‌برد؛ هنگام خروج فقط تیمت اعلام می‌شود.',
        en: 'You have no special night power. Help find Mafia through discussion and approval voting under this guide. No self-votes; you may approve several candidates or abstain. The moderator applies this version’s defender rights and tie history. Town win when all Mafia are out after the phase completes. Only your team is disclosed on exit.',
      },
      minCopies: 5,
      maxCopies: 5,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['MPC10-01', 'MPC10-06', 'MPC10-07', 'MPC10-08', 'MPC10-09', 'MPC10-10'],
    },
  ],
  phases: [
    {
      id: 'intro-day',
      name: { fa: 'روز معارفه', en: 'Introduction day' },
      publicLabel: { fa: 'روز معارفه', en: 'Introduction day' },
      kind: 'intro',
      wakeOrder: [],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      requiresAnnouncement: true,
      transitions: [
        { to: 'recognition', when: { op: 'literal', value: true }, ruleRefs: ['MPC10-02', 'MPC10-12'] },
      ],
    },
    {
      id: 'recognition',
      name: { fa: 'شب شناسایی مافیا', en: 'Mafia recognition night' },
      publicLabel: { fa: 'شب شناسایی', en: 'Recognition night' },
      kind: 'intro',
      wakeOrder: ['don', 'mafia'],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      requiresAnnouncement: true,
      transitions: [{ to: 'day', when: { op: 'literal', value: true }, ruleRefs: ['MPC10-02', 'MPC10-12'] }],
    },
    {
      id: 'day',
      name: { fa: 'روز؛ صحبت، دفاع و رأی', en: 'Day; discussion, defense and votes' },
      publicLabel: { fa: 'روز', en: 'Day' },
      kind: 'day',
      wakeOrder: [],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      requiresAnnouncement: true,
      transitions: [
        { to: 'night', when: { op: 'literal', value: true }, ruleRefs: ['MPC10-07', 'MPC10-10', 'MPC10-12'] },
      ],
    },
    {
      id: 'night',
      name: { fa: 'شب فعال؛ مافیا، پزشک و کارآگاه', en: 'Active night; Mafia, Doctor and Detective' },
      publicLabel: { fa: 'شب', en: 'Night' },
      kind: 'night',
      wakeOrder: ['don', 'mafia', 'doctor', 'detective'],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      requiresAnnouncement: true,
      transitions: [
        {
          to: 'day',
          when: { op: 'literal', value: true },
          ruleRefs: ['MPC10-03', 'MPC10-04', 'MPC10-05', 'MPC10-10', 'MPC10-12'],
        },
      ],
    },
  ],
  initialPhaseId: 'intro-day',
  presets: [
    {
      id: 'classic10',
      name: { fa: '۱۰ بازیکن و یک گرداننده', en: '10 players plus a moderator' },
      playerCount: 10,
      roles: [
        { roleId: 'don', count: 1 },
        { roleId: 'mafia', count: 2 },
        { roleId: 'doctor', count: 1 },
        { roleId: 'detective', count: 1 },
        { roleId: 'citizen', count: 5 },
      ],
    },
  ],
  winRules: [],
  provenance: {
    kind: 'adaptation',
    declaredRulesStatus: 'guide',
    sources: mafiaPlayClassic10Sources,
    unresolved: [],
  },
  guide: mafiaPlayClassic10Guide,
};
