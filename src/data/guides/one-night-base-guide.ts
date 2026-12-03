import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const rulebookUrl = 'https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_rules-updated_for_BGG.pdf?337=';
const startedUrl =
  'https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_Getting_Started_for_BGG.pdf?v=1687188092';
const reviewedAt = '2026-12-02T21:05:51.000Z';

export const oneNightBaseSources: readonly RuleSource[] = [
  {
    id: 'ONUW-B01',
    title: 'Bezier Games: base inventory, starter roles and role selection',
    url: rulebookUrl,
    locator:
      'Pinned rolebook pp. 1-4 and p. 6; inventory and selection pp. 1-2, Werewolf/Lone Wolf p. 3, Seer/Robber/Troublemaker p. 4, wake order p. 6; 16 cards, 12 role types, players plus three cards, copied-role identity and edition boundary; SHA-256 3ed5be0765f50779139a4cec7dd765ded77a1d68cc6473c919375b9a067986a4; cached pages visually reread',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B02',
    title: 'Bezier Games: Minion',
    url: rulebookUrl,
    locator:
      'Rolebook pp. 3-4; private Werewolf signal, team and printed win conditions; no universal survival condition added',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B03',
    title: 'Bezier Games: Masons',
    url: rulebookUrl,
    locator: 'Rolebook p. 4; both Mason cards required, recognition and Village team',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B04',
    title: 'Bezier Games: Drunk',
    url: rulebookUrl,
    locator: 'Rolebook p. 5; mandatory exchange with one center card, without inspection',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B05',
    title: 'Bezier Games: Insomniac',
    url: rulebookUrl,
    locator: 'Rolebook p. 5; late self-inspection, only include with Robber and/or Troublemaker',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B06',
    title: 'Bezier Games: Tanner',
    url: rulebookUrl,
    locator:
      'Rolebook p. 5; individual death condition, neither main team, Tanner and Werewolf death sharing',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B07',
    title: 'Bezier Games: Hunter',
    url: rulebookUrl,
    locator: 'Rolebook p. 5; dead Hunter also kills their vote target regardless of that target’s vote count',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B08',
    title: 'Bezier Games: Doppelganger',
    url: rulebookUrl,
    locator:
      'Rolebook pp. 2-3; inspection without swap, copied-role actions and affiliation, transferred copied card, special Minion and Insomniac prompts',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B09',
    title: 'Bezier Games: base wake order',
    url: rulebookUrl,
    locator:
      'Rolebook p. 6; nine ordinary night calls and separate Doppelganger-Insomniac slot 9a; Villager, Tanner and Hunter have no ordinary night call',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B10',
    title: 'Bezier Games: setup, voting and game end',
    url: startedUrl,
    locator:
      'Getting Started pp. 2-4; 3-10 players, hidden initial roles, single night, simultaneous vote, tied deaths, final cards and team conditions; cached pages visually reread',
    accessedAt: reviewedAt,
  },
  {
    id: 'ONUW-B11',
    title: 'Bezier Games account: 2021 Minion survival condition',
    url: 'https://boardgamegeek.com/thread/2598353/article/36959943',
    locator:
      'Post 36959943, 2021-02-09; verified publisher account, read on 2026-12-01 and freshly reread by the coordinating reviewer on 2026-12-02. Survival condition in adjacent Squire/Minion discussion, not a dedicated simultaneous-death example; source profile chosen explicitly',
    accessedAt: null,
  },
  {
    id: 'ONUW-B12',
    title: 'Ted Alspach: uncopied center Doppelganger clarification',
    url: 'https://boardgamegeek.com/thread/1067944/article/13938954',
    locator:
      'Post 13938954, 2013-11-08; verified designer/publisher account, previously read on 2026-12-01. Drunk receiving the starting-center uncopied Doppelganger is a plain Villager; no later PDF revision established',
    accessedAt: null,
  },
  {
    id: 'ONUW-B13',
    title: 'Bezier Games account: 2021 Tanner and Minion answer',
    url: 'https://boardgamegeek.com/thread/2598353/article/36959809',
    locator:
      'Post 36959809, 2021-02-09; verified publisher answer, read on 2026-12-01 and freshly reread by the coordinating reviewer on 2026-12-02. Conflicts with the 2013 Minion/Tanner answer; recorded only to explain exclusion, not universal precedence',
    accessedAt: null,
  },
  {
    id: 'ONUW-B14',
    title: 'Ted Alspach: 2013 Minion and Tanner answer',
    url: 'https://boardgamegeek.com/thread/1069779/article/13969777',
    locator:
      'Edited post 13969777, 2013-11-12; Ted Alspach, Verified Designer/Publisher. Question 2 rejects a shared Minion/Tanner win without Werewolves and conflicts with the 2021 publisher answer. Fresh browser reading by the coordinating reviewer on 2026-12-02; earlier research access records remain historical',
    accessedAt: null,
  },
  {
    id: 'ONUW-B15',
    title: 'Ted Alspach: sole Minion death without Werewolves',
    url: 'https://boardgamegeek.com/thread/1069779/article/13969777',
    locator:
      'Edited post 13969777, 2013-11-12; Ted Alspach, Verified Designer/Publisher. Question 1 directly answers both Werewolves in the center and only Minion killed: every player loses. Fresh browser reading by the coordinating reviewer on 2026-12-02. Question 2 concerns the separately excluded Minion/Tanner conflict',
    accessedAt: null,
  },
];

