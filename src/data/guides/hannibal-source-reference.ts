import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const lessonUrl = 'https://www.youtube.com/watch?v=VY15KLeWlZM';
export const hannibalSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'HREF-01',
    title: 'Mafia Legendary: preserved ten-player Hannibal and Architect lesson',
    url: lessonUrl,
    locator:
      'Native Persian automatic captions originally captured December 3, 2026; all 264 rows from 00:01 to 24:16 independently reread locally December 29, 2026. Pinned file has 31,625 bytes and SHA-256 9f0cc39bcd10d46deac5ddfc5a70619e564744eb4e6fc4c329ccf54724f48a33. Relevant windows: ten-player scope 00:17-02:10; offer/Fan 03:19-04:34; Mafia and Shadow 05:39-09:09; Champion/Doctor/Detective 09:16-13:27; Architect 14:00-18:51; Avenger/day link 19:18-22:30; NATO and Architect 22:35-23:33. This is a full caption reread, not a fresh remote retrieval, independent audio check, complete card-image review or numbered publisher edition. Other source profiles are not merged into this reference.',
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

export const hannibalSourceReferenceExamples: readonly ReferenceExample[] = [
  {
    id: 'hannibal-offer-accepted',
    title: { fa: 'پذیرش ریاست توسط پزشک', en: 'Doctor accepts the opening offer' },
    situation: {
      fa: 'هانیبال در شب معارفه، بدون مشورت با سایه، پزشک شهر را انتخاب می‌کند و پزشک می‌پذیرد. طرفدار هنوز نقش آغازین بی‌تیم خود را دارد.',
      en: 'On introduction night Hannibal chooses the Town Doctor without consulting Shadow. Doctor accepts; Fan still has its unaligned opening identity.',
    },
    result: {
      fa: 'بازیکن انتخاب‌شده گادفادر می‌شود و طرفدار نقش پزشک او را می‌گیرد. کارت یازدهمی تقسیم نمی‌شود.',
      en: 'The chosen player becomes Godfather and Fan receives the Doctor role. No eleventh card is dealt.',
    },
    limits: {
      fa: 'این مثال انتقال نقش را نشان می‌دهد؛ مصرف‌های قبلی، زره یا تاریخچه هدف را به‌طور ضمنی منتقل یا تازه نمی‌کند.',
      en: 'This establishes role transfer, not transfer or reset of prior uses, armor or target history.',
    },
    expected: {
      chosenRole: 'godfather',
      chosenTeam: 'mafia',
      fanRole: 'doctor',
      fanTeam: 'town',
      consultationAllowed: false,
      extraCardDealt: false,
    },
    source: { sourceId: 'HREF-01', url: lessonUrl, windows: ['03:19-04:29'], basis: 'direct-source-clause' },
  },
  {
    id: 'hannibal-offer-refused',
    title: { fa: 'رد پیشنهاد ریاست', en: 'Doctor refuses the opening offer' },
    situation: {
      fa: 'هانیبال پزشک شهر را برای ریاست انتخاب می‌کند، اما پزشک پاسخ منفی می‌دهد.',
      en: 'Hannibal offers leadership to the Town Doctor, who declines.',
    },
    result: {
      fa: 'طرفدار گادفادر می‌شود و بازیکن انتخاب‌شده همان پزشک شهر باقی می‌ماند. نقش رئیس از همین ده کارت ایجاد می‌شود.',
      en: 'Fan becomes Godfather while the chosen player remains Town Doctor. The leader is created within the ten dealt identities.',
    },
    limits: {
      fa: 'این شاخه برای پیشنهاد به شهروند است؛ انتخاب خود هانیبال یا سایه و همه ترتیب‌های دیگر معارفه را تعیین نمی‌کند.',
      en: 'This is the Town-offer branch. It does not define selecting Hannibal or Shadow or every other introduction action.',
    },
    expected: {
      chosenRole: 'doctor',
      chosenTeam: 'town',
      fanRole: 'godfather',
      fanTeam: 'mafia',
      extraCardDealt: false,
    },
    source: { sourceId: 'HREF-01', url: lessonUrl, windows: ['03:37-04:17'], basis: 'direct-source-clause' },
  },
  {
    id: 'hannibal-fan-selected',
    title: { fa: 'انتخاب مستقیم طرفدار', en: 'Hannibal selects Fan directly' },
    situation: {
      fa: 'هدف انتخاب هانیبال در شب معارفه، خودِ بازیکن طرفدار است.',
      en: 'Hannibal selects the player holding Fan on introduction night.',
    },
    result: {
      fa: 'در پاسخ روشن همین آموزش، طرفدار گادفادر می‌شود؛ در این شاخه نقش یک شهروند دیگر به او منتقل نمی‌شود.',
      en: 'The lesson explicitly makes Fan Godfather. This branch transfers no other Town role to Fan.',
    },
    limits: {
      fa: 'این پاسخ فقط انتخاب بازیکن طرفدار را روشن می‌کند، نه خودانتخابی هانیبال یا انتخاب سایه.',
      en: 'This answers selecting Fan, not Hannibal selecting self or Shadow.',
    },
    expected: { fanRole: 'godfather', fanTeam: 'mafia', townRoleTransferred: false, extraCardDealt: false },
    source: { sourceId: 'HREF-01', url: lessonUrl, windows: ['04:17-04:34'], basis: 'direct-source-clause' },
  },
  {
    id: 'hannibal-doctor-nato-carry',
    title: { fa: 'دو نجات پس از شب ناتو', en: 'Stored saves pass the announced NATO night' },
    situation: {
      fa: 'پزشک در تمام این سه شب زنده می‌ماند. شب اول داوطلبانه نجات نمی‌دهد تا شب دوم دو نجات داشته باشد؛ شب دوم گرداننده اعلام می‌کند مافیا ناتو انجام می‌دهد و پزشک در آن شب نجات نمی‌دهد.',
      en: 'Doctor remains alive across all three nights. Doctor voluntarily skips the first night to get two saves on the second. On the second night the moderator announces NATO and Doctor makes no save that night.',
    },
    result: {
      fa: 'در مثال خود آموزش، دو نجات برای شب سوم باقی می‌ماند. این گذر از شب ناتو، ذخیره را سه نجات نمی‌کند.',
      en: 'The lesson explicitly keeps two saves for the third night. Passing that NATO night does not increase the quota to three.',
    },
    limits: {
      fa: 'این مثالِ شب ناتوی اعلام‌شده است؛ بلاک، بازتاب، مرگ پزشک و همه حالت‌های خرج یا انقضای ذخیره را تعیین نمی‌کند.',
      en: 'This is the announced NATO-night example, not a general rule for blocking, reflection, Doctor death or every charge/expiry case.',
    },
    expected: { skipNightSaves: 0, natoNightSaves: 0, followingNightSaves: 2, accumulatedThree: false },
    source: {
      sourceId: 'HREF-01',
      url: lessonUrl,
      windows: ['11:16-12:19', '13:11-13:27'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'hannibal-champion-protected-doctor',
    title: { fa: 'حفاظت فعال و زره قهرمان', en: 'Champion active protection and armor stay distinct' },
    situation: {
      fa: 'قهرمان پزشک شهر را برای حفاظت توانایی انتخاب کرده است. سایه همان پزشک را می‌گیرد؛ پزشک قهرمان را نجات می‌دهد و تنها تیر عادی مافیا به قهرمانِ دارای زره می‌رسد. مرگ یا آسیب دیگری در این مثال نداریم.',
      en: 'Champion protects the Town Doctor ability. Shadow selects that Doctor, whose chosen save is Champion. The only ordinary Mafia shot targets Champion, who still has armor. No other damage or death is present.',
    },
    result: {
      fa: 'با کنار هم گذاشتن دو بند صریح، حفاظت قهرمان مانع بازتاب نجات پزشک می‌شود؛ نجات پزشک تیر را پیش از زره می‌گیرد. قهرمان زنده می‌ماند و زره خرج نمی‌شود.',
      en: 'Combining two explicit clauses, Champion prevents Shadow from redirecting the save chosen by Doctor. Doctor then stops the shot before armor is reached. Champion survives and armor is not spent.',
    },
    limits: {
      fa: 'این ترکیبِ محدود از دو قاعده نتیجه می‌شود، نه مثال جداگانه روایت‌شده یا حل خودکار شب. حکم ناتو، خودهدف‌گیری قهرمان یا چند آسیب از آن ساخته نمی‌شود.',
      en: 'This is a bounded deduction, not a separately narrated case or automatic night resolution. It defines no NATO immunity, Champion self-selection or multiple-damage policy.',
    },
    expected: { doctorRedirected: false, championSurvives: true, championArmorSpent: false },
    source: {
      sourceId: 'HREF-01',
      url: lessonUrl,
      windows: ['06:39-07:23', '09:16-10:43'],
      basis: 'consequence-of-explicit-clauses',
    },
  },
  {
    id: 'hannibal-avenger-night-link',
    title: {
      fa: 'انتقام شب، پیوند روز را فعال نمی‌کند',
      en: 'Night retaliation does not trigger the day link',
    },
    situation: {
      fa: 'شات عادی مافیا به انتقامجو رسیده و پزشک او را نجات نداده است. انتقامجو هانیبال را انتخاب می‌کند؛ روی هانیبال حفاظت دیگری نیست و او به یک شهروند ساده پیوند دارد.',
      en: 'An ordinary Mafia shot reaches Avenger without Doctor rescue. Avenger chooses Hannibal, who has no other protection and is linked to ordinary Town.',
    },
    result: {
      fa: 'انتقامجو و هانیبال در شب خارج می‌شوند. شهروندِ پیوندخورده با این مرگ شبانه هانیبال خارج نمی‌شود؛ اثر هانیبال به خروج روز محدود شده است.',
      en: 'Avenger and Hannibal leave at night. That night death does not remove the linked ordinary Town player; the link from Hannibal is limited to a day exit.',
    },
    limits: {
      fa: 'این مثال درباره مرگ شب هانیبال است؛ دوام پیوند، عوض‌کردن هدف، نجات هدف واکنش و زمان بررسی برد را تعیین نمی‌کند.',
      en: 'This concerns Hannibal night death. It does not define link persistence/replacement, rescue of the reaction target or victory timing.',
    },
    expected: { avengerExits: true, hannibalExits: true, linkedTownExits: false },
    source: {
      sourceId: 'HREF-01',
      url: lessonUrl,
      windows: ['19:39-20:33', '21:40-22:16'],
      basis: 'consequence-of-explicit-clauses',
    },
  },
];

const section = (id: string, faTitle: string, enTitle: string, fa: string, en: string) => ({
  id,
  title: { fa: faTitle, en: enTitle },
  body: { fa, en },
  ruleRefs: ['HREF-01'],
});

export const hannibalSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'هانیبال ده‌نفره: معارفه و توانایی‌ها',
    en: 'Hannibal ten-player lesson: roles and interactions',
  },
  sections: [
    section(
      'scope',
      'درس مشخص، با مرز مشخص',
      'Read one named lesson',
      'این مرجع، معارفه و توانایی‌های توضیح‌داده‌شده در درس ده‌نفره هانیبال و معمارِ لجندری را کنار هم می‌آورد. برای فهمیدن پیشنهاد ریاست، طرفدار، حفاظت قهرمان و برخوردهای مشخص شب از آن استفاده کنید. مثال‌ها در حد همان بندها هستند.\nاین مرجع تقسیم نقش یا اجرای خودکار ندارد. رأی عادی، نتیجه همه دوئل‌ها، هزینه همه حالت‌ها و پایان کامل بازی از این آموزش به دست نمی‌آید؛ از قواعد یک سناریوی دیگر برای پرکردن آن‌ها استفاده نشده است.',
      'This reference assembles the introduction and abilities explained in the Legendary ten-player Hannibal and Architect lesson. Use it for the leadership offer, Fan, Champion protection and defined night interactions. Each example stays within its cited clauses.\nIt provides no dealing or automatic execution. The lesson does not supply full ordinary ballots, every duel outcome, all costs or complete endings. Another scenario has not supplied those missing rules.',
    ),
    section(
      'ten-player-boundary',
      'رئیس از همین ده کارت ایجاد می‌شود',
      'Godfather is created within ten identities',
      'آموزش صریحاً درباره ده نفر است و توضیح دوازده و سیزده نفر را به بعد موکول می‌کند. آغاز معرفی‌شده شامل هانیبال و سایه در مافیا، پزشک، کارآگاه، قهرمان، معمار، انتقامجو و دو شهروند ساده در شهر، و یک طرفدار بی‌تیم است.\nبا حل پیشنهاد معارفه، گادفادر به‌عنوان سومین مافیا ایجاد می‌شود؛ گادفادر را در کنار طرفدار به‌صورت کارت یازدهم تقسیم نکنید. نام‌های موجود در ترکیب‌های دیگر، فهرست این درس را بزرگ‌تر نمی‌کنند.',
      'The lesson explicitly covers ten players and leaves twelve and thirteen for later. It starts with Hannibal and Shadow as Mafia; Doctor, Detective, Champion, Architect, Avenger and two ordinary Town; and one unaligned Fan.\nThe introduction offer creates Godfather as the third Mafia. Do not deal Godfather as an eleventh card beside Fan. Names found in another roster do not expand this lesson.',
    ),
    section(
      'offer-choice',
      'شناخت سایه، بدون مشورت در پیشنهاد',
      'Hannibal sees Shadow but chooses alone',
      'در شب معارفه، پس از معرفی بازیکنان، هانیبال سایه را می‌بیند و هم‌تیمی خود را می‌شناسد؛ بااین‌حال برای انتخاب رئیس حق مشورت با او ندارد و این انتخاب را تنها انجام می‌دهد.\nشاخه‌های روشن آموزش، پیشنهاد به شهروند و انتخاب مستقیم طرفدار هستند. از این توضیح، مجازبودن انتخاب خود هانیبال یا سایه را نتیجه نگیرید. این منع مشورتِ انتخاب ریاست، با گفت‌وگوی مشترک مافیا در شب‌های عادی یکی نیست.',
      'On introduction night after player introductions, Hannibal sees and recognizes Shadow. Hannibal nevertheless cannot consult Shadow about the leadership offer and makes that choice alone.\nThe lesson explains a Town offer and directly selecting Fan. It does not establish Hannibal selecting self or Shadow. The solo leadership choice is distinct from ordinary-night Mafia discussion.',
    ),
    section(
      'fan-branches',
      'سه پاسخ روشن برای طرفدار',
      'Keep the three Fan branches separate',
      'اگر شهروند انتخاب‌شده ریاست را بپذیرد، همان بازیکن گادفادر می‌شود و طرفدار نقش قبلی او را می‌گیرد؛ حتی اگر نقش قبلی شهروند ساده باشد. اگر شهروند نپذیرد، طرفدار گادفادر می‌شود و آن شهروند نقش خود را نگه می‌دارد. اگر هانیبال مستقیماً طرفدار را انتخاب کند، طرفدار گادفادر می‌شود.\nاین‌ها انتقال یا تعیین نقش هستند. متن، جدول انتقال مصرف‌های قبلی، زره و تاریخچه هدف را تعیین نمی‌کند؛ گرفتن یک نقش، مجوز ساختن یا تازه‌کردن خودکار همه منابعش نیست.',
      'If the selected Town player accepts, that player becomes Godfather and Fan receives the previous role, including ordinary Town. If the player refuses, Fan becomes Godfather and the selected Town role stays unchanged. Selecting Fan directly also makes Fan Godfather.\nThese are role outcomes. The lesson gives no complete transfer table for prior uses, armor or target history. Receiving a role does not establish a reset or creation of every resource.',
    ),
    section(
      'godfather-team-offense',
      'یک تصمیم مشترک: شات یا ناتو',
      'Godfather chooses the shared offense',
      'در شب‌های عادی، ابتدا سایه تنها و سپس هانیبال تنها بیدار می‌شوند. بعد تیم مافیا با هم درباره انتخاب‌هایشان حرف می‌زنند و گادفادر تصمیم نهایی شات یا ناتو را می‌گیرد. نقش‌های شهر پس از خواب مافیا بیدار می‌شوند؛ نوبت قهرمان پیش از مافیا جدا توضیح داده شده است.\nناتو جایگزین شات مشترک است و به حضور گادفادر نیاز دارد. این توانایی را با یک کارت مستقل اضافه یا دو شلیک مستقل تیم یکی نگیرید. سقف ناتو در کل بازی، هزینه خطا و جانشینی تصمیم پس از خروج رئیس در این درس کامل گفته نشده‌اند.',
      'On ordinary nights Shadow wakes alone, then Hannibal alone. Mafia then discuss their choices together and Godfather chooses the final shot or NATO. Town wake after Mafia sleep; Champion separately acts before Mafia.\nNATO replaces the shared shot and requires Godfather to remain in play. It is not an added separate card or two independent team shots. The lesson does not fully state NATO lifetime limits, wrong-guess costs or shot succession after Godfather leaves.',
    ),
    section(
      'shadow-reflection',
      'بازتاب عمل به خودِ عامل',
      'Shadow returns the action to its actor',
      'سایه برای شهروند نقش‌دار توضیح داده می‌شود: توانایی بازیکن انتخاب‌شده به خودش برمی‌گردد. مثال صریح پزشک، نجات انتخابی او را به خود پزشک برمی‌گرداند؛ مثال کارآگاه، استعلام را به خود او برمی‌گرداند و نتیجه منفی است.\nاز این دو مثال، قانون جامع مصرف، اعتبار عمل با مرگ همان شب یا هدف‌های مجاز از همه تیم‌ها ساخته نمی‌شود. حفاظت فعال قهرمان در بخش جدا، همین اثر سایه را روی توانایی شهروندِ حفاظت‌شده مهار می‌کند.',
      'Shadow is described against powered Town: the selected player action returns to its actor. The explicit Doctor example redirects the chosen save to Doctor. The Detective example becomes a self inquiry with a negative result.\nThose examples do not define all charging, same-night death or all-team targeting policies. Champion active protection, described separately, protects the selected Town ability against this Shadow effect.',
    ),
    section(
      'shadow-shot-limit',
      'سایه و شات، با محدودیت همان عبارت',
      'Keep the combined Shadow-and-shot limit scoped',
      'آموزش اجازه می‌دهد بازیکنی که سایه گرفته، همان شب هدف شات هم باشد. سپس درباره تکرار پیاپی «سایه‌شات» هشدار می‌دهد و این ترکیب را غیرپیاپی می‌داند.\nاین بیان را بی‌دلیل به قانون «هرگز هدف قبلی را تکرار نکن» یا ممنوعیت هر نوع عمل سایه در تمام شب‌های یکی‌درمیان تبدیل نکنید. قرارداد کامل تکرارِ عمل مستقل سایه و همه حالت‌های هدف هنوز از این توضیح به دست نمی‌آید.',
      'The lesson allows a Shadow-selected player to be shot that same night. It then rejects consecutive repetition of the combined Shadow-and-shot procedure.\nDo not turn that wording into a universal same-target ban or a ban on every Shadow action on alternating nights. The full repeat contract for Shadow acting without that combined procedure remains unstated.',
    ),
    section(
      'champion',
      'قهرمان هم انتخاب دارد، هم زره',
      'Champion has active protection and separate armor',
      'قهرمان هر شب پیش از مافیا بیدار می‌شود و یک نفر را نشان می‌دهد. اگر آن فرد شهروند نقش‌دار باشد، توانایی او در برابر سایه حفاظت می‌شود. بنابراین قهرمانِ این درس فقط یک زره منفعل نیست.\nجدا از آن انتخاب، قهرمان یک بار از شات شب جان سالم می‌برد و زره‌اش از بین می‌رود. نجات پزشک پیش از زره حساب می‌شود؛ با نجات، سهم زره خرج نمی‌شود. این زره برای رأی روز معرفی نشده و مصونیت ناتو هم از آن نتیجه نمی‌شود. خودانتخابی و تکرار هدفِ حفاظت فعال کامل تعیین نشده‌اند.',
      'Champion wakes every night before Mafia and points to a player. A powered Town recipient has its ability protected against Shadow. Champion in this lesson is therefore not only passive armor.\nSeparately, Champion survives one night shot and loses that armor. Doctor protection comes first, preserving armor when Doctor saves. The armor is not a day-vote shield and supplies no stated NATO immunity. Active self-selection and repeat policy remain incomplete.',
    ),
    section(
      'doctor',
      'یک نجات عادی و فرصت ذخیره',
      'Doctor normal save and the taught boost',
      'پزشک در حالت عادی یک نجات دارد و در کل بازی دو بار می‌تواند خودش را نجات دهد. آموزش یک نوبت نجات‌ندادن داوطلبانه را برای داشتن دو نجات در شب بعد توضیح می‌دهد.\nدر گفت‌وگوی بعدی، ساختن سه نجات با گذشتن دوباره رد می‌شود. این فرصتِ آموزش‌داده‌شده، انباشت نامحدود نیست. متن جدول کامل زمان خرج، انقضا، هدف تکراری و همه حالت‌های نجات‌ندادن اجباری را تعیین نمی‌کند.',
      'Doctor normally has one save and two self-saves for the game. The lesson describes a voluntary no-save opportunity that supplies two saves on the following night.\nThe later exchange rejects skipping again to accumulate three. This taught boost is not unlimited accumulation. Exact charge, expiry, repeated-target rules and every forced non-action case are not completely defined.',
    ),
    section(
      'doctor-nato-carry',
      'شب ناتوی اعلام‌شده ذخیره را نمی‌سوزاند',
      'Stored two saves pass the announced NATO night',
      'مثال صریح این است: پزشک شب اول نجات نمی‌دهد تا شب دوم دو نجات داشته باشد. شب دوم مافیا ناتو را به‌جای شات انتخاب می‌کند، گرداننده آن را اعلام می‌کند و پزشک نجات نمی‌دهد. در پاسخ آموزش، دو نجات برای شب سوم باقی می‌ماند.\nمثال، زنده‌ماندن پزشک تا شب سوم را فرض می‌کند. آن را قانون بقای قدرت پس از مرگ، ذخیره‌سازی تازه با هر ناتو یا بازپرداخت تمام عمل‌های ناموفق ننامید.',
      'The explicit example has Doctor skip night one to receive two saves on night two. Mafia choose NATO instead of the shot on night two; the moderator announces it and Doctor makes no save. The lesson keeps the two saves for night three.\nThe example assumes Doctor remains alive. It is not a rule for actions after death, a fresh boost from every NATO night or a refund for every unsuccessful action.',
    ),
    section(
      'doctor-shadow',
      'بازتابِ پزشک دارای دو نجات',
      'Shadow on the boosted Doctor',
      'در پرسش مشخص درباره پزشکی که آن شب دو نجات دارد، پاسخ می‌گوید زیر اثر سایه فقط خودش را با یک نجات حفظ می‌کند. این پاسخ، اثر آن انتخاب را به یک خودنجات محدود می‌کند.\nآموزش جدا نمی‌گوید چند سهم ذخیره می‌سوزد، چیزی برای بعد می‌ماند یا این نجات از دو خودنجات کل بازی کم می‌شود. این شمارنده‌ها را از عبارت «یک خودنجات» حدس نزنید و عمل اجباری زیر سایه را نجات‌ندادن داوطلبانه برای ساخت ذخیره تازه حساب نکنید.',
      'For the specific question about Doctor having two saves that night, the answer describes one self-save under Shadow. The resulting effect is a single self-save.\nIt does not separately state stored quota consumption, any remainder or whether the game-long self-save counter is charged. Do not infer those counters from the effect, or treat forced Shadow non-action as the voluntary skip that creates a new boost.',
    ),
    section(
      'detective',
      'دو استعلام مثبت و رئیس منفی',
      'Detective known result table',
      'در این درس، هانیبال و سایه استعلام مثبت دارند و گادفادر منفی است. مثال بازتاب سایه بر کارآگاه هم منفی می‌شود، چون استعلام به خود کارآگاه برگشته است.\nاین جدول را با منفی‌بودن بار اولِ دان در یک سناریوی دیگر جایگزین نکنید. اجازه خودانتخابی، گذشتن، تکرار، دریافت جواب با مرگ عامل یا هدف و سقف‌های دیگر از همین چند جمله کامل مشخص نمی‌شوند.',
      'Hannibal and Shadow are the two positive Mafia inquiries in this lesson; Godfather is negative. Shadow on Detective also produces a negative result by returning the inquiry to Detective.\nDo not replace this with another scenario first-inquiry Don exception. Self-selection, passing, repeats, dying actor/subject delivery and other limits are not fully supplied by these statements.',
    ),
    section(
      'architect-speech',
      'اعلان کارت هنگام نوبتِ گیرنده',
      'Announce at the scheduled turn of the recipient',
      'معمار شب یک گیرنده برای کارت انتخاب می‌کند. کارت تا رسیدن نوبت خودِ گیرنده محرمانه می‌ماند. در مثال دقیق، گیرنده در آغاز نوبتش چالش می‌دهد: اگر دعوت‌شده قرار است اول حرف بزند، آن چالش می‌تواند پیش از اعلان کارت اجرا شود؛ اگر صحبت چالش را به بعد از خودش موکول کند، گرداننده همان‌جا کارت را اعلام می‌کند.\nگیرنده یک حریف انتخاب می‌کند؛ حریف، گیرنده، حریف و گیرنده، هرکدام سی ثانیه حرف می‌زنند. از این مثال، قاعده اعلان در هر صحبت زودترِ گیرنده هنگام هر چالش دیگری ساخته نمی‌شود.',
      'Architect selects a card recipient at night. The card stays private until the scheduled turn of that recipient. In the precise example the recipient invites a challenge at that turn: if the challenger speaks first, that challenge can precede card announcement; if the challenge is deferred until after the recipient, the moderator announces the card immediately.\nThe recipient selects an opponent. Opponent, recipient, opponent and recipient each speak for thirty seconds. This does not establish an announcement trigger for every earlier challenge speech by that player.',
    ),
    section(
      'architect-vote-order',
      'نفر شروع و جهت رأی را جدا ثبت کنید',
      'Record vote start and direction separately',
      'معمار در همان انتخاب شب، نفر شروع رأی و جهت حرکت رأی را تعیین می‌کند. نفر آخر، انتخاب مستقلی نیست؛ از شروع و جهت به دست می‌آید. توصیه گفت‌وگو درباره آخررأی‌بودن معمار، یک اجبار تازه برای همه بازی‌ها نمی‌سازد.\nاگر نفر شروع در شب شات شده باشد، نفر بعد در همان جهت تعیین‌شده شروع می‌کند؛ این الزاماً جهت ساعت‌گرد نیست. نفر شروع را هم با گیرنده کارت یکی فرض نکنید. نصاب، حق رأی همه افراد و نتیجه تساوی دوئل کامل گفته نشده‌اند.',
      'During the night choice Architect selects the first voter and voting direction. The last voter is not a separately fixed choice; it follows that start and direction. Strategy discussion about Architect taking the last vote creates no universal requirement.\nIf the starting voter is shot at night, the next person in the selected direction starts. That is not automatically clockwise. Starting voter is not necessarily the card recipient. Full electorate, thresholds and tied-duel outcome remain unstated.',
    ),
    section(
      'architect-death-limits',
      'ضمیرهای مبهم، قانون کامل مرگ نیستند',
      'Do not overread the Architect death exchange',
      'گفت‌وگوی کوتاه درباره شات، بازگشت کارت و سایه در ۱۷:۵۹ تا ۱۸:۲۲ ضمیرهای روشنی برای همه عامل‌ها ندارد. از این کپشن نمی‌توان برای تمام حالت‌های مرگ معمار، گیرنده یا بازتاب کارت حکم واحد داد.\nدو بند روشن‌تر را جدا نگه دارید: جابه‌جایی نفر شروعِ شات‌شده در جهت رأی، و مثال پایانیِ تحویل کارت طراحی‌شده با مرگ ناتویی معمار. هیچ‌کدام سقف یک‌بار یا هرشب کارت، خودهدف‌گیری، انتخاب رئیس یا تساوی دوئل را حل نمی‌کنند.',
      'The short shot, card-return and Shadow exchange at 17:59-18:22 leaves pronouns unclear. These captions do not establish one outcome for every Architect death, recipient death or reflected-card case.\nKeep two clearer clauses separate: replacing the shot starting voter in the selected direction, and the later example preserving a planned card after Architect NATO death. Neither supplies a once-only/every-night card cap, self-selection, Godfather selection or tied-duel result.',
    ),
    section(
      'avenger',
      'نجات، فعال‌شدن و هدف واکنش',
      'Avenger activation and reaction targets',
      'شات عادی مافیای نجات‌نیافته، انتقامجو را برای واکنش فعال می‌کند. اگر پزشک او را نجات دهد، فعال نمی‌شود و از هدف شات بودن خود هم باخبر نمی‌شود.\nانتخاب هانیبال یا سایه، همان مافیای استعلام‌مثبت را همراه انتقامجو خارج می‌کند. با انتخاب گادفادر یا شهروند ساده فقط انتقامجو خارج می‌شود. طبق شرط بیان‌شده «مافیای استعلام‌مثبت»، شهروند نقش‌دار هم چنین هدف مؤثری نیست؛ این نتیجه از شرط است، نه یک مثال جداگانه برای همه نقش‌ها. اثر حفاظت روی هدف معتبر واکنش کامل تعیین نشده است.',
      'An unsaved ordinary Mafia shot activates Avenger. If Doctor saves Avenger, no activation occurs and Avenger does not learn that the shot targeted them.\nChoosing Hannibal or Shadow removes that inquiry-positive Mafia together with Avenger. Choosing Godfather or ordinary Town removes only Avenger. Powered Town likewise fails the stated inquiry-positive Mafia condition; that is a consequence of the condition, not a separately narrated case for every role. Protection on a valid reaction target is not fully defined.',
    ),
    section(
      'hannibal-day-link',
      'پیوند هانیبال با خروج روز کار می‌کند',
      'Hannibal link triggers on a day exit',
      'هانیبال دنبال شهروند ساده برای پیوندش می‌گردد. اگر به شهروند ساده پیوند داشته باشد، خروج روز او با رأی عادی یا رأی معماری، همان شهروند را هم همراهش خارج می‌کند.\nآموزش صریحاً می‌گوید اگر انتقامجو هانیبال را در شب بزند، شهروند پیوندخورده از این مرگ شبانه خارج نمی‌شود. این بند، دوام چندروزه پیوند، تعویض هدف، لغو، حفاظت یا زمان قطعی برد را تعیین نمی‌کند. پیوند ماندگارِ میز دادستان را به این نقش قرض ندهید.',
      'Hannibal seeks ordinary Town for the link. When linked to ordinary Town, Hannibal leaving by an ordinary day vote or Architect vote removes that Town player too.\nThe lesson expressly says Avenger killing Hannibal at night does not remove the linked Town player. This does not define multi-day persistence, target replacement, cancellation, protection or the victory checkpoint. Dadsetan table persistent-link rules do not supply this missing contract.',
    ),
    section(
      'nato-power-differences',
      'ناتو روی دو توانایی یک نتیجه ندارد',
      'NATO has two distinct power consequences',
      'انتقامجویی که با ناتو خارج شده، واکنش شلیک ندارد؛ سلاخی با شات عادی یکی نیست. در گفت‌وگوی پایانی جدا، معمارِ خارج‌شده با ناتو همچنان کارت ازقبل طراحی‌شده‌اش را تحویل می‌دهد.\nاین مقایسه دو حالت جداست، نه دو ناتوی هم‌زمان در یک شب. بقای کارت معمار، مجوز بقای همه توانایی‌ها با هر مرگی نیست؛ غیرفعال‌شدن واکنش انتقامجو هم تمام اثرهای ازقبل ثبت‌شده را باطل نمی‌کند.',
      'Avenger killed through NATO has no retaliatory shot; slaughter is distinct from an ordinary shot. In the separate closing Architect discussion, the previously planned card can still be delivered despite Architect being NATO-killed.\nThese are two separate cases, not two simultaneous NATO attacks in one night. Architect card survival is not permission for every power to survive every death; Avenger losing its reaction does not erase all previously registered effects.',
    ),
    section(
      'worked-examples',
      'شش مثال با نتیجه محدود',
      'Six bounded source cases',
      hannibalSourceReferenceExamples
        .map(
          (value, index) =>
            `${index + 1}. ${value.title.fa}\n${value.situation.fa}\n${value.result.fa}\n${value.limits.fa}`,
        )
        .join('\n\n'),
      hannibalSourceReferenceExamples
        .map(
          (value, index) =>
            `${index + 1}. ${value.title.en}\n${value.situation.en}\n${value.result.en}\n${value.limits.en}`,
        )
        .join('\n\n'),
    ),
    section(
      'remaining-scope',
      'مرز راهنما و قواعد لازم برای میز کامل',
      'What a complete table still needs',
      'بندهای معارفه و برخوردهای بالا پاسخ‌های واقعی همین درس هستند؛ لازم نیست وجودشان دوباره پرسیده شود. اما رأی عادیِ ورود و خروج، حق رأی و تساوی، همه پایان‌ها و زمان بررسی برد، ترتیب کامل شهر و حل اثرها، و همه هدف‌ها و هزینه‌ها در این درس کامل نیستند.\nبرای معمار، سقف کارت، خودهدف‌گیری، انتخاب رئیس، مرگ گیرنده و تساوی دوئل باز می‌مانند. انتقال منابع طرفدار، هزینه خودنجاتِ بازتاب‌شده، تکرار مستقل سایه و دوام پیوند هانیبال هم به قرارداد روشن همان نسخه نیاز دارند. این مرجع با تعریف یک میز دلخواه آن‌ها را پر نمی‌کند؛ شاهدش کپشن خودکارِ کامل خوانده‌شده است، نه تأیید مستقل صدا یا همه تصویرها.',
      'The introduction and interactions above are actual answers from this lesson; their existence need not be asked again. Ordinary entry/exit ballots, voter rights and ties, all endings and victory checkpoints, complete Town/effect order and every target/cost policy are still missing.\nArchitect card cap, self/Godfather selection, recipient death and tied duel remain open. Fan resource transfer, reflected self-save charging, standalone Shadow repeats and Hannibal link persistence also need exact rules for a full edition. This reference supplies no invented table defaults. Its evidence is a complete automatic-caption reading, not independent audio or complete visual verification.',
    ),
  ],
};

export const hannibalSourceReferenceEntry = {
  id: 'hannibal-source-reference',
  scenarioId: 'fa_hannibal',
  version: 'sources-2026-12-29-reference-1',
  support: 'source-reference',
  scope: {
    fa: 'مرجع درس ده‌نفره لجندری برای پیشنهاد ریاست، طرفدار و برخوردهای مشخص توانایی‌ها، با مثال‌های محدود و مرزهای روشن.',
    en: 'Reference for the Legendary ten-player lesson, opening offer, Fan and defined ability interactions, with bounded examples and explicit limits.',
  },
  examples: hannibalSourceReferenceExamples,
  sourcePins: [
    {
      sourceId: 'HREF-01',
      sha256: '9f0cc39bcd10d46deac5ddfc5a70619e564744eb4e6fc4c329ccf54724f48a33',
      bytes: 31625,
    },
  ],
  sources: hannibalSourceReferenceSources,
  guide: hannibalSourceReferenceGuide,
} as const;
