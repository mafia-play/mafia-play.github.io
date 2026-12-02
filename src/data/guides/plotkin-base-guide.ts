import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const sourceUrl = 'https://eblong.com/zarf/werewolf.html';
const accessedAt = '2026-12-02T18:22:56.000Z';

export const plotkinBaseSources: readonly RuleSource[] = [
  {
    id: 'PLB-01',
    title: 'Andrew Plotkin, Werewolf: base web rules and scope',
    url: sourceUrl,
    locator:
      'Base rules through Technical Notes; footer dated February 14, 2010; Possible Variations excluded',
    accessedAt,
  },
  {
    id: 'PLB-02',
    title: 'Andrew Plotkin, Werewolf: group size and composition',
    url: `${sourceUrl}#setup`,
    locator:
      '#setup: minimum group, moderator, two Werewolves, one Seer, remaining Villagers; #technotes: moderator counted in odd group size',
    accessedAt,
  },
  {
    id: 'PLB-03',
    title: 'Andrew Plotkin, Werewolf: hidden roles and information',
    url: `${sourceUrl}#clarification`,
    locator:
      '#setup: secret allocation; #daynight: Werewolf recognition; #clarification: living cards hidden, spoken claims permitted',
    accessedAt,
  },
  {
    id: 'PLB-04',
    title: 'Andrew Plotkin, Werewolf: one joint Werewolf choice',
    url: `${sourceUrl}#daynight`,
    locator:
      '#daynight: Werewolves wake, recognize each other, silently agree one victim and close their eyes; later nights include the surviving Werewolf',
    accessedAt,
  },
  {
    id: 'PLB-05',
    title: 'Andrew Plotkin, Werewolf: the Seer inquiry',
    url: `${sourceUrl}#daynight`,
    locator:
      '#daynight: Seer wakes after the Werewolves, selects another player, receives the silent Werewolf yes/no answer before dawn; later nights only while alive',
    accessedAt,
  },
  {
    id: 'PLB-06',
    title: 'Andrew Plotkin, Werewolf: dawn and card revelation',
    url: `${sourceUrl}#daynight`,
    locator:
      '#daynight: chosen victim announced at dawn, eliminated and card revealed; #clarification: card revelation follows death',
    accessedAt,
  },
  {
    id: 'PLB-07',
    title: 'Andrew Plotkin, Werewolf: discussion and majority',
    url: `${sourceUrl}#daynight`,
    locator:
      '#daynight: living discussion and immediate elimination once a majority votes for one player; #technotes: odd group size preference',
    accessedAt,
  },
  {
    id: 'PLB-08',
    title: 'Andrew Plotkin, Werewolf: eliminated players stay silent',
    url: `${sourceUrl}#clarification`,
    locator:
      '#daynight and #clarification: immediate silence after death, no final speech; #technotes: dead players do not correct false claims',
    accessedAt,
  },
  {
    id: 'PLB-09',
    title: 'Andrew Plotkin, Werewolf: faction victory',
    url: `${sourceUrl}#winning`,
    locator:
      '#winning: Humans win when both Werewolves are dead; Werewolves win at equal living Werewolf/Human counts, with two versus two and one versus one examples',
    accessedAt,
  },
  {
    id: 'PLB-10',
    title: 'Plotkin base review: procedures not specified by the source',
    url: sourceUrl,
    locator:
      'Scoped review of #setup, #daynight, #winning, #clarification and #technotes: no self-vote, abstention, fixed deadlock or Werewolf non-agreement procedure; EN-PLOTKIN-Q01/Q02 remain partial',
    accessedAt,
  },
  {
    id: 'PLB-11',
    title: 'Andrew Plotkin, Werewolf: moderator technique',
    url: `${sourceUrl}#technotes`,
    locator:
      '#technotes: covering noise, consistent role-first prompts, facing the center, neutral moderator and no comments from eliminated players',
    accessedAt,
  },
  {
    id: 'PLB-12',
    title: 'Mafia Play: manual application mapping for Plotkin base rules',
    url: null,
    locator:
      'research/verification/plotkin-base-2026-12-02.md#application-mapping; project instructions, not publisher rules',
    accessedAt,
  },
];

