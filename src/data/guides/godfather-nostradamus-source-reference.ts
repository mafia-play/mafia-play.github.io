import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const lessonUrl = 'https://www.youtube.com/watch?v=IX32B9vHFwE';

export const godfatherNostradamusSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'GNREF-01',
    title: 'mafia bazan: Godfather Nostradamus season-one teaching, native captions',
    url: lessonUrl,
    locator:
      'Independent teaching published April 24, 2024, by mafia bazan (@mafiabazan); visible duration 08:12. Native Persian automatic captions retrieved in the in-session browser December 31, 2026, and all 70 rows from 00:00 to 08:03 read. File: 9,236 bytes; SHA-256 ccdbc9e430ca1c0b031b54d6151dcdb18537b40591234b73a7888826b689d43f. Relevant windows: named roles and Mafia 00:12-01:59; Nostradamus 01:59-04:12; Watson/Leon 04:12-04:44; Citizen Kane 04:44-05:55; Constantine 05:55-06:29; last-move card types 06:29-07:47. The caption body is the same teaching as GNREF-02, not a second authority. No full audio, complete card-image review, official Filmnet attribution or complete rules edition is claimed.',
    accessedAt: null,
  },
  {
    id: 'GNREF-02',
    title: 'Same mafia bazan lesson: preserved 139-segment caption capture',
    url: lessonUrl,
    locator:
      'Original caption capture documented December 1, 2026, as NOST-VIDEO; all 139 preserved segments locally reread December 31, 2026. File: 18,589 bytes; SHA-256 176b24e14f14dc4dc0c5b9a534ab9c52779abab895ad5197ba88f0aac89c7c38. First start 00:00.240; last start 08:06.960. The recorded final segment duration extends to 08:14.599 and is not evidence of a longer watched video. After Unicode NFKC normalization and removal of whitespace, this body and GNREF-01 are identical: 3,818 characters; SHA-256 a07bc30bb074d41ad4b72283cc941ac013a925ca06a062f89bac426b68f50591. Different segmentation and raw hashes do not establish independent corroboration or new rule clauses.',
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

export const godfatherNostradamusSourceReferenceExamples: readonly ReferenceExample[] = [
  {
    id: 'nostradamus-two-forces-mafia',
    title: { fa: 'دو مثبت، با حضور پدرخوانده', en: 'Two positives even with Godfather selected' },
    situation: {
      fa: 'سه انتخاب معارفه نوستراداموس، سال گودمن، ماتادور و پدرخوانده هستند. هر سه همان نقش آغازینِ نام‌برده در درس را دارند.',
      en: 'The three introduction selections are Saul Goodman, Matador and Godfather, each holding the initial role named in the lesson.',
    },
    result: {
      fa: 'عدد اعلام‌شده دو است؛ پدرخوانده به شمار مثبت‌ها اضافه نمی‌شود. نوستراداموس باید طرف مافیا را انتخاب کند.',
      en: 'The reported count is two because Godfather adds no positive. Nostradamus must support Mafia.',
    },
    limits: {
      fa: 'این نتیجه شمارشِ همین سه نقش است. حکم دک دارای مافیای اضافه، تعویض نقش پیش از استعلام یا برد نوستراداموس مرده از آن به دست نمی‌آید.',
      en: 'This uses the three named initial roles. It does not define extra Mafia in another deck, a role exchange before the inquiry or a dead Nostradamus win.',
    },
    expected: { reportedCount: 2, godfatherCounted: false, sideChoice: 'mafia', freeChoice: false },
    source: { sourceId: 'GNREF-01', url: lessonUrl, windows: ['02:12-04:12'], basis: 'direct-source-clause' },
  },
  {
    id: 'nostradamus-one-allows-choice',
    title: { fa: 'یک مثبت و انتخاب آزاد', en: 'One positive leaves the side choice open' },
    situation: {
      fa: 'نوستراداموس سال گودمن، پدرخوانده و واتسون را در معارفه انتخاب می‌کند و می‌خواهد طرف شهر را بگیرد.',
      en: 'Nostradamus selects Saul Goodman, Godfather and Watson during introduction and wants to support Town.',
    },
    result: {
      fa: 'تنها سال گودمن در شمار مثبت‌هاست؛ عدد یک اعلام می‌شود و انتخاب شهر مجاز است. با عدد صفر هم حق انتخاب آزاد می‌ماند.',
      en: 'Only Saul Goodman counts positive. The result is one and choosing Town is allowed. A zero result likewise leaves the choice free.',
    },
    limits: {
      fa: 'حق انتخاب با تیم واقعیِ شمارش‌شده یا هم‌تیمی‌شدن خودکار با مافیا یکی نیست. شرط زنده‌ماندن و شمارش پایان بازی در درس تصریح نشده‌اند.',
      en: 'Permission to choose does not change the inquiry count or automatically join the Mafia team. Survival and terminal counting are not specified by this lesson.',
    },
    expected: { reportedCount: 1, godfatherCounted: false, freeChoice: true, townChoiceAllowed: true },
    source: { sourceId: 'GNREF-01', url: lessonUrl, windows: ['02:12-04:12'], basis: 'direct-source-clause' },
  },
  {
    id: 'saul-purchase-replaces-shot',
    title: { fa: 'خرید شهروند ساده، به‌جای شات', en: 'An ordinary Town purchase replaces the shot' },
    situation: {
      fa: 'ماتادور خارج شده است. سال گودمن یک شهروند ساده واقعی را برای خرید انتخاب می‌کند و خرید موفق می‌شود.',
      en: 'Matador has left. Saul Goodman selects an actual ordinary Town player and the purchase succeeds.',
    },
    result: {
      fa: 'بازیکن شهروند به مافیا تبدیل می‌شود و تیم دوباره سه نفر دارد. مافیا در همین شب شات عادی جداگانه نمی‌زند.',
      en: 'The recipient becomes Mafia, restoring the team to three. Mafia make no separate ordinary shot that night.',
    },
    limits: {
      fa: 'این مثال موفق با هدف ساده است. هزینه خطا، تعداد تلاش، رضایت هدف، زمان شناخت تیم و انتقال قدرت ماتادور را تعیین نمی‌کند.',
      en: 'This is a successful ordinary-Town case. It does not determine failed-attempt cost, attempt count, consent, team-recognition timing or transfer of Matador powers.',
    },
    expected: { recipientTeam: 'mafia', mafiaCountAfterPurchase: 3, ordinaryShotMade: false },
    source: { sourceId: 'GNREF-01', url: lessonUrl, windows: ['01:22-01:59'], basis: 'direct-source-clause' },
  },
  {
    id: 'matador-blocks-leon',
    title: { fa: 'لئونِ گرفته‌شده توسط ماتادور', en: 'Matador blocks Leon for the night' },
    situation: {
      fa: 'ماتادور در شب فعال، لئون را برای گرفتن توانایی انتخاب کرده است.',
      en: 'On an active night Matador selects Leon to remove the night ability.',
    },
    result: {
      fa: 'مثال صریح مدرس این است که لئون در آن شب نمی‌تواند تیر بزند.',
      en: 'The explicit teaching example says Leon cannot fire that night.',
    },
    limits: {
      fa: 'این جمله خرج‌شدن تیرِ انتخاب‌نشده، تکرار هدف، حفاظت مقابل بلاک یا اعتبار بلاک با مرگ همان شب را مشخص نمی‌کند.',
      en: 'The clause does not specify an unmade shot charge, repeated targets, protection against blocking or validity after a same-night death.',
    },
    expected: { leonCanFireThatNight: false },
    source: { sourceId: 'GNREF-01', url: lessonUrl, windows: ['01:09-01:22'], basis: 'direct-source-clause' },
  },
  {
    id: 'leon-hits-nostradamus',
    title: { fa: 'تیر لئون به نوستراداموس', en: 'Leon shoots the independent player' },
    situation: {
      fa: 'هدف تیر لئون، نوستراداموسِ مستقل است. این مثال فقط همین برخورد را بررسی می‌کند.',
      en: 'Leon shoots the independent Nostradamus. This case considers that interaction alone.',
    },
    result: {
      fa: 'در پاسخ صریح درس، هر دو بازیکن در بازی می‌مانند.',
      en: 'The lesson explicitly keeps both players in the game.',
    },
    limits: {
      fa: 'از ماندن دو نفر، مصونیت در برابر حس ششم، همه تیرهای دیگر یا سیاست مصرف تیر نتیجه نمی‌شود.',
      en: 'Both remaining does not establish immunity to Sixth Sense, every other shot or a complete bullet-charging policy.',
    },
    expected: { leonExitsFromThisInteraction: false, nostradamusExitsFromThisInteraction: false },
    source: { sourceId: 'GNREF-01', url: lessonUrl, windows: ['04:19-04:32'], basis: 'direct-source-clause' },
  },
  {
    id: 'kane-shot-on-inquiry-night',
    title: { fa: 'کین در شب استعلام شات می‌شود', en: 'Kane is shot on the inquiry night' },
    situation: {
      fa: 'کین همان شبی که یکی از سه مافیای نام‌برده را استعلام می‌کند، شات می‌شود؛ این همان شاخه‌ای است که مدرس درباره خود کین توضیح می‌دهد.',
      en: 'Kane is shot on the night of an inquiry into one of the three named Mafia. This is the actor-shot branch explicitly discussed by the teacher.',
    },
    result: {
      fa: 'نتیجه استعلام عمومی اعلام نمی‌شود و امکان استفاده کین حفظ می‌شود؛ مدرس بازگشت احتمالی با کنستانتین را دلیل نگه‌داشتن آن می‌آورد.',
      en: 'No public inquiry result is announced and Kane retains the use. The teacher explains that Constantine could later return Kane.',
    },
    limits: {
      fa: 'این حکم به شات‌شدن خود کین در شب استعلام محدود است؛ نجات کین، مرگ هدف، هر نوع خروج دیگر و زمان عمل پس از احیا را تعیین نمی‌کند.',
      en: 'This is limited to Kane being shot on the inquiry night. It does not determine a saved Kane, subject death, every other exit or action timing after revival.',
    },
    expected: { publicInquiryAnnounced: false, kaneUseRetained: true, revivalGuaranteed: false },
    source: { sourceId: 'GNREF-01', url: lessonUrl, windows: ['05:34-05:55'], basis: 'direct-source-clause' },
  },
  {
    id: 'face-off-exchanges-role-identities',
    title: { fa: 'تغییر چهره بین لئون و واتسون', en: 'Face Off exchanges Leon and Watson identities' },
    situation: {
      fa: 'بازیکن لئون در حال خروج، کارت تغییر چهره را جلوی واتسونِ حاضر در بازی می‌گذارد.',
      en: 'The departing Leon places Face Off before the Watson player who remains in the game.',
    },
    result: {
      fa: 'بازیکن در حال خروج با نقش واتسون خارج می‌شود و بازیکن حاضر نقش لئون را می‌گیرد.',
      en: 'The departing player leaves holding Watson, while the remaining player receives Leon.',
    },
    limits: {
      fa: 'این فقط جابه‌جایی نقش‌هاست. تعداد تیر، خودنجات، زره، سابقه هدف و زمان آغاز اثر از این عبارت تعیین نمی‌شود.',
      en: 'This establishes the role exchange only. Bullet count, self-saves, armor, target history and effect-start timing are not supplied.',
    },
    expected: { departedRole: 'watson', remainingRole: 'leon', departedPlayerReturns: false },
    source: { sourceId: 'GNREF-01', url: lessonUrl, windows: ['06:29-07:04'], basis: 'direct-source-clause' },
  },
  {
    id: 'beautiful-mind-identifies-nostradamus',
    title: { fa: 'حدس درست ذهن زیبا', en: 'Beautiful Mind identifies Nostradamus' },
    situation: {
      fa: 'دارنده در حال خروجِ کارت ذهن زیبا، نوستراداموس واقعی را درست شناسایی می‌کند.',
      en: 'The departing Beautiful Mind holder correctly identifies the actual Nostradamus.',
    },
    result: {
      fa: 'نوستراداموس خارج می‌شود و دارنده کارت در بازی می‌ماند.',
      en: 'Nostradamus leaves and the card holder remains in play.',
    },
    limits: {
      fa: 'این شاخه درستِ حدس است؛ حدس غلط، خودهدف‌گیری نوستراداموس، قابلیت بازگشت بعدی یا ترتیب چند خروج را کامل نمی‌کند.',
      en: 'This is the correct-guess branch. It does not complete wrong guesses, Nostradamus self-selection, later revival or multiple-exit order.',
    },
    expected: { nostradamusExits: true, cardHolderRemains: true },
    source: { sourceId: 'GNREF-01', url: lessonUrl, windows: ['07:28-07:47'], basis: 'direct-source-clause' },
  },
];

const section = (id: string, faTitle: string, enTitle: string, fa: string, en: string) => ({
  id,
  title: { fa: faTitle, en: enTitle },
  body: { fa, en },
  ruleRefs: ['GNREF-01'],
});

export const godfatherNostradamusSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'پدرخوانده نوستراداموس: نقش‌ها و کارت‌های درس مافیابازان',
    en: 'Godfather Nostradamus: mafia bazan role and card lesson',
  },
  sections: [
    section(
      'scope',
      'آموزش مشخص مافیابازان',
      'One named teaching source',
      'این راهنما، نقش‌ها، انتخاب طرفِ نوستراداموس و پنج نوع کارت حرکت آخر را در آموزش «mafia bazan» کنار هم می‌آورد. مدرس در آغاز، آن را نوستراداموسِ سری یک معرفی می‌کند. این نسبتِ خودِ آموزش است، نه تأیید رسمی فیلم‌نت یا شماره چاپ یک دفترچه.\nتمام متن کپشن خودکار خوانده شده است. دریافت تازه و نسخه ذخیره‌شده، متن یکسانِ همان درس را دارند و دو منبع مستقل نیستند. راهنما تقسیم نقش یا اجرای خودکار ندارد؛ قواعد کامل رأی، همه هزینه‌ها و پایان بازی در این درس نیستند.',
      'This reference assembles the roles, Nostradamus side choice and five named last-move card types in the mafia bazan lesson. The teacher calls it the season-one Nostradamus scenario. That is the lesson attribution, not verified official Filmnet authorship or a numbered printed edition.\nAll available automatic-caption text was read. The fresh retrieval and preserved capture contain the same lesson body and are not independent authorities. This guide provides no dealing or automatic execution. Complete ballots, every cost and all endings are outside the supplied text.',
    ),
    section(
      'roles-not-deck',
      'نقش‌های نام‌برده، نه دک کامل',
      'Named roles do not establish a complete deck',
      'سه مافیای آغازینِ نام‌برده، پدرخوانده، سال گودمن و ماتادور هستند. نوستراداموس مستقل است؛ واتسون، لئون، همشهری کین، کنستانتین و شهروند ساده نیز در توضیح‌ها می‌آیند. کارآگاه در این درس حضور ندارد و کین جای او معرفی می‌شود.\nتعداد کل بازیکنان و تعداد نسخه شهروند ساده صریحاً تعیین نشده‌اند. از این فهرست، ترکیب رسمی ده، یازده، دوازده یا سیزده نفر نسازید. همین‌طور پنج نام کارت، تعداد نسخه‌های دسته را معلوم نمی‌کند.',
      'The three named initial Mafia are Godfather, Saul Goodman and Matador. Nostradamus is independent. Watson, Leon, Citizen Kane, Constantine and ordinary Town appear in the explanations. The lesson has no Detective and introduces Kane in that place.\nIt does not explicitly fix total players or ordinary-Town copies. This list cannot certify a ten-, eleven-, twelve- or thirteen-player deck. Naming five card types likewise does not establish their copy counts.',
    ),
    section(
      'boss-shot-armor',
      'شات و نخستین تیر به پدرخوانده',
      'Godfather controls the shot and has one taught armor',
      'شات شب در اختیار پدرخوانده معرفی می‌شود. او یک زره دارد و با نخستین تیر لئون خارج نمی‌شود؛ در توضیح لئون هم افتادن همین زره با تیر اول تکرار شده است.\nاین بند، جانشینی تصمیم شات پس از خروج رئیس، تیرهای هم‌زمان، ترتیب نجات و زره یا انتقال زره با تغییر نقش را کامل نمی‌کند. منفی‌بودن پدرخوانده در شمارش نوستراداموس را با استعلام کین یکی نگیرید؛ کین می‌تواند خود پدرخوانده را هم معرفی کند.',
      'Godfather controls the night shot. One armor prevents the first Leon shot from removing Godfather; the Leon explanation repeats that the first hit drops this armor.\nThe lesson does not complete shot authority after Godfather leaves, simultaneous hits, rescue-versus-armor order or armor transfer after role exchange. Godfather being uncounted by Nostradamus does not apply to Kane: Kane can publicly identify Godfather too.',
    ),
    section(
      'sixth-sense',
      'حس ششم جای شات را می‌گیرد',
      'Sixth Sense replaces the ordinary shot',
      'پدرخوانده می‌تواند به‌جای شلیک، نقش یک بازیکن را برای سلاخی یا حس ششم حدس بزند. در شاخه درستِ توضیح، هدف از بازی خارج می‌شود و نجات دکتر مانع آن نیست.\nدرس، هزینه حدس غلط، سقف استفاده، نقش اولیه یا فعلی به‌عنوان ملاک حدس، برخورد با بلاک و تغییر چهره، احیا یا مرگ خود پدرخوانده را کامل تعیین نمی‌کند. «به‌جای شات» را به دو حمله مستقل در یک شب تبدیل نکنید.',
      'Godfather may guess a player role through Slaughter or Sixth Sense instead of firing the ordinary shot. In the taught correct-guess branch the target leaves despite Doctor rescue.\nWrong-guess cost, lifetime uses, initial versus current role, blocking, Face Off, revival and Godfather same-night death are not fully specified. Replacing the shot does not create two separate attacks that night.',
    ),
    section(
      'matador',
      'گرفتن توانایی همان شب',
      'Matador removes the night ability',
      'ماتادور هر شب توانایی یک نفر را می‌گیرد. مثال روشن این است که اگر لئون را انتخاب کند، لئون آن شب نمی‌تواند تیر بزند.\nاز این مثال، هزینه تیرِ نزده، منع تکرار هدف، انتخاب هم‌تیمی یا خود، و اعتبار بلاک با مرگ عامل یا هدف نتیجه نمی‌شود. قواعد ماتادور در یک راهنمای دیگر را بی‌ذکر نسخه به این درس اضافه نکنید.',
      'Matador removes one player ability for the night. The explicit example is Leon: when selected, Leon cannot fire that night.\nThat example does not establish the cost of an unmade shot, repeated targets, selecting self or teammates, or validity when actor or target dies that night. A different guide must not silently supply those missing policies.',
    ),
    section(
      'saul-purchase',
      'خرید فقط شهروند ساده',
      'Saul purchases ordinary Town in place of the shot',
      'پس از خروج پدرخوانده یا ماتادور، سال گودمن می‌تواند شهروند ساده‌ای را که درست تشخیص داده به مافیا تبدیل کند تا تیم دوباره سه نفر شود. فقط شهروند ساده به‌عنوان هدف موفق معرفی شده است.\nشب خرید، شات عادی مافیا انجام نمی‌شود. تعداد تلاش، هزینه خطا، رضایت هدف، زمان شناخت تیم، خرید با تنهاشدن سال و قدرت نقشِ فرد تازه در این درس کامل نیستند؛ خرید موفق را به گرفتن خودکار توانایی مافیای خارج‌شده تعبیر نکنید.',
      'After Godfather or Matador leaves, Saul Goodman can identify and purchase ordinary Town, converting that player to Mafia and restoring the team to three. Only ordinary Town is supplied as a successful recipient.\nThe purchase night has no ordinary Mafia shot. Attempt count, failure cost, consent, recognition timing, Saul acting alone and the new member powers are not fully supplied. Successful purchase does not itself establish transfer of the departed Mafia role ability.',
    ),
    section(
      'nostradamus-inquiry',
      'چه چیزی در عدد نوستراداموس می‌آید؟',
      'What the Nostradamus count measures',
      'بعد از نوبت معارفه، نوستراداموس سه بازیکن را انتخاب می‌کند و راوی تعداد مثبت‌های میان آن‌ها را می‌گوید. در سه نقش مافیای نام‌برده، سال گودمن و ماتادور مثبت شمرده می‌شوند؛ پدرخوانده و شهروندها به این عدد اضافه نمی‌شوند.\nپس در همین ترکیب آغازین، حتی انتخاب هر سه مافیا عدد دو می‌دهد. عددِ استعلام را از تعداد واقعی اعضای تیم جدا نگه دارید؛ این قاعده درباره مافیای اضافه، نقش خریداری‌شده پیش از استعلام یا ترکیب دیگری توضیحی ندارد.',
      'After introductions Nostradamus selects three players and the narrator reports the number of inquiry positives among them. Of the three named Mafia roles, Saul Goodman and Matador count positive. Godfather and Town add nothing.\nWithin these initial identities, selecting all three Mafia therefore gives two. The inquiry count is distinct from actual Mafia membership. Extra Mafia, a converted role before the inquiry or another deck are not described.',
    ),
    section(
      'nostradamus-alignment',
      'عدد دو اجباری است؛ صفر و یک آزاد',
      'Two forces Mafia; zero or one permits either side',
      'اگر عدد اعلام‌شده دو باشد، نوستراداموس باید طرف مافیا بازی کند. با صفر یا یک، راوی انتخاب شهر یا مافیا را به خودش می‌سپارد. مدرس می‌گوید با برد طرف انتخابی، نوستراداموس هم با همان طرف می‌برد.\nاین انتخابِ طرف در آموزش روشن است؛ شرط زنده‌ماندن، سهم او در برابری و نتیجه حذف هم‌زمان آخرین اعضای دو تیم از این جمله تعیین نمی‌شوند.',
      'A reported two forces Nostradamus to support Mafia. With zero or one, the narrator permits either Town or Mafia. The teacher says Nostradamus shares the victory of the chosen side.\nThe side-choice rule is explicit in this lesson. It does not supply a survival requirement, parity contribution or the outcome when the last members of both teams leave together.',
    ),
    section(
      'doctor-watson',
      'یک خودنجات، با تکرار نجات دیگران',
      'Watson has one self-save; others may be saved repeatedly',
      'واتسون در کل بازی یک بار می‌تواند خودش را نجات دهد و نجات دیگران می‌تواند تکرار شود. عبارت «هر تعداد بار» در این توضیح درباره دفعات نجات دیگران است؛ از آن تعداد هدف هم‌زمان در یک شب نسازید.\nسقف دقیق هدف هر شب، گذشتن، هدف‌های مجاز، خرج خودنجات با انتخاب یا اثر، ترتیب زره و نجات و اعتبار عمل با مرگ همان شب در این درس کامل گفته نشده‌اند. حس ششمِ درست طبق بند جدا با نجات خنثی نمی‌شود.',
      'Watson may save self once in the game, while saving other players can repeat. The unlimited-times wording concerns repeated saves of others; it does not establish multiple simultaneous recipients in one night.\nExact nightly recipient quota, passing, permitted teams, self-save charge timing, armor order and same-night death validity are not fully stated. The separate correct Sixth Sense clause bypasses Doctor rescue.',
    ),
    section(
      'leon-shots',
      'دو تیر و چهار شاخه هدف لئون',
      'Leon has two shots with distinct target branches',
      'لئون حداکثر دو بار در کل بازی شلیک می‌کند. با شلیک به شهروند، خودش خارج می‌شود؛ درس سرنوشت همان هدف شهروند را جدا و کامل نمی‌گوید. با شلیک به نوستراداموس مستقل، هر دو می‌مانند.\nتیر اول به پدرخوانده زره او را می‌اندازد و پدرخوانده می‌ماند. در شاخه توضیح‌داده‌شده برای ماتادور یا سال گودمن، همان هدف شات‌شده خارج می‌شود. درباره هزینه تیر بلوک‌شده یا نجات‌یافته، مصونیت خود لئون و تمام حفاظت‌های هم‌زمان حکم تازه‌ای از این چند مثال ساخته نمی‌شود.',
      'Leon can fire at most twice in the game. Shooting Town removes Leon; the lesson does not separately complete the Town recipient fate. Shooting independent Nostradamus keeps both players.\nThe first shot at Godfather removes Godfather armor while Godfather stays. In the taught Matador or Saul Goodman branch, the shot recipient leaves. These examples do not settle charging of blocked or saved shots, Leon own immunity or every simultaneous protection.',
    ),
    section(
      'citizen-kane',
      'استعلام عمومی کین، شامل خود رئیس',
      'Kane publicly identifies any of the three Mafia',
      'کین یک بار امکان استعلام دارد. اگر هدفش پدرخوانده، ماتادور یا سال گودمن باشد، راوی روز او را برای شهر به‌عنوان مافیا معرفی می‌کند. منفی‌بودن پدرخوانده در عدد نوستراداموس، این معرفی را متوقف نمی‌کند.\nمدرس خروج شبانه کین به‌دست گرداننده را هم توضیح می‌دهد و می‌گوید شات مافیا جدا باقی می‌ماند. عبارت‌های خودکار درباره «همان شب» برای ساختن قرارداد کامل زمان‌بندیِ شب استعلام و شب بعد کافی نیستند؛ این مرجع ترتیب دقیق آن دو شب، نتیجه هدف غیرمافیا و همه حالت‌های مرگ هدف را تعیین نمی‌کند.',
      'Kane has one inquiry use. A Godfather, Matador or Saul Goodman subject is publicly identified as Mafia by the narrator in the day. Godfather being uncounted by Nostradamus does not prevent this announcement.\nThe teacher also describes a moderator-imposed night exit for Kane while the Mafia retain their separate shot. The automatic same-night wording does not establish a complete relative-night schedule. This reference leaves the exact inquiry-night versus following-night sequence, non-Mafia results and every subject-death branch open.',
    ),
    section(
      'kane-shot-night',
      'استثنای صریحِ شات کین در شب استعلام',
      'Kane shot on the inquiry night retains the use',
      'اگر خود کین همان شبِ استعلام شات شود، نتیجه عمومی اعلام نمی‌شود؛ حتی وقتی هدف مافیا بوده است. امکان استفاده او حفظ می‌شود، چون ممکن است کنستانتین او را به بازی برگرداند.\nاین استثنا درباره خود عاملِ شات‌شده است. آن را به مرگ هر نقش در هر شب، مرگ هدف، شاتِ نجات‌یافته یا امکان عمل بلافاصله پس از احیا تعمیم ندهید. حفظ استفاده، بازگشت قطعی کین را هم تضمین نمی‌کند.',
      'If Kane is shot on the inquiry night, no public result is announced even for a Mafia subject. Kane retains the use because Constantine might later return Kane.\nThis is the stated actor-shot exception. It does not establish every actor-death policy, subject death, a saved shot or immediate action after revival. Retaining the use also does not guarantee Kane will return.',
    ),
    section(
      'constantine',
      'یک بازگشت، با دو منع نام‌برده',
      'Constantine has one return with two named exclusions',
      'کنستانتین یک بار در کل بازی می‌تواند یکی از افراد خارج‌شده را برگرداند. مدرس می‌گوید خروج با کارت افشای هویت یا تغییر چهره قابل بازگشت نیست و این دو منع را هم برای جک و هم برای نوستراداموس بیان می‌کند.\nاین اشاره به دو سناریو، مجوز ادغام باقی قواعد آن‌ها نیست. نقش و تیم بازگشتی، زره، تیر و مصرف قبلی، تاریخچه هدف، زمان رأی یا عمل در شب بازگشت و حکم همه علت‌های خروج در همین درس تعیین نشده‌اند.',
      'Constantine can return one departed player once in the game. The teacher excludes Identity Reveal and Face Off exits, explicitly mentioning both Jack and Nostradamus for those two exclusions.\nThat cross-scenario mention does not merge their remaining rules. Returned role and team, armor, bullets and prior uses, target history, ballot/action timing on return and every exit cause are not supplied by this lesson.',
    ),
    section(
      'face-off',
      'نقشِ خروج عوض می‌شود، نه خود بازیکن',
      'Face Off exchanges roles across the departure',
      'دارنده در حال خروج، کارت خود را جلوی بازیکن دیگر می‌گذارد. دو نقش جابه‌جا می‌شوند: فرد در حال خروج با نقش بازیکن انتخاب‌شده می‌رود و فرد حاضر نقشِ خروجی را می‌گیرد.\nاین توضیح، زمان دقیق آغاز اثر، انتقال یا تازه‌شدن منابع، حق انتخاب خود، محدودیت هدف و اولویت نسبت به بلاک یا حس ششم را کامل نمی‌کند. ظاهرشدن نام همین کارت در راهنمای دیگر، دلیل یکسان‌بودن همه این قراردادها نیست.',
      'The departing card holder places the card before another player. Their roles exchange: the departing player leaves with the selected player role, while the remaining player receives the departing role.\nExact effect-start timing, resource transfer or reset, self-selection, target restrictions and priority against blocking or Sixth Sense are not completed. The same card name in another guide does not establish the same full contract.',
    ),
    section(
      'handcuff',
      'دستبند فقط با عبارت همان شب',
      'Handcuff removes powers that night',
      'بازیکنی که کارت دستبند جلوی او قرار می‌گیرد، در آن شب نمی‌تواند از توانایی‌اش استفاده کند. این محدوده زمانی همان چیزی است که مدرس بیان می‌کند.\nاین عبارت به‌تنهایی انقضای بیست‌وچهارساعته، حذف شات کل تیم با بستن پدرخوانده، برخورد با شب بدون توانایی، احیا یا تغییر نقش را تعیین نمی‌کند. تعداد هدف و نسخه‌های کارت و هزینه انتخاب نامعتبر هم از این جمله کامل به دست نمی‌آید.',
      'A player receiving Handcuff cannot use their ability that night. That night is the temporal scope actually stated by the teacher.\nIt does not establish a twenty-four-hour contract, cancellation of the whole Mafia shot when Godfather is cuffed, an ability-free night, revival or role changes. Complete target rules, card copies and invalid-selection costs are also absent.',
    ),
    section(
      'silence',
      'سکوت در همان روز، بدون حدس تعداد هدف',
      'Silence prevents speech that day',
      'شخصی که کارت سکوت بره‌ها جلوی او قرار می‌گیرد، آن روز نمی‌تواند صحبت کند.\nتعداد افراد قابل انتخاب یا فرمول وابسته به جمعیت در این درس صریح نیست. از راهنمای دیگری عدد یک یا دو را وارد نکنید. حق رأی فرد ساکت، دفاع خاص، اثر روز غیرعادی و ترتیب چند کارت نیز به‌طور کامل توضیح داده نشده‌اند.',
      'A recipient of Silence of the Lambs cannot speak that day.\nThe lesson does not explicitly give a recipient count or population-dependent formula. Do not import one or two recipients from another guide. Voting rights of a silent player, special defense, abnormal days and multiple-card order are also not fully described.',
    ),
    section(
      'identity-reveal',
      'افشای نقش پیش از خروج',
      'Identity Reveal reads the role before departure',
      'با کارت افشای هویت، نقش بازیکن پیش از خروج برای همه شهر خوانده می‌شود. در بخش کنستانتین هم این نوع خروج از بازگشت کنار گذاشته شده است.\nاز این استثنای کارت، افشای عمومی نقشِ همه خروج‌ها نتیجه نمی‌شود. نقش اولیه یا نقش فعلی پس از چند تعویض و ترتیب خواندن در خروج چندنفره به قرارداد جدا نیاز دارند.',
      'Identity Reveal has the departing role read publicly before departure. The Constantine explanation separately excludes that exit from return.\nThis card exception does not make every ordinary exit a public role reveal. Initial versus current role after several exchanges and announcement order for multiple exits need their own rules.',
    ),
    section(
      'beautiful-mind',
      'ذهن زیبا با حدس درستِ مستقل',
      'Beautiful Mind correct identification replaces the exit',
      'اگر دارنده کارت، نوستراداموس مستقل را درست تشخیص دهد، نوستراداموس خارج می‌شود و خود دارنده در بازی می‌ماند.\nدرس، خودانتخابی نوستراداموس، حدس غلط، بازگشت بعدی با کنستانتین، جابه‌جایی منابع یا اجرای چند کارت هم‌زمان را کامل توضیح نمی‌دهد. ماندن دارنده در این شاخه، قانون بقای همه کارت‌ها نیست.',
      'Correctly identifying independent Nostradamus through Beautiful Mind removes Nostradamus and keeps the card holder in play.\nThe lesson does not complete Nostradamus self-selection, a wrong guess, later Constantine return, resource transfer or simultaneous cards. The holder staying in this branch is not a survival rule for every card.',
    ),
    section(
      'worked-examples',
      'هشت مثال در محدوده همین درس',
      'Eight cases within the stated lesson',
      godfatherNostradamusSourceReferenceExamples
        .map(
          (value, index) =>
            index +
            1 +
            '. ' +
            value.title.fa +
            '\n' +
            value.situation.fa +
            '\n' +
            value.result.fa +
            '\n' +
            value.limits.fa,
        )
        .join('\n\n'),
      godfatherNostradamusSourceReferenceExamples
        .map(
          (value, index) =>
            index +
            1 +
            '. ' +
            value.title.en +
            '\n' +
            value.situation.en +
            '\n' +
            value.result.en +
            '\n' +
            value.limits.en,
        )
        .join('\n\n'),
    ),
    section(
      'remaining-scope',
      'چه چیزهایی هنوز برای میز کامل لازم‌اند؟',
      'What a complete table still needs',
      'انتخاب طرف با عدد صفر، یک و دو در همین آموزش روشن است. اما تعداد دقیق کارت‌های نقش و اندازه‌های دیگر، نصاب و حق رأی و تساوی، ترتیب کامل شب و برخورد توانایی‌ها، همه هدف‌ها و هزینه‌ها هنوز از این درس کامل نمی‌شوند.\nتعداد نسخه کارت‌های حرکت آخر، شیوه کشیدن و بازگرداندن به دسته، خودهدف‌گیری و چند خروج، منابع و زمان عمل پس از احیا یا تغییر چهره، شرط زنده‌ماندن نوستراداموس و همه پایان‌ها نیز باز هستند. برای اجرای بازی کامل، این قواعد باید با همان نسخه روشن شوند. این مرجع، دک قابل تقسیم یا حل خودکار ندارد.',
      'The zero/one/two side choice is explicit in this lesson. Exact role-card copies and other player counts, ballot thresholds, voter rights and ties, full night/effect order and every targeting/cost policy are still incomplete.\nLast-move copy counts, drawing and return-to-deck procedure, self-selection and multiple departures, resources and action timing after revival or Face Off, a Nostradamus survival requirement and all endings also remain open. A full game needs those rules for the same edition. This reference adds no dealable deck or automatic resolver.',
    ),
  ],
};

export const godfatherNostradamusSourceReferenceEntry = {
  id: 'godfather-nostradamus-source-reference',
  scenarioId: 'fa_godfather_nost',
  version: 'sources-2026-12-31-reference-1',
  support: 'source-reference',
  scope: {
    fa: 'مرجع آموزش مستقل مافیابازان برای انتخاب طرف نوستراداموس، نقش‌ها و پنج نوع کارت حرکت آخر، با مثال‌ها و محدوده روشن.',
    en: 'Independent mafia bazan teaching reference for Nostradamus side choice, roles and five last-move card types, with bounded cases and explicit limits.',
  },
  examples: godfatherNostradamusSourceReferenceExamples,
  sourcePins: [
    {
      sourceId: 'GNREF-01',
      sha256: 'ccdbc9e430ca1c0b031b54d6151dcdb18537b40591234b73a7888826b689d43f',
      bytes: 9236,
    },
    {
      sourceId: 'GNREF-02',
      sha256: '176b24e14f14dc4dc0c5b9a534ab9c52779abab895ad5197ba88f0aac89c7c38',
      bytes: 18589,
    },
  ],
  sources: godfatherNostradamusSourceReferenceSources,
  guide: godfatherNostradamusSourceReferenceGuide,
} as const;