export const oneNightBaseGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'گرگینه یک‌شب: نقش‌های دیگر پایه و ترکیب‌های مشخص',
    en: 'One Night Ultimate Werewolf: additional base roles',
  },
  sections: [
    {
      id: 'scope',
      title: { fa: 'این راهنما را برای چه بازی بخوانیم؟', en: 'Choose this physical-card guide' },
      body: {
        fa: 'پس از آشنایی با راهنمای ترکیب‌های شروع، از این متن برای نقش‌های دیگر جعبه پایه انگلیسی Bezier Games استفاده کنید. دستیار، دو بنا، مست، بی‌خواب، دباغ، شکارچی و همزاد در اینجا توضیح دارند. بازی همچنان یک شب و یک روز است، نه گرگینه چندشبی. این راهنما سناریوی اجرایی برنامه نیست و کارت مرکز یا تعویض محرمانه را مدیریت نمی‌کند.\nقواعد پایه انگلیسی را مبنا بگیرید و روشن‌سازی‌های زیر را پیش از تقسیم کارت انتخاب کنید. ترکیب‌های خارج از مرزهای زیر پوشش این راهنما نیستند.',
        en: 'After learning the starter decks, use this guide for the other roles in the Bezier Games English base box: Minion, two Masons, Drunk, Insomniac, Tanner, Hunter and Doppelganger. Play still consists of one night and one day. This is a physical-card guide, not an executable app scenario or a manager for secret swaps and center cards.\nUse the English base rules and choose the clarifications below before dealing. Combinations outside the limits below are not covered.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B10', 'ONUW-B11', 'ONUW-B12'],
    },
    {
      id: 'inventory',
      title: { fa: 'موجودی جعبه و ساخت ترکیب', en: 'Count cards before dealing' },
      body: {
        fa: 'جعبه پایه در این قاعده‌نامه ۱۶ کارت و ۱۲ نوع نقش دارد: یک همزاد، دو گرگینه، یک دستیار، دو بنا، یک پیشگو، یک سارق، یک آشوبگر، یک مست، یک بی‌خواب، یک شکارچی، یک دباغ و سه روستایی. نوبت ویژه همزادِ بی‌خواب نقش سیزدهم یا کارت اضافه نیست.\nراهنمای شروع بازه ۳ تا ۱۰ بازیکن را می‌گوید. فقط کارت‌های ترکیب انتخابی را بردارید و همیشه سه کارت بیشتر از بازیکنان داشته باشید. از موجودی بالا فراتر نروید. اگر بنا می‌گذارید، هر دو کارت بنا را انتخاب کنید. بی‌خواب را فقط همراه سارق یا آشوبگر یا هر دو بگذارید. فهرست نقش‌ها و تعدادشان پیش از تقسیم عمومی است؛ سه کارت پوشیده مرکز، بازیکن نیستند.',
        en: 'The base box contains 16 cards and 12 role types: 1 Doppelganger, 2 Werewolves, 1 Minion, 2 Masons, 1 Seer, 1 Robber, 1 Troublemaker, 1 Drunk, 1 Insomniac, 1 Hunter, 1 Tanner and 3 Villagers. The special Doppelganger-Insomniac call is not a thirteenth role or an extra card.\nGetting Started covers 3 to 10 players. Select only the chosen deck and always use exactly three more cards than players, within the inventory above. Include both Mason cards when using Masons. Include Insomniac only with Robber and/or Troublemaker. Announce the selected role inventory before dealing. The three face-down center positions are not players.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B03', 'ONUW-B05', 'ONUW-B09', 'ONUW-B10'],
    },
    {
      id: 'choices',
      title: { fa: 'مرز ترکیب و انتخاب پیش از تقسیم', en: 'Agree on the profile before dealing' },
      body: {
        fa: 'در این راهنما دستیار را با دباغ یا همزاد در یک ترکیب انتخاب نکنید، حتی اگر احتمال بدهید یکی در مرکز می‌ماند. اختلاف حکم دستیار و دباغ حل یکسانی برای همه نسخه‌ها ندارد؛ همزادِ دستیار نیز می‌تواند دو دستیار بسازد و نتیجه بدون گرگ آن‌ها هنوز روشن نیست. نقش‌های افزونه مثل اسکوایر جای این پاسخ‌ها نیستند.\nاگر دستیار انتخاب می‌کنید، پروفایل ترکیبی ۲۰۱۳ و ۲۰۲۱ برای نتیجه گروه با یک دستیار و بدون گرگینه را آشکارا بپذیرید؛ مرز آن در بخش دستیار آمده است. اگر مست و همزاد را با هم می‌گذارید، روشن‌سازی محدود طراح در ۲۰۱۳ برای همزاد کپی‌نشده مرکز را پیشاپیش انتخاب کنید؛ در غیر این صورت این دو را با هم نگذارید. فعال بودن دیدن کارت مرکز برای گرگ تنها، گوینده و زمان گفت‌وگو را هم مشخص کنید. این انتخاب‌ها نشانه برتری همیشگی یک چاپ بر همه چاپ‌ها نیستند.',
        en: 'Do not select Minion with Tanner or Doppelganger in this guide, even if one might remain in the center. Minion/Tanner outcomes have conflicting answers, and Doppelganger-Minion can create two Minions whose wolfless outcome remains unresolved. An expansion Squire is not a substitute for that ruling.\nIf selecting Minion, explicitly choose the combined 2013/2021 single-Minion profile for its wolfless group outcomes, within the limits below. If selecting Drunk with Doppelganger, first choose the narrow 2013 designer clarification for an uncopied starting-center Doppelganger; otherwise leave that pair out. Also agree on the optional Lone Wolf center peek, announcer and discussion time. These choices do not establish universal precedence over every printing.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B11', 'ONUW-B12', 'ONUW-B13', 'ONUW-B14', 'ONUW-B15'],
    },
    {
      id: 'night-order',
      title: { fa: 'چیدمان و ترتیب بیداری', en: 'Deal and follow the wake order' },
      body: {
        fa: 'کارت‌های ترکیب را بر بزنید؛ یک کارت پوشیده به هر نفر و سه کارت پوشیده جدا در مرکز بدهید. هر نفر کارت آغازین خودش را ببیند و پوشیده برگرداند. یک بازیکن می‌تواند گوینده باشد و خودش هم بازی کند.\nفقط نقش‌های موجود در ترکیب را به این ترتیب صدا بزنید، حتی اگر کارتشان در مرکز باشد: همزاد، گرگینه‌ها، دستیار، بناها، پیشگو، سارق، آشوبگر، مست، بی‌خواب و در پایان نوبت ویژه همزادِ بی‌خواب. روستایی، دباغ و شکارچی نوبت مستقل شب ندارند. نوبت خاص همزاد طبق بخش خودش اجرا می‌شود. بین نوبت‌ها چشم‌ها بسته است؛ دانسته یا عمل نقش آغازین با تعویض بعدی دوباره اجرا نمی‌شود.',
        en: 'Shuffle the selected deck, deal one face-down card per player and leave three separate face-down center cards. Everyone privately checks their starting card and returns it face down. A player may announce while participating.\nCall only selected roles, including those whose cards may be in the center, in this order: Doppelganger, Werewolves, Minion, Masons, Seer, Robber, Troublemaker, Drunk, Insomniac, then the special Doppelganger-Insomniac call. Villager, Tanner and Hunter have no ordinary night call. Follow the special copied-role timing below. Close eyes between calls; receiving a card later does not repeat that role’s night action.',
      },
      ruleRefs: ['ONUW-B08', 'ONUW-B09', 'ONUW-B10'],
    },
    {
      id: 'starter-actions',
      title: { fa: 'یادآوری نقش‌های شروع', en: 'Keep the starter actions distinct' },
      body: {
        fa: 'گرگینه‌ها فقط همدیگر را می‌شناسند و قربانی شب ندارند. اگر گزینه گرگ تنها فعال است و فقط یک گرگینه بیدار است، می‌تواند یک کارت مرکز را ببیند، بدون تعویض. پیشگو می‌تواند کارت یک بازیکن دیگر یا دو کارت مرکز را ببیند، نه هر دو گزینه. سارق می‌تواند کارت خودش را با یک بازیکن دیگر عوض کند و فقط کارت تازه خودش را ببیند؛ تیم تازه را دارد ولی عمل شب آن نقش را نمی‌گیرد. آشوبگر می‌تواند کارت دو بازیکن دیگر، بدون خودش یا مرکز، را عوض کند و هیچ‌کدام را نمی‌بیند. دیدن پیشگو و تعویض سارق یا آشوبگر اختیاری است. روستایی عمل شب ندارد.\nپاسخ دیده‌شده فقط درباره همان کارت در همان لحظه درست است. با تعویض بعدی، دانسته پیشگو یا سارق خودکار به‌روز نمی‌شود. کارت تازه‌ای که بعد از نوبت یک نقش می‌گیرید، اجازه بیداری اضافه نیست.',
        en: 'Werewolves identify one another and make no night kill. If the Lone Wolf option is enabled and only one Werewolf wakes, that player may inspect one center card without swapping. Seer may inspect one other player card or two center cards, not both choices. Robber may swap their own card with one other player and inspect only the new card; the new team applies, but its night action does not. Troublemaker may swap two other player cards without viewing either, never their own card or a center card. Seer inspection and Robber/Troublemaker swaps are optional. Villager has no night action.\nAn observation concerns that card at that moment. Later swaps do not update it. Receiving another card after its role’s turn is not permission for an extra wake.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B08', 'ONUW-B10'],
    },
    {
      id: 'masons',
      title: { fa: 'بناها', en: 'Masons' },
      body: {
        fa: 'هر دو کارت بنا باید در ترکیب باشند. صاحبان کارت آغازین بنا با هم بیدار می‌شوند، همدیگر را می‌بینند و سپس چشم می‌بندند؛ کارتی را نمی‌بینند یا جابه‌جا نمی‌کنند. اگر یک بنا هیچ بنای دیگری نبیند، کارت بنای دیگر در مرکز است. بنا عضو روستاست. در ترکیب دارای همزاد، کسی که بنا را کپی کرده نیز در همین نوبت بیدار می‌شود؛ بنابراین فقط از دو نفره بودن شمار اولیه کارت‌ها نتیجه نگیرید که هر بیداری تازه نقش متفاوتی است.',
        en: 'Always include both Mason cards in the selected deck. Starting Masons wake together, recognize each other, then close their eyes. They inspect and move no cards. If a Mason sees no other Mason, the other Mason card is in the center. Masons are on the village team. A Doppelganger who copied Mason also wakes on this call, so do not assume that only the two original Mason cards can produce waking players.',
      },
      ruleRefs: ['ONUW-B03', 'ONUW-B08'],
    },
    {
      id: 'drunk',
      title: { fa: 'مست', en: 'Drunk' },
      body: {
        fa: 'مست در نوبت خودش باید کارت خودش را با یکی از سه کارت مرکز عوض کند. نه کارت تازه خودش و نه کارت مرکز را در این عمل نمی‌بیند؛ گذشتن از تعویض، مثل سارق، اختیار این نقش نیست. کارت مست در همان جایگاه انتخابی مرکز می‌ماند. نقش و تیم نهایی مست همان کارت تازه مقابل اوست، حتی اگر نداند چیست. توانایی شب کارت تازه را اجرا نمی‌کند. اگر همزاد در ترکیب است، شرط انتخاب روشن‌سازی مرکز را پیش از تقسیم رعایت کنید.',
        en: 'On the Drunk call, exchange the Drunk card with one of the three center cards. This exchange is mandatory, unlike Robber’s optional swap. Do not inspect the new card or the center card. Leave the Drunk card in the chosen center position. The new card determines the player’s final role and team even though they do not know it; its night ability is not performed. With Doppelganger in the deck, follow the preselected center-card clarification below.',
      },
      ruleRefs: ['ONUW-B04', 'ONUW-B12'],
    },
    {
      id: 'insomniac',
      title: { fa: 'بی‌خواب', en: 'Insomniac' },
      body: {
        fa: 'بی‌خواب را فقط وقتی انتخاب کنید که سارق یا آشوبگر یا هر دو در ترکیب باشند. صاحب کارت آغازین بی‌خواب بعد از مست بیدار می‌شود و فقط کارت فعلی مقابل خودش را می‌بیند؛ سپس آن را پوشیده می‌گذارد و چشم می‌بندد. کارت را جابه‌جا نمی‌کند و نقش تازه، عمل تازه‌ای نمی‌دهد. کسی که کارت بی‌خواب را در جریان شب دریافت کرده، صرفا به دلیل داشتن آن در این نوبت بیدار نمی‌شود. همزادِ کپی‌کننده بی‌خواب نوبت جدا و دیرتری دارد.',
        en: 'Include Insomniac only with Robber and/or Troublemaker. The starting Insomniac wakes after Drunk and inspects only the current card in front of them, returns it face down and closes their eyes. Move no cards and perform no newly acquired action. A player who merely received the Insomniac card during the night does not wake just for holding it. A Doppelganger who copied Insomniac has a separate later check.',
      },
      ruleRefs: ['ONUW-B05', 'ONUW-B08', 'ONUW-B09'],
    },
    {
      id: 'minion',
      title: { fa: 'دستیار و اطلاعات گرگینه‌ها', en: 'Minion and the Werewolf signal' },
      body: {
        fa: 'دستیار پس از گرگینه‌ها چشم باز می‌کند. گرگینه‌ها با چشم بسته شست خود را بالا می‌آورند تا دستیار آن‌ها را بشناسد؛ خود گرگینه‌ها از این نوبت هویت دستیار را نمی‌فهمند. سپس شست‌ها پایین می‌رود و دستیار چشم می‌بندد. این دیدن درباره همان لحظه است و تعویض بعدی می‌تواند نقش نهایی افراد را عوض کند.\nدستیار عضو تیم گرگینه است، اما خودش گرگینه نیست. وقتی گرگینه‌ای میان بازیکنان نهایی باشد و هیچ گرگینه‌ای نمیرد، مرگ خود دستیار مانع برد تیم گرگینه و دستیار نمی‌شود. کشتن فقط دستیار جای کشتن گرگینه را برای روستا نمی‌گیرد. حالت بدون گرگینه را با بخش بعد و انتخاب پروفایل اجرا کنید؛ شرط بقای آن بخش را به حالت دارای گرگینه تعمیم ندهید.',
        en: 'Minion opens their eyes immediately after Werewolves. Werewolves keep their eyes closed and raise a thumb so Minion can identify them; this does not reveal Minion to the Werewolves. Lower thumbs, then Minion closes their eyes. This knowledge concerns that moment and later swaps may change final identities.\nMinion belongs to the werewolf team but is not a Werewolf. When a final player is a Werewolf and none of the Werewolves dies, Minion dying does not stop the Werewolves and Minion from winning. Killing only Minion is not a substitute for killing a Werewolf. Use the next section’s selected profile when no final player is a Werewolf; do not extend that survival condition to the case with Werewolves.',
      },
      ruleRefs: ['ONUW-B02', 'ONUW-B10', 'ONUW-B11'],
    },
    {
      id: 'minion-profile',
      title: { fa: 'انتخاب روشن برای دستیار بدون گرگینه', en: 'Choose the wolfless Minion profile' },
      body: {
        fa: 'برای ترکیب دارای یک دستیار و بدون دباغ یا همزاد، پیش از تقسیم روی پروفایل زیر توافق کنید. این پروفایل شرط‌های تیمی متن چاپ‌شده، پاسخ طراح در ۲۰۱۳ برای مرگ تنها دستیار و شرط بقای حساب ناشر در ۲۰۲۱ را کنار هم می‌گذارد. در نبود این توافق، ترکیب ساده‌تر بدون دستیار انتخاب کنید. نقش‌های نهایی را بسنجید؛ اگر کارت دستیار در مرکز باشد، نتیجه عادی روستا و گرگینه را برای بازیکنان نهایی به کار ببرید.\nاگر دقیقا یک دستیار نهایی میان بازیکنان باشد و هیچ‌کدام گرگینه نباشند، پس از کامل‌شدن مرگ‌ها از جمله اثر شکارچی: اگر کسی نمیرد، اعضای روستا می‌برند و دستیار می‌بازد. اگر فقط دستیار بمیرد، همه بازیکنان می‌بازند. اگر دستیار زنده بماند و یک یا چند عضو روستا بمیرند، دستیار می‌برد و روستا می‌بازد. اگر دستیار و یک یا چند عضو روستا با هم بمیرند، همه بازیکنان می‌بازند.\nحالت مرگ تنها دستیار پاسخ مستقیم طراح در ۲۰۱۳ دارد. نتیجه مرگ مشترک، جمع‌بندی شرط برد روستا در نبود گرگینه و شرط بقای انتخاب‌شده از پاسخ ۲۰۲۱ است؛ مثال اختصاصی مرگ مشترک نقل‌شده از ناشر نیست. این جمع‌بندی درباره یک دستیار نهایی است، نه حکم همه چاپ‌ها یا نتیجه دو دستیار و دستیار همراه دباغ. با وجود گرگینه نهایی، شرط بقای این پروفایل را وارد نتیجه عادی تیم گرگینه نکنید.',
        en: 'For a deck with one Minion and no Tanner or Doppelganger, agree on this profile before dealing. It combines the printed team conditions, the designer’s 2013 answer for Minion dying alone and the publisher account’s 2021 survival condition. Without that agreement, choose a simpler deck without Minion. Use final roles: if Minion is in the center, apply ordinary Village/Werewolf results to the final players.\nWith exactly one final player Minion and no player Werewolves, complete all deaths including Hunter effects first. If nobody dies, village players win and Minion loses. If only Minion dies, every player loses. If Minion survives and one or more village players die, Minion wins and the village loses. If Minion and one or more village players die, every player loses.\nThe sole-Minion-death result has a direct 2013 designer answer. The joint-death result combines the ordinary wolfless village-win condition with the selected 2021 survival condition; it is not a dedicated publisher example of joint death. This combination covers one final Minion, not every printing, two Minions or Minion with Tanner. When a final player is a Werewolf, do not apply this survival condition to the ordinary werewolf-team result.',
      },
      ruleRefs: ['ONUW-B02', 'ONUW-B07', 'ONUW-B10', 'ONUW-B11', 'ONUW-B15'],
    },
    {
      id: 'tanner',
      title: { fa: 'دباغ و برد شخصی', en: 'Tanner and personal victory' },
      body: {
        fa: 'دباغ شب بیدار نمی‌شود و عضو هیچ‌یک از دو تیم روستا یا گرگینه نیست. فقط با مرگ خودش می‌برد. اگر دباغ بمیرد و هیچ گرگینه‌ای نمیرد، تیم گرگینه برنده نیست. اگر دباغ و دست‌کم یک گرگینه هر دو بمیرند، دباغ و تیم روستا با هم برنده‌اند؛ اعضای روستا می‌توانند با وجود مرگ خودشان در برد تیمی شریک باشند. اگر همه گرگینه‌ها در مرکز باشند و دباغ بمیرد، روستا می‌بازد.\nهمزادِ دباغ نیز شرط مرگ خودش را دارد؛ مرگ دباغ دیگر خودکار او را برنده نمی‌کند. نتیجه این دو شرط فردی، جمع‌بندی قواعد کپی و دباغ است، نه یک شرط تیمی تازه. اگر همه دباغ‌های نهایی زنده بمانند، همه آن‌ها می‌بازند؛ نتیجه تیم‌ها را از بخش نتیجه تعیین کنید. دستیار را در این ترکیب نگذارید؛ اختلاف پاسخ‌های ۲۰۱۳ و ۲۰۲۱ درباره آن در این راهنما به حکم جهانی تبدیل نشده است.\nنمونه سه‌نفره: A دباغ، B پیشگو و C سارق هستند؛ مرکز دو گرگینه و یک روستایی است و سارق تعویض نمی‌کند. با رأی A به B، B به C و C به A، هر نفر یک رأی دارد و کسی نمی‌میرد. روستاییان B و C می‌برند و دباغ A می‌بازد. اگر رأی‌ها A به B، B به C و C به B باشند، B با دو رأی می‌میرد و A زنده می‌ماند؛ هیچ بازیکنی برنده نیست. دباغ نمرده، گرگی میان بازیکنان نیست و شرط بی‌مرگ بودن روستا برقرار نیست. این نتیجه تمرینی از کنار هم گذاشتن شرط‌های چاپ‌شده به دست می‌آید، نه از یک مثال جداگانه ناشر.',
        en: 'Tanner does not wake and belongs to neither village nor werewolf team. Tanner wins only by dying. If Tanner dies and no Werewolf dies, the werewolf team does not win. If Tanner and at least one Werewolf both die, Tanner and the village team win together; a village member’s own death does not remove that team win. If all Werewolves are in the center and Tanner dies, the village loses.\nA Doppelganger-Tanner also needs their own death; the other Tanner dying does not automatically win for them. This follows from the copied role and the personal Tanner condition, not a new team condition. If every final Tanner survives, each loses; use the outcomes section to determine the teams. Leave Minion out of this deck; the conflicting 2013 and 2021 answers for that combination are not made universal here.\nOriginal three-player case: A Tanner, B Seer and C Robber; center two Werewolves and one Villager; Robber passes. Votes A to B, B to C and C to A give everyone one vote, so nobody dies. Village players B and C win; Tanner A loses. With votes A to B, B to C and C to B, B dies on two votes while A survives; nobody wins. Tanner did not die, no player is a Werewolf and the village no-death condition fails. This teaching result combines the printed conditions; it is not a separately published example.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B06', 'ONUW-B08', 'ONUW-B10', 'ONUW-B13', 'ONUW-B14'],
    },
    {
      id: 'hunter',
      title: { fa: 'شکارچی و مرگ اضافه', en: 'Hunter and the additional death' },
      body: {
        fa: 'شکارچی عضو روستاست و شب بیدار نمی‌شود. اگر کسی که نقش نهایی شکارچی دارد بمیرد، هدف همان رأی او نیز می‌میرد، مستقل از تعداد رأی‌های آن هدف. هدف تازه‌ای پس از رأی انتخاب نمی‌کند و اگر زنده بماند، فقط اشاره‌کردن او کسی را نمی‌کشد. شکارچی‌بودن آغازین پس از انتقال کارت، مالکیت نهایی این اثر را تعیین نمی‌کند.\nابتدا همه مرگ‌های رأی را مشخص کنید، بعد اثر هر شکارچی مرده را تا کامل‌شدن مجموعه مرگ‌ها دنبال کنید. با همزادِ شکارچی، مرگ شکارچی دوم می‌تواند هدف او را نیز اضافه کند. یک فرد را دوباره نکشید؛ هدفی که از قبل مرده، مجموعه را بزرگ‌تر نمی‌کند. این روش جمع‌بندی دستی دو قاعده چاپ‌شده است، نه موتور خودکار زنجیره یا اجازه واردکردن نقش‌های محافظتی افزونه. برد را فقط پس از کامل‌شدن مرگ‌ها بسنجید.',
        en: 'Hunter is on the village team and does not wake. If the final Hunter dies, the player they voted for also dies regardless of that target’s vote count. Hunter chooses no new target after voting; pointing alone kills nobody if Hunter survives. Starting as Hunter does not retain this death effect after the card moves.\nFirst establish all vote deaths, then follow each dead Hunter’s target until the death set stops growing. With Doppelganger-Hunter, the second Hunter’s death can add their target too. Do not kill a player twice; an already dead target adds nothing. This is a manual consequence of the printed vote and Hunter rules, not an automatic chain engine or permission to import expansion protection. Evaluate winners only after the death set is complete.',
      },
      ruleRefs: ['ONUW-B07', 'ONUW-B08', 'ONUW-B10'],
    },
    {
      id: 'doppelganger-early',
      title: { fa: 'همزاد: کپی و عمل فوری', en: 'Doppelganger: copy and act early' },
      body: {
        fa: 'همزاد پیش از همه نقش‌ها کارت یک بازیکن دیگر را می‌بیند، نه کارت مرکز، و با او عوض نمی‌کند. نقش و تیم آن کارت را می‌گیرد. اگر روستایی، دباغ یا شکارچی دیده، شب عمل اضافه ندارد. اگر پیشگو، سارق، آشوبگر یا مست دیده، عمل آن نقش را همین حالا در نوبت همزاد انجام می‌دهد و در نوبت عادی آن نقش دوباره بیدار نمی‌شود. عمل مست کپی‌شده همچنان تعویض اجباری و بدون دیدن است.\nاگر همزاد با عمل سارق یا مست کارت خودش را جابه‌جا کند، کارت تازه نقش و تیم بعدی اوست؛ عمل شب تازه‌ای نمی‌گیرد. کپی همزاد به کارت همزاد مربوط است: کسی که آن کارت را بعدا دریافت می‌کند، نقش کپی‌شده را می‌گیرد، نه اجازه اجرای دوباره عمل شب. همزاد همراه دستیار در ترکیب قابل بازی این راهنما نیست؛ وجود دستور ویژه آن در کتاب، ابهام نتیجه دو دستیار را حل نمی‌کند.',
        en: 'Doppelganger acts first, inspecting one other player’s card, never a center card, without swapping with that player. Copy its role and team. Villager, Tanner or Hunter gives no additional night action. Seer, Robber, Troublemaker or Drunk acts immediately during the Doppelganger turn, not again at the ordinary role call. A copied Drunk still makes the mandatory blind center exchange.\nIf a copied Robber or Drunk action moves the Doppelganger card away, the new card determines the original copier’s subsequent role and team; it grants no extra night action. The copied identity travels with the Doppelganger card. A later recipient inherits that copied role without repeating its action. Doppelganger with Minion is not a supported deck here; the book’s special signal does not settle two-Minion outcomes.',
      },
      ruleRefs: ['ONUW-B04', 'ONUW-B08', 'ONUW-B09'],
    },
    {
      id: 'doppelganger-late',
      title: { fa: 'همزاد: بیداری مشترک یا بررسی دیرهنگام', en: 'Doppelganger: shared and late calls' },
      body: {
        fa: 'همزادِ کپی‌کننده گرگینه، در نوبت گرگینه‌ها همراه آن‌ها بیدار می‌شود و عضو همان تیم است. همزادِ بنا در نوبت بناها بیدار می‌شود و عضو روستاست. کپی بی‌خواب، برخلاف کپی پیشگو، بررسی فوری ندارد: پس از آنکه بی‌خواب اصلی چشم بست، همزادِ بی‌خواب در نوبت ویژه ۹a کارت فعلی خودش را می‌بیند و دوباره چشم می‌بندد.\nاین نوبت ویژه را وقتی همزاد و بی‌خواب در ترکیب انتخابی هستند بخوانید؛ لازم نیست پیشاپیش بدانید کسی بی‌خواب را کپی کرده یا نه. فقط کسی که واقعا در نوبت همزاد بی‌خواب را دیده، به آن دستور پاسخ می‌دهد. دریافت اتفاقی کارت بی‌خواب در تعویض بعدی همین اجازه را ایجاد نمی‌کند. نوبت‌ها بر پایه نقش آغازین و انتخاب کپی اجرا می‌شوند؛ برنده بر پایه کارت نهایی تعیین می‌شود.',
        en: 'A Doppelganger who copied Werewolf wakes with Werewolves and belongs to their team. One who copied Mason wakes with Masons and belongs to the village. Copying Insomniac does not give an immediate inspection: after the ordinary Insomniac closes their eyes, Doppelganger-Insomniac checks their own current card at the special 9a call, then closes their eyes.\nInclude that special call when Doppelganger and Insomniac are in the selected deck; the announcer need not know whether anyone copied Insomniac. Only the player who actually viewed Insomniac during their Doppelganger turn responds. Merely receiving an Insomniac card in a later swap grants no such turn. Starting roles and the copy decision determine night actions; final cards determine winners.',
      },
      ruleRefs: ['ONUW-B05', 'ONUW-B08', 'ONUW-B09'],
    },
    {
      id: 'doppelganger-center',
      title: { fa: 'انتخاب محدود برای همزاد کپی‌نشده مرکز', en: 'Choose the uncopied center clarification' },
      body: {
        fa: 'اگر همزاد از ابتدا در مرکز باشد، کسی با آن کپی نکرده است. وقتی مست آن را می‌گیرد، این راهنما فقط با انتخاب پیشاپیش پاسخ طراح در ۸ نوامبر ۲۰۱۳، نقش نهایی او را روستایی ساده و عضو روستا می‌گیرد؛ در پایان شب کپی تازه‌ای انجام نمی‌شود. این انتخاب فقط برای همان کارت کپی‌نشده است. اگر همزاد پیش‌تر نقشی را کپی کرده و کارت آن بعدا منتقل شده، همان نقش کپی‌شده همراه کارت می‌رود.\nنمونه آموزشی: A مست، B پیشگو و C گرگینه‌اند؛ مرکز همزاد، گرگینه و روستایی است. A در نوبت مست بدون دیدن، با همزاد مرکز عوض می‌کند. با روشن‌سازی انتخاب‌شده، نقش نهایی A روستایی است. این نمونه از روشن‌سازی محدود نتیجه شده، نه اثبات تغییر همه چاپ‌ها. اگر نمی‌خواهید این پروفایل را انتخاب کنید، مست و همزاد را در یک ترکیب نگذارید.',
        en: 'A Doppelganger that starts in the center has copied nobody. If Drunk receives it, this guide uses Ted Alspach’s 8 November 2013 clarification only when chosen before dealing: the final role is a plain Villager on the village team, with no new late copy action. This applies only to that uncopied card. A Doppelganger card that already copied a role keeps that copied identity when transferred.\nOriginal practice case: A Drunk, B Seer and C Werewolf; center Doppelganger, Werewolf and Villager. A blindly exchanges with the center Doppelganger on the Drunk call. Under the chosen clarification, A finishes as Villager. This follows the narrow clarification, not proof that every printing changed. Without choosing it, do not combine Drunk and Doppelganger.',
      },
      ruleRefs: ['ONUW-B04', 'ONUW-B08', 'ONUW-B12'],
    },
    {
      id: 'day-vote',
      title: { fa: 'یک گفت‌وگو و یک رأی', en: 'Discuss and vote once' },
      body: {
        fa: 'پس از پایان همه بیداری‌ها، کارت‌ها در جای نهایی خود می‌مانند. همه بیدار می‌شوند و بدون دیدن یا نشان‌دادن کارت، گفت‌وگو می‌کنند. بلوف و پنهان‌کردن اطلاعات مجاز است. زمان گفت‌وگو را پیش از بازی مشخص کنید؛ نوبت دفاع رسمی یا سهمیه چالش از این قواعد ساخته نمی‌شود.\nبا شمارش مشترک، همه هم‌زمان به یک بازیکن دیگر اشاره می‌کنند؛ نه خودشان یا مرکز. مجموعه کامل رأی‌ها را تثبیت کنید. اگر بیشترین رأی حداقل دو باشد، همه افراد مساوی در همان بیشینه می‌میرند؛ اگر هیچ‌کس بیش از یک رأی ندارد، کسی با رأی نمی‌میرد. تساوی به دور دوم تبدیل نمی‌شود. اشاره شکارچی را تا بررسی اثر مرگ نگه دارید. نقش نهایی را پس از پایان، از کارت‌ها و هویت کپی‌شده همزاد مشخص کنید.',
        en: 'After all calls, keep cards in their final positions. Everyone wakes and discusses without inspecting or showing cards. Bluffing and withholding information are allowed. Agree on discussion time before play; these rules add no formal defense round or challenge quota.\nOn a shared countdown, everyone points simultaneously to one other player, never themselves or a center card. Establish the complete ballot. If the highest total is at least two, all players tied at that highest total die; if nobody has more than one vote, nobody dies by vote. A tie does not cause a second ballot. Retain Hunter’s vote target for the death effect. At the end, use final cards and the Doppelganger’s copied identity to review roles.',
      },
      ruleRefs: ['ONUW-B07', 'ONUW-B08', 'ONUW-B10'],
    },
    {
      id: 'outcomes',
      title: { fa: 'نتیجه را پس از همه مرگ‌ها تعیین کنید', en: 'Resolve all deaths before winners' },
      body: {
        fa: 'وقتی هیچ نقش نهایی دستیار میان بازیکنان نیست، نتیجه هر دباغ نهایی را جدا تعیین کنید: هر دباغ مرده می‌برد و هر دباغ زنده می‌بازد. اگر دست‌کم یک دباغ مرده باشد، تیم گرگینه می‌بازد؛ روستا با مرگ دست‌کم یک گرگینه می‌برد و در غیر این صورت می‌بازد. بنابراین مرگ دباغ بدون گرگینه میان بازیکنان، بردی برای روستا نمی‌سازد.\nدر همین شاخه بدون دستیار، اگر هیچ دباغی نمیرد، از جمله وقتی اصلا دباغی میان بازیکنان نیست، شرط‌های عادی تیم‌ها برقرارند. با وجود گرگینه میان بازیکنان، مرگ هر گرگینه روستا را برنده می‌کند و تیم گرگینه می‌بازد؛ اگر هیچ گرگینه‌ای نمیرد، تیم گرگینه می‌برد و روستا می‌بازد. عضو روستا می‌تواند با وجود مرگ خودش در برد تیم شریک باشد. بدون گرگینه میان بازیکنان، اگر کسی نمیرد، روستا می‌برد؛ اگر یک یا چند روستایی بمیرند و همه دباغ‌ها زنده بمانند، هیچ بازیکنی برنده نیست. حالت آخر جمع‌بندی شرط‌های چاپ‌شده است، نه یک مثال مستقل ناشر.\nاگر دستیار نهایی و گرگینه نهایی هر دو میان بازیکنان باشند، مرگ هر گرگینه باعث برد روستا و باخت تیم گرگینه شامل دستیار می‌شود. اگر هیچ گرگینه‌ای نمیرد، تیم گرگینه شامل دستیار می‌برد، حتی اگر خود دستیار مرده باشد. با یک دستیار نهایی و بدون گرگینه نهایی، هر چهار حالت بخش پروفایل دستیار را به کار ببرید، از جمله باخت همه در مرگ تنها دستیار. اگر دستیار در مرکز است، صرف انتخاب کارت آن، شرط‌های بازیکنان را تغییر نمی‌دهد.\nدستیار و دباغ در این راهنما با هم انتخاب نمی‌شوند. اول مرگ‌های رأی و شکارچی‌ها را کامل کنید، سپس نقش و تیم نهایی و شرط‌های مربوط را بسنجید. نقش آغازین یا دانسته قدیمی را جای کارت نهایی نگذارید. شرط بقای لوونی لبز یا قواعد چندشبی پلاتکین را وارد این بازی نکنید.',
        en: 'With no final player Minion, determine each final Tanner’s result separately: each dead Tanner wins and each surviving Tanner loses. If any Tanner dies, the werewolf team loses; the village wins if at least one Werewolf also dies and otherwise loses. A Tanner death with no player Werewolves therefore gives the village no win.\nWithin that no-Minion case, if no Tanner dies, including when no Tanner is among the players, ordinary team conditions apply. With a player Werewolf, any Werewolf death makes the village win and the werewolf team lose; if no Werewolf dies, the werewolf team wins and the village loses. A village member may die and still share a village win. With no player Werewolves, nobody dying makes the village win; if one or more village players die while all Tanners survive, nobody wins. That last result combines printed conditions, not a dedicated publisher example.\nWhen both Minion and a Werewolf are final player roles, any Werewolf death makes the village win and the werewolf team, including Minion, lose. If no Werewolf dies, the werewolf team including Minion wins even if Minion dies. With one final Minion and no final Werewolf, use all four cases in the Minion profile, including everybody losing when only Minion dies. If Minion is in the center, merely selecting its card does not change player outcomes.\nMinion and Tanner are not selected together here. Complete vote deaths and Hunter consequences first, then determine final roles and their conditions. Starting cards and old observations do not replace final cards. Do not import Looney Labs survival rules or Plotkin’s repeated-night rules into this game.',
      },
      ruleRefs: ['ONUW-B02', 'ONUW-B06', 'ONUW-B07', 'ONUW-B08', 'ONUW-B10', 'ONUW-B11', 'ONUW-B15'],
    },
    {
      id: 'example-deck',
      title: { fa: 'نمونه برنامه برای هفت نفر', en: 'A seven-player deck' },
      body: {
        fa: 'این نمونه آموزشی ترکیب رسمی یا ادعای تعادل نیست: برای ۷ بازیکن، ۲ گرگینه، ۲ بنا، ۱ پیشگو، ۱ سارق، ۱ آشوبگر، ۱ مست، ۱ بی‌خواب و ۱ شکارچی بردارید؛ جمعا ۱۰ کارت، شامل ۷ کارت بازیکن و ۳ کارت مرکز. دستیار، دباغ و همزاد در این نمونه نیستند و به دو انتخاب تاریخی نیاز ندارد. ابتدا با ترکیب‌های شروع آشنا شوید؛ می‌توانید پیش از رسیدن به این ترکیب، نقش‌های تازه را تدریجی بیاموزید.\nترتیب این نمونه: گرگینه‌ها، بناها، پیشگو، سارق، آشوبگر، مست و بی‌خواب. شکارچی شب چشم باز نمی‌کند. اگر سارق یا آشوبگر کارت مست را پیش از نوبتش جابه‌جا کند، صاحب آغازین مست همچنان در نوبت خودش کارت فعلی مقابل خود را با مرکز عوض می‌کند؛ گیرنده تازه مست نوبت اضافه نمی‌گیرد. برای پایان از رأی کامل، اثر شکارچی و تیم‌های نهایی استفاده کنید.',
        en: 'This teaching example is not a publisher preset or balance claim. For 7 players select 2 Werewolves, 2 Masons, 1 Seer, 1 Robber, 1 Troublemaker, 1 Drunk, 1 Insomniac and 1 Hunter: 10 cards, with 7 player cards and 3 center cards. It has no Minion, Tanner or Doppelganger and needs neither historical profile choice. Learn the starter decks first; introduce new roles gradually before using this larger example.\nCall Werewolves, Masons, Seer, Robber, Troublemaker, Drunk and Insomniac. Hunter stays asleep. If Robber or Troublemaker moves the Drunk card before its call, the starting Drunk still exchanges their current card with the center; the new Drunk-card recipient gets no extra turn. Finish using the complete ballot, Hunter effect and final teams.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B03', 'ONUW-B04', 'ONUW-B05', 'ONUW-B07', 'ONUW-B09', 'ONUW-B10'],
    },
    {
      id: 'example-identity',
      title: { fa: 'تمرین: نقش فعلی، نوبت تازه نمی‌دهد', en: 'Practice: current identity is not a new turn' },
      body: {
        fa: 'نمونه مستقل هفت‌نفره: آغاز A همزاد، B پیشگو، C سارق، D آشوبگر، E بی‌خواب، F گرگینه و G روستایی؛ مرکز گرگینه، شکارچی و روستایی. A کارت B را می‌بیند، پیشگو می‌شود و همان موقع دو کارت مرکز را می‌بیند. در نوبت عادی پیشگو فقط B عمل می‌کند. C با F عوض می‌کند و کارت گرگینه تازه خودش را می‌بیند. D کارت‌های A و E را عوض می‌کند.\nدر نوبت بی‌خواب، E که آغازش بی‌خواب بوده کارت فعلی همزاد را می‌بیند؛ آن کارت هویت کپی‌شده پیشگو را دارد. A اکنون کارت بی‌خواب دارد، ولی چون فقط پیشگو را کپی کرده، نوبت عادی یا ویژه بی‌خواب را نمی‌گیرد. پایان: A بی‌خواب، B پیشگو، C گرگینه، D آشوبگر، E همزادِ پیشگو، F سارق و G روستایی. این شرح نهایی از دانستن حرکت‌های مثال به دست می‌آید؛ E صرفا با دیدن کارت همزاد، نقش کپی‌شده را نمی‌فهمد. این نتیجه آموزشی از ترتیب چاپ‌شده به دست آمده و خود برنامه آن را اجرا نمی‌کند.',
        en: 'Original seven-player case: start A Doppelganger, B Seer, C Robber, D Troublemaker, E Insomniac, F Werewolf and G Villager; center Werewolf, Hunter and Villager. A copies B and immediately uses the copied Seer inspection on two center cards. Only B acts on the ordinary Seer call. C swaps with F and sees their new Werewolf card. D swaps A and E.\nAt the Insomniac call, starting Insomniac E checks their current Doppelganger card, which carries copied Seer identity. A now holds Insomniac, but copied Seer, so receives neither ordinary nor special Insomniac turn. Final: A Insomniac, B Seer, C Werewolf, D Troublemaker, E Doppelganger-Seer, F Robber and G Villager. The listed final identities use the stated moves; seeing the Doppelganger card alone does not tell E which role it copied. This teaching result follows the printed order; the app does not execute it.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B05', 'ONUW-B08', 'ONUW-B09', 'ONUW-B10'],
    },
    {
      id: 'example-hunter-tanner',
      title: { fa: 'تمرین: شکارچی، گرگینه و دباغ', en: 'Practice: Hunter, Werewolf and Tanner' },
      body: {
        fa: 'نمونه مستقل پنج‌نفره با نقش‌های نهایی A شکارچی، B دباغ، C گرگینه، D پیشگو و E روستایی؛ مرکز گرگینه، سارق و آشوبگر. رأی‌ها A به B، B به A، C به A، D به C و E به C هستند. A و C هرکدام دو رأی دارند؛ هر دو با رأی می‌میرند. شکارچی A به B اشاره کرده، پس B نیز با وجود فقط یک رأی می‌میرد.\nمرگ نهایی A، B و C است. دباغ B با مرگ خودش می‌برد. چون گرگینه C هم مرده، اعضای نهایی روستا یعنی A، D و E نیز می‌برند؛ مرگ شکارچی برد تیمی او را از بین نمی‌برد. گرگینه بازنده است. این مثال جمع‌بندی قواعد رأی، شکارچی و دباغ است، نه پاسخ به ترکیب ممنوع دستیار و دباغ.',
        en: 'Original five-player case with final roles A Hunter, B Tanner, C Werewolf, D Seer and E Villager; center Werewolf, Robber and Troublemaker. Votes are A to B, B to A, C to A, D to C and E to C. A and C each receive two votes and both die by vote. Hunter A points at B, so B dies despite having only one vote.\nThe final death set is A, B and C. Tanner B wins by their own death. Werewolf C also died, so final village members A, D and E win too; Hunter dying does not remove that team win. The Werewolf loses. This combines the printed vote, Hunter and Tanner conditions; it does not answer the excluded Minion/Tanner combination.',
      },
      ruleRefs: ['ONUW-B06', 'ONUW-B07', 'ONUW-B10'],
    },
    {
      id: 'example-hunter-chain',
      title: { fa: 'تمرین: دو شکارچی و توقف زنجیره', en: 'Practice: two Hunters and a finite chain' },
      body: {
        fa: 'نمونه مستقل با نقش‌های نهایی A شکارچی، B همزادِ شکارچی، C گرگینه، D روستایی و E پیشگو؛ مرکز گرگینه، سارق و آشوبگر. فرض کنید همزاد در نوبت آغازین شکارچی را کپی کرده و جابه‌جایی دیگری نشده است. رأی‌ها A به B، B به C، C به A، D به A و E به D هستند. ابتدا فقط A با دو رأی می‌میرد؛ اثر او B را می‌کشد و اثر B، C را. مرگ‌ها A، B و C هستند و روستا شامل دو شکارچی مرده، D و E می‌برد.\nاگر دو شکارچی به هم اشاره کنند و یکی با رأی بمیرد، پس از اضافه‌شدن هر دو، اشاره برگشتی مرگ تازه‌ای نمی‌سازد. این بستن مجموعه، استنتاج محدود از شرط هر شکارچی است؛ دورهای مرگ را بی‌پایان اجرا نکنید و آن را به نقش‌های الحاقی یا قواعد محافظت تعمیم ندهید.',
        en: 'Original case with final roles A Hunter, B Doppelganger-Hunter, C Werewolf, D Villager and E Seer; center Werewolf, Robber and Troublemaker. Doppelganger copied Hunter at the start and no cards subsequently moved. Votes are A to B, B to C, C to A, D to A and E to D. Only A first dies on two votes. A kills B, then B kills C. Deaths are A, B and C; the village, including the two dead Hunters plus D and E, wins.\nIf two Hunters point at each other and one dies by vote, adding both completes that loop; a pointer back to an already dead player creates no new death. This finite closure follows each Hunter condition. It is a scoped inference, not a universal ruling for expansion or protection roles.',
      },
      ruleRefs: ['ONUW-B07', 'ONUW-B08', 'ONUW-B10'],
    },
    {
      id: 'example-two-tanners',
      title: {
        fa: 'تمرین: هر دباغ به مرگ خودش نیاز دارد',
        en: 'Practice: each Tanner needs their own death',
      },
      body: {
        fa: 'برای این تمرین هفت‌نفره، دو گرگینه، یک شکارچی، یک دباغ، یک همزاد، سه روستایی، یک پیشگو و یک سارق بردارید: ده کارت برای هفت بازیکن و سه جای مرکز. A شکارچی، B دباغ، C همزاد، D گرگینه و E و F و G روستایی هستند؛ مرکز گرگینه، پیشگو و سارق است. C از B کپی می‌کند و کارتی جابه‌جا نمی‌شود؛ پس نقش نهایی C همزادِ دباغ است. این نمونه ترکیب پیشنهادی ناشر یا ادعای تعادل نیست و دستیار ندارد. دو حالت زیر جایگزین یکدیگرند؛ در یک دور واقعی فقط یک بار رأی می‌دهید.\nحالت اول، رأی‌ها: A به B، B به A، C به D، D به A، E به C، F به E و G به F. فقط A دو رأی دارد؛ دیگران حداکثر یک رأی دارند. شکارچی A می‌میرد و B را که فقط یک رأی دارد نیز می‌کشد. مرگ‌ها A و B هستند. فقط B برنده است. C زنده مانده و با وجود کپی‌کردن دباغ می‌بازد. گرگینه D به دلیل مرگ دباغ می‌بازد؛ روستاییان A و E و F و G نیز می‌بازند، چون هیچ گرگینه‌ای نمرده است.\nحالت دوم، رأی‌ها: A به C، B به A، C به B، D به A، E به B، F به D و G به F. A و B هر کدام دو رأی دارند و هر دو می‌میرند. شکارچی A، همزادِ دباغ C را با وجود داشتن فقط یک رأی می‌کشد. مرگ‌ها A و B و C هستند. B و C هر دو با مرگ خودشان برنده‌اند؛ گرگینه D و اعضای روستا A و E و F و G می‌بازند.\nاین مقایسه تمرینی از قواعد چاپ‌شده کپی، رأی، شکارچی و دباغ به دست می‌آید. هم‌نام بودن دو نقش، برد شخصی مشترک نمی‌سازد و هیچ‌یک از این دو حالت، حکم ترکیب کنارگذاشته‌شده دستیار و دباغ نیست.',
        en: 'For this seven-player practice, select 2 Werewolves, Hunter, Tanner, Doppelganger, 3 Villagers, Seer and Robber: 10 cards for 7 players and 3 center positions. A Hunter, B Tanner, C Doppelganger, D Werewolf and E, F and G Villagers; center Werewolf, Seer and Robber. C copies B and no cards move, so C finishes as Doppelganger-Tanner. This is not a publisher preset or balance claim, and it contains no Minion. The two cases below use alternative ballots, not a second vote in one game.\nCase 1, votes: A to B, B to A, C to D, D to A, E to C, F to E and G to F. Only A has two votes; everyone else has at most one. Hunter A dies and also kills B, who has only one vote. Deaths are A and B. Only B wins. C survives and loses despite copying Tanner. Werewolf D loses because a Tanner died; village members A, E, F and G also lose because no Werewolf died.\nCase 2, votes: A to C, B to A, C to B, D to A, E to B, F to D and G to F. A and B each have two votes and both die. Hunter A kills Doppelganger-Tanner C despite C having only one vote. Deaths are A, B and C. B and C each win by their own death; Werewolf D and village members A, E, F and G lose.\nThis original practice comparison combines the printed copy, vote, Hunter and Tanner rules. Sharing a role name does not share a personal win, and neither case answers the excluded Minion/Tanner combination.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B06', 'ONUW-B07', 'ONUW-B08', 'ONUW-B10'],
    },
    {
      id: 'limits',
      title: { fa: 'این مرزها هنوز باقی‌اند', en: 'Keep unresolved combinations out' },
      body: {
        fa: 'پاسخ طراح در ۲۰۱۳ و پاسخ حساب ناشر در ۲۰۲۱، برای دستیار و دباغ در حالت بدون گرگینه یک نتیجه مشترک ندارند. این راهنما یکی را حکم همه چاپ‌ها نمی‌کند. دو دستیار ناشی از همزاد هم از شرط یک دستیار نتیجه قطعی نمی‌گیرند. اسکوایر یا خائن افزونه معادل همزادِ دستیار نیستند. این ترکیب‌ها را پیش از تقسیم کنار بگذارید، نه اینکه پس از دیدن کارت‌ها حکم دلخواه انتخاب کنید.\nپروفایل یک دستیار، شرط‌های انتخاب‌شده و محدودیت استنتاج خود را دارد؛ نتیجه مرگ مشترک آن جمع‌بندی شرط‌هاست، نه مثال اختصاصی ناشر برای همه چاپ‌ها و ترکیب‌ها. روشن‌سازی مرکز فقط همزادِ آغازین کپی‌نشده را پوشش می‌دهد. قاعده اضافه، چاپ متفاوت یا ترکیب افزونه، راهنمای مستقل و انتخاب صریح می‌خواهد. پیش از بازی با ترکیب‌های کنارگذاشته‌شده، رویه روشن و جداگانه‌ای برای میز خود انتخاب کنید.',
        en: 'The 2013 designer answer and the 2021 publisher-account answer do not give the same wolfless Minion/Tanner result. This guide does not choose universal precedence. Two Minions created through Doppelganger also have no settled result from the single-Minion condition. Expansion Squire or Traitor is not Doppelganger-Minion. Exclude these decks before dealing rather than choosing a preferred answer after seeing cards.\nThe single-Minion profile has its chosen conditions and inference limit: its joint-death result combines conditions, rather than supplying a dedicated publisher example for every printing or combination. The center clarification covers only the initially uncopied Doppelganger. A different printing, expansion or house rule needs its own explicit guide choice. Choose a separate, explicit table profile before playing those excluded combinations.',
      },
      ruleRefs: ['ONUW-B08', 'ONUW-B10', 'ONUW-B11', 'ONUW-B12', 'ONUW-B13', 'ONUW-B14', 'ONUW-B15'],
    },
    {
      id: 'manual-use',
      title: { fa: 'اجرا روی میز و نگهداری راهنما', en: 'Keep execution on the table' },
      body: {
        fa: 'تقسیم، سه جایگاه مرکز، دیدن خصوصی، کپی، تعویض، رأی و تعیین نتیجه را با کارت فیزیکی انجام دهید. کارت‌های مرکز را به‌عنوان بازیکن وارد برنامه نکنید. تغییر تیم، انتقال آیتم یا انتقال توانایی، جای جابه‌جایی کارت و دانسته محرمانه را نمی‌گیرد. این راهنما سناریوی خودکار یا سابقه اجرایی شب نمی‌سازد. پس از بررسی نتیجه، همه کارت‌های همان ترکیب را جمع کنید، بر بزنید و بازی تازه را از ابتدا تقسیم کنید.\nمتن فارسی و انگلیسی و مثال‌ها نوشته مستقل پروژه‌اند، نه ترجمه رسمی یا تایید ناشر. تصویر کارت، PDF و متن کامل گویندگی بازنشر نشده‌اند. راهنما پس از آماده‌شدن برنامه آفلاین خوانده می‌شود؛ پیوندهای منبع اینترنت می‌خواهند.',
        en: 'Use physical cards for dealing, the three center positions, private inspection, copying, swaps, voting and outcomes. Never enter center cards as players. Team changes, item transfers and ability grants do not replace moving cards or private knowledge. This guide creates neither automatic execution nor a night journal. After review, collect the selected deck, shuffle and deal a fresh game from the start.\nThe Persian and English text and examples are original project writing, not an official translation or publisher approval. No publisher card art, PDF or full narration is redistributed. Read the guide offline after preparing the app; source links require internet.',
      },
      ruleRefs: ['ONUW-B01', 'ONUW-B10', 'ONUW-B11', 'ONUW-B12'],
    },
  ],
};