export const plotkinBaseGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'گرگینه پلاتکین، راهنمای قواعد پایه',
    en: 'Plotkin Werewolf, base rules guide',
  },
  sections: [
    {
      id: 'scope',
      title: { fa: 'این نسخه چه قواعدی دارد؟', en: 'Scope of this profile' },
      body: {
        fa: 'این راهنما بازنویسی مستقل قواعد پایه صفحه گرگینه اندرو پلاتکین است که در ۲ دسامبر ۲۰۲۶ بررسی شد. تاریخ آخرین تغییر درج‌شده در صفحه ۱۴ فوریه ۲۰۱۰ است؛ صفحه شماره ویرایش رسمی ندارد. نسخه ۱.۰.۰ این تعریف، نسخه داخل برنامه است. بخش Possible Variations و نقش‌ها یا قواعد نسخه‌های دیگر در این پروفایل نیستند.\nبازی با گردانندگی دستی اجرا می‌شود. متن راهنما، تعداد نقش‌ها و ترتیب اصلی را مشخص می‌کند؛ برنامه از روی نام نقش، نتیجه شب یا رای را حدس نمی‌زند.',
        en: 'This is an original practical restatement of Andrew Plotkin’s base Werewolf web rules, reviewed on December 2, 2026. The page displays a last-update date of February 14, 2010 and gives no numbered rules edition. Version 1.0.0 identifies this app definition. Possible Variations and rules or roles from other editions are excluded.\nThis profile uses manual moderation. The guide specifies the composition and source sequence; the app does not infer a night result or ballot procedure from a role name.',
      },
      ruleRefs: ['PLB-01', 'PLB-12'],
    },
    {
      id: 'people',
      title: { fa: 'تعداد افراد و نقش‌ها', en: 'People, roles and teams' },
      body: {
        fa: 'حداقل تعداد اعلام‌شده منبع ۷ نفر، با احتساب یک گرداننده خارج از بازی است؛ یعنی دست‌کم ۶ بازیکن کارت می‌گیرند. همیشه ۲ گرگ و ۱ پیشگو حضور دارند و بقیه روستایی عادی هستند. پیشگو و روستایی‌ها تیم انسان‌ها را تشکیل می‌دهند. گرداننده کارت بازیکن، رای یا هدف شب ندارد.\nمنبع تعداد فرد برای کل جمع را ترجیح می‌دهد و ۹ یا ۱۱ نفر را بهتر می‌داند؛ تعداد فرد یک شرط اجباری نیست. ترکیب‌های آماده برنامه برای ۶، ۸ و ۱۰ بازیکن کارت‌گیر هستند و به ترتیب به ۷، ۹ و ۱۱ نفر با گرداننده نیاز دارند. تعداد روستایی عادی در این سه ترکیب ۳، ۵ و ۷ است. این‌ها وعده تعادل بازی نیستند.',
        en: 'The source minimum is seven people including one nonplaying moderator, so at least six people receive player cards. Use exactly two Werewolves, one Seer and ordinary Villagers for the remaining cards. The Seer and Villagers form the Human side. The moderator receives no player card, vote or night target.\nThe author prefers an odd total and suggests nine or eleven people; odd totals are a recommendation. The app presets deal six, eight or ten player cards, requiring seven, nine or eleven people including the moderator. They contain three, five or seven ordinary Villagers respectively. These counts are not a claim of measured balance.',
      },
      ruleRefs: ['PLB-02'],
    },
    {
      id: 'allocation',
      title: { fa: 'آماده‌سازی و اطلاعات محرمانه', en: 'Setup and hidden information' },
      body: {
        fa: 'گرداننده را تعیین کنید و نقش‌های بازیکنان را مخفیانه پخش کنید. منبع هم انتخاب گرداننده پیش از پخش و هم تعیین او با کارت را توضیح می‌دهد. در برنامه، گرداننده بیرون از فهرست بازیکنان است و فقط کارت‌های بازیکنان پخش می‌شوند. پس از پخش، نقش هر نفر فقط به خودش نمایش داده شود و کارت دوباره پوشانده شود.\nهویت گرداننده آشکار است. گرگ‌ها در بیداری مشترک شب یکدیگر را می‌شناسند. پیشگو فقط پاسخ پرسش خودش را می‌گیرد؛ نقش او در شروع به دیگران معرفی نمی‌شود. بازیکن زنده حق نشان دادن کارت خود را ندارد، ولی می‌تواند ادعای نقش کند. ادعای دروغ، از جمله ادعای پیشگو بودن، در گفت‌وگو ممکن است؛ کارت زنده را برای اثبات ادعا باز نکنید.',
        en: 'Choose the moderator and deal the player roles secretly. The source permits choosing the moderator before dealing or assigning that duty by card. In the app, keep the moderator outside the player roster and deal only player cards. Show each player only their own card, then cover it again.\nThe moderator is known. Werewolves learn each other during their shared night wake. The Seer privately receives the answer to their own inquiry and is not introduced publicly at setup. Living players must keep their cards hidden, but may make spoken role claims. False claims, including claiming to be the Seer, are possible during discussion; do not uncover a living card to prove a claim.',
      },
      ruleRefs: ['PLB-02', 'PLB-03', 'PLB-12'],
    },
    {
      id: 'wolves',
      title: { fa: 'شروع شب و انتخاب مشترک گرگ‌ها', en: 'Night begins with the Werewolves' },
      body: {
        fa: 'بازی با شب شروع می‌شود. همه بازیکنان چشم‌ها را می‌بندند. گرداننده گرگ‌ها را بیدار می‌کند؛ آن‌ها در سکوت یکدیگر را می‌شناسند و بر یک قربانی مشترک توافق می‌کنند. گرداننده انتخاب را می‌بیند و گرگ‌ها چشم‌ها را می‌بندند. در شب‌های بعد نیز گرگ‌های زنده، یا تنها گرگ باقی‌مانده، همین انتخاب را انجام می‌دهند.\nاین یک قربانی گروهی است، نه یک حمله جدا برای هر گرگ. انتخاب را تا طلوع محرمانه نگه دارید. در این لحظه هنوز وضعیت قربانی را حذف‌شده نکنید و مرگ او را اعلام نکنید. اگر گرگ‌ها توافق نکرده‌اند، نتیجه شب آماده نیست؛ منبع برای این حالت آلفا، قرعه، حمله خودکار یا پاس تعریف نکرده است.',
        en: 'Start with night. All players close their eyes. The moderator wakes the Werewolves; they silently identify one another and agree on one shared victim. The moderator notes the choice, then the Werewolves close their eyes. On later nights the surviving Werewolves, or the last Werewolf, make that choice.\nThis is one collective victim, not a separate attack per Werewolf. Keep the choice private until dawn. Do not yet mark the victim eliminated or announce a death. If the Werewolves have not agreed, the night result is not ready; the base source supplies no alpha, random choice, automatic attack or pass rule for that situation.',
      },
      ruleRefs: ['PLB-04', 'PLB-06', 'PLB-10', 'PLB-12'],
    },
    {
      id: 'seer',
      title: { fa: 'پرسش پیشگو پیش از طلوع', en: 'The Seer acts before dawn' },
      body: {
        fa: 'پس از بسته شدن چشم گرگ‌ها، گرداننده پیشگو را بیدار می‌کند. پیشگو بازیکن دیگری را نشان می‌دهد. گرداننده بدون حرف زدن فقط پاسخ می‌دهد که آن فرد گرگ هست یا نیست؛ سپس پیشگو چشم‌ها را می‌بندد. پاسخ برای پیشگو است و نباید به نمایش عمومی یا اعلان روز وارد شود.\nاگر گرگ‌ها همان شب پیشگو را انتخاب کرده‌اند، پرسش او همچنان پیش از حذف در طلوع انجام می‌شود. انتخاب قربانی را با مرگ فوری اشتباه نگیرید. در شب‌های بعد، این بیداری فقط وقتی پیشگو هنوز زنده است انجام می‌شود. انتخاب خود پیشگو با دستور انتخاب فرد دیگر سازگار نیست. متن پایه پاس اختیاری پیشگو را تعریف نکرده است.',
        en: 'After the Werewolves close their eyes, wake the Seer. The Seer points to another player. Without speaking, the moderator answers only whether that player is a Werewolf, then the Seer closes their eyes. Give the answer to the Seer alone, never in the public board or day announcement.\nIf the Werewolves chose the Seer that night, the inquiry still takes place before the dawn elimination. Selecting a victim is not an immediate kill. On later nights, call the Seer only while they remain alive. Choosing oneself does not follow the instruction to select another player. The base text gives no optional Seer pass procedure.',
      },
      ruleRefs: ['PLB-05', 'PLB-06', 'PLB-10', 'PLB-12'],
    },
    {
      id: 'dawn',
      title: { fa: 'طلوع و افشای کارت قربانی', en: 'Dawn and the victim’s card' },
      body: {
        fa: 'پس از پایان بیداری پیشگو، همه چشم‌ها را باز می‌کنند. گرداننده قربانی انتخاب‌شده را اعلام می‌کند. قربانی اکنون حذف می‌شود و کارت نقش خود را آشکار می‌کند. ابتدا شرط پایان بازی را بررسی کنید؛ اگر هیچ طرفی نبرده، روز ادامه می‌یابد.\nدر برنامه، پس از پاسخ خصوصی پیشگو، حذف قربانی را با تصمیم دستی ثبت و شب را حل‌شده کنید؛ سپس نتیجه عمومی را اعلام کنید. نقش فرد حذف‌شده را با کارت فیزیکی یا اعلام روشن گرداننده به جمع بگویید. نمایش عمومی برنامه نقش‌های مخفی را خودکار منتشر نمی‌کند. برای افشای یک کارت، دسته کامل نقش‌ها یا پاسخ محرمانه پیشگو را باز نکنید.',
        en: 'After the Seer’s wake ends, everyone opens their eyes. Announce the chosen victim, who is now eliminated and reveals their role card. Check the ending conditions before continuing the day.\nIn the app, answer the Seer privately first, then record the victim’s elimination in a manual ruling that resolves night and announce the public result. Reveal the eliminated role using its physical card or an explicit moderator announcement. The public board does not automatically publish hidden roles. Revealing one eliminated card does not authorize showing the whole deck or the Seer’s private answer.',
      },
      ruleRefs: ['PLB-05', 'PLB-06', 'PLB-09', 'PLB-12'],
    },
    {
      id: 'day',
      title: { fa: 'روز، بحث و اکثریت', en: 'Day discussion and majority' },
      body: {
        fa: 'بازیکنان زنده آزادانه بحث می‌کنند و می‌توانند اتهام یا ادعای نقش مطرح کنند. منبع نوبت ثابت صحبت، زمان اجباری، دفاع چندمرحله‌ای یا رای مخفی مقرر نمی‌کند. به محض آنکه اکثریت بازیکنان زنده خواهان مرگ یک فرد شوند، گرداننده او را حذف می‌کند و کارت او آشکار می‌شود. بیشترین رای به تنهایی کافی نیست.\nاکثریت یعنی بیش از نصف زنده‌ها؛ برای ۶ زنده ۴ رای و برای ۵ زنده ۳ رای لازم است. نتیجه از همه زنده‌ها سنجیده می‌شود، نه فقط افرادی که در یک شمارش شرکت کرده‌اند. اگر اکثریت شکل نگرفته، حذف، قرعه یا پایان خودکار روز ثبت نکنید. پس از حذف و بررسی برد، اگر بازی ادامه دارد شب بعد را آغاز کنید.',
        en: 'Living players discuss freely and may make accusations or role claims. The source sets no fixed speaking order, compulsory timer, multistage defense or secret ballot. As soon as a majority of living players supports one person’s death, the moderator eliminates that person and the role card is revealed. Having the largest vote count alone is insufficient.\nA majority is more than half of the living players: four of six or three of five. Count against all living players, not only participants in a particular tally. Without a majority, do not record an elimination, random tiebreak or automatic end of day. After an elimination and the victory check, begin the next night if play continues.',
      },
      ruleRefs: ['PLB-07', 'PLB-09', 'PLB-10'],
    },
    {
      id: 'eliminated',
      title: { fa: 'بازیکن حذف‌شده چه می‌کند؟', en: 'After elimination' },
      body: {
        fa: 'حذف بلافاصله سکوت می‌آورد؛ وصیت یا سخن آخر وجود ندارد. فرد حذف‌شده دیگر در بحث، رای یا انتخاب شب شرکت نمی‌کند. او نباید با اشاره، صدا یا تصحیح ادعاهای دروغ به زنده‌ها اطلاعات برساند. آشکار شدن کارت هنگام مرگ، اجازه ادامه راهنمایی به تیم نیست.\nگرداننده فقط بازیکنان باقی‌مانده را برای رای و بیداری‌های بعدی در نظر می‌گیرد. گرگ حذف‌شده تصمیم گرگ زنده را هدایت نمی‌کند و پیشگوی حذف‌شده در شب بعد بیدار نمی‌شود.',
        en: 'Elimination requires immediate silence, without a final speech. An eliminated player no longer joins discussion, voting or night choices. They must not help the living through gestures, sounds or corrections to false claims. Revealing their card at death is not permission to keep coaching their side.\nThe moderator uses the remaining players for subsequent voting and wakes. An eliminated Werewolf does not guide the surviving Werewolf, and an eliminated Seer is not called on the following night.',
      },
      ruleRefs: ['PLB-05', 'PLB-08', 'PLB-11'],
    },
    {
      id: 'winning',
      title: { fa: 'شرایط دقیق پایان بازی', en: 'The source’s ending conditions' },
      body: {
        fa: 'انسان‌ها وقتی هر دو گرگ حذف شده‌اند می‌برند. گرگ‌ها وقتی تعداد گرگ‌های زنده و انسان‌های زنده برابر شود می‌برند؛ مثال‌های منبع ۲ گرگ در برابر ۲ انسان یا ۱ گرگ در برابر ۱ انسان است. پس از حذف، این شمارش را پیش از شروع مرحله بعد انجام دهید.\nمتن این شرط را با برابری بیان می‌کند. آن را بی‌توضیح به بیشتر یا مساوی تبدیل نکنید و برای وضعیت خارج از روند پایه، مثل حذف‌های اضافه با اصلاح دستی، برد تازه نسازید. شرط فردی مستقل یا شرط برد فقط برای بازماندگان در متن پایه تعیین نشده است. در برنامه، گرداننده نتیجه تیمی را با دلیل روشن ثبت و پایان بازی را جداگانه تایید می‌کند؛ حل مرحله به خودی خود پایان بازی را منتشر نمی‌کند.',
        en: 'The Humans win when both Werewolves have been eliminated. The Werewolves win when the living Werewolf and Human counts are equal; the source gives two against two and one against one. Check those counts after an elimination, before starting another phase.\nThe text states equality. Do not silently replace it with greater-than-or-equal, or invent another outcome for a state outside the base sequence, such as extra eliminations made through a correction. The source gives no separate personal or survivors-only win condition. In the app, the moderator records the winning side with a clear reason and separately confirms the finish. Resolving a phase does not itself publish a final outcome.',
      },
      ruleRefs: ['PLB-09', 'PLB-12'],
    },
    {
      id: 'unknowns',
      title: { fa: 'ابهام‌هایی که قانون تازه نمی‌سازند', en: 'Unspecified table procedures' },
      body: {
        fa: 'متن پایه روش مشخصی برای رای به خود، امتناع رسمی، بن‌بست رای، شمارش زمان‌دار، تعداد رای‌گیری مجدد یا عدم توافق گرگ‌ها نمی‌دهد. از این سکوت، مجاز یا ممنوع بودن این کارها را نتیجه نگیرید. تا اکثریت یا انتخاب مشترک لازم فراهم نشده، نتیجه‌ای را به نام قواعد پلاتکین تحمیل نکنید.\nاگر گروه برای این وضعیت‌ها رویه‌ای می‌خواهد، آن را پیش از بازی به عنوان قانون محلی روشن و جدا ثبت کنید. آلفا، حذف با قرعه، تعداد متفاوت گرگ، شب اول بی‌قربانی یا نقش افزوده را از بخش گونه‌های دیگر وارد پایه نکنید.',
        en: 'The base text supplies no explicit procedure for self-voting, formal abstention, voting deadlock, a timed tally, a fixed number of revotes or Werewolf non-agreement. Its silence does not establish permission or prohibition. Do not impose an outcome under Plotkin’s name before the required majority or shared choice exists.\nIf the group needs such procedures, agree and record them openly as local rules before play. Do not import an alpha, random elimination, different Werewolf count, first night without a victim or extra role from another variation into the base profile.',
      },
      ruleRefs: ['PLB-01', 'PLB-10'],
    },
    {
      id: 'moderator',
      title: { fa: 'اجرای بی‌طرف گرداننده', en: 'Neutral moderator technique' },
      body: {
        fa: 'در شب، صدای پوشاننده یکنواخت به پنهان ماندن حرکت بازیکنان کمک می‌کند. همه رو به مرکز باشند. دستورهای شب را با لحن و قالب ثابت، با نام نقش در آغاز، بخوانید تا نام فرد، جهت نگاه یا تغییر صدا سرنخ ندهد. پاسخ پیشگو بی‌صدا باشد.\nگرداننده بیرون از دستورهای رسمی، درباره اتهام‌ها یا درستی ادعاها اظهار نظر نمی‌کند. با مکث، خنده یا تصحیح گفته‌های زنده‌ها از نقش‌ها محافظت یا آن‌ها را افشا نکنید. سکوت حذف‌شدگان را نیز حفظ کنید. این توصیه‌ها شیوه اجرای بازی هستند، نه توانایی یا نقش جدید.',
        en: 'Consistent covering noise during night helps conceal movement. Seat players facing the center. Use a steady script and tone, putting the role name first, so names, gaze direction or a change of voice do not become clues. Answer the Seer silently.\nOutside the official prompts, the moderator does not comment on accusations or the truth of role claims. Avoid pauses, laughter or corrections that protect or expose a role. Keep eliminated players silent too. These are moderation techniques, not additional powers or roles.',
      },
      ruleRefs: ['PLB-11'],
    },
    {
      id: 'app',
      title: { fa: 'ثبت بازی در مافیابازی', en: 'Recording play in Mafia Play' },
      body: {
        fa: 'این تعریف دو مرحله دستی دارد: شب و روز. نه فرم حمله جدا برای هر گرگ دارد، نه پاسخ خودکار پیشگو و نه رای‌گیری مرحله‌بندی‌شده. راهنمای بیداری و تصمیم واقعی جمع را دنبال کنید. می‌توانید انتخاب مشترک گرگ‌ها و یادداشت اجرای شب را فقط در یادداشت خصوصی گرداننده نگه دارید. پاسخ پیشگو را با علامت خصوصی منبع بدهید؛ این پروفایل برای آن پاسخ، مشاهده خودکار داخل برنامه نمی‌سازد.\nدر طلوع، پس از پرسش پیشگو، یک تصمیم دستی با حذف قربانی و حل مرحله ثبت کنید. در روز هم فقط پس از اکثریت، حذف و حل مرحله را ثبت کنید. اعلان عمومی جداست؛ متن آن نباید انتخاب‌های هنوز اعلام‌نشده، پاسخ پیشگو یا نقش زنده را لو بدهد. پس از اعلام نتیجه و بررسی برد، به مرحله بعد بروید. در پایان، نتیجه را با دلیل ثبت و تایید کنید. پیش از جابه‌جایی دستگاه یا مرورگر، Backup بگیرید؛ باز شدن لینک روی دستگاه دیگر، داده بازی را منتقل نمی‌کند.',
        en: 'This definition has two manual phases, night and day. It has no separate attack form for each Werewolf, automatic Seer answer or staged ballot. Follow the wake guide and the group’s actual decisions. Keep a shared victim choice and night administration in private moderator notes if needed. Answer the Seer using the source’s private signal; this profile creates no automatic in-app observation for that answer.\nAt dawn, after the Seer inquiry, record one manual ruling that eliminates the victim and resolves night. During day, record the elimination and phase resolution only after a majority. Public announcement is separate; its text must not expose an unannounced choice, the Seer answer or a living role. Announce, check the ending conditions and advance only if play continues. Record and confirm the final result with a reason. Export Backup before changing device or browser; opening the same link elsewhere does not transfer a game.',
      },
      ruleRefs: ['PLB-04', 'PLB-05', 'PLB-06', 'PLB-07', 'PLB-09', 'PLB-12'],
    },
    {
      id: 'example',
      title: { fa: 'یک دور با شمارش روشن', en: 'A worked sequence' },
      body: {
        fa: 'با ۸ بازیکن کارت‌گیر و یک گرداننده شروع کنید: ۲ گرگ، ۱ پیشگو و ۵ روستایی. شب اول گرگ‌ها یک روستایی را انتخاب می‌کنند و پیشگو یکی از گرگ‌ها را می‌پرسد. پیشگو پاسخ گرگ بودن را خصوصی می‌گیرد؛ سپس در طلوع روستایی حذف و کارتش آشکار می‌شود. اکنون ۷ زنده داریم: ۲ گرگ و ۵ انسان.\nروز اول ۴ رای به یک گرگ، اکثریت لازم را می‌سازد؛ او حذف می‌شود. ۶ زنده باقی می‌مانند: ۱ گرگ و ۵ انسان. شب بعد گرگ، پیشگو را انتخاب می‌کند؛ پیشگو هنوز پرسش همان شب را پیش از مرگ در طلوع می‌گیرد. پس از طلوع ۵ زنده داریم: ۱ گرگ و ۴ انسان. اگر روز بعد ۳ نفر به گرگ باقی‌مانده رای دهند، او حذف می‌شود و انسان‌ها می‌برند.\nاین مثال، نتیجه محاسبه‌شده از قواعد توضیح‌داده‌شده است؛ برنامه در این پروفایل آن انتخاب‌ها، اکثریت یا برد را به جای گرداننده اجرا نمی‌کند.',
        en: 'Start with eight dealt players and one moderator: two Werewolves, one Seer and five Villagers. On the first night the Werewolves choose a Villager and the Seer queries a Werewolf. The Seer privately receives the Werewolf answer; at dawn the Villager is eliminated and reveals the card. Seven remain: two Werewolves and five Humans.\nDuring day, four votes for one Werewolf form the required majority and eliminate that Werewolf. Six remain: one Werewolf and five Humans. The next night the Werewolf chooses the Seer. The Seer still makes that night’s inquiry before dying at dawn. Five then remain: one Werewolf and four Humans. If three vote for the last Werewolf the next day, that player is eliminated and the Humans win.\nThis example follows the stated rules. Under this manual profile the app does not make those choices, adjudicate the majority or declare the winner for the moderator.',
      },
      ruleRefs: ['PLB-02', 'PLB-04', 'PLB-05', 'PLB-06', 'PLB-07', 'PLB-09', 'PLB-12'],
    },
  ],
};
