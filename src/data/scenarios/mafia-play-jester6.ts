import type { RuleSource, ScenarioDefinition, ScenarioGuideV1 } from '../../domain/types';

export const mafiaPlayJester6Sources: readonly RuleSource[] = [
  {
    id: 'MPJ-01',
    title: 'RoundGangs: six-player Jester scenario',
    url: 'https://roundgangs.com/fa/games/mafia/scenarios/jester/',
    locator:
      'Historical body read on 2026-12-01 and cached text reread on 2026-12-02: fixed six-card deck, blind day, two ordinary speaking rounds without challenges, defense-entry counts and reveal after each exit. Night list is approximate; target and cover are named without a procedure',
    accessedAt: null,
  },
  {
    id: 'MPJ-02',
    title: 'RoundGangs: Jester role',
    url: 'https://roundgangs.com/fa/games/mafia/roles/jester/',
    locator:
      'Historical body read on 2026-12-01 and cached text reread on 2026-12-02: two nonconsecutive night smiles, night immunity and immediate solo victory only on the following day vote exit. The source living-Jester parity restriction is replaced by the explicit owner table condition MPJ-07',
    accessedAt: null,
  },
  {
    id: 'MPJ-03',
    title: 'RoundGangs: general Doctor description',
    url: 'https://roundgangs.com/fa/games/mafia/roles/doctor/',
    locator:
      'Cached opening paragraph reread on 2026-12-02: one protected player against that night’s Mafia shot. Self-save and multi-target permissions vary by scenario; this general page does not establish a Jester self-save quota',
    accessedAt: null,
  },
  {
    id: 'MPJ-04',
    title: 'Mafia Play: owner-selected Jester ballots',
    url: null,
    locator:
      'docs/mafia-play-jester6-rules.md#approved-table-rules; owner decisions on 2026-12-02: multiple entry endorsements without self-vote; one final vote or abstention per living player; ceil(N/2) of all living, highest qualifying unique target, ties or no qualifying target give no exit',
    accessedAt: null,
  },
  {
    id: 'MPJ-05',
    title: 'Mafia Play: optional target and support speeches',
    url: null,
    locator:
      'docs/mafia-play-jester6-rules.md#approved-table-rules; owner decisions on 2026-12-02: each defender may independently omit either speaker; distinct living other players if both selected; other defenders and repeats across defenses allowed; target, support, defender order; decline skips the slot; no special vote rights; times agreed before dealing',
    accessedAt: null,
  },
  {
    id: 'MPJ-06',
    title: 'Mafia Play: Doctor quota and private night record',
    url: null,
    locator:
      'docs/mafia-play-jester6-rules.md#approved-table-rules; owner decisions on 2026-12-02: one save per night, two total self-saves, repeated other targets, self-choice spends one use even without a shot; Don then Jester then Doctor, all choices before dawn',
    accessedAt: null,
  },
  {
    id: 'MPJ-07',
    title: 'Mafia Play: owner-selected endings',
    url: null,
    locator:
      'docs/mafia-play-jester6-rules.md#approved-table-rules; owner decisions on 2026-12-02: qualified Jester vote exit has solo priority, all Mafia out gives Town victory, Mafia equality counts living Town plus living Jester, and Mafia present with no Town wins. No generic greater-than-or-equal predicate or source parity-blocking claim',
    accessedAt: null,
  },
  {
    id: 'MPJ-08',
    title: 'Mafia Play: manual application and fixed composition',
    url: null,
    locator:
      'docs/mafia-play-jester6-rules.md#manual-application; nonplaying moderator, private manual charge ledger, fixed six-card profile, explicit result and disclosure, pinned guide and Custom review. These are application instructions, not publisher certification',
    accessedAt: null,
  },
  {
    id: 'MPJ-09',
    title: 'Mafia Play: two separately chosen Jester variants',
    url: null,
    locator:
      'docs/mafia-play-jester6-rules.md#two-pinned-variants; owner choice on 2026-12-02: select before dealing either two nonconsecutive night activations valid only for the immediately following day vote, or solo victory on every day vote exit including blind day one, with no Jester night action. Both retain night immunity. Don may shoot any living player including self or pass; Doctor may save any living player or pass; all starting-night living actors choose before deaths; every exit reveals the full role',
    accessedAt: null,
  },
];

type JesterVariant = 'night' | 'any-vote';