export const oneNightBaseGuideEntry = {
  id: 'onuw-bezier-base-roles-guide',
  scenarioId: 'onuw_base_2015',
  candidateId: 'onuw-bezier-english-base-rulebook-3ed5be0765f5',
  version: 'publisher-files-base-roles-guide-1',
  support: 'manual-guide',
  playerCounts: [3, 4, 5, 6, 7, 8, 9, 10],
  centerCards: 3,
  inventory: [
    { roleId: 'doppelganger', count: 1 },
    { roleId: 'werewolf', count: 2 },
    { roleId: 'minion', count: 1 },
    { roleId: 'mason', count: 2 },
    { roleId: 'seer', count: 1 },
    { roleId: 'robber', count: 1 },
    { roleId: 'troublemaker', count: 1 },
    { roleId: 'drunk', count: 1 },
    { roleId: 'insomniac', count: 1 },
    { roleId: 'hunter', count: 1 },
    { roleId: 'tanner', count: 1 },
    { roleId: 'villager', count: 3 },
  ],
  wakeOrder: [
    'doppelganger',
    'werewolf',
    'minion',
    'mason',
    'seer',
    'robber',
    'troublemaker',
    'drunk',
    'insomniac',
    'doppelganger-insomniac',
  ],
  excludedCombinations: [
    ['minion', 'tanner'],
    ['minion', 'doppelganger'],
  ],
  profiles: [
    { id: 'onuw-base-rolebook-3ed5be07', kind: 'book-scope' },
    {
      id: 'onuw-publisher-2021-02-09-minion-survival-context',
      kind: 'explicit-choice',
      whenSelected: ['minion'],
      ruleRefs: ['ONUW-B02', 'ONUW-B10', 'ONUW-B11', 'ONUW-B15'],
    },
    {
      id: 'onuw-designer-2013-11-08-uncopied-center-doppelganger',
      kind: 'explicit-choice',
      whenSelected: ['doppelganger', 'drunk'],
      ruleRefs: ['ONUW-B12'],
    },
  ],
  practiceDecks: [
    {
      id: 'app-example-7',
      players: 7,
      kind: 'app-example',
      roles: [
        { roleId: 'werewolf', count: 2 },
        { roleId: 'mason', count: 2 },
        { roleId: 'seer', count: 1 },
        { roleId: 'robber', count: 1 },
        { roleId: 'troublemaker', count: 1 },
        { roleId: 'drunk', count: 1 },
        { roleId: 'insomniac', count: 1 },
        { roleId: 'hunter', count: 1 },
      ],
    },
  ],
  sources: oneNightBaseSources,
  sourcePins: [
    { sourceId: 'ONUW-B01', sha256: '3ed5be0765f50779139a4cec7dd765ded77a1d68cc6473c919375b9a067986a4' },
    { sourceId: 'ONUW-B10', sha256: '16b053afb9243aa15b2f1c59078acb6522983300f426648b11e982e63c7895ed' },
  ],
  guide: oneNightBaseGuide,
} as const;
