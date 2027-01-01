import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const articleUrl = 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-takavar/';

export const rangerSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'RREF-01',
    title: 'Mafia Persian: Ranger article and author-labelled replies',
    url: articleUrl,
    locator:
      'Fresh in-session rendered capture retrieved January 1, 2027 at 02:20:15.362 UTC, still December 31, 2026 in America/Los_Angeles. The full article, all 58 captured comment nodes with parent author classes, and footer were independently read by the guide author and root integrator. Raw JSON: 53,654 bytes; SHA-256 ee0cfcda716fbaf90d9e20f4649c796f5dab264369eeb50d0c87984d059a04f0. Decoded body: 26,876 UTF-8 bytes; SHA-256 d41a1995d80b5fbcd4491ce6ae48b226fd13c7ec16fbc38728d85adeae14f6a1. Role prose, supplementary notes and dated author replies supply the bounded clauses below. This bot-publisher article is not a numbered Salamat rulebook. No actual lesson captions, audio, hidden comments or unseen linked bodies were read for this guide.',
    accessedAt: '2027-01-01T02:20:15.362Z',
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
    readonly locators: readonly string[];
    readonly basis: 'direct-source-clause' | 'consequence-of-explicit-clauses';
  };
}

function example(
  id: string,
  titleFa: string,
  titleEn: string,
  situationFa: string,
  situationEn: string,
  resultFa: string,
  resultEn: string,
  limitsFa: string,
  limitsEn: string,
  expected: ReferenceExample['expected'],
  locators: readonly string[],
  basis: ReferenceExample['source']['basis'] = 'direct-source-clause',
): ReferenceExample {
  return {
    id,
    title: { fa: titleFa, en: titleEn },
    situation: { fa: situationFa, en: situationEn },
    result: { fa: resultFa, en: resultEn },
    limits: { fa: limitsFa, en: limitsEn },
    expected,
    source: { sourceId: 'RREF-01', url: articleUrl, locators, basis },
  };
}