function makeJester6Guide(variant: JesterVariant): ScenarioGuideV1 {
  const nightActivation = variant === 'night';
  return {
    version: 1,
    title: {
      fa: nightActivation ? 'جوکر ۶ نفره: فعال‌سازی شب' : 'جوکر ۶ نفره: هر حذف با رأی',
      en: nightActivation ? 'Jester for six: night activation' : 'Jester for six: every vote exit',
    },
    sections: [
      {
        id: 'scope',
        title: { fa: 'این نسخه را پیش از بازی انتخاب کنید', en: 'Choose this exact profile' },
        body: {
          fa: nightActivation
            ? 'این نسخه فعال‌سازی شب، یکی از دو انتخاب میز مافیابازی با الهام از دلقک شش‌نفره RoundGangs است. پیش از تقسیم همین نسخه را انتخاب کنید: دلقک فقط با فعال‌سازی شب و خروج با رأی روز بلافاصله بعدش برنده می‌شود. ترکیب، روز کور، دو دور صحبت بدون چالش، نصاب ورود به دفاع و لبخند از شرح آن پروفایل گرفته شده‌اند. رأی خروج، پزشک، گفت‌وگوی دفاع و برابری زیر انتخاب‌های همین میز هستند، نه قانون رسمی ناشر.\nگرداننده توانایی‌های شرح‌داده‌شده روی کارت و راهنما را اجرا و انتخاب‌های شب، مصرف‌ها، رأی و نتیجه را دستی ثبت می‌کند.'
            : 'این نسخه هر حذف با رأی، یکی از دو انتخاب میز مافیابازی با الهام از دلقک شش‌نفره RoundGangs است. پیش از تقسیم همین نسخه را انتخاب کنید: هر خروج معتبر دلقک با رأی روز، حتی روز کور اول، برد انفرادی فوری است. فعال‌سازی، لبخند، سهمیه یا بیداری شب دلقک در این نسخه وجود ندارد. این تغییر و رأی خروج، پزشک، گفت‌وگوی دفاع و برابری زیر، انتخاب‌های همین میز هستند، نه قانون رسمی ناشر.\nگرداننده توانایی‌های شرح‌داده‌شده روی کارت و راهنما را اجرا و انتخاب‌های شب، مصرف پزشک، رأی و نتیجه را دستی ثبت می‌کند.',
          en: nightActivation
            ? 'This night-activation variant is one of two Mafia Play table choices based on RoundGangs Jester for six. Select it before dealing: Jester wins only after a night activation followed by a vote exit on the immediately next day. The deck, blind day, two speaking rounds without challenges, entry counts and smile come from that profile. The exit ballot, Doctor quota, defense speeches and equality below are table choices, not official publisher rules.\nThe moderator follows the role cards and guide, performs the abilities and manually records night choices, uses, votes and outcomes.'
            : 'This every-vote-exit variant is one of two Mafia Play table choices based on RoundGangs Jester for six. Select it before dealing: every valid Jester day-vote exit, including blind day one, gives an immediate solo win. Jester has no night activation, smile quota or night wake in this variant. This change and the exit ballot, Doctor quota, defense speeches and equality below are table choices, not official publisher rules.\nThe moderator follows the role cards and guide, performs the abilities and manually records night choices, Doctor uses, votes and outcomes.',
        },
        ruleRefs: ['MPJ-01', 'MPJ-02', 'MPJ-04', 'MPJ-05', 'MPJ-06', 'MPJ-07', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'deck',
        title: { fa: 'شش کارت و یک گرداننده جدا', en: 'Six cards and a separate moderator' },
        body: {
          fa: 'دقیقا شش بازیکن کارت می‌گیرند: یک دان، یک پزشک، سه شهروند ساده و یک دلقک. دان تنها عضو مافیاست؛ پزشک و سه شهروند تیم شهر هستند؛ دلقک فقط برای خودش بازی می‌کند. یک نفر دیگر گرداننده است و کارت، رأی یا جایگاه در شمار تیم‌ها ندارد.\nترکیب آماده همین شش کارت را نگه می‌دارد. کارت افزوده، دان دوم، تغییر تعداد شهروند یا دلقک دوم، نسخه دیگری می‌سازد و به بازبینی قواعد و پایان‌ها نیاز دارد؛ تغییر شخصی را استاندارد این پروفایل ننامید.',
          en: 'Deal exactly six players: one Don, one Doctor, three ordinary Town and one Jester. Don is the only Mafia member; Doctor and the three ordinary players form Town; Jester plays only for themself. A separate moderator has no player card, vote or faction-count position.\nThe Standard preset keeps exactly these six cards. An added card, second Don, changed Town count or second Jester requires another reviewed profile and ending rules. A Custom change is not this profile’s Standard deck.',
        },
        ruleRefs: ['MPJ-01', 'MPJ-08'],
      },
      {
        id: 'before-deal',
        title: { fa: 'آماده‌سازی و دفتر محرمانه', en: 'Prepare before revealing roles' },
        body: {
          fa:
            'پیش از تقسیم، نسخه انتخابی، ترتیب صندلی و مدت هر نوبت عادی، هدف، پوشش و دفاع خود فرد را با جمع روشن کنید. این زمان‌ها تنظیم میز هستند. نقش را فقط به صاحبش نشان دهید و دوباره بپوشانید. گرداننده بخش محرمانه برنامه را در اختیار بازیکن شرکت‌کننده نگذارد.\n' +
            (nightActivation
              ? 'دو خودنجات باقی‌مانده پزشک، دو لبخند باقی‌مانده دلقک، شماره شب و آخرین شب لبخند را در یادداشت خصوصی بنویسید. هر شب، انتخاب دان، لبخند یا انصراف دلقک و انتخاب پزشک را ثبت کنید.'
              : 'دو خودنجات باقی‌مانده پزشک و شماره شب را در یادداشت خصوصی بنویسید. هر شب فقط انتخاب دان و پزشک را ثبت کنید؛ برای دلقک اکشن شب یا سهمیه فعال‌سازی نسازید.') +
            ' با تازه‌کردن صفحه یا ورود به دور بعد، فرصت مصرف‌شده را از نو پر نکنید. بعد از دیدن نقش‌ها، نسخه دلقک را عوض نکنید.',
          en:
            'Before dealing, agree on the selected variant, seating order and durations of ordinary turns, target speech, support speech and each defender’s own speech. These times are table settings. Show each role only to its player and cover it again. A participating player must not receive the moderator’s private app view.\n' +
            (nightActivation
              ? 'Start a private ledger with two Doctor self-saves, two Jester smiles, the night number and last smile night. Record Don’s choice, Jester’s smile or pass and Doctor’s choice each night.'
              : 'Start a private ledger with two Doctor self-saves and the night number. Record only Don’s and Doctor’s choices each night; create no Jester night action or activation resource.') +
            ' Refreshing or advancing the round never refills a spent use. Do not switch the Jester variant after seeing roles.',
        },
        ruleRefs: ['MPJ-05', 'MPJ-06', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'blind-day',
        title: { fa: 'آغاز با روز کور', en: 'Begin with a blind day' },
        body: {
          fa:
            'پس از تقسیم مخفی، بازی با روز شروع می‌شود؛ پیش از روز اول هیچ اکشن شبی اجرا نشده است. نقش‌ها را برای جمع معرفی نکنید. هر روز دو دور کامل صحبت عادی با همان ترتیب روشن میز دارد و چالش در این دو دور وجود ندارد.\nپس از صحبت‌ها، رأی ورود به دفاع و سپس دفاع و رأی خروج را اجرا کنید. ' +
            (nightActivation
              ? 'دلقکی که در همین روز اول حذف شود، لبخند شب قبل ندارد و برد لبخند نمی‌گیرد؛ خروج او عادی است.'
              : 'اگر دلقک با رأی معتبر همین روز اول خارج شود، فقط دلقک بی‌درنگ برنده می‌شود؛ اکشن شب قبلی لازم نیست.') +
            ' پس از هر خروج، شرط پایان را پیش از رفتن به شب بررسی کنید.',
          en:
            'After the secret deal, begin with day. No night action occurs before the first day. Do not introduce hidden roles publicly. Each day has two complete ordinary speaking rounds in the table’s stated order, without challenges.\nThen run the defense-entry ballot, speeches and exit ballot. ' +
            (nightActivation
              ? 'A Jester voted out on this first day has no previous-night smile and receives no smile victory; it is an ordinary exit.'
              : 'A valid Jester vote exit on this first day immediately makes Jester the only winner; no previous night action is required.') +
            ' Check endings after an exit before proceeding to night.',
        },
        ruleRefs: ['MPJ-01', 'MPJ-02', 'MPJ-05', 'MPJ-07', 'MPJ-09'],
      },
      {
        id: 'entry-ballot',
        title: { fa: 'رأی ورود به دفاع', en: 'Select defenders' },
        body: {
          fa: 'با شش بازیکن زنده، سه رأی برای ورود یک نفر به دفاع لازم است؛ با پنج نفر یا کمتر، دو رأی لازم است. این حد ورود است، نه حد خروج. برای هر نام جدا رأی‌های زنده‌ها را بشمارید. هر بازیکن می‌تواند چند نام مختلف را تأیید کند، اما به خودش رأی ورود ندهد و برای یک نام بیش از یک رأی نداشته باشد.\nهر کس به حد برسد مدافع است؛ فقط دو نفر برتر را بدون قاعده حذف نکنید. اگر هیچ مدافعی نیست، خروجی وجود ندارد و پس از بررسی پایان، شب آغاز می‌شود. مدافع‌شدن به‌تنهایی حق رأی کسی را نمی‌گیرد.',
          en: 'With six living players, a person needs three endorsements to enter defense; with five or fewer, they need two. This is an entry threshold, not the exit threshold. Count living players’ endorsements separately for each name. A player may endorse several different names, but never themself or the same name twice.\nEvery player reaching the threshold defends; do not keep only the top two without a rule. With no defender there is no exit, then night follows after the ending check. Becoming a defender does not remove a player’s vote.',
        },
        ruleRefs: ['MPJ-01', 'MPJ-04', 'MPJ-07'],
      },
      {
        id: 'defense',
        title: { fa: 'هدف و پوشش، هر دو اختیاری', en: 'Optional target and support' },
        body: {
          fa: 'هر مدافع برای دفاع خودش دو جایگاه جدا دارد: هدف برای صحبت انتقادی و پوشش برای صحبت حمایتی. هر جایگاه مستقل اختیاری است؛ می‌تواند فقط هدف، فقط پوشش، هر دو یا هیچ‌کدام را انتخاب کند. اگر هر دو را انتخاب کرد، دو فرد متفاوت و زنده غیر از خودش باشند. مدافع دیگر هم می‌تواند انتخاب شود و یک نفر می‌تواند در دفاع‌های مختلف تکرار شود.\nترتیب همیشه هدف، سپس پوشش، سپس صحبت خود مدافع است. جایگاه انتخاب‌نشده یا نوبتی که فرد نپذیرد رد می‌شود؛ مدافع همچنان صحبت خودش را دارد. این انتخاب به کسی مصونیت، خروج از فهرست دفاع یا حق رأی اضافی نمی‌دهد. زمان هر بخش همان زمان توافق‌شده پیش از تقسیم است.',
          en: 'Each defender has two separate optional slots: a target speaker offering criticism and a support speaker offering support. Either slot may independently be omitted: choose only target, only support, both or neither. If choosing both, choose distinct living players other than the defender. Another defender may be selected, and the same person may appear in different defenses.\nThe order is always target, then support, then the defender’s own speech. Skip an unselected slot or a declined turn; the defender still receives their own speech. Selection gives no immunity, removal from defense or extra voting right. Use the durations agreed before the deal.',
        },
        ruleRefs: ['MPJ-05'],
      },
      {
        id: 'exit-ballot',
        title: { fa: 'رأی خروج، نصفِ رو به بالا', en: 'Exit requires half, rounded up' },
        body: {
          fa: 'پس از همه دفاع‌ها، هر بازیکن زنده دقیقا یک انتخاب دارد: رأی به یکی از مدافعان دیگر یا امتناع. رأی به خود ممنوع است؛ مدافعان هم می‌توانند به مدافع دیگر رأی بدهند یا ممتنع باشند. این یک رأی هم‌زمان است، نه تأیید چند نام مانند رأی ورود. مرده‌ها رأی نمی‌دهند.\nمخرج، همه زنده‌هاست، حتی ممتنع و مدافع. حد خروج سقف نصف این تعداد است: در شش نفر ۳، پنج نفر ۳، چهار نفر ۲ و سه نفر ۲. از بین کسانی که به حد رسیده‌اند، فقط صاحب بیشترین رأی یکتای واجد حد خارج می‌شود. تساوی در بیشترین رأی یا نرسیدن هیچ‌کس به حد، بدون خروج است و سپس شب می‌شود؛ دور دوم همان روز برگزار نکنید.',
          en: 'After all defenses, each living player makes exactly one simultaneous choice: another defender or abstention. Self-voting is forbidden; defenders may vote for a different defender or abstain. Unlike the entry ballot, this is not approval of several names. Dead players do not vote.\nThe denominator is every living player, including abstainers and defenders. The threshold is half rounded up: 3 of 6, 3 of 5, 2 of 4 and 2 of 3. Eliminate only the unique highest total that meets the threshold. A tied highest total or no qualifying total means no exit and then night; there is no same-day revote.',
        },
        ruleRefs: ['MPJ-04', 'MPJ-07'],
      },
      {
        id: 'night',
        title: { fa: 'شب؛ انتخاب‌ها پیش از طلوع', en: 'Collect night choices before dawn' },
        body: {
          fa:
            'همه چشم می‌بندند. ' +
            (nightActivation
              ? 'گرداننده دان، سپس دلقک و سپس پزشک زنده را جدا بیدار می‌کند'
              : 'گرداننده فقط دان و سپس پزشک زنده را بیدار می‌کند؛ دلقک نوبت بیداری ندارد') +
            ' و بعد از هر نوبت چشم‌ها بسته می‌شوند. هر نقش فقط اگر در آغاز شب زنده بوده عمل می‌کند؛ انتخاب‌ها پیش از حل هر مرگ انجام می‌شوند.\nدان حداکثر یک بازیکن زنده را برای شلیک انتخاب می‌کند؛ خود دان هم هدف مجاز است و می‌تواند شلیک نکند. پزشک هم می‌تواند هر زنده، از جمله دان یا خودش، را انتخاب کند یا صرف‌نظر کند. مرده هدف مجاز نیست. انتخاب‌شدن پزشک برای شلیک، فرصت انتخاب نجات همان شب را از او نمی‌گیرد. همه انتخاب‌ها محرمانه می‌مانند و شلیک همراه نجات و مصونیت دلقک در طلوع حل می‌شود.',
          en:
            'Everyone closes their eyes. ' +
            (nightActivation
              ? 'Separately wake living Don, then Jester, then Doctor'
              : 'Wake only living Don, then Doctor; Jester has no wake turn') +
            ', closing eyes after each turn. Only roles alive at the start of night act, and all choices occur before resolving any death.\nDon may choose at most one living shot target, including Don, or pass. Doctor may choose any living target, including Don or Doctor, or pass. Dead targets are forbidden. Being selected for the shot does not remove Doctor’s opportunity to choose a save that night. Keep every choice private and resolve the shot together with protection and Jester immunity at dawn.',
        },
        ruleRefs: ['MPJ-01', 'MPJ-02', 'MPJ-03', 'MPJ-06', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'doctor',
        title: { fa: 'پزشک؛ دو خودنجات در کل بازی', en: 'Doctor has two total self-saves' },
        body: {
          fa: 'پزشک در هر شب حداکثر یک بازیکن زنده را نجات می‌دهد یا صرف‌نظر می‌کند. دان، دلقک و خود پزشک هدف مجازند. در کل بازی دو بار می‌تواند خودش را انتخاب کند. هر بار انتخاب خود، همان شب یک فرصت خودنجات را مصرف می‌کند، حتی اگر دان به او شلیک نکرده باشد یا اصلا شلیک نکند. پس از دو بار، دیگر خود را انتخاب نکند؛ انصراف خودنجات را مصرف نمی‌کند.\nنجات دیگران می‌تواند در شب‌های پیاپی روی همان نفر تکرار شود. این سهمیه دو خودنجات و هدف‌ها انتخاب همین میز هستند؛ شرح عمومی پزشک آن را برای دلقک تعیین نکرده است. فرصت‌ها و هدف در یادداشت خصوصی ثبت می‌شوند و برنامه خودکار آن‌ها را از عدد دفتر کم نمی‌کند.',
          en: 'Doctor may save at most one living player each night or pass. Don, Jester and Doctor are legal targets. Doctor may choose themself twice in the entire game. Each self-choice spends one self-save that night even if Don did not shoot Doctor or passed entirely. After two uses, no further self-selection is allowed; passing spends no self-save.\nOther targets may repeat on consecutive nights. The two self-saves and target permissions are table choices; the general Doctor page does not establish them for Jester. Record uses and targets privately; the app does not automatically decrement the manual ledger.',
        },
        ruleRefs: ['MPJ-03', 'MPJ-06', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'jester-variant',
        title: {
          fa: nightActivation ? 'دو لبخند غیرپیاپی، فقط روز بعد' : 'هر خروج با رأی، بدون فعال‌سازی',
          en: nightActivation
            ? 'Two smiles, each for the next day only'
            : 'Every vote exit, without activation',
        },
        body: {
          fa: nightActivation
            ? 'دلقک می‌تواند در دو شب از کل بازی مخفیانه لبخند بزند، اما دو شب پیاپی نه. می‌تواند صرف‌نظر کند. لبخند همان شب یک فرصت را مصرف می‌کند و فقط رأی خروج روز بلافاصله بعد را پوشش می‌دهد؛ اگر آن روز خارج نشود، فعال‌سازی منقضی است. مثال: لبخند شب اول فقط برای روز دوم است، نه روز سوم؛ شب دوم حق تکرار ندارد و زودترین فرصت آخر، شب سوم برای روز چهارم است.\nفقط اگر دلقک با رأی معتبر همان روز بعد خارج شود، بی‌درنگ و به‌تنهایی برنده می‌شود. ورود به دفاع، رأی ناکافی، تساوی یا حذف بدون لبخند شب قبل برد نمی‌سازد. مصونیت شب همیشه برقرار است و به فعال‌سازی وابسته نیست؛ شلیک به دلقک نه فرصتی مصرف می‌کند و نه لبخند را آشکار می‌کند.'
            : 'دلقک با هر خروج معتبر با رأی روز، حتی روز کور اول، بی‌درنگ و به‌تنهایی برنده می‌شود. لبخند، فعال‌سازی شب، فرصت مصرفی، انقضا یا منع شب‌های پیاپی در این نسخه وجود ندارد. گرداننده شب دلقک را بیدار نمی‌کند.\nورود به دفاع، رأی ناکافی یا تساوی، خروج با رأی نیست و برد ایجاد نمی‌کند. حذف دستی خارج از رأی معتبر هم این شرط را خودکار برقرار نمی‌کند. مصونیت شب همیشه برقرار است؛ شلیک به دلقک او را حذف یا برنده نمی‌کند. این نسخه انتخاب میز است، نه شرط لبخند در شرح منبع.',
          en: nightActivation
            ? 'Jester may secretly smile on two nights in the whole game, never consecutively, or may pass. A smile spends one use and covers only the immediately following day’s exit vote; it expires if Jester does not exit that day. For example, a night-one smile covers day two, not day three. Night two cannot repeat it; the earliest last use is night three, covering day four.\nOnly a valid vote exit on that immediately next day gives Jester an immediate solo win. Entering defense, insufficient votes, a tie or a vote exit without the previous-night smile does not win. Night immunity is always active and needs no activation; a shot neither spends nor reveals a smile.'
            : 'Every valid Jester day-vote exit, including blind day one, gives Jester an immediate solo win. This variant has no smile, night activation, activation resource, expiry or consecutive-night restriction. Do not wake Jester at night.\nEntering defense, insufficient votes or a tie is not a vote exit and does not win. A manual removal outside a valid vote does not automatically meet this condition. Night immunity is always active; shooting Jester neither eliminates Jester nor gives a win. This variant is a table choice, not the source’s smile condition.',
        },
        ruleRefs: ['MPJ-02', 'MPJ-07', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'dawn',
        title: { fa: 'طلوع و افشای نقش خروجی', en: 'Resolve dawn and reveal exits' },
        body: {
          fa: 'پس از آخرین انتخاب، گرداننده شلیک، نجات و مصونیت دلقک را با هم بررسی می‌کند. اگر دان صرف‌نظر کرده، قربانی وجود ندارد. هدف نجات‌یافته یا دلقک حذف نمی‌شود؛ در غیر این صورت قربانی شلیک حذف می‌شود، حتی اگر خود دان باشد. نتیجه را بعد از پایان شب اعلام کنید، نه میان انتخاب‌ها.\nهر خروج روز یا شب، نقش کامل همان فرد را برای همه روشن می‌کند، نه فقط تیم او. نقش زنده، هدف نجات و دفتر خصوصی را همراه خبر خروج منتشر نکنید. پس از ثبت خروج‌ها شرط پایان را بررسی کنید و فقط اگر بازی ادامه دارد، مرحله بعد را آغاز کنید.',
          en: 'After the last choice, resolve the shot together with Doctor protection and Jester immunity. If Don passed, there is no victim. A protected target or Jester is not eliminated; otherwise the shot victim exits, including Don if self-targeted. Announce only after completing the night, not between choices.\nEvery day or night exit reveals that player’s full role, not merely their team. Do not add living roles, healing targets or the private ledger to the announcement. Check endings after recording exits and start the next phase only if play continues.',
        },
        ruleRefs: ['MPJ-01', 'MPJ-02', 'MPJ-03', 'MPJ-06', 'MPJ-07', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'endings',
        title: { fa: 'برد را با این ترتیب بررسی کنید', en: 'Check endings in this order' },
        body: {
          fa:
            (nightActivation
              ? 'پس از رأی خروج، نخست برد لبخند را بررسی کنید: خروج دلقک با رأی روز بلافاصله پس از شب لبخند، فقط دلقک را برنده می‌کند و بر نتیجه تیمی مقدم است.'
              : 'پس از رأی خروج، نخست بررسی کنید آیا دلقک با همین رأی معتبر خارج شده است؛ اگر بله، فقط دلقک بی‌درنگ برنده است و نتیجه تیمی بررسی نمی‌شود.') +
            ' اگر چنین بردی نیست و هیچ مافیایی زنده نمانده، تیم شهر می‌برد، حتی اگر دلقک زنده باشد.\nاگر مافیا باقی است و هیچ شهروندی زنده نیست، مافیا می‌برد. در حالت دیگر، مافیا دقیقا با برابری شمار زنده‌هایش با مجموع شهروندان زنده و دلقک زنده می‌برد: M = T + J. دلقک را شهروند حساب نکنید، فقط در جمع طرف مقابل مافیا وارد کنید. یک مافیا، یک شهروند و یک دلقک ادامه می‌دهند؛ یک مافیا و یک دلقک، برد مافیاست؛ یک مافیا و یک شهروند بدون دلقک هم برد مافیاست.\nاین شرط، جمله منبع درباره توقف برابری با بقای دلقک را جایگزین می‌کند. آن را بی‌توضیح به بیشتر یا مساوی تبدیل نکنید. اگر هیچ شرط پایان برقرار نیست، بازی ادامه دارد. پس از طلوع هم همین شرایط تیمی را بررسی کنید، اما شلیک شب هرگز برد انفرادی دلقک نمی‌سازد.',
          en:
            (nightActivation
              ? 'After the exit vote, first check smile victory: Jester’s vote exit on the day immediately after a smile night gives Jester an immediate solo win, before team outcomes.'
              : 'After the exit vote, first check whether it validly eliminated Jester. If so, Jester immediately wins alone before checking team outcomes.') +
            ' Otherwise, if no Mafia remains alive, Town wins even if Jester survives.\nIf Mafia remains and no Town remains alive, Mafia wins. Otherwise Mafia wins at exact equality of living Mafia with living Town plus living Jester: M = T + J. Jester is not Town, but is counted on the other side of this equality. One Mafia, one Town and one Jester continue; one Mafia and one Jester gives Mafia victory; one Mafia and one Town without Jester also gives Mafia victory.\nThis replaces the source sentence that a living Jester blocks parity. Do not silently turn equality into greater-than-or-equal. If no ending condition holds, continue. Check these team conditions at dawn as well, but a night shot never creates a Jester solo victory.',
        },
        ruleRefs: ['MPJ-02', 'MPJ-07', 'MPJ-09'],
      },
      {
        id: 'example-ballots',
        title: { fa: 'مثال رأی شش‌نفره و ادامه شب', en: 'A six-player vote and night' },
        body: {
          fa:
            'مثال تألیفی: A دان، B پزشک، C و D و E شهروند ساده و F دلقک‌اند. روز اول A و B هر دو به دفاع رسیده‌اند. رأی خروج این است: A به B، B به A، C به A، D به B، E به A و F به B. هر مدافع سه رأی دارد؛ هر دو به حد ۳ رسیده‌اند، اما تساوی است، پس هیچ‌کس خارج نمی‌شود و شب آغاز می‌شود.\nشب اول A به D شلیک می‌کند؛ ' +
            (nightActivation ? 'F لبخند می‌زند؛ ' : 'F نوبت شب ندارد؛ ') +
            'B خودش را نجات می‌دهد. سهمیه خودنجات B از ۲ به ۱' +
            (nightActivation ? ' و لبخند F از ۲ به ۱' : '') +
            ' می‌رسد. در طلوع D با نقش کامل شهروند ساده حذف می‌شود. شمارها یک مافیا، سه شهروند و یک دلقک‌اند؛ بازی ادامه دارد. اطلاعات دفتر خصوصی در اعلان مرگ D گفته نمی‌شوند.',
          en:
            'Authored example: A is Don, B Doctor, C/D/E ordinary Town and F Jester. On day one, A and B have both entered defense. Exit votes are A to B, B to A, C to A, D to B, E to A and F to B. Each defender has three votes and meets the threshold of 3, but the tie means no exit, then night.\nOn night one A shoots D, ' +
            (nightActivation ? 'F smiles and ' : 'F has no night turn and ') +
            'B saves themself. B’s self-saves decrease from 2 to 1' +
            (nightActivation ? ' and F’s smiles from 2 to 1' : '') +
            '. At dawn D exits with the full Ordinary Town role revealed. One Mafia, three Town and one Jester remain, so play continues. The public announcement does not disclose the private ledger.',
        },
        ruleRefs: ['MPJ-04', 'MPJ-06', 'MPJ-07', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'example-smile',
        title: {
          fa: nightActivation ? 'مثال برد لبخند و خروج عادی' : 'مثال برد با رأی در هر روز',
          en: nightActivation ? 'Smile victory versus an ordinary exit' : 'Vote victory on any day',
        },
        body: {
          fa:
            'ادامه همان مثال: روز دوم پنج نفر زنده‌اند و B و F به دفاع رسیده‌اند. رأی‌ها A به F، B به F، C به F، E به B و F به B هستند. F سه رأی و B دو رأی دارد؛ حد خروجِ پنج نفر، ۳ است. F خارج می‌شود و ' +
            (nightActivation ? 'چون شب قبل لبخند زده، ' : 'با همین رأی معتبر، ') +
            'فقط F برنده است و بازی همان‌جا پایان می‌یابد.\n' +
            (nightActivation
              ? 'اگر در یک اجرای جدا همین رأی‌ها بدون لبخند شب قبل اتفاق بیفتد، خروج F عادی است؛ با یک مافیا و سه شهروند، بازی ادامه دارد. این دو حالت، دو بازی جایگزین‌اند، نه فرصت بازنویسی لبخند پس از رأی.'
              : 'حتی در روز کور اول، رأی‌های A به F، B به F، C به F، D به F، E به B و F به B، چهار رأی برای F و دو رأی برای B می‌سازند. F به‌طور یکتا از حد ۳ بالاتر است و همان روز اول تنها برنده می‌شود؛ هیچ فعال‌سازی قبلی لازم نیست.'),
          en:
            'Continue the example: five players remain on day two, with B and F defending. Votes are A to F, B to F, C to F, E to B and F to B. F has three votes and B two; the five-player exit threshold is 3. F exits and ' +
            (nightActivation ? 'having smiled the previous night, ' : 'through this valid vote, ') +
            'is the only winner. End the game immediately.\n' +
            (nightActivation
              ? 'In a separate run with the same votes but no previous-night smile, F’s exit is ordinary. One Mafia and three Town remain, so play continues. These are alternative games, not permission to rewrite the smile after voting.'
              : 'Even on blind day one, votes A to F, B to F, C to F, D to F, E to B and F to B give F four votes and B two. F uniquely exceeds the threshold of 3 and is the only winner on that first day. No earlier activation is needed.'),
        },
        ruleRefs: ['MPJ-02', 'MPJ-04', 'MPJ-07', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'manual-record',
        title: { fa: 'ثبت نتیجه با گرداننده', en: 'Record the moderated result' },
        body: {
          fa: 'رأی‌های ثبت‌شده برنامه برای شمارش دستی کمک می‌کنند؛ خودشان نصاب، حق رأی، مصرف یا برد این نسخه را اجرا نمی‌کنند. در یادداشت خصوصی، مرحله، مدافعان، رأی‌ها و دلیل نتیجه را نگه دارید. برای چند تأیید رأی ورود، از دفتر خصوصی استفاده کنید؛ یک رأی ساده ذخیره‌شده برای هر نفر، دفتر کامل تأییدهای چندنامی نیست.\nپس از اجرای واقعی روز یا شب، با تصمیم دستی وضعیت خروجی‌ها را تغییر دهید و مرحله را حل‌شده ثبت کنید. نبود خروج هم به تصمیم روشن با دلیل نیاز دارد. نتیجه عمومی را جداگانه و بدون اطلاعات خصوصی اعلام کنید؛ سپس، اگر هیچ‌کس نبرده، به شب یا روز بعد بروید.',
          en: 'App vote records assist manual counting; they do not enforce this profile’s thresholds, rights, uses or victories. Keep the phase, defenders, votes and reason in a private note. Record multiple entry endorsements in that ledger; a single stored simple vote per player is not a complete approval-ballot ledger.\nAfter conducting the day or night, use a manual ruling to change the exiting players’ statuses and mark the phase resolved. A no-exit phase also needs an explicit reasoned ruling. Announce the public result separately without private information, then advance to night or day only if nobody has won.',
        },
        ruleRefs: ['MPJ-04', 'MPJ-06', 'MPJ-07', 'MPJ-08'],
      },
      {
        id: 'finish',
        title: { fa: 'ثبت برنده و نگهداری نسخه', en: 'Finish and retain the chosen rules' },
        body: {
          fa: 'برای پایان دستی شهر یا مافیا، تیم برنده و دلیل شرط پایان را ثبت کنید. برای برد انفرادی دلقک طبق نسخه انتخابی، فقط تیم مستقل دلقک و خود بازیکن دلقک را برنده بگذارید؛ تیم دیگری هم‌برنده نیست. پس از تایید پایان، شب یا روز تازه شروع نکنید.\nشناسه نسخه و این راهنما همراه بازی ذخیره می‌شوند. پس از تقسیم، میان نسخه فعال‌سازی شب و هر حذف با رأی جابه‌جا نشوید. تغییر بعدی کتابخانه، دفتر مصرف یا تصمیم‌های ذخیره‌شده را عوض نمی‌کند. اصلاح پس از اعلان دلیل روشن می‌خواهد؛ رأی‌ها یا تاریخچه را پنهانی بازنویسی نکنید. برای جابه‌جایی یا نگهداری، از پشتیبان همان بازی استفاده کنید.',
          en: 'For a manual Town or Mafia finish, record the winning team and ending condition. For Jester’s solo victory under the selected variant, select only Jester’s independent team and that Jester player; no other team shares the win. Do not start another phase after confirming the finish.\nThe variant ID and this guide are saved with the game. Do not switch between night activation and every-vote exit after dealing. Later library changes do not replace the saved ledger or decisions. Correct a disclosed result through the explicit correction path with a reason; do not secretly rewrite votes or history. Use the game’s Backup for transfer or retention.',
        },
        ruleRefs: ['MPJ-07', 'MPJ-08', 'MPJ-09'],
      },
    ],
  };
}

/** An owner-selected table adaptation with manual adjudication. */
function makeJester6(variant: JesterVariant): ScenarioDefinition {
  const nightActivation = variant === 'night';
  return {
    schemaVersion: 1,
    engineContract: '1.0.0',
    id: nightActivation ? 'mafia-play-jester6-night' : 'mafia-play-jester6-any-vote',
    familyId: 'mafia-play-jester6',
    version: '1.0.0',
    name: {
      fa: nightActivation ? 'جوکر ۶ نفره: فعال‌سازی شب' : 'جوکر ۶ نفره: هر حذف با رأی',
      en: nightActivation ? 'Jester for six: night activation' : 'Jester for six: every vote exit',
    },
    description: {
      fa:
        'شش بازیکن و یک گرداننده جدا: دان، پزشک با دو خودنجات، سه شهروند و دلقک. ' +
        (nightActivation
          ? 'دلقک برای برد با رأی باید شب قبل فعال کند؛ فقط دو شب غیرپیاپی.'
          : 'دلقک با هر خروج معتبر با رأی، حتی روز اول، تنها برنده است؛ اکشن شب ندارد.') +
        ' رأی خروج با نصفِ رو به بالا و داوری دستی همین قواعد میز است.',
      en:
        'Six players plus a separate moderator: Don, Doctor with two self-saves, three Town and Jester. ' +
        (nightActivation
          ? 'Jester must activate the previous night to win by vote; two nonconsecutive uses.'
          : 'Every valid Jester vote exit, even day one, gives a solo win; no Jester night action.') +
        ' Exit uses half rounded up, with manual moderation under these table rules.',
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
      { id: 'mafia', name: { fa: 'مافیا', en: 'Mafia' }, symbol: 'moon' },
      { id: 'town', name: { fa: 'شهر', en: 'Town' }, symbol: 'shield' },
      { id: 'jester', name: { fa: 'دلقک مستقل', en: 'Independent Jester' }, symbol: 'jester' },
    ],
    roles: [
      {
        id: 'don',
        name: { fa: 'دان', en: 'Don' },
        teamId: 'mafia',
        iconId: 'don',
        description: {
          fa: 'تنها عضو مافیا هستی. شب حداکثر به یک زنده، حتی خودت، شلیک انتخاب کن یا صرف‌نظر کن. نتیجه پس از همه انتخاب‌های شب در طلوع حل می‌شود؛ نجات پزشک و مصونیت شب دلقک را گرداننده اعمال می‌کند. برد مافیا در این میز، با شمار شهر به‌علاوه دلقک زنده سنجیده می‌شود، نه شرط نسخه‌های دیگر.',
          en: 'You are the only Mafia member. At night choose at most one living shot target, including yourself, or pass. Resolve the result at dawn after all night choices; the moderator applies Doctor protection and Jester’s night immunity. This table’s Mafia ending counts Town plus living Jester rather than importing another edition’s parity rule.',
        },
        minCopies: 1,
        maxCopies: 1,
        requiresRoleIds: [],
        excludesRoleIds: [],
        abilities: [],
        ruleRefs: ['MPJ-01', 'MPJ-02', 'MPJ-06', 'MPJ-07', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'doctor',
        name: { fa: 'پزشک', en: 'Doctor' },
        teamId: 'town',
        iconId: 'doctor',
        description: {
          fa: 'شب حداکثر یک زنده، حتی دان یا خودت، را نجات بده یا صرف‌نظر کن. فقط دو بار در کل بازی خودت را انتخاب می‌کنی؛ انتخاب خود حتی بدون شلیک یک فرصت مصرف می‌کند و انصراف مصرف ندارد. نجات دیگران می‌تواند پیاپی تکرار شود. پیش از حل مرگ‌ها در طلوع انتخاب می‌کنی و گرداننده مصرف‌ها را خصوصی ثبت می‌کند.',
          en: 'At night save at most one living player, including Don or yourself, or pass. You have two total self-saves; choosing yourself spends one even without a shot, while passing spends none. Other targets may repeat on consecutive nights. Choose before dawn deaths resolve; the moderator privately records your uses.',
        },
        minCopies: 1,
        maxCopies: 1,
        requiresRoleIds: [],
        excludesRoleIds: [],
        abilities: [],
        ruleRefs: ['MPJ-03', 'MPJ-06', 'MPJ-08', 'MPJ-09'],
      },
      {
        id: 'citizen',
        name: { fa: 'شهروند ساده', en: 'Ordinary Town' },
        teamId: 'town',
        iconId: 'citizen',
        description: {
          fa: 'توانایی ویژه شب نداری. دو دور عادی صحبت، رأی ورود چندنامی و رأی خروج تک‌انتخابی را طبق راهنما انجام بده. شهر با حذف تنها مافیا می‌برد، حتی اگر دلقک زنده باشد؛ برد انفرادی دلقک طبق نسخه انتخابی در خروج با رأی مقدم است.',
          en: 'You have no special night action. Follow the guide’s two ordinary speaking rounds, multiple entry endorsements and single-choice exit vote. Town wins when the only Mafia is gone even if Jester lives, subject to Jester’s valid solo vote victory under the selected variant taking priority.',
        },
        minCopies: 3,
        maxCopies: 3,
        requiresRoleIds: [],
        excludesRoleIds: [],
        abilities: [],
        ruleRefs: ['MPJ-01', 'MPJ-04', 'MPJ-07', 'MPJ-09'],
      },
      {
        id: 'jester',
        name: {
          fa: nightActivation ? 'جوکر؛ فعال‌سازی شب' : 'جوکر؛ هر حذف با رأی',
          en: nightActivation ? 'Jester; night activation' : 'Jester; every vote exit',
        },
        teamId: 'jester',
        iconId: 'jester',
        description: {
          fa: nightActivation
            ? 'در شب همیشه مصون هستی. دو بار در کل بازی و در دو شب غیرپیاپی می‌توانی مخفیانه لبخند بزنی. فقط با خروج معتبر با رأی روز بلافاصله بعدش، تنها برنده‌ای؛ فعال‌سازی استفاده‌نشده همان روز منقضی می‌شود. رأی روز اول یا بدون لبخند شب قبل برد نمی‌دهد. دلقک زنده در برابری مافیا کنار شهر شمرده می‌شود.'
            : 'در شب همیشه مصون هستی. هر خروج معتبر تو با رأی روز، حتی روز کور اول، برد انفرادی فوری توست. هیچ لبخند، فعال‌سازی، سهمیه مصرفی یا بیداری شب نداری. ورود به دفاع، تساوی یا شلیک شب برد نمی‌دهد. دلقک زنده در برابری مافیا کنار شهر شمرده می‌شود.',
          en: nightActivation
            ? 'You are always immune at night. Secretly smile at most twice on nonconsecutive nights. Only a valid vote exit on the immediately following day gives you a solo win; an unused activation expires that day. Day-one voting or an exit without the previous-night smile does not win. Living Jester counts alongside Town for Mafia equality.'
            : 'You are always immune at night. Every valid day-vote exit, including blind day one, gives you an immediate solo win. You have no smile, activation, consumable quota or night wake. Entering defense, a tie or a night shot does not win. Living Jester counts alongside Town for Mafia equality.',
        },
        minCopies: 1,
        maxCopies: 1,
        requiresRoleIds: [],
        excludesRoleIds: [],
        abilities: [],
        ruleRefs: ['MPJ-02', 'MPJ-07', 'MPJ-08', 'MPJ-09'],
      },
    ],
    phases: [
      {
        id: 'day',
        name: { fa: 'روز؛ صحبت، دفاع و رأی', en: 'Day; discussion, defense and vote' },
        publicLabel: { fa: 'روز', en: 'Day' },
        kind: 'day',
        wakeOrder: [],
        collectionOrder: [],
        resolution: 'manual',
        effectOrder: [],
        requiresAnnouncement: true,
        transitions: [
          { to: 'night', when: { op: 'literal', value: true }, ruleRefs: ['MPJ-04', 'MPJ-07', 'MPJ-08'] },
        ],
      },
      {
        id: 'night',
        name: {
          fa: nightActivation ? 'شب؛ دان، دلقک، پزشک و طلوع' : 'شب؛ دان، پزشک و طلوع',
          en: nightActivation ? 'Night; Don, Jester, Doctor and dawn' : 'Night; Don, Doctor and dawn',
        },
        publicLabel: { fa: 'شب', en: 'Night' },
        kind: 'night',
        wakeOrder: nightActivation ? ['don', 'jester', 'doctor'] : ['don', 'doctor'],
        collectionOrder: [],
        resolution: 'manual',
        effectOrder: [],
        requiresAnnouncement: true,
        transitions: [
          {
            to: 'day',
            when: { op: 'literal', value: true },
            ruleRefs: ['MPJ-06', 'MPJ-07', 'MPJ-08', 'MPJ-09'],
          },
        ],
      },
    ],
    initialPhaseId: 'day',
    presets: [
      {
        id: 'jester6',
        name: { fa: '۶ بازیکن و یک گرداننده', en: '6 players plus a moderator' },
        playerCount: 6,
        roles: [
          { roleId: 'don', count: 1 },
          { roleId: 'doctor', count: 1 },
          { roleId: 'citizen', count: 3 },
          { roleId: 'jester', count: 1 },
        ],
      },
    ],
    winRules: [],
    provenance: {
      kind: 'adaptation',
      declaredRulesStatus: 'guide',
      sources: mafiaPlayJester6Sources,
      unresolved: [],
    },
    guide: makeJester6Guide(variant),
  };
}

export const mafiaPlayJester6Night = makeJester6('night');
export const mafiaPlayJester6AnyVote = makeJester6('any-vote');
