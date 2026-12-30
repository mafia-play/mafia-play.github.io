import type { RoleDefinition, RuleSource, ScenarioDefinition, ScenarioGuideV1 } from '../../domain/types';

const ownerRecord = 'docs/negotiation10-table-decisions.md';
const followupRecord = 'research/decisions/negotiation10-table-2026-12-29.json';
const authorityRecord = 'research/decisions/negotiation10-authority-2026-12-29.json';

export const mafiaPlayNegotiation10Sources: readonly RuleSource[] = [
  {
    id: 'MPN10-01',
    title: 'Mafia Play: selected ten-card Negotiation deck',
    url: null,
    locator: `${ownerRecord}, accepted December 3, 2026: Boss, Negotiator, Mafia, Doctor, Detective, Sniper, Armored, Reporter and two Town. The twelve-player example supplies no other deck or scaling formula.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-02',
    title: 'Mafia Play: inherited opening and approval ballots',
    url: null,
    locator: `${ownerRecord}; docs/classic10-table-rules.md. Introduction day, recognition-only night, then ordinary day. Classic entry, eligible voters, exit threshold and cumulative-defense tie rules are selected. Other Classic powers are not inherited.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-03',
    title: 'Mafia Play: Doctor quota and accepted night protection',
    url: null,
    locator: `${ownerRecord}, December 3 quota and self-choices; ${followupRecord}, NEG10-20261229-NIGHT. Night-start count, distinct living targets, any team, passing, all ordinary same-night shots stopped, two self-choices charged on choice, repeats and no protection from Sniper Town penalty.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-04',
    title: 'Mafia Play: Sniper count and target choices',
    url: null,
    locator: `${ownerRecord}, accepted December 3: one shot in this ten-card deck, living nonself target or pass, shot spent even when saved, Town shot causes Sniper own exit. Source-specific victim and immunity clauses are cited separately.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-05',
    title: 'Mafia Play: accepted once-only and unlimited armor transitions',
    url: null,
    locator: `${followupRecord}, NEG10-20261229-ARMOR, accepted December 29. Doctor first; only an unsaved Mafia shot spends the once-only night charge; private night exhaustion keeps day armor/recruitability; public day break ends the day without exit, substitute or revote and ends night protection; night events stay host-private; public Armored announcement; no armor after recruitment.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-06',
    title: 'Mafia Play: start-of-night actions and inquiry results',
    url: null,
    locator: `${followupRecord}, NEG10-20261229-NIGHT. Starting-night living actors act despite same-night death. Actor/target death does not cancel private inquiry results. Detective and active Reporter may choose one living nonself target or pass; later-night repeats allowed.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-07',
    title: 'Mafia Play: common Mafia shot authority',
    url: null,
    locator: `${followupRecord}, NEG10-20261229-NIGHT. One living target including self or teammate, or pass; Boss decides while present; surviving Mafia must agree after Boss leaves, otherwise no shot. Target permission is separate from the source-selected Boss immunity in MPN10-S7.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-08',
    title: 'Mafia Play: accepted recruitment and disclosure protocol',
    url: null,
    locator: `${ownerRecord}, lone Negotiator permission; ${followupRecord}, NEG10-20261229-PROCEDURE. Successful conversion is compulsory ordinary Mafia that night; privately notify only the successful recipient, no private failed-target notice; announce request and success/failure without names; following-night team recognition. The one-attempt and failed-request Reporter activation clauses remain.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-09',
    title: 'Mafia Play: positive recruited-player inquiries',
    url: null,
    locator: `${ownerRecord}, accepted December 3: Detective and Reporter both see a recruited player as positive. Gorgine's contrary Detective answer does not replace this table.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-10',
    title: 'Mafia Play: completed-phase outcomes and ordinary disclosure',
    url: null,
    locator: `${ownerRecord}, accepted Dadsetan endings; ${followupRecord}, NEG10-20261229-PROCEDURE. Check after all effects: no Mafia gives Town victory, present Mafia at equality or greater gives Mafia victory, both zero is a draw. Ordinary exits disclose team only; night victims have a will; timing/challenges declared before dealing. Public day-armor revelation is the separate accepted exception.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-11',
    title: 'Mafia Play: manual application and pinned variants',
    url: null,
    locator: `${ownerRecord}; manual application mapping reviewed December 29. Separate once-only/unlimited IDs, exact ten-card presets, four manual phases, private ledger, physical approval voting and explicit outcomes. One completed-night ruling records set-role mafia, set-team mafia and then all same-night status changes together. Public day-armor loss uses role-only citizen plus a permanent private no-recruitment marker. Obvious dead/self/known-teammate recipient selections are corrected before commitment without disclosing hidden eligibility. Manual charges are notes, not executable abilities. These are application guards and recording instructions, not extra publisher rules.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-12',
    title: 'Mafia Play: Negotiator chooses the recipient after Boss exits',
    url: null,
    locator: `${authorityRecord}, NEG10-20261229-RECRUITMENT-AUTHORITY; owner answer received December 29, 2026: after Boss exits, Negotiator has final recruitment-recipient choice, including when ordinary Mafia remains. Others may advise; survivor agreement is not required for recruitment. This answer does not change the ordinary-shot agreement rule in MPN10-07. A living Boss approving the request remains the separate named source clause in MPN10-S1.`,
    accessedAt: null,
  },
  {
    id: 'MPN10-S1',
    title: 'Mafia Persian: recruitment, night calls and Boss',
    url: 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-mozakere/',
    locator:
      'Actual article body read in-session December 29 and independently reread. How negotiation takes place; same-night shot/inquiry paragraph; supplementary notes 3-5; Boss, Mafia and Reporter roles. Request replaces team shot, Boss approval, same-night ordinary-Mafia conversion, following-night recognition, always-negative Boss and Sniper immunity, Reporter recruitment-only results. Its teammate requirement and source ballot/speech rules are not adopted.',
    accessedAt: null,
  },
  {
    id: 'MPN10-S2',
    title: 'Gorgine: all ten expanded Negotiation FAQ answers',
    url: 'https://gorgine.com/scenarios/negotiator/',
    locator:
      'All ten answers expanded and actually read December 29. One attempt even after failure; at least one Mafia must have left; failed request starts Reporter; failed recipient gives negative. The article also says Doctor does not prevent Sniper own exit. Its recruited-player negative Detective reply and conflicting Doctor quotas are not selected.',
    accessedAt: null,
  },
  {
    id: 'MPN10-S3',
    title: 'Gorgine: Negotiator activation after one or two Mafia exits',
    url: 'https://gorgine.com/roles/negotiator/',
    locator:
      'Actual linked role body read December 29, captured lines 43-66: activation after one or two Mafia exits, only one attempt and public success/failure announcement. This supplies the fixed three-Mafia activation gate; owner permission covers acting alone.',
    accessedAt: null,
  },
  {
    id: 'MPN10-S4',
    title: 'Gorgine: Sniper Town target is not hit',
    url: 'https://gorgine.com/roles/sniper/',
    locator:
      'Fresh in-session body captured December 29, relevant main text and FAQ through captured line 160 independently read. Lines 100, 103 and 154 link Negotiation and state the mistaken Town target is not hit while Sniper exits. The ten-player deck stays inside the stated small-game scope; no other shot-count formula is adopted.',
    accessedAt: null,
  },
  {
    id: 'MPN10-S5',
    title: 'RoundGangs: Armored day-vote break',
    url: 'https://roundgangs.com/fa/games/mafia/roles/armored-one/',
    locator:
      'Fresh role article and repeated FAQ actually read December 29. It explicitly lists Negotiation, prevents the first vote-caused exit, publicly reveals Armored and then leaves ordinary Town without night protection or recruitment. Its scenario introduction instead describes two hits and last-life recruitment; no source precedence is invented. Owner MPN10-05 selects the complete transition.',
    accessedAt: null,
  },
  {
    id: 'MPN10-S6',
    title: 'Gorgine: recurring recruitment-only Reporter',
    url: 'https://gorgine.com/roles/journalist/',
    locator:
      'Actual linked role body read December 29. Activity recurs after a recruitment request, including failed requests. The isolated pre-request Tracker sentence conflicts with its ordinary-Town wording and scenario FAQ; no tracking power is selected.',
    accessedAt: null,
  },
  {
    id: 'MPN10-S7',
    title: 'Gorgine: Boss general night immunity',
    url: 'https://gorgine.com/scenarios/negotiator/',
    locator:
      'Actual article body read December 29, Boss role paragraph at captured line 48. It states that no night danger removes Boss and that Boss exits only by voting. This source-selected protection covers both ordinary Mafia and Sniper shots in the fixed deck; the owner permits choosing Boss as a shot target but did not override this damage result.',
    accessedAt: null,
  },
];

type ArmorMode = 'once' | 'unlimited';

const section = (
  id: string,
  faTitle: string,
  enTitle: string,
  fa: string,
  en: string,
  ruleRefs: readonly string[],
) => ({ id, title: { fa: faTitle, en: enTitle }, body: { fa, en }, ruleRefs });

function makeNegotiation10Guide(mode: ArmorMode): ScenarioGuideV1 {
  const once = mode === 'once';
  return {
    version: 1,
    title: {
      fa: once ? 'مذاکره ۱۰نفره؛ زره شب یک‌بار' : 'مذاکره ۱۰نفره؛ زره شب نامحدود',
      en: once ? 'Negotiation10: once-only night armor' : 'Negotiation10: unlimited night armor',
    },
    sections: [
      section(
        'profile',
        'همین نسخه را اداره کنید',
        'Run this selected table',
        'این نسخه میز مافیابازی برای ده بازیکن است. انتخاب زره شب پیش از تقسیم در نام نسخه آمده و همراه بازی ذخیره می‌شود؛ آن را وسط بازی عوض نکنید. قواعد پزشک، رأی و جذب همین راهنما ملاک‌اند. روایت گرگینه، مافیا پرشین و آموزش‌های دیگر در جزئیات یکسان نیستند.\nگرداننده انتخاب‌ها، مصرف‌ها، استعلام‌ها و نتیجه را دستی اداره می‌کند. برنامه نقش تقسیم می‌کند و تصمیم ثبت‌شده را نگه می‌دارد؛ توانایی، شمارش این رأی چندتأییدی و برد خودکار ندارد. مرجع جداگانه منابع برای مقایسه است و جای نسخه ذخیره‌شده را نمی‌گیرد.',
        'This is the Mafia Play ten-player table. Its pre-deal night-armor choice is named and saved with the game; keep it fixed throughout play. Use this guide for Doctor, ballots and recruitment. Gorgine, Mafia Persian and other teaching editions differ.\nThe moderator handles choices, charges, inquiries and outcomes manually. The app deals roles and retains explicit rulings; it does not run powers, tally these approval ballots or declare wins automatically. The separate source reference supports comparison and does not replace a saved definition.',
        ['MPN10-01', 'MPN10-05', 'MPN10-11'],
      ),
      section(
        'deck',
        '۱۰ کارت و گرداننده جدا',
        'Prepare ten cards and a separate moderator',
        'ترکیب ثابت: رئیس مافیا، مذاکره‌کننده، مافیای ساده، پزشک، کارآگاه، تک‌تیرانداز، زره‌پوش، خبرنگار و دو شهروند ساده. در آغاز سه مافیا و هفت شهر داریم. گرداننده بازی نمی‌کند، رأی ندارد و در شمار زنده‌ها نیست.\nهر کارت فقط به صاحبش نشان داده شود. با تغییر تعدادها یا توانایی‌ها در سازنده، نسخه شخصی دیگری ساخته‌اید. مثال ۱۲نفره و دو تیر، ترکیب آماده یا فرمول افزایش تعداد این نسخه نیست.',
        'The fixed deck is Boss, Negotiator, ordinary Mafia, Doctor, Detective, Sniper, Armored, Reporter and two ordinary Town: three initial Mafia and seven Town. The nonplaying moderator has no vote and is excluded from living counts.\nShow each card only to its holder. A changed count or power in Builder creates a different custom version. The twelve-player/two-shot example is not another preset or a scaling formula for this definition.',
        ['MPN10-01', 'MPN10-11'],
      ),
      section(
        'before-deal',
        'پیش از تقسیم',
        'Announce the table procedure before dealing',
        'مدت صحبت، دفاع و وصیت و سهمیه چالش را پیش از تقسیم مشخص و اعلام کنید. علامت‌های خصوصی انتخاب، گذشتن و پاسخ مثبت یا منفی را روشن کنید. این نسخه زمان ثابت دیگری برای میز تعیین نمی‌کند.\nدفتر محرمانه برای سابقه دفاع، دو انتخاب خود پزشک، یک تیر تک‌تیرانداز، یک تلاش جذب، آغاز فعالیت خبرنگار و وضعیت زره روز و شب آماده کنید. نام نسخه زره را به جمع بگویید؛ نقش‌ها و انتخاب‌ها در همین دفتر خصوصی بمانند.',
        'Before dealing, set and announce speaking, defense and will durations and the challenge quota. Explain private signals for choice, pass and positive/negative answers. This version supplies no other fixed durations.\nPrepare a private ledger for defense history, two Doctor self-choices, one Sniper shot, one recruitment attempt, Reporter activation and day/night armor states. Announce the selected armor variant; keep roles and choices in the private ledger.',
        ['MPN10-03', 'MPN10-04', 'MPN10-05', 'MPN10-08', 'MPN10-10', 'MPN10-11'],
      ),
      section(
        'opening',
        'معارفه، شناسایی، سپس روز عادی',
        'Introduce, recognize Mafia, then start ordinary day',
        'ابتدا روز معارفه است؛ معرفی انجام می‌شود و رأی خروج یا قدرت شب نداریم. سپس فقط سه مافیای آغازین را با هم برای شناخت هم‌تیمی‌ها بیدار کنید. در شب شناسایی شلیک، نجات، استعلام یا جذب وجود ندارد و هیچ مصرفی ثبت نمی‌شود.\nهر بخش آغاز را در برنامه با داوری بدون تغییر وضعیت حل و خنثی اعلام کنید. پس از شناسایی، روز عادی آغاز می‌شود. ترتیب مرحله‌ها فقط همین است: روز معارفه، شناسایی، روز عادی، شب فعال و سپس تکرار روز و شب.',
        'Start with introduction day, without an exit ballot or night powers. Then wake only the three initial Mafia together to recognize their partners. Recognition night has no shot, save, inquiry or recruitment and spends no use.\nResolve each opening phase with a no-status-change ruling and a neutral announcement. Ordinary day follows recognition. The phase graph is introduction day, recognition, ordinary day, active night, then repeating day and night.',
        ['MPN10-02', 'MPN10-11'],
      ),
      section(
        'entry-vote',
        'صحبت و ورود به دفاع',
        'Discuss and count defense entry',
        'پس از صحبت و چالش، همه زنده‌ها می‌توانند چند نفر را تأیید کنند یا ممتنع باشند؛ خودرأی ممنوع است. با ۱۰ زنده، ۴ تأیید کافی است. در شمار دیگر، نصف زنده‌ها رو به پایین گرد می‌شود: با ۹ نفر ۴، با ۸ نفر ۴، با ۷ نفر ۳ و با ۶ نفر ۳.\nهمه کسانی که به حد برسند وارد دفاع‌اند، نه فقط نفر اول. حضور امروز هر مدافع را یک واحد به سابقه کل دفاع او اضافه کنید. بدون مدافع، روز بدون خروج تمام می‌شود. با مدافع، دفاع و رأی خروج را هر روز اجرا کنید؛ اختیاری‌بودن رأی یعنی حق ممتنع‌بودن فرد.',
        'After discussion and challenges, every living player may approve several candidates or abstain; self-voting is forbidden. With 10 living players, 4 approvals suffice. At other counts, round half the living count down: 9 needs 4, 8 needs 4, 7 needs 3 and 6 needs 3.\nEvery candidate reaching the threshold enters defense, not just the leading candidate. Add today to each defender’s cumulative appearances. With no defenders, end the day without an exit. With defenders, run defense and an exit ballot every ordinary day; optional participation means individual abstention.',
        ['MPN10-02'],
      ),
      section(
        'exit-vote',
        'رأی‌دهنده مجاز و حد خروج',
        'Determine exit voters and the threshold',
        'با یک مدافع، خودش رأی نمی‌دهد. با دقیقاً دو مدافع، هیچ‌کدام رأی نمی‌دهند. با بیش از دو مدافع، همه زنده‌ها از جمله مدافعان حق رأی دارند؛ خودرأی همیشه ممنوع است. هر فرد مجاز می‌تواند چند مدافع را تأیید کند یا ممتنع بماند.\nحد خروج نصف تعداد رأی‌دهندگان مجاز، گرد به بالاست. ممتنع‌ها مخرج را کم نمی‌کنند. نمونه: ۱۰ زنده و دو مدافع یعنی ۸ رأی‌دهنده و حد ۴؛ ۹ زنده و دو مدافع یعنی ۷ رأی‌دهنده و باز هم حد ۴. اگر هیچ‌کس به حد نرسید خروج نداریم؛ در غیر این صورت بیشترین رأیِ واجد حد را بررسی کنید.',
        'With one defender, exclude that player from voting. With exactly two, exclude both. With more than two, all living players including defenders may vote; self-voting is always forbidden. Each eligible voter may approve several defenders or abstain.\nThe exit threshold is half the eligible-voter count rounded up. Abstention does not reduce the denominator. Example: 10 living and two defenders means 8 voters and a threshold of 4; 9 living and two defenders means 7 voters and still 4. If nobody qualifies, there is no exit. Otherwise consider the highest qualifying vote total.',
        ['MPN10-02'],
      ),
      section(
        'ties',
        'تساوی با سابقه دفاع',
        'Use defense history for tied leaders',
        'فقط میان افراد دارای بیشترین رأیِ رسیده به حد، بیشترین سابقه دفاع را مقایسه کنید؛ امروز هم حساب می‌شود. بیشترین سابقه خروج را تعیین می‌کند. اگر هم رأی و هم بیشترین سابقه برابر ماند، کسی خارج نمی‌شود؛ نفر پایین‌تر جایگزین نمی‌شود.\nمثال: دو نفر هرکدام ۴ رأی دارند و سابقه‌شان با امروز ۳ و ۲ است؛ فرد با سابقه ۳ انتخاب خروج است. اگر هر دو سابقه ۳ داشتند، روز بی‌خروج بود. اگر فرد انتخاب‌شده زره روز سالم دارد، به‌جای خروج، قاعده زره روز بخش بعد اجرا می‌شود.',
        'Only among the highest qualifying vote leaders, compare cumulative defense appearances including today. The greatest history determines the selected exit. If the leading vote and greatest history remain tied, nobody exits and no lower candidate is substituted.\nExample: two candidates each have 4 approvals and histories of 3 and 2 including today; select the history-3 candidate. With histories of 3 and 3, end without an exit. If the selected player still has day armor, apply the day-armor rule instead of eliminating them.',
        ['MPN10-02', 'MPN10-05'],
      ),
      section(
        'night-start',
        'وضعیت ابتدای شب را ثابت نگه دارید',
        'Pin the start-of-night snapshot',
        'در ابتدای شب فعال، زنده‌ها و سهم پزشک را ثبت کنید. فقط زنده‌های همان آغاز انتخاب می‌کنند؛ مرگ خودشان در همان شب عمل را لغو نمی‌کند. مرگ همان‌شبِ پرسشگر یا هدف هم پاسخ خصوصی استعلام را لغو نمی‌کند. مرده شب‌های قبل عمل تازه ندارد.\nیک نوبت مشترک مافیا، سپس کارآگاه، خبرنگارِ فعال، تک‌تیرانداز و پزشک را فراخوانید. ترتیب فراخوان، مجوز حذف زودهنگام نیست. همه انتخاب‌ها و پاسخ‌ها را طبق تبدیل همان‌شب ثبت کنید؛ سپس حفاظت و تمام خروج‌ها را کامل کنید و در پایان برد را بررسی کنید. در هر شب عادی، سهم‌ها براساس ابتدای همان شب‌اند.',
        'At active-night start, record the living set and Doctor quota. Only players alive then choose; their same-night death does not cancel the action. A questioner’s or target’s same-night death also does not cancel a private inquiry result. Players dead before this night take no new actions.\nCall Mafia jointly, then Detective, active Reporter, Sniper and Doctor. Call order does not authorize an early removal. Collect all choices and private results using same-night conversion, then complete protection and every exit before checking victory. Recalculate quotas from the start of each later active night.',
        ['MPN10-03', 'MPN10-06', 'MPN10-08', 'MPN10-10', 'MPN10-S1'],
      ),
      section(
        'mafia-shot',
        'یک تیر مشترک و رئیس',
        'Use one joint Mafia shot',
        'مافیا هر شب فعال یک هدف زنده، حتی خود تیرانداز یا هم‌تیمی، انتخاب می‌کند یا شلیک نمی‌کند. رئیس تصمیم نهایی را می‌گیرد؛ پس از خروج او بازمانده‌ها توافق می‌کنند و بدون توافق تیر ثبت نمی‌شود. هر مافیا تیر جداگانه ندارد.\nرئیس برای کارآگاه همیشه منفی است. طبق حفاظت شبِ انتخاب‌شده از متن گرگینه، در این ترکیب نه شات عادی مافیا و نه تیر تک‌تیرانداز او را حذف نمی‌کند؛ خروجش با رأی است. انتخاب او به‌عنوان هدف مجاز است، اما شات بی‌اثر می‌ماند. تیر تک‌تیرانداز در این حالت خرج می‌شود و جریمه شهروندزدن نداریم. شب درخواست جذب، تیر مشترک نداریم، حتی اگر جذب شکست بخورد.',
        'Each active night Mafia choose one living target, including the shooter or a teammate, or pass. Boss has final authority; after Boss exits, survivors must agree or record no shot. There is no separate shot for every Mafia player.\nBoss is always Detective-negative. Under the night protection selected from Gorgine, neither the ordinary Mafia shot nor Sniper removes Boss in this deck; voting is the exit route. Selecting Boss is allowed, but the shot is ineffective. A Sniper shot is still spent without a Town-target penalty. A recruitment-request night has no joint shot, including on a failed request.',
        ['MPN10-07', 'MPN10-08', 'MPN10-S1', 'MPN10-S7'],
      ),
      section(
        'doctor',
        'پزشک و همه تیرهای همان شب',
        'Protect against all ordinary shots that night',
        'اگر ابتدای شب دست‌کم ۸ زنده داریم، پزشک حداکثر دو نفر متفاوت را نجات می‌دهد؛ با ۷ یا کمتر حداکثر یک نفر. کمتر از سقف یا گذشتن مجاز است. هدف هر زنده از هر تیم، حتی خود پزشک، می‌تواند باشد؛ تکرار در شب‌های بعد مجاز است.\nدو انتخاب خود در کل بازی داریم؛ انتخاب خود حتی بدون شلیک یکی را خرج می‌کند. نجات هر هدف همه تیرهای عادی مافیا و تک‌تیرانداز همان شب به او را می‌گیرد؛ مرگ پزشک اثر را باطل نمی‌کند. نجات، جریمه خروج تک‌تیرانداز برای شهروندزدن را نمی‌گیرد. ابتدا نجات را بسنجید، سپس در صورت نیاز سهم زره شب را مصرف کنید.',
        'With at least 8 living at night start, Doctor may protect up to two distinct players; with 7 or fewer, up to one. Fewer choices or passing is allowed. Any living player of either team, including Doctor, is eligible; later nights may repeat targets.\nThere are two self-choices for the whole game; selecting self spends one even without a shot. Each protected target survives every ordinary Mafia and Sniper shot at them that night; Doctor’s death does not cancel protection. It cannot prevent Sniper’s own exit for shooting Town. Check Doctor rescue before spending night armor.',
        ['MPN10-03', 'MPN10-05', 'MPN10-06'],
      ),
      section(
        'sniper',
        'یک تیر تک‌تیرانداز',
        'Track the one Sniper shot',
        'در همین ترکیب، تک‌تیرانداز فقط یک تیر کل بازی دارد. در شب فعال یک زنده غیر از خود را بزند یا بگذرد؛ گذشتن تیر خرج نمی‌کند. شلیک، تیر را خرج می‌کند حتی اگر پزشک هدف را نجات داده باشد یا هدف رئیس مصون باشد.\nاگر هدف در لحظه استعلام و شلیک پس از تبدیل همان‌شب مافیا باشد، جز رئیس با تیر نجات‌نیافته خارج می‌شود. اگر هدف شهر باشد، خود هدف از این تیر آسیب نمی‌بیند و تک‌تیرانداز خارج می‌شود؛ حتی نجات پزشکِ تک‌تیرانداز مانع این جریمه نیست. شهروند زره‌پوش هم از تیر اشتباه آسیب نمی‌بیند و سهم زره‌اش خرج نمی‌شود.',
        'This deck gives Sniper one shot for the whole game. On an active night choose one living nonself target or pass; passing spends nothing. Firing spends the shot even when Doctor saves the target or the target is immune Boss.\nClassify the target after that night’s conversion. An unprotected Mafia target other than Boss exits. If the target is Town, that target is not hit and Sniper exits instead; protecting Sniper cannot stop this penalty. A Town Armored target is likewise unharmed and spends no armor on the mistaken shot.',
        ['MPN10-04', 'MPN10-06', 'MPN10-08', 'MPN10-S1', 'MPN10-S2', 'MPN10-S4'],
      ),
      section(
        'detective',
        'پاسخ خصوصی کارآگاه',
        'Give Detective a private answer',
        'کارآگاه هر شب فعال حداکثر یک زنده غیر از خودش را می‌پرسد یا می‌گذرد؛ تکرار در شب بعد مجاز است. شهر منفی، مافیای ساده و مذاکره‌کننده مثبت و رئیس همیشه منفی‌اند. فردی که همان شب با موفقیت جذب شده هم مثبت است.\nپاسخ را فقط به پرسشگر بدهید. مرگ همان‌شب کارآگاه یا هدف، پاسخ را از بین نمی‌برد و پاسخ را عمومی نمی‌کند. شمار استعلام پیشینِ دان در کلاسیک را وارد این نسخه نکنید؛ رئیس این میز همیشه منفی است. نظر متفاوت گرگینه درباره جذب‌شده، قاعده انتخابی این میز را عوض نمی‌کند.',
        'Each active night Detective may query one living nonself player or pass; later nights may repeat the target. Town is negative, ordinary Mafia and Negotiator positive, Boss always negative. A player successfully recruited that same night is positive too.\nGive the answer only to the questioner. Same-night death of Detective or target does not erase it or make it public. Do not import Classic Don’s prior-inquiry counter; this Boss stays negative. Gorgine’s different answer for a recruit does not replace this selected table rule.',
        ['MPN10-06', 'MPN10-09', 'MPN10-S1', 'MPN10-S2'],
      ),
      section(
        'night-armor',
        once ? 'زره شب یک‌بار' : 'زره شب نامحدود',
        once ? 'Apply once-only night armor' : 'Apply unlimited night armor',
        (once
          ? 'این نسخه یک سهم مستقل زره شب دارد. اول نجات پزشک بررسی می‌شود؛ اگر هدف نجات یافته، سهم زره خرج نمی‌شود. فقط وقتی تیر عادی مافیای نجات‌نیافته به زره‌پوش برسد، سهم شب خرج و همان تیر بی‌اثر می‌شود. پس از تمام‌شدن سهم، تیر نجات‌نیافته شب بعد کشنده است. زره روز و امکان جذب صرفاً با این مصرف خصوصی از بین نمی‌روند.'
          : 'این نسخه تا پیش از شکستن زره روز یا جذب موفق، سهم شب نامحدود دارد. پس از بررسی نجات پزشک، تیر عادی مافیا زره‌پوش را نمی‌کشد و سهم محدودی مصرف نمی‌شود. چند شبِ جدا با شات مافیا، این حفاظت را به پایان نمی‌رسانند.') +
          '\nشات به زره‌پوش و مصرف شب فقط در دفتر گرداننده بماند؛ اطلاع اضافه‌ای به جمع یا خود فرد ندهید. تیر اشتباه تک‌تیرانداز به این شهروند، زره را مصرف نمی‌کند. با جذب موفق هیچ زرهی باقی نمی‌ماند؛ با شکستن علنی زره روز هم حفاظت شب تمام می‌شود.',
        (once
          ? 'This variant has one separate night-armor charge. Check Doctor first; a saved target spends no armor. Only an unsaved ordinary Mafia shot at Armored spends the charge and is stopped. After it is exhausted, an unsaved shot on a later night is fatal. This private use alone removes neither day armor nor recruitment eligibility.'
          : 'This variant has unlimited night protection until day armor breaks or recruitment succeeds. After checking Doctor rescue, the ordinary Mafia shot cannot kill Armored and spends no finite charge. Separate Mafia attacks on several nights do not exhaust this protection.') +
          '\nKeep night hits and consumption only in the moderator ledger; give no extra notice to the group or player. A mistaken Sniper shot at this Town player spends no armor. Successful recruitment removes all armor, and a public day break also ends night protection.',
        ['MPN10-05', 'MPN10-S4', 'MPN10-S5'],
      ),
      section(
        'day-armor',
        'زره روز پس از انتخاب خروج',
        'Apply day armor after selecting the exit',
        'صرفِ آمدن به دفاع زره را نمی‌شکند. نخست رأی و سابقه دفاع را کامل حساب کنید. اگر زره‌پوش با زره روز سالم انتخاب خروج شد، در بازی می‌ماند و زره روز می‌شکند؛ گرداننده نقش زره‌پوش او را علنی می‌گوید.\nهمان روز بدون خروج تمام می‌شود؛ رأی تازه یا انتخاب نفر بعدی نداریم. در داوری برنامه فقط نقش فعلی را به شهروند ساده عوض کنید؛ تیم شهر می‌ماند. در دفتر خصوصی، «زره روز علنی افتاده، غیرقابل جذب» را دائمی نگه دارید؛ نام فعلی شهروند ساده این ممنوعیت را پاک نمی‌کند. حفاظت شب هم از بین رفته است. سابقه دفاع امروز حفظ می‌شود. این اعلام نقش، استثنای زره روز است؛ افشای عادی سایر خروج‌ها فقط تیم است.',
        'Entering defense alone does not break armor. First finish the vote and history calculation. If Armored with intact day armor is selected to exit, they remain and day armor breaks; the moderator publicly names the Armored role.\nEnd that day without an exit, a new ballot or a substitute candidate. In the app ruling change only current role to ordinary Town; the team remains Town. Permanently retain “public day armor lost, not recruitable” in the private ledger; the current ordinary-Town label does not erase this prohibition. Night protection also ends. Keep today’s defense history. This role announcement is the day-armor exception; ordinary exits reveal only team.',
        ['MPN10-02', 'MPN10-05', 'MPN10-10', 'MPN10-11', 'MPN10-S5'],
      ),
      section(
        'recruitment-gate',
        'فعال‌شدن تنها تلاش جذب',
        'Unlock the single recruitment attempt',
        'تا زمانی که هیچ مافیایی خارج نشده، جذب فعال نیست؛ رسیدن به شب سوم یا بعدتر آن را باز نمی‌کند. پس از خروج دست‌کم یکی از سه مافیای آغازین، مذاکره‌کننده زنده با تلاش خرج‌نشده می‌تواند درخواست بدهد. تنها مافیای باقی‌مانده بودن او مانع نیست.\nتیم فقط یک تلاش در کل بازی دارد، موفق یا ناموفق. درخواست جذب جای تیر مشترک همان شب را می‌گیرد؛ شکست تیر را برنمی‌گرداند. تا وقتی درخواست ثبت نشده، گذشتن از جذب به‌معنای خرج‌کردن تلاش نیست. رئیس حاضر باید با درخواست موافق باشد. پس از خروج رئیس، انتخاب نهایی گیرنده جذب با مذاکره‌کننده است، حتی اگر مافیای ساده هم مانده باشد؛ دیگران مشورت می‌دهند و توافق همه شرط جذب نیست. توافق بازمانده‌ها همچنان فقط برای تیر عادی لازم است.',
        'Recruitment is locked while no Mafia has exited; reaching night three or later does not unlock it. After at least one of the three initial Mafia exits, a living Negotiator with an unused attempt may request it. Being the lone surviving Mafia is allowed.\nThe team has one attempt for the whole game, successful or failed. A request replaces that night’s joint shot; failure does not restore the shot. Passing without making a request does not spend the attempt. A present Boss must approve the request. After Boss exits, Negotiator has final recipient choice even when ordinary Mafia remains; others may advise, but recruitment does not require survivor agreement. The agreement rule still applies to the ordinary team shot.',
        ['MPN10-07', 'MPN10-08', 'MPN10-12', 'MPN10-S1', 'MPN10-S2', 'MPN10-S3'],
      ),
      section(
        'recruitment-protocol',
        'درخواست و نتیجه بدون نام',
        'Announce request and result without names',
        'قبل از قطعی‌کردن درخواست، انتخاب آشکارا مرده، خود مذاکره‌کننده یا هم‌تیمی شناخته‌شده را تصحیح کنید؛ این اصلاح، اجازه آزمودن پنهانی نقش هدف نیست. با ثبت درخواست معتبر، به همه بگویید جذب انجام می‌شود و تلاش را خرج‌شده ثبت کنید. پس از انتخاب گیرنده و بستن چشم مافیا، گرداننده روال بی‌صدای نوشتاری یا علامت خصوصی را اجرا می‌کند. شهروند ساده یا زره‌پوشی که زره روزش علنی نیفتاده، قابل جذب است؛ شهروند نقش‌دار و فرد با سابقه افتادن علنی زره روز جذب نمی‌شود.\nتبدیل موفق قطعی است و گیرنده حق رد ندارد. فقط گیرنده موفق خصوصی باخبر می‌شود؛ هدف ناموفق اطلاع خصوصی نمی‌گیرد. درخواست و سپس موفقیت یا شکست را عمومی اعلام کنید، اما نام هدف یا مذاکره‌کننده را نگویید. خبرنگار از همین درخواست، حتی ناموفق، فعال می‌شود.',
        'Before committing the request, correct an obviously dead recipient, Negotiator themself or a known teammate; this guard is not a way to probe a recipient’s hidden role. On a valid request, tell everyone recruitment is taking place and mark the attempt spent. After recipient selection and Mafia closing their eyes, use the moderator’s quiet written or private-signal procedure. Ordinary Town and Armored without public day-armor loss can be recruited; powered Town and anyone with recorded public day-armor loss cannot.\nSuccessful conversion is compulsory; the recipient cannot refuse. Privately notify only a successful recipient, with no private notice to a failed target. Publicly announce the request and then success or failure, without target or Negotiator names. Reporter activates from this request even if it fails.',
        ['MPN10-05', 'MPN10-08', 'MPN10-11', 'MPN10-12', 'MPN10-S1', 'MPN10-S2', 'MPN10-S3'],
      ),
      section(
        'conversion',
        'ثبت هم‌زمان نقش و تیم جذب‌شده',
        'Record both recruited role and team together',
        'جذب موفق همان شب، فرد را مافیای ساده می‌کند؛ زره یا توانایی قبلی نگه نمی‌دارد. کارآگاه و خبرنگار همان شب روی او مثبت می‌بینند و تیر نجات‌نیافته تک‌تیرانداز می‌تواند او را خارج کند. پزشک همچنان بیدار می‌شود و می‌تواند تیر را بگیرد.\nحین جمع‌آوری انتخاب‌ها، تبدیل و پاسخ‌ها را در دفتر خصوصی در نظر بگیرید. پس از تکمیل همه انتخاب‌ها، در یک داوری نهایی گزینه «نقش و تیم با هم» را به کار ببرید: ابتدا هر دو اثر «نقش فعلی: مافیای ساده» و «تیم فعلی: مافیا»، سپس همه تغییر وضعیت‌های همان شب را اضافه و مرحله را کامل کنید. فقط عوض‌کردن یکی کافی نیست؛ تبدیل و مرگ را به دو ثبت نیمه‌شب جدا نکنید. نقش آغازین و اطلاعات خصوصی قدیمی را پاک نکنید. فرد جذب‌شده زنده از شب بعد با تیم آشنا می‌شود؛ فردی که همان شب مرده، شب بعد بیدار نمی‌شود.',
        'A successful recruit becomes ordinary Mafia that same night and retains no prior armor or power. Detective and Reporter see positive that night, and an unsaved Sniper shot can eliminate the recruit. Doctor still wakes and may stop that shot.\nUse the private ledger for conversion and inquiry results while collecting choices. Once every choice is known, use “Change role and team together” in one final ruling: first current role ordinary Mafia and current team Mafia, then every same-night status change, and mark the phase complete. Changing only one is insufficient; do not split conversion and deaths into separate half-night saves. Preserve the historical initial role and prior private facts. A surviving recruit recognizes the team from the following night; a same-night victim does not wake later.',
        ['MPN10-05', 'MPN10-06', 'MPN10-08', 'MPN10-09', 'MPN10-11', 'MPN10-S1'],
      ),
      section(
        'reporter',
        'خبرنگار پس از درخواست',
        'Activate Reporter from the request night',
        'پیش از هر درخواست جذب، خبرنگار مانند شهروند ساده است و استعلام یا ردیابی ندارد. از شب درخواست، حتی شکست‌خورده، هر شب فعال حداکثر یک زنده غیر از خود را می‌پرسد یا می‌گذرد؛ تکرار در شب بعد مجاز است.\nپرسش فقط درباره جذب‌شدن است: جذب‌شده مثبت؛ مافیای آغازین، شهروند جذب‌نشده و هدف درخواست ناموفق منفی. این نتیجه «تیم فعلی» نیست. پاسخ خصوصی با مرگ همان‌شب پرسشگر یا هدف لغو نمی‌شود. عبارت متفاوت ردیابی در یک صفحه منبع، توانایی دیگری به این نسخه اضافه نمی‌کند.',
        'Before any recruitment request, Reporter is ordinary Town without inquiry or tracking. From the request night, including a failed request, each active night permits one living nonself target or pass; later nights may repeat the target.\nThe question is only whether the player was recruited: a recruit is positive; original Mafia, unrecruited Town and a failed recipient are negative. This is not a current-team test. Same-night death of questioner or target does not cancel the private result. A conflicting tracking sentence in one source adds no extra power to this table.',
        ['MPN10-06', 'MPN10-08', 'MPN10-09', 'MPN10-S1', 'MPN10-S2', 'MPN10-S6'],
      ),
      section(
        'endings-disclosure',
        'تمام اثرها، سپس برد و افشا',
        'Complete every effect before outcome and disclosure',
        'ابتدا تبدیل، نجات، زره و همه خروج‌های روز یا شب را کامل کنید؛ میان آن‌ها برد اعلام نکنید. اگر هر دو تیم صفر شدند، نتیجه مساوی است. در غیر این صورت، نبود مافیا برد شهر است؛ اگر مافیا حاضر و تعدادش برابر یا بیشتر از شهر باشد، مافیا می‌برد. اگر هیچ شرطی برقرار نیست بازی ادامه دارد.\nپس از خروج عادی فقط تیم فعلی فرد را اعلام کنید؛ نقش کامل، علت خصوصی شات، انتخاب و پاسخ استعلام را نگویید. کشته شب وصیت دارد با مدت اعلام‌شده پیش از تقسیم. اعلام علنی نقش در شکستن زره روز و اعلام بی‌نام درخواست و نتیجه جذب، استثناهای روشن همین نسخه‌اند.',
        'First complete conversion, rescue, armor and every day/night exit; do not declare victory midway. If both teams reach zero, the outcome is a draw. Otherwise no Mafia means Town victory; present Mafia equal to or more numerous than Town means Mafia victory. With no condition met, continue.\nAfter an ordinary exit announce only the player’s current team, not full role, private shot reason, choice or inquiry. Night victims receive the pre-deal will duration. Public role revelation on day-armor break and unnamed recruitment request/result announcements are this table’s explicit exceptions.',
        ['MPN10-05', 'MPN10-08', 'MPN10-10', 'MPN10-11'],
      ),
      section(
        'examples-armor',
        'مثال‌های نجات و زره',
        'Worked armor and rescue cases',
        (once
          ? 'مثال ۱: زره شب هنوز خرج نشده و پزشک هدفِ شات مافیا را نجات داده؛ هدف می‌ماند و سهم شب خرج نمی‌شود. در شب جدا، بدون نجات، اولین شات سهم شب را خرج می‌کند؛ زره روز و قابلیت جذب باقی‌اند. در شب بعدیِ بدون نجات، شات کشنده است.'
          : 'مثال ۱: زره روز سالم است و جذب رخ نداده؛ در دو شب جدا مافیا زره‌پوش را می‌زند و پزشک هیچ‌کدام را نجات نمی‌دهد. او در هر دو شب می‌ماند و حفاظت نامحدود ادامه دارد.') +
          '\nمثال ۲: فرد دارای زره روز، پس از رأی و حل سابقه، انتخاب خروج است. نقش زره‌پوش عمومی گفته می‌شود؛ همان فرد می‌ماند، روز بی‌خروج تمام می‌شود و نفر دوم جای او خارج نمی‌شود. شب بعد دیگر زره ندارد و جذب هم نمی‌شود.\nمثال ۳: با ۸ زنده در ابتدای شب، پزشک دو هدف متفاوت برمی‌گزیند. حتی اگر یک نفر همان شب بمیرد، سقف همین شب دو است؛ شب بعد با ۷ زنده سقف یک خواهد بود.',
        (once
          ? 'Case 1: night armor is unused and Doctor saves the Mafia-shot target. The target survives and spends no armor. On a separate unprotected night, the first shot spends night armor; day armor and recruitability remain. On another unprotected night the ordinary shot is fatal.'
          : 'Case 1: day armor is intact and recruitment has not occurred. Mafia attack Armored on two separate nights with no Doctor save. The player survives both and unlimited protection continues.') +
          '\nCase 2: after votes and history select a player with day armor, publicly announce Armored. They stay, the day ends without an exit, and no runner-up replaces them. Next night they have no armor and cannot be recruited.\nCase 3: with 8 living at night start Doctor selects two distinct targets. A same-night death does not lower that night’s quota; a later night starting with 7 allows one.',
        ['MPN10-02', 'MPN10-03', 'MPN10-05', 'MPN10-06'],
      ),
      section(
        'examples-shots',
        'مثال‌های تیر و مرگ هم‌زمان',
        'Worked shot and same-night death cases',
        'مثال ۴: تک‌تیرانداز به زره‌پوشِ هنوز شهر شلیک کرده و پزشک خود تک‌تیرانداز را نجات داده است. زره‌پوش از این تیر آسیبی نمی‌بیند و زره‌اش خرج نمی‌شود؛ تک‌تیرانداز با جریمه خارج و تیرش خرج می‌شود.\nمثال ۵: تک‌تیرانداز و تیم مافیا هر دو رئیس را هدف می‌گیرند؛ پزشک هم نجاتش نداده است. رئیس به‌خاطر حفاظت شبِ این نسخه می‌ماند؛ تیر تک‌تیرانداز خرج شده ولی جریمه شهروندزدن نداریم. مجازبودن انتخاب، مصونیت رئیس را لغو نمی‌کند.\nمثال ۶: مافیا تک‌تیرانداز را می‌زند و تک‌تیرانداز همان شب مافیای ساده را می‌زند؛ نجات نداریم. هر دو انتخاب معتبرند و هر دو خارج می‌شوند. با حذف نخستین نفر، عمل نفر دوم را لغو یا برد را زود اعلام نکنید.',
        'Case 4: Sniper targets still-Town Armored while Doctor protects Sniper. Armored is not hit and spends no armor; Sniper exits from the penalty and spends the shot.\nCase 5: both Sniper and Mafia target Boss without Doctor rescue. Boss survives through this version’s night immunity; the Sniper shot is spent without a Town penalty. Permission to select the target does not cancel the protection.\nCase 6: Mafia shoot Sniper and Sniper shoots ordinary Mafia that same night, with no saves. Both starting-night actions count and both players exit. The first removal neither cancels the second action nor triggers an early victory check.',
        ['MPN10-03', 'MPN10-04', 'MPN10-06', 'MPN10-07', 'MPN10-10', 'MPN10-S1', 'MPN10-S4', 'MPN10-S7'],
      ),
      section(
        'examples-recruitment',
        'مثال‌های جذب و پاسخ خصوصی',
        'Worked recruitment and private-result cases',
        'مثال ۷: رئیس قبلاً خارج شده و تلاش سالم است. مافیای ساده فرد دیگری را پیشنهاد می‌دهد، اما مذاکره‌کننده پزشک را هدف نهایی می‌گذارد؛ این انتخاب برای جذب نیاز به توافق ندارد. جذب شکست می‌خورد؛ تلاش خرج شده، تیر مشترک نداریم و خبرنگار از همین شب فعال است. پرسیدن همان هدف ناموفق پاسخ منفی دارد.\nمثال ۸: شهروند ساده با موفقیت جذب می‌شود و کارآگاه و خبرنگار همان شب او را می‌پرسند؛ هر دو مثبت‌اند. تک‌تیرانداز هم او را می‌زند و پزشک نجاتش می‌دهد؛ جذب باقی است و او زنده، مافیای ساده و از شب بعد هم‌تیمی‌ها را می‌شناسد.\nمثال ۹: در حالت یک‌بار، زره شب خصوصی قبلاً خرج شده ولی زره روز سالم است؛ جذب او موفق است. همان شب هیچ زرهی نگه نمی‌دارد؛ تیر نجات‌نیافته تک‌تیرانداز می‌تواند او را خارج کند. مرگ همان‌شب، پاسخ مثبتِ ثبت‌شده کارآگاه یا خبرنگار را لغو نمی‌کند.',
        'Case 7: Boss has exited and the attempt is unused. Ordinary Mafia suggests someone else, but Negotiator makes Doctor the final recipient; this recruitment choice needs no agreement. Recruitment fails; the attempt is spent, the joint shot is absent and Reporter activates that night. Querying the failed recipient gives negative.\nCase 8: ordinary Town is successfully recruited and Detective and Reporter both query that player that night; both are positive. Sniper also fires and Doctor saves the recruit. Conversion remains; the surviving ordinary Mafia recognizes teammates from the following night.\nCase 9: in once-only mode the private night charge was spent but day armor is intact, so recruitment succeeds. The recruit retains no armor that night; an unsaved Sniper shot can kill them. Same-night death does not cancel a recorded positive Detective or Reporter answer.',
        ['MPN10-03', 'MPN10-05', 'MPN10-06', 'MPN10-08', 'MPN10-09', 'MPN10-12', 'MPN10-S1', 'MPN10-S2'],
      ),
      section(
        'examples-outcomes',
        'مثال‌های رأی و پایان کامل مرحله',
        'Worked ballot and completed-phase endings',
        'مثال ۱۰: ۱۰ زنده و دقیقاً دو مدافع داریم؛ آن دو رأی نمی‌دهند و حد خروج ۴ از ۸ مجاز است، حتی اگر بعضی ممتنع باشند. هر دو ۴ می‌آورند و سابقه با امروز ۳ و ۲ است؛ فرد با سابقه ۳ انتخاب خروج است. با سابقه مساوی، خروج نداریم و نفر کم‌رأی‌تر جایگزین نمی‌شود.\nمثال ۱۱: شب با سه مافیا و چهار شهر آغاز شده؛ شات مافیا یک شهر را می‌کشد و تک‌تیرانداز با هدف‌گرفتن شهروند دیگری خودش خارج می‌شود. پس از هر دو خروج، سه مافیا و دو شهر می‌ماند و مافیا می‌برد. اگر در ثبت استثنایی هر دو تیم صفر باشند، قاعده پایان نتیجه مساوی می‌دهد؛ شروع شب عادی با یک مافیا و یک شهر مثال معتبر این میز نیست، چون برابری قبلاً بازی را تمام کرده است. این مثال‌ها محاسبه راهنما هستند، نه اجرای خودکار برنامه.',
        'Case 10: 10 living players and exactly two defenders leave 8 eligible voters and a threshold of 4, even with abstentions. Both receive 4 and histories including today are 3 and 2; select the history-3 candidate. Equal histories instead mean no exit, with no lower candidate substituted.\nCase 11: a night starts with three Mafia and four Town. The Mafia shot kills one Town player while Sniper shoots another Town player and exits from the penalty. After both exits, three Mafia and two Town remain, so Mafia wins. An exceptional recorded state with both teams zero uses the draw rule; starting an ordinary night at one Mafia and one Town is not a reachable example because parity already ended play. These are guide calculations, not automatic app execution.',
        ['MPN10-02', 'MPN10-10', 'MPN10-11'],
      ),
      section(
        'record-and-recover',
        'ثبت خصوصی، اصلاح و ادامه بازی',
        'Record privately and preserve the pinned game',
        'رأی‌های چندتأییدی را فیزیکی یا در جدول خصوصی بشمارید. فرم تک‌هدف برنامه معادل آن نیست. دفتر شب باید شمار ابتدای شب، انتخاب‌ها، مصرف‌ها، نتیجه خصوصی و تغییر نقش و تیم را داشته باشد؛ اطلاعات محرمانه را در اعلان عمومی ننویسید.\nبرای نتیجه نهایی شب، «نقش و تیم با هم» در جذب و سپس تمام خروج‌های همان شب را در یک داوری بیاورید و مرحله را کامل کنید. شکستن زره روز فقط تغییر نقش به شهروند ساده و حفظ دائمی نشان غیرقابل جذب در دفتر است. اعلان مجاز و پایان صریح بازی پس از نتیجه کامل‌اند. پس از افشا، اصلاح دلیل‌دار انجام دهید؛ Undo دانسته‌های دیده‌شده را پاک نمی‌کند. راهنما و نسخه زره همراه بازی و Backup می‌مانند. پیش از سپردن گوشی صفحه خصوصی را بپوشانید؛ Backup هم اطلاعات محرمانه دارد.',
        'Count multiple-approval votes physically or in a private table; the app’s one-target form is not equivalent. The night ledger needs the starting count, choices, charges, private results and role/team changes. Keep these facts out of public announcements.\nIn one final night ruling, use “Change role and team together” for recruitment, then every same-night exit, and mark the phase complete. Day-armor loss needs only the ordinary-Town role change and the permanent nonrecruitable ledger marker. Announce the permitted result and explicit outcome only after completion. After disclosure use a reasoned correction; Undo cannot erase what was seen. The guide and armor variant remain pinned with the game and Backup. Cover private screens before handing over the device; Backup also contains private information.',
        ['MPN10-02', 'MPN10-05', 'MPN10-06', 'MPN10-08', 'MPN10-10', 'MPN10-11'],
      ),
    ],
  };
}

const role = (
  id: string,
  fa: string,
  en: string,
  teamId: string,
  iconId: string,
  copies: number,
  faDescription: string,
  enDescription: string,
  ruleRefs: readonly string[],
): RoleDefinition => ({
  id,
  name: { fa, en },
  description: { fa: faDescription, en: enDescription },
  teamId,
  iconId,
  minCopies: copies,
  maxCopies: copies,
  requiresRoleIds: [],
  excludesRoleIds: [],
  abilities: [],
  ruleRefs,
});

function makeNegotiation10(mode: ArmorMode): ScenarioDefinition {
  const once = mode === 'once';
  return {
    schemaVersion: 1,
    engineContract: '1.0.0',
    id: once ? 'mafia-play-negotiation10-once' : 'mafia-play-negotiation10-unlimited',
    familyId: 'mafia-play-negotiation10',
    version: '1.0.0',
    name: {
      fa: once ? 'مذاکره ۱۰نفره؛ زره شب یک‌بار' : 'مذاکره ۱۰نفره؛ زره شب نامحدود',
      en: once ? 'Negotiation10: once-only night armor' : 'Negotiation10: unlimited night armor',
    },
    description: {
      fa:
        'ده بازیکن و یک گرداننده جدا؛ سه مافیا و هفت شهر. جذب، نجات، تیر، استعلام و رأی با دفتر خصوصی و داوری دستی همین راهنما انجام می‌شوند. ' +
        (once
          ? 'زره شب یک‌بار است و نجات پزشک پیش از مصرف آن بررسی می‌شود.'
          : 'زره شب تا شکستن زره روز یا جذب موفق نامحدود است.'),
      en:
        'Ten players plus a nonplaying moderator, with three Mafia and seven Town. Use the private ledger and this guide for manual recruitment, saves, shots, inquiries and ballots. ' +
        (once
          ? 'Night armor has one charge, with Doctor rescue checked before consumption.'
          : 'Night armor is unlimited until day armor breaks or recruitment succeeds.'),
    },
    requiredCapabilities: ['setup.v1', 'allocation.v1', 'phase-graph.v1', 'manual-ruling.v1', 'predicate.v1'],
    execution: 'manual',
    teams: [
      { id: 'mafia', name: { fa: 'مافیا', en: 'Mafia' }, symbol: 'moon' },
      { id: 'town', name: { fa: 'شهر', en: 'Town' }, symbol: 'shield' },
    ],
    roles: [
      role(
        'boss',
        'رئیس مافیا',
        'Mafia Boss',
        'mafia',
        'boss',
        1,
        'تصمیم نهایی یک تیر مشترک با توست: یک زنده حتی خود یا هم‌تیمی، یا گذشتن. درخواست جذب با موافقت تو جای تیر آن شب را می‌گیرد؛ پس از خروج تو، انتخاب نهایی گیرنده با مذاکره‌کننده است. کارآگاه همیشه تو را منفی می‌بیند. در این ترکیب شات عادی مافیا و تیر تک‌تیرانداز روی تو بی‌اثرند؛ خروجت با رأی است. پس از خروج فقط تیمت گفته می‌شود.',
        'You decide the one joint shot at any living player, including self or a teammate, or pass. An approved recruitment request replaces that night’s shot; after you exit, Negotiator has final recipient choice. Detective always sees you negative. Neither the ordinary Mafia shot nor Sniper removes you in this deck; voting is your exit route. An ordinary exit reveals only your team.',
        ['MPN10-07', 'MPN10-08', 'MPN10-10', 'MPN10-12', 'MPN10-S1', 'MPN10-S7'],
      ),
      role(
        'negotiator',
        'مذاکره‌کننده',
        'Negotiator',
        'mafia',
        'negotiator',
        1,
        'پس از خروج دست‌کم یک مافیا، حتی وقتی تنها مانده‌ای، یک تلاش جذب برای کل تیم دارید. درخواست با رضایت رئیس حاضر و به‌جای تیر مشترک است؛ شکست هم تلاش و تیر آن شب را برنمی‌گرداند. پس از خروج رئیس، انتخاب نهایی گیرنده با خودت است، حتی با حضور مافیای ساده؛ دیگران مشورت می‌دهند و توافق همه لازم نیست. شهروند ساده و زره‌پوشِ بدون افتادن علنی زره روز قابل جذب‌اند. جذب موفق همان شب قطعی به مافیای ساده است؛ شناسایی تیم از شب بعد. انتخاب و نامت عمومی نشود.',
        'After at least one Mafia exits, even when alone, the team has one recruitment attempt. A present Boss must approve; a request replaces the joint shot and failure restores neither attempt nor shot. After Boss exits, you have final recipient choice even when ordinary Mafia remains; others may advise, without requiring agreement. Ordinary Town and Armored without public day-armor loss are recruitable. Success is compulsory ordinary-Mafia conversion that night, with team recognition from the following night. Keep your name and target private.',
        ['MPN10-05', 'MPN10-08', 'MPN10-12', 'MPN10-S1', 'MPN10-S2', 'MPN10-S3'],
      ),
      role(
        'mafia',
        'مافیای ساده',
        'Ordinary Mafia',
        'mafia',
        'mafia',
        1,
        'شب با تیم بیدار شو و برای تنها تیر مشترک پیشنهاد بده؛ تصمیم با رئیس است. پس از رئیس، بازمانده‌ها برای تیر عادی باید توافق کنند و بدون توافق شاتی نداریم. برای گیرنده جذب می‌توانی مشورت بدهی، اما پس از خروج رئیس انتخاب نهایی با مذاکره‌کننده است و به توافق تو نیاز ندارد. تیر جدا یا قدرت جذب نداری. اگر با جذب این نقش را گرفتی، از همان شب مافیا هستی و زره یا قدرت پیشین نداری؛ تیم را از شب بعد می‌شناسی. کارآگاه مثبت و خبرنگار فقط در صورت جذب مثبت می‌بیند.',
        'Wake with the team and suggest the one joint shot; Boss decides. After Boss exits, survivors must agree on an ordinary shot or take none. You may advise on a recruitment recipient, but after Boss exits Negotiator decides without needing your agreement. You have no separate shot or recruitment power. If recruited into this role, you are Mafia that night without prior armor or powers and recognize the team from the following night. Detective sees positive; Reporter sees positive only for a recruit.',
        ['MPN10-07', 'MPN10-08', 'MPN10-09', 'MPN10-12', 'MPN10-S1'],
      ),
      role(
        'doctor',
        'پزشک',
        'Doctor',
        'town',
        'doctor',
        1,
        'با دست‌کم ۸ زنده در ابتدای شب، حداکثر دو زنده متفاوت؛ با ۷ یا کمتر، حداکثر یک زنده در مجموع را نجات بده یا بگذر. هدف می‌تواند از هر تیم باشد. دو انتخاب خود در کل بازی داری که حتی بدون تیر خرج می‌شوند؛ تکرار هدف در شب بعد مجاز است. نجات همه تیرهای عادی همان شب به هدف را می‌گیرد، با مرگ همان‌شب تو باطل نمی‌شود و پیش از زره حساب می‌شود. جریمه شهروندزدن تک‌تیرانداز را نمی‌گیرد.',
        'At night start, 8 or more living allows up to two distinct living targets; 7 or fewer allows one. Choose any team or pass. Two self-choices are available for the whole game and spend even without a shot; later nights may repeat targets. Rescue stops every ordinary shot to each target that night, survives your same-night death and precedes armor. It does not stop Sniper’s Town-target penalty.',
        ['MPN10-03', 'MPN10-05', 'MPN10-06'],
      ),
      role(
        'detective',
        'کارآگاه',
        'Detective',
        'town',
        'detective',
        1,
        'هر شب فعال یک زنده غیر از خود را استعلام کن یا بگذر؛ تکرار شب بعد مجاز است. شهر منفی، مافیای ساده و مذاکره‌کننده مثبت، رئیس همیشه منفی و جذب‌شده همان شب مثبت است. پاسخ فقط برای توست، حتی با مرگ همان‌شب تو یا هدف. شناسایی آغاز بازی استعلام ندارد.',
        'Each active night query one living nonself player or pass; repeats on later nights are allowed. Town is negative, ordinary Mafia and Negotiator positive, Boss always negative and a same-night recruit positive. Receive the answer privately even if you or the target dies that night. Opening recognition has no inquiry.',
        ['MPN10-02', 'MPN10-06', 'MPN10-09', 'MPN10-S1'],
      ),
      role(
        'sniper',
        'تک‌تیرانداز',
        'Sniper',
        'town',
        'sniper',
        1,
        'یک تیر برای کل بازی داری. یک زنده غیر از خود را بزن یا بگذر؛ شلیک حتی با نجات هدف یا مصونیت رئیس تیر را خرج می‌کند. مافیای غیررئیس با تیر نجات‌نیافته خارج می‌شود. با زدن شهر، هدف از این تیر آسیب نمی‌بیند و خودت خارج می‌شوی؛ نجات خودت مانع این جریمه نیست. جذب‌شده همان شب مافیاست. مرگ همان‌شب تو شلیک انتخاب‌شده را لغو نمی‌کند.',
        'You have one shot for the game. Shoot one living nonself player or pass; firing spends it despite a save or Boss immunity. Unsaved non-Boss Mafia exits. Shooting Town does not hit the target and instead removes you; your own Doctor protection cannot stop that penalty. A same-night recruit is Mafia. Your same-night death does not cancel the chosen shot.',
        ['MPN10-04', 'MPN10-06', 'MPN10-08', 'MPN10-S1', 'MPN10-S2', 'MPN10-S4'],
      ),
      role(
        'armored',
        'زره‌پوش',
        'Armored',
        'town',
        'armored',
        1,
        (once
          ? 'یک سهم زره شب داری؛ نجات پزشک پیش از آن حساب می‌شود و فقط شات مافیای نجات‌نیافته سهم را خرج می‌کند. مصرف خصوصی شب، زره روز یا قابلیت جذب را از بین نمی‌برد.'
          : 'تا شکستن زره روز یا جذب موفق، از شات عادی مافیا در شب مصون هستی؛ حفاظت شب نامحدود است.') +
          ' نخستین انتخاب خروج با رأی را به‌جای خروج با شکستن زره روز می‌گذرانی؛ نقش تو علنی و روز بی‌خروج تمام می‌شود. پس از آن شهروند ساده، بی‌زره و غیرقابل جذب هستی. جذب موفق هم همه زره را حذف می‌کند و مافیای ساده می‌شوی. مصرف شب را فقط گرداننده می‌داند.',
        (once
          ? 'You have one night-armor charge. Doctor rescue is checked first; only an unsaved Mafia shot spends it. Private night use removes neither day armor nor recruitability.'
          : 'Until day armor breaks or recruitment succeeds, unlimited night armor protects you from the ordinary Mafia shot.') +
          ' Your first selected vote exit instead breaks day armor, publicly reveals your role and ends that day without an exit. You then become ordinary Town without armor or recruitability. Successful recruitment also removes all armor and makes you ordinary Mafia. Only the moderator learns night consumption.',
        ['MPN10-05', 'MPN10-08', 'MPN10-S4', 'MPN10-S5'],
      ),
      role(
        'reporter',
        'خبرنگار',
        'Reporter',
        'town',
        'journalist',
        1,
        'پیش از نخستین درخواست جذب، شهروند ساده و بدون ردیابی هستی. از شب درخواست، حتی ناموفق، هر شب یک زنده غیر از خود را بپرس یا بگذر؛ تکرار شب بعد مجاز است. فقط جذب‌شده مثبت است؛ مافیای آغازین، شهروند جذب‌نشده و هدف ناموفق منفی‌اند. پاسخ خصوصی است و با مرگ همان‌شب تو یا هدف لغو نمی‌شود.',
        'Before the first recruitment request you are ordinary Town without tracking. From the request night, even on failure, query one living nonself player or pass each night; repeats on later nights are allowed. Only a recruit is positive; original Mafia, unrecruited Town and a failed recipient are negative. The result is private and survives your or the target’s same-night death.',
        ['MPN10-06', 'MPN10-08', 'MPN10-09', 'MPN10-S1', 'MPN10-S2', 'MPN10-S6'],
      ),
      role(
        'citizen',
        'شهروند ساده',
        'Ordinary Town',
        'town',
        'citizen',
        2,
        'قدرت شب نداری. با صحبت و رأی‌های چندتأییدی به شهر کمک کن؛ خودرأی ممنوع و ممتنع‌بودن مجاز است. ممکن است با جذب موفق همان شب به مافیای ساده تبدیل شوی؛ حق رد ندارد و خصوصی به تو خبر داده می‌شود. در این صورت تیم و نقش فعلی‌ات عوض می‌شود، گذشته پاک نمی‌شود و از شب بعد با تیم بیدار می‌شوی. خروج عادی فقط تیم فعلی را آشکار می‌کند.',
        'You have no night power. Help Town through discussion and multiple-approval ballots; no self-votes and abstention is allowed. Successful recruitment may make you ordinary Mafia that night, without a right to refuse; only you receive the private notification. Your current role and team change, history remains and you wake with the team from the following night. Ordinary exits reveal only current team.',
        ['MPN10-02', 'MPN10-08', 'MPN10-10', 'MPN10-11'],
      ),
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
          { to: 'recognition', when: { op: 'literal', value: true }, ruleRefs: ['MPN10-02', 'MPN10-11'] },
        ],
      },
      {
        id: 'recognition',
        name: { fa: 'شب شناسایی مافیا', en: 'Mafia recognition night' },
        publicLabel: { fa: 'شب شناسایی', en: 'Recognition night' },
        kind: 'intro',
        wakeOrder: ['boss', 'negotiator', 'mafia'],
        collectionOrder: [],
        resolution: 'manual',
        effectOrder: [],
        requiresAnnouncement: true,
        transitions: [
          { to: 'day', when: { op: 'literal', value: true }, ruleRefs: ['MPN10-02', 'MPN10-11'] },
        ],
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
          {
            to: 'night',
            when: { op: 'literal', value: true },
            ruleRefs: ['MPN10-02', 'MPN10-05', 'MPN10-10', 'MPN10-11'],
          },
        ],
      },
      {
        id: 'night',
        name: { fa: 'شب؛ مافیا و نقش‌های شهر', en: 'Night; Mafia and Town roles' },
        publicLabel: { fa: 'شب', en: 'Night' },
        kind: 'night',
        wakeOrder: ['boss', 'negotiator', 'mafia', 'detective', 'reporter', 'sniper', 'doctor'],
        collectionOrder: [],
        resolution: 'manual',
        effectOrder: [],
        requiresAnnouncement: true,
        transitions: [
          {
            to: 'day',
            when: { op: 'literal', value: true },
            ruleRefs: ['MPN10-03', 'MPN10-05', 'MPN10-06', 'MPN10-08', 'MPN10-10', 'MPN10-11'],
          },
        ],
      },
    ],
    initialPhaseId: 'intro-day',
    presets: [
      {
        id: 'negotiation10',
        name: { fa: '۱۰ بازیکن و یک گرداننده', en: '10 players plus a moderator' },
        playerCount: 10,
        roles: [
          { roleId: 'boss', count: 1 },
          { roleId: 'negotiator', count: 1 },
          { roleId: 'mafia', count: 1 },
          { roleId: 'doctor', count: 1 },
          { roleId: 'detective', count: 1 },
          { roleId: 'sniper', count: 1 },
          { roleId: 'armored', count: 1 },
          { roleId: 'reporter', count: 1 },
          { roleId: 'citizen', count: 2 },
        ],
      },
    ],
    winRules: [],
    provenance: {
      kind: 'adaptation',
      declaredRulesStatus: 'guide',
      sources: mafiaPlayNegotiation10Sources,
      unresolved: [],
    },
    guide: makeNegotiation10Guide(mode),
  };
}

export const mafiaPlayNegotiation10Once = makeNegotiation10('once');
export const mafiaPlayNegotiation10Unlimited = makeNegotiation10('unlimited');
export const mafiaPlayNegotiation10OnceGuide = mafiaPlayNegotiation10Once.guide!;
export const mafiaPlayNegotiation10UnlimitedGuide = mafiaPlayNegotiation10Unlimited.guide!;