export const rangerSourceReferenceExamples: readonly ReferenceExample[] = [
  example(
    'ranger-reacts-to-boss',
    'واکنش تکاور به رئیس',
    'Ranger reacts against Boss',
    'مافیا تکاور را شات کرده و تکاور در واکنش به رئیس مافیا شلیک می‌کند. اثر دیگری در مثال نیست.',
    'Mafia shoots Ranger, who reacts by shooting Boss. No other effect is present.',
    'نکته نخست مقاله می‌گوید هیچ‌یک از تکاور و رئیس خارج نمی‌شوند.',
    'The article’s first note leaves both Ranger and Boss in play.',
    'این برخوردِ شلیک واکنشی با رئیس است؛ حکم شات معمول مافیا به رئیس یا همه شلیک‌های هم‌زمان نیست.',
    'This is the reactive Ranger shot at Boss, not an ordinary Mafia shot at Boss or every concurrent attack.',
    { rangerEliminated: false, bossEliminated: false, ordinaryMafiaShotAtBossSpecified: false },
    ['Article supplementary note 1'],
  ),
  example(
    'ranger-saved-mafia-target',
    'پزشک، مافیای هدف را نجات می‌دهد',
    'Doctor saves Ranger’s Mafia target',
    'تکاور فعال‌شده به ناتو یا گروگانگیر شلیک می‌کند و پزشک همان مافیا را نجات داده است. برخورد دیگری نداریم.',
    'An activated Ranger shoots NATO or Hostage Taker, and Doctor saves that Mafia target. No other collision occurs.',
    'پاسخ اول نوامبر ۲۰۲۳ می‌گوید هیچ‌کس خارج نمی‌شود؛ پاسخ ۲۷ نوامبر هم ماندن مافیای نجات‌یافته را تأیید می‌کند.',
    'The November 1, 2023 author reply says nobody exits; the November 27 reply also confirms that the saved Mafia remains.',
    'این یک هدف و نجات مشخص است؛ ظرفیت دو تیر، هزینه تیر و تقدم همه مرگ‌ها از آن معلوم نمی‌شوند.',
    'This is one specified target and save, not a complete double-hit, charge or concurrent-death policy.',
    { mafiaTargetEliminated: false, rangerEliminated: false, completeDamageTableSpecified: false },
    [
      '#comment-1114 question / #comment-1115 author reply, 2023-11-01',
      '#comment-1122 question item 3 / #comment-1125 author reply item 3, 2023-11-27',
    ],
  ),
  example(
    'ranger-hostaged-and-saved',
    'تکاور گروگان‌گرفته‌شده و نجات پزشک',
    'Hostaged Ranger receives Doctor’s save',
    'تکاور همان شب هدف شات مافیا و گروگانگیری است؛ پزشک تکاور را نجات می‌دهد.',
    'Ranger is both the Mafia-shot target and hostaged that night; Doctor saves Ranger.',
    'پاسخ ۱۷ فوریه ۲۰۲۴ شلیک واکنشی را به‌دلیل بلاک نمی‌پذیرد و با نجات پزشک، تکاور را نگه می‌دارد.',
    'The February 17, 2024 reply disallows the blocked reaction and keeps Ranger in play with Doctor’s save.',
    'این پاسخ، مرگ پزشک، ناتو یا همه هزینه‌های فرصت مسدودشده را تعیین نمی‌کند.',
    'This reply does not specify Doctor-death interactions, NATO or every blocked-use charge.',
    { rangerMayReact: false, rangerEliminated: false, blockedUseChargeSpecified: false },
    ['#comment-1135 question / #comment-1137 author reply, 2024-02-17'],
  ),
  example(
    'ranger-hostaged-gun-holder',
    'تفنگ روزِ گیرنده گروگان‌گرفته‌شده',
    'A hostaged recipient keeps the day-gun action',
    'بازیکنی شب گروگان گرفته شده و همان شب تفنگ دریافت کرده است؛ می‌خواهد روز بعد استفاده کند.',
    'A player is hostaged and receives a gun that night, then wants to use it the next day.',
    'پاسخ نویسنده ۸ سپتامبر ۲۰۲۴، استفاده از تفنگ در روز را مجاز می‌داند.',
    'The September 8, 2024 author reply allows that day-gun use.',
    'مهلت پیش از رأی و محدودیت سه‌نفره باقی‌اند. این حکم را به تفنگ زودیاک تعمیم ندهید.',
    'The pre-ballot deadline and final-three limit remain. This ruling is not imported into Zodiac.',
    { hostageBlockAlonePreventsDayGun: false, otherDayGunRestrictionsRemoved: false },
    ['#comment-1295 question / #comment-1299 author reply, 2024-09-08'],
  ),
  example(
    'ranger-guard-live-day-shot',
    'تفنگ جنگی به نگهبان زره‌دار',
    'A live day gun hits armored Guard',
    'نگهبان هنوز زره روزش را دارد و هدف تفنگ جنگی روز قرار می‌گیرد.',
    'Guard still has its day armor and receives a live day-gun shot.',
    'نگهبان می‌ماند؛ نقش و افتادن زره اعلام می‌شود. طبق نکته ۸، پس از افتادن زره، نگهبانی شب هم ندارد.',
    'Guard remains, with its role and armor loss announced. Under note 8, losing armor also ends night guarding.',
    'این افشا برای همین برخورد مستند است؛ پاسخ کلی یک بازدیدکننده، حکم نویسنده یا مصونیت نامحدود نیست.',
    'This disclosure belongs to the stated collision; a visitor’s broad reply is not the author ruling or unlimited immunity.',
    { guardEliminated: false, dayArmorLost: true, guardRoleAnnounced: true, laterNightGuardAbility: false },
    ['#comment-1136 question / #comment-1138 author reply, 2024-02-17', 'Article supplementary note 8'],
    'consequence-of-explicit-clauses',
  ),
  example(
    'ranger-unused-gun-burns',
    'تفنگ جنگیِ استفاده‌نشده',
    'A live gun is left unused',
    'تفنگدار تفنگ جنگی داده و گیرنده روز بعد از آن استفاده نمی‌کند.',
    'Gunsmith distributes a live gun and its recipient leaves it unused the following day.',
    'پاسخ ۱۸ ژوئن ۲۰۲۳، تفنگ را سوخته و کسرشده از موجودی می‌داند؛ این تحویل به موجودی برنمی‌گردد.',
    'The June 18, 2023 reply burns the gun and deducts it from Gunsmith’s stock; this delivery is not refunded.',
    'مرگ شبانه گیرنده، مرگ تفنگدار و تحویل نامعتبر، قرارداد بازگشت جداگانه می‌خواهند.',
    'A recipient’s night death, Gunsmith’s death and invalid delivery remain separate return questions.',
    { unusedLiveGunBurned: true, unusedDeliveryRefunded: false, deadRecipientPolicySpecified: false },
    ['#comment-1100 question / #comment-1101 author reply, 2023-06-18'],
  ),
  example(
    'ranger-final-three-gun',
    'تفنگ در سه‌نفره توصیف‌شده',
    'A gun reaches the described final three',
    'بازی در مرحله سه‌نفره یا کی‌آس/دست‌دادنِ پرسش است و تفنگدار می‌خواهد تفنگ بدهد.',
    'Play is at the question’s final-three or chaos/handshake stage, and Gunsmith wants to distribute a gun.',
    'پاسخ ۶ سپتامبر اجازه تحویل می‌دهد، ولی استفاده را در این مرحله نمی‌پذیرد و تفنگ را بی‌اثر می‌نامد.',
    'The September 6 reply permits distribution but disallows use at this stage and describes the gun as ineffective.',
    'این بند، جدول کامل ورود به کی‌آس، ترتیب دست‌دادن یا همه شرایط برد نیست.',
    'This does not establish a complete chaos-entry, handshake or victory protocol.',
    { distributionAllowed: true, gunUseAllowedInDescribedStage: false, completeHandshakeSpecified: false },
    ['#comment-1104 question / #comment-1105 author reply, 2023-09-06'],
  ),
  example(
    'ranger-morning-parity-gun',
    'برابری صبح و تفنگ در دست شهروند',
    'Morning parity with a Town-held live gun',
    'فرض پرسش این است که صبح شهر و مافیا برابر شده‌اند و شهروندی تفنگ جنگی دارد.',
    'The question assumes Town and Mafia are equal in the morning and a Town player holds a live gun.',
    'پاسخ ۱۶ اکتبر ۲۰۲۳ بازی را ادامه نمی‌دهد. تفنگِ هنوز شلیک‌نشده، فرصت اضافه روز ایجاد نمی‌کند.',
    'The October 16, 2023 reply stops play. A still-held gun creates no extra day opportunity.',
    'این جمله نام برنده یا تقدم همه واکنش‌های شب را تعیین نمی‌کند. فرض صبح، قاعده شمارش وسط حل اثرها نیست.',
    'That sentence gives neither a named winner nor complete night-reaction priority. The assumed morning is not a mid-resolution count rule.',
    { playContinues: false, heldGunCreatesExtraDay: false, completeWinnerOrderSpecified: false },
    ['#comment-1112 question, 2023-10-13 / #comment-1113 author reply, 2023-10-16'],
  ),
];

function section(
  id: string,
  faTitle: string,
  enTitle: string,
  fa: string,
  en: string,
): ScenarioGuideV1['sections'][number] {
  return { id, title: { fa: faTitle, en: enTitle }, body: { fa, en }, ruleRefs: ['RREF-01'] };
}

export const rangerSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: { fa: 'تکاور؛ مرجع مافیا پرشین', en: 'Ranger: Mafia Persian source reference' },
  sections: [
    section(
      'scope',
      'قواعد کدام روایت را می‌خوانید؟',
      'Use the named Mafia Persian account',
      'این مرجع، مقاله تکاور مافیا پرشین و پاسخ‌های نویسنده همان صفحه را کنار هم می‌گذارد. مقاله، هر ۵۸ دیدگاه و نشانه نویسنده پاسخ‌ها در ۳۱ دسامبر ۲۰۲۶ به وقت لس‌آنجلس کامل خوانده شده‌اند؛ زمان UTC دریافت، اول ژانویه ۲۰۲۷ است. تاریخ هر پاسخ، تاریخ انتشار همان دیدگاه است.\nبرای مرور نقش‌ها، تفنگ و برخوردهای مشخص از این متن استفاده کنید. این مدخل تقسیم نقش یا اجرای خودکار ندارد. مقاله بات، قاعده‌نامه شماره‌دار سلامت یا متن تأییدشده تمام فصل‌ها نیست؛ آموزش تلویزیونی قدیمی و گرگینه هم با آن یکی فرض نشده‌اند.',
      'This reference brings together Mafia Persian’s Ranger article and its own author replies. The full article, all 58 comments and reply-author markers were read on December 31, 2026 in Los Angeles; the UTC capture falls on January 1, 2027. Reply dates identify those individual comments.\nUse it for the roles, guns and specific collisions below. This entry has no dealing or automatic execution. The bot article is not a numbered Salamat manual or a confirmed account of every season; the older television lesson and Gorgine guide remain separate.',
    ),
    section(
      'roster-and-counts',
      'نام نقش‌ها با ترکیب آماده فرق دارد',
      'Role names do not freeze a numbered deck',
      'مقاله تعدادهای ۱۰، ۱۲، ۱۳ و ۱۵ را مجاز می‌نامد. نام‌های مافیا، رئیس، ناتو و گروگانگیرند. پنج نقش ویژه شهر، کارآگاه، پزشک، تکاور، نگهبان و تفنگدارند و شهروند ساده هم آمده است. مذاکره‌کننده و جذب به مافیا در این روایت وجود ندارند.\nتعداد نسخه هر نقش و همه شهروندهای ساده به‌صورت جدول کامل چاپ نشده است. از فهرست نام‌ها، ترکیب دقیق یا فرمول افزایش مافیا نسازید. اشاره پاسخ ژوئیه به تکاور پلاس یا خرابکار در بعضی جمع‌های پانزده‌نفره، انتخاب اجباری مقاله نیست.',
      'The article names 10, 12, 13 and 15 as permitted counts. Its Mafia names are Boss, NATO and Hostage Taker. The five named Town power roles are Detective, Doctor, Ranger, Guard and Gunsmith, alongside ordinary Town. This account removes Negotiator and Mafia recruitment.\nIt supplies no complete per-count role-copy table. The list is not an exact deck or Mafia-scaling formula. The July reply mentions Ranger Plus or Saboteur in some fifteen-player groups without making either compulsory.',
    ),
    section(
      'opening',
      'روز و شب معارفه، سپس بازی فعال',
      'Begin with the described introduction',
      'پس از تقسیم نقش، هر نفر روز معارفه یک بار خود را معرفی می‌کند. شب معارفه برای شناخت مافیا و آشنایی گرداننده با نقش‌هاست؛ مافیا شات نمی‌زند و شهر هم توانایی اجرا نمی‌کند.\nروز بعد، صحبت همراه چالش و سپس رأی و دفاع دارد. شب فعال بعد از آن می‌آید. گروگانگیر فقط در شب نخست یاران را می‌شناسد و در شب‌های بعد با آنان بیدار نمی‌شود. این ترتیب با شروع شب فعالِ بعضی سناریوهای دیگر فرق دارد.',
      'After roles are dealt, each player introduces themself once during the introduction day. The introduction night is for Mafia recognition and the moderator identifying roles: Mafia does not shoot and Town uses no power.\nThe next day has discussion with challenges, voting and defense, followed by the active night. Hostage Taker recognizes teammates only on the initial night and does not wake with them later. Keep this opening distinct from scenarios starting with an active night.',
    ),
    section(
      'speech-and-disclosure',
      'گفت‌وگو و افشای نقش',
      'Apply the stated speech and disclosure limits',
      'مقاله برای روز عادی تعداد چالش را محدود نمی‌کند، اما چالش اضافه و روسی تعریف نمی‌کند. شهروند نباید نقشی را مستقیم آشکار کند، درخواست نگهبانی کند یا خروج اختیاری را وسیله تهدید قرار دهد؛ متن برای این کارها کیک می‌گوید.\nخروج با رأی، ساید را همان لحظه آشکار نمی‌کند و به استعلام وضعیت روز بعد واگذار شده است. تفنگ جنگی روز، پس از وصیت، ساید هدف را آشکار می‌کند. زمان دقیق صحبت و همه استثناهای افشا از این بندها به‌تنهایی معلوم نمی‌شوند.',
      'Ordinary days have no stated challenge-count limit, but no extra or Russian challenge. The article says Town must not directly reveal a role, request Guard protection or threaten voluntary departure; it assigns removal for those acts.\nA voted exit does not immediately reveal the side; the article defers it to the next day’s status inquiry. A live day-gun victim gives a final speech before its side is announced. These clauses alone do not freeze speech durations or every disclosure exception.',
    ),
    section(
      'ballot-rights',
      'حق رأی مدافعان',
      'Keep the stated defender rights precise',
      'با دو مدافع، مقاله می‌گوید به هم رأی دوم نمی‌دهند. بقیه می‌توانند در دور دوم رأی بدهند یا ندهند. پاسخ نویسنده ۲۷ نوامبر ۲۰۲۳ به پرسش سه مدافع یا بیشتر، رأی‌دادن آنان به هم را مجاز می‌داند.\nفرمول عددی ورود و خروج، رأی به خود، چند رأی هم‌زمان، حالت یک مدافع و همه حقوق رأی در این مقاله کامل نشده‌اند. قواعد کلاسیک شخصی یا مثال مقاله دیگر را جای این سکوت‌ها ننشانید.',
      'With two defenders, the article says they do not give second-round votes to each other. Other players may vote or decline. The November 27, 2023 reply allows three or more defenders to vote for one another.\nThe exact nomination/exit formula, self-vote, multiple simultaneous targets, one-defender case and every voting right are not completed here. A personal Classic table or another article’s example does not fill those gaps.',
    ),
    section(
      'ties-and-history',
      'تساوی و سابقه دفاع',
      'Read the exact defense-history tie branch',
      'پاسخ ۱۲ سپتامبر ۲۰۲۳، سابقه را تعداد ورود به دفاع می‌داند. در شاخه گفته‌شده، رأی دوم دو نفر برابر و از حد نصاب بیشتر است؛ آن‌وقت فرد با سابقه بیشتر خارج می‌شود. با سابقه برابر، هیچ‌کدام خارج نمی‌شوند.\nپاسخ ۲۷ نوامبر قانون اختلاف سه رأیِ بعضی کلاسیک‌های پیشرفته را برای سناریوهای سلامت رد می‌کند. این بند خود حد نصاب، همه تساوی‌های سه‌طرفه یا زمان ثبت سابقه را تعیین نمی‌کند. عبارت «بیشتر از حد نصاب» پاسخ را به «برابر یا بیشتر» تغییر ندهید.',
      'The September 12, 2023 reply defines history as defense appearances. In its stated branch, two second-round totals are equal and above the threshold; the player with more history exits. Equal history means neither exits.\nThe November 27 reply rejects the three-vote-gap rule of some Advanced Classic editions for Salamat scenarios. This does not define the threshold itself, every three-way tie or history-update timing. Preserve the reply’s above-threshold wording rather than changing it to at-least.',
    ),
    section(
      'night-order',
      'ترتیب بیداریِ نوشته‌شده',
      'Use the actual wake order',
      'ترتیب مقاله و پاسخ ۱۶ مه ۲۰۲۴ یکسان است: نگهبان، گروگانگیر، تیم مافیا، کارآگاه، تکاور، پزشک و تفنگدار. گروگانگیر در شب‌های فعال جدا تصمیم می‌گیرد.\nاین ترتیب فراخوان است؛ جدول کامل تقدم برای مرگ عامل همان شب، مرگ هدف پیش از نوبت، هزینه انتخاب نامعتبر یا همه شلیک‌های هم‌زمان نیست. انتخاب‌ها را جدا نگه دارید و مشخص کنید کدام برخورد واقعاً در همین منبع پاسخ دارد.',
      'The article and May 16, 2024 reply give the same order: Guard, Hostage Taker, Mafia team, Detective, Ranger, Doctor and Gunsmith. On active nights Hostage Taker decides separately.\nThis is a wake order, not a complete effect-priority table for an actor dying that night, a target dying before its turn, invalid-choice costs or concurrent shots. Record choices separately and identify which collision this source actually answers.',
    ),
    section(
      'boss',
      'رئیس و شلیک تیم',
      'Boss, the team shot and inquiry',
      'رئیس رهبر مافیاست و استعلام او برای کارآگاه همیشه منفی است. پاسخ ۵ مه ۲۰۲۳ شلیک مافیا به یار خود را مجاز می‌داند؛ روش قطعی تصمیم پس از مرگ رئیس یا همه هدف‌های غیرعادی در همین بند تعریف نشده است.\nنکته نخست، واکنش تکاور به رئیس را بدون خروج هر دو می‌داند. پاسخ ۲۷ نوامبر می‌گوید رئیس روز زره ندارد. از این دو حکم، مصونیت کلی در برابر هر نوع شلیک یا خروج نسازید.',
      'Boss leads Mafia and always gives Detective a negative result. The May 5, 2023 reply permits Mafia to shoot a teammate, without settling final shot authority after Boss dies or every unusual target.\nArticle note 1 keeps both players when Ranger reacts against Boss. The November 27 reply gives Boss no day armor. These clauses do not create general immunity to every shot or exit.',
    ),
    section(
      'nato',
      'ناتو به‌جای شات همان شب',
      'NATO replaces that night’s team shot',
      'در شب فعال، تیم شات معمول یا ناتویی را انتخاب می‌کند. ناتویی جای شات همان شب است و انتخاب آن علنی گفته می‌شود. نقش ناتو و پاسخ ۲۷ نوامبر یک فرصت حدس نقش در طول بازی می‌گویند؛ حدس درست، هدف را تحت هر شرایطی خارج می‌کند.\nمقاله پزشک و تکاور را در شب ناتویی بدون کارایی عادی می‌داند، ولی برای اعلام گروگانگیری بیدار می‌کند؛ نگهبان، کارآگاه و تفنگدار کارشان را انجام می‌دهند. هزینه حدس غلط، هدف مرده یا مرگ ناتو با این متن جدول کامل پیدا نمی‌کند.',
      'On an active night Mafia chooses its ordinary shot or NATO. NATO replaces that night’s team shot and its selection is publicly announced. The role prose and November 27 reply give one role-guess opportunity per game; a correct guess removes the target regardless of protection.\nThe article says Doctor and Ranger lack their ordinary function on NATO night but still wake for hostage information; Guard, Detective and Gunsmith act. Wrong guesses, dead targets and NATO’s death still lack a complete cost/death table.',
    ),
    section(
      'hostage-taker',
      'گروگانگیری و مرز اثر آن',
      'Hostage blocking has named limits',
      'گروگانگیر شب یک نفر را برای بستن توانایی انتخاب می‌کند و همان هدف را دو شب پیاپی نمی‌گیرد. محافظت درست نگهبان، گروگانگیری همان هدف را خنثی می‌کند. انتخاب مستقیم گروگانگیر توسط نگهبان، بلاک‌کردن او نیست؛ پاسخ ۱۰ ژانویه ۲۰۲۵ آن قانون قدیمی را حذف‌شده می‌نامد.\nپاسخ ۲۷ نوامبر کار نگهبان را به‌دلیل بیداری پیش از گروگانگیر برقرار می‌داند. پاسخ ۸ سپتامبر ۲۰۲۴ هم به گیرنده تفنگِ گروگان‌گرفته‌شده اجازه شلیک روز بعد می‌دهد. بلاک شب را به ممنوعیت همه کارهای روز تبدیل نکنید؛ هدف خود، هدف مرده و همه هزینه‌ها کامل نیستند.',
      'Hostage Taker chooses one player at night to block the power and cannot repeat a target on consecutive nights. Guard protecting the matching target prevents that block. Guard directly choosing Hostage Taker does not block it; the January 10, 2025 reply calls that older rule removed.\nThe November 27 reply preserves Guard’s action because Guard wakes first. The September 8, 2024 reply also allows a hostaged gun recipient’s next-day shot. A night block does not forbid every day action; self/dead targets and all charges remain incomplete.',
    ),
    section(
      'guard',
      'نگهبان، ظرفیت و زره روز',
      'Guard capacity and day armor',
      'نکته ۸ برای نگهبان از هشت نفر به بالا دو انتخاب و با هفت نفر یا کمتر یک انتخاب می‌گوید. تطبیق درست با هدف گروگانگیر، توانایی هدف را باز نگه می‌دارد. پاسخ ۳۰ ژانویه ۲۰۲۴ تکرار هدف نگهبان را مجاز می‌داند.\nنگهبان شب زره ندارد و روز یک زره دارد؛ با افتادن آن، نگهبانی شب هم تمام می‌شود. پاسخ نویسنده ۱۷ فوریه، نگهبانِ هنوز زره‌دار را پس از تفنگ جنگی روز نگه می‌دارد و نقش و افتادن زره را اعلام می‌کند. پاسخ گسترده‌تر یک بازدیدکننده در مه ۲۰۲۵، حکم نویسنده یا مصونیت نامحدود نیست.',
      'Note 8 gives Guard two choices with at least eight players and one with seven or fewer. Matching Hostage Taker’s target preserves that target’s power. The January 30, 2024 reply allows repeated Guard targets.\nGuard has no night armor and one day armor; losing it ends night guarding. The February 17 author reply keeps a still-armored Guard after a live day-gun hit and announces the role and armor loss. A broader May 2025 visitor reply is not the author ruling or unlimited immunity.',
    ),
    section(
      'detective',
      'کارآگاه و پاسخ رئیس',
      'Detective checks and Boss’s negative result',
      'توضیح نقش، هر شب یک استعلام مافیا بودن از یک بازیکن می‌دهد. رئیس همیشه برای کارآگاه منفی است. ناتویی طبق بند فاز شب، خود کار کارآگاه را متوقف نمی‌کند؛ گروگانگیری موضوع جداست.\nهدف خود یا مرده، تکرار استعلام و زمان جواب در مرگ همان شب، قرارداد کامل ندارند. استعلام وضعیت عمومی روز را با استعلام خصوصی کارآگاه یکی نگیرید.',
      'Detective gets one Mafia inquiry about a player each night, with Boss always negative. Under the night-phase paragraph, NATO does not itself stop Detective; hostage blocking is separate.\nSelf/dead targets, repeats and answer timing if Detective dies that night are not a complete contract. Public day status inquiries remain distinct from Detective’s private checks.',
    ),
    section(
      'doctor',
      'ظرفیت نجات و هدف نجات‌یافته',
      'Doctor capacity and saved targets',
      'نکته ۸ برای پزشک هم دو انتخاب در هشت نفر یا بیشتر و یک انتخاب با هفت نفر یا کمتر می‌گوید. نقش پزشک نجات از شات مافیا را شرح می‌دهد.\nپاسخ اول نوامبر ۲۰۲۳ می‌گوید اگر تکاور به ناتو یا گروگانگیر شلیک کند و پزشک همان مافیا را نجات دهد، هیچ‌کس خارج نمی‌شود. پاسخ ۲۷ نوامبر هم ماندن مافیای نجات‌یافته را تأیید می‌کند. این حالت، ظرفیت نجات در برابر همه تیرهای هم‌زمان یا تقدم مرگ پزشک را معلوم نمی‌کند.',
      'Note 8 also gives Doctor two choices with at least eight players and one with seven or fewer. Its role prose describes saving against the Mafia shot.\nThe November 1, 2023 reply says nobody exits when Ranger shoots NATO or Hostage Taker and Doctor saves that Mafia target. The November 27 reply also confirms the saved Mafia remains. This does not establish all simultaneous-shot capacity or Doctor-death priority.',
    ),
    section(
      'doctor-dated-conflict',
      'دو بیان تاریخ‌دار درباره خودنجات',
      'Keep Doctor’s dated wording conflict visible',
      'پرسش اول نوامبر ۲۰۲۳ درباره تکرار نجات است. پاسخ ۵ نوامبر آن را مجاز می‌داند و سپس با واژه «شات» درباره خود دکتر، از نبود محدودیت در تکاور می‌گوید. این جمله واژه نامتناسب دارد و با پاسخ بعدی سازگار نیست.\nپاسخ ۱۵ دسامبر به پرسش ده و دوازده نفره، دو نجات خود را صریح می‌گوید. این دو بیان را بی‌صدا به عدد واحد تبدیل نکنید. تکرار نجات دیگران، سهم خودنجات و هزینه شکست یا مرگ، موضوع‌های جدا هستند.',
      'The November 1, 2023 question concerns repeated saves. The November 5 reply allows repetition, then uses the word shot about Doctor itself while claiming no Ranger-scenario limit. That awkward wording conflicts with the later answer.\nThe December 15 reply explicitly allows two self-saves in response to a ten/twelve-player question. Preserve both dated statements rather than silently choosing one general number. Repeated saves of others, self-save allowance and failed/death charges remain distinct.',
    ),
    section(
      'ranger-trigger',
      'تکاور فقط با شات تیم فعال می‌شود',
      'Ranger needs the Mafia-shot trigger',
      'تکاور شلیک آزاد شب ندارد؛ با شات تیم مافیا فعال می‌شود. مقاله، هدف مافیای غیررئیس را خروج مافیا و ماندن تکاور می‌داند؛ انتخاب شهروند، خروج خود تکاور را دارد. برای رئیس، نکته اول هر دو را نگه می‌دارد.\nپاسخ ۲۷ نوامبر می‌گوید ناتویی‌شدن حق شلیک نمی‌سازد. تکاور زره عمومی ندارد. این بندها همه مرگ‌های هدف شهروند، تیرهای دیگر یا سنجش برد در میانه واکنش را کامل نمی‌کنند.',
      'Ranger has no free night shot; the Mafia team’s shot activates it. The article removes a non-Boss Mafia target while keeping Ranger, and gives Ranger a self-exit for choosing Town. Note 1 keeps both players when the target is Boss.\nThe November 27 reply says NATO removal does not grant the reaction. Ranger has no general armor. These clauses do not settle the Town target’s every death case, other shots or a victory check midway through the reaction.',
    ),
    section(
      'ranger-protection',
      'نجات و گروگانگیری تکاور',
      'Read Ranger’s stated protection collisions',
      'پاسخ ۱۷ فوریه ۲۰۲۴ می‌گوید تکاورِ شات‌شده و گروگان‌گرفته‌شده شلیک نمی‌کند؛ با نجات پزشک می‌ماند. پاسخ‌های اول و ۲۷ نوامبر هم نجات مافیای هدف تکاور را مؤثر می‌دانند.\nپاسخ ۱۸ اکتبر ۲۰۲۴ درباره نجات شهروندِ هدفِ اشتباه، کلمه منفی را کنار جمله «تکاور از بازی خارج میشه» می‌آورد. جمله صریح خروج را به ماندن برنگردانید؛ این پاسخ کوتاه هنوز جدول کامل آسیب، نجات و همه مرگ‌ها نیست.',
      'The February 17, 2024 reply gives a shot and hostaged Ranger no reaction, but keeps it if Doctor saves it. The November 1 and 27 replies also allow Doctor to save Ranger’s Mafia target.\nThe October 18, 2024 answer about a saved mistaken Town target combines a negative answer word with the statement that Ranger exits. Do not turn that explicit exit into survival; the short reply still does not form a complete damage, save or death table.',
    ),
    section(
      'ranger-dated-choice',
      'اجبار قدیم و نگه‌داشتن فرصت در پاسخ بعد',
      'Separate the earlier mandatory shot from later retention',
      'پاسخ ۱۷ ژوئیه ۲۰۲۳ می‌گوید تکاور فعال‌شده باید شلیک کند و اگر بماند شهروند ساده می‌شود. بند چهارم پاسخ ۲۷ نوامبر می‌گوید با استفاده‌نکردن، فرصت برای شب بعد می‌ماند؛ پس از شلیک، تکاور شهروند ساده است.\nقاعده نگه‌داشتن فرصتِ پاسخ بعدی، در پرسش تاریخی ۸۵ ثبت شده است. بیان قدیمی را پاک نمی‌کنیم و از این اختلاف، شلیک بدون هدف‌شدن یا تیر نامحدود نمی‌سازیم. هزینه بلاک و انتخاب نامعتبر جداست.',
      'The July 17, 2023 reply requires an activated Ranger to shoot and become ordinary Town if it survives. November 27 item 4 keeps an unused opportunity for a later night and makes Ranger ordinary Town after firing.\nThe later bot reply’s retention rule is already recorded in historical question 85. The earlier wording remains visible; neither grants an untriggered shot or unlimited firing. Blocked-use and invalid-choice charges remain separate.',
    ),
    section(
      'gunsmith-stock',
      'موجودی تفنگ و سهم شب',
      'Keep stock and nightly delivery separate',
      'توضیح نقش، دو تحویل در هر شب می‌گوید. پاسخ ۳۰ آوریل ۲۰۲۴ برای ده نفر یک، دوازده نفر دو و پانزده نفر سه تفنگ می‌نویسد، ولی نوع تفنگ را در همین جدول مشخص نمی‌کند. پاسخ جداگانه ۲۷ نوامبر ۲۰۲۳، مشقی را برابر موجودی جنگی می‌داند؛ مشقی نامحدود راهنمای دیگر، این بند بات نیست.\nپاسخ ۲ ژوئیه به پرسش سیزده‌نفره، تحویل هر دو جنگیِ مطرح‌شده در همان شب را مجاز می‌داند. پاسخ ۱۵ نوامبر هم هر دو تحویل جنگی را در دوازده نفر به بالا می‌پذیرد و ده‌نفره را دارای یک جنگی می‌داند. این پاسخ‌های صریحِ جنگی را از جدول بی‌نامِ نوع جدا نگه دارید؛ فرمول عمومی یا ترکیب همه تعدادها نسازید.',
      'The role prose permits two deliveries per night. The April 30, 2024 reply lists gun quantities as one for ten, two for twelve and three for fifteen players, without naming their type. A separate November 27, 2023 reply gives equal practice and live stock; another guide’s unlimited blanks are not this bot clause.\nThe July 2 reply to a thirteen-player question allows both mentioned live guns that night. November 15 also allows both live deliveries at twelve or more and notes ten has only one. Keep these explicitly live-gun replies distinct from the untyped quantity table. They do not define a universal scaling formula or every numbered role deck.',
    ),
    section(
      'gun-receipt-and-expiry',
      'یک دریافت جنگی در کل بازی و سوختن آن',
      'One live receipt per game and the burn rule',
      'نکته ۹ و پاسخ ۲۷ نوامبر، بند پنجم، برای هر شخص یک دریافت تفنگ جنگی در کل بازی می‌گویند. دریافت با تعداد تحویل هر شب یا موجودی کلی یکی نیست.\nپرسش ۱۶ ژوئن، جنگیِ استفاده‌نشده روز بعد را مطرح می‌کند. پاسخ ۱۸ ژوئن تفنگ را می‌سوزاند و از موجودی کم می‌کند؛ بازپرداخت ندارد. مرگ شبانه گیرنده، مرگ تفنگدار، خودتیراندازی، تحویل نامعتبر و بازنشانی پس از احیا یا تعویض نقش در آن کامل نشده‌اند.',
      'Note 9 and November 27 item 5 give each person one live-gun receipt during the whole game, distinct from nightly delivery and total stock.\nThe June 16 question leaves the live gun unused the next day. The June 18 reply burns it and deducts it from stock, with no refund. Recipient night death, Gunsmith death, self-shooting, invalid delivery and resets after revival or role swap are not completed by it.',
    ),
    section(
      'day-guns-and-armor',
      'تفنگ روز، ساید و زره نگهبان',
      'Day firing, disclosure and Guard armor',
      'دارنده روز تا پیش از رأی می‌تواند استفاده کند. مشقی خروجی ندارد؛ برای جنگی، هدف وصیت می‌کند و سپس سایدش گفته می‌شود. رئیس طبق پاسخ نویسنده زره روز ندارد. گروگانگیری شب به‌تنهایی مانع شلیک روزِ گیرنده نیست.\nنگهبانِ هنوز زره‌دار با جنگی می‌ماند، نقش و افتادن زره اعلام می‌شوند و نگهبانی شب بعدی را از دست می‌دهد. خروج جنگی را با خروج رأیی، افشای همه نقش‌ها یا تفنگ زودیاک یکی نگیرید.',
      'The holder may fire during day before voting. Practice causes no exit; a live victim gives a final speech, then its side is announced. The author gives Boss no day armor. Night hostage blocking alone does not prevent the recipient’s day shot.\nA still-armored Guard remains after a live gun, with role and armor loss announced and later night guarding removed. A gun exit is distinct from a voted exit, universal role disclosure or Zodiac’s gun rules.',
    ),
    section(
      'last-three',
      'تفنگ در مرحله سه‌نفره',
      'Respect the described final-three restriction',
      'پرسش ۵ سپتامبر ۲۰۲۳ درباره سه نفر آخر در کی‌آس یا دست‌دادن است. پاسخ ۶ سپتامبر اجازه تحویل می‌دهد، اما استفاده تفنگ در این مرحله را نمی‌پذیرد و آن را بی‌اثر می‌نامد.\nپاسخ جداگانه ۱۵ سپتامبر پس از رأی، حتی وقتی از چهار نفر به سه می‌رسیم، شب را برقرار می‌داند. این دو بند، جدول کامل ورود به کی‌آس، همه چینش‌های نهایی، رأی یا دست‌دادن نیستند و فرصت اضافه شلیک در مرحله گفته‌شده نمی‌سازند.',
      'The September 5, 2023 question concerns the final three in chaos or handshake. September 6 permits distribution but disallows gun use in that stage and calls it ineffective.\nA separate September 15 reply proceeds to night after voting, including a four-to-three reduction. Together they still do not supply every chaos-entry, final composition, ballot or handshake branch, or an extra shot in the described stage.',
    ),
    section(
      'morning-endings',
      'پایان‌های محدود در پاسخ‌ها',
      'Keep ending answers inside their stated cases',
      'پرسش ۱۳ اکتبر ۲۰۲۳، صبح برابر شهر و مافیا و تفنگ جنگی در دست شهروند را فرض می‌کند. پاسخ ۱۶ اکتبر بازی را ادامه نمی‌دهد. تفنگِ هنوز شلیک‌نشده فرصت اضافه روز نمی‌سازد.\nپاسخ ۳۰ ژانویه ۲۰۲۴، دو شهروند نهایی را برد شهر و یک شهر و یک مافیا را برد مافیا می‌نامد. این پاسخ‌ها تقدم کامل واکنش تکاور، زره، مرگ‌های هم‌زمان، بی‌بازمانده یا همه سنجش‌های بین اثرها نیستند. فرض صبح برابر را به وسط حل شب ناتمام تعمیم ندهید.',
      'The October 13, 2023 question assumes morning parity and a Town-held live gun. October 16 stops play; the still-held gun creates no extra day opportunity.\nJanuary 30, 2024 awards a two-Town ending to Town and a one-Town/one-Mafia ending to Mafia. These answers are not a complete ordering of Ranger reactions, armor, concurrent deaths, zero survivors or mid-effect victory checks. An assumed equal morning is not a rule for a night still being resolved.',
    ),
    section(
      'worked-examples',
      'هشت برخورد با فرض روشن',
      'Eight cases with explicit assumptions',
      'واکنش تکاور به رئیس در برخورد تک‌اثر هر دو را نگه می‌دارد. نجات ناتو یا گروگانگیر هدف هم طبق پاسخ اول نوامبر خروجی ندارد. تکاور شات‌شده و گروگان‌گرفته‌شده شلیک نمی‌کند و با نجات پزشک می‌ماند.\nگیرنده تفنگ گروگان‌گرفته‌شده می‌تواند روز بعد با رعایت مهلت و محدودیت سه‌نفره استفاده کند. جنگی به نگهبان زره‌دار، نقش و افتادن زره را آشکار و توان نگهبانی بعدی را تمام می‌کند. جنگی استفاده‌نشده می‌سوزد. تفنگ در سه‌نفره گفته‌شده کاربرد ندارد و در صبح برابر هم بازی را ادامه نمی‌دهد. نمونه‌ها نوشته پروژه و بدون نام بازیکن واقعی‌اند.',
      'A sole Ranger reaction against Boss leaves both players. Doctor saving the NATO or Hostage Taker target also gives no exit under the November 1 reply. A shot and hostaged Ranger cannot react and stays if Doctor saves it.\nA hostaged gun recipient may fire the next day within the deadline and final-three limit. A live shot at armored Guard exposes its role and armor loss and ends later guarding. An unused live gun burns. The described final-three gun is ineffective, and a held gun does not continue an equal morning. These original examples contain no real participant names.',
    ),
    section(
      'remaining-scope',
      'مرز نسخه‌ها و قواعد باقی‌مانده',
      'Keep the remaining edition and procedure boundaries',
      'تعریف کامل هنوز ترکیب عددی، نصاب و همه حقوق رأی و تساوی، هدف خودی و مرده، هزینه شکست، عمر و بازگشت تفنگ در مرگ، سهم خودنجات بی‌اختلاف، همه برخوردهای شلیک و نجات و تقدم پایان می‌خواهد. هر قرارداد محلی از حکم این مقاله جدا ثبت شود.\nپاسخ‌های تاریخ‌دار ادغام نشده‌اند. گرگینه شاهد تاریخی جداست و متن واقعی درس تلویزیونی در این دریافت در دسترس نبود؛ توضیح ویدیو یا تلاش ناموفق زیرنویس، قانون شنیده‌شده نیست. این مرجع سطح پشتیبانی یا وضعیت پرسش‌های تاریخی را تغییر نمی‌دهد و تأیید آزمون انسانی، دستگاه واقعی یا انتشار کامل نیست.',
      'A full definition still needs an exact deck, thresholds and all ballot/tie rights, self/dead targets, failed-use charges, death-related gun expiry/returns, an unambiguous self-save allowance, complete shot/save collisions and ending priority. Record local conventions separately from this article.\nDated conflicting replies stay distinct. Gorgine remains historical evidence, and actual television lesson text was unavailable here; a video description or failed caption attempt is not a heard rule. This reference changes no support or historical question state and certifies no human, physical-device or full-release acceptance.',
    ),
  ],
};

export const rangerSourceReferenceEntry = {
  id: 'ranger-source-reference',
  scenarioId: 'fa_commando',
  version: 'sources-2026-12-31-reference-1',
  support: 'source-reference',
  scope: {
    fa: 'مرجع تکاور مافیا پرشین: بیداری، واکنش و نجات، تفنگ و زره روز، با پاسخ‌های نویسنده و مرز روشن نسخه‌ها.',
    en: 'Mafia Persian Ranger reference: wake order, reactions and saves, guns and day armor, with author replies and explicit edition limits.',
  },
  examples: rangerSourceReferenceExamples,
  sourcePins: [
    {
      sourceId: 'RREF-01',
      sha256: 'ee0cfcda716fbaf90d9e20f4649c796f5dab264369eeb50d0c87984d059a04f0',
      bytes: 53654,
    },
  ],
  sources: rangerSourceReferenceSources,
  guide: rangerSourceReferenceGuide,
} as const;
