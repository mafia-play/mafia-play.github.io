import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const pdfUrl = 'https://www.looneylabs.com/sites/default/files/literature/AYAW-Rules.pdf';

export const looneyThreeWolvesSources: readonly RuleSource[] = [
  {
    id: 'L3W-01',
    title: 'Looney Labs: preserved English Are You a Werewolf? rule sheet',
    url: pdfUrl,
    locator:
      'Both complete PDF pages visually reread December 31, 2026 by the profile author and root integrator. Preserved December 2 download from the official rules-page link: 1,468,491 bytes; SHA-256 8bcdfcfd56f84b05ede81b21625a9350682c55f75128b8187083f61d6e4e6d26. No fresh remote retrieval, numbered publisher revision or physical playtest is claimed.',
    accessedAt: null,
  },
  {
    id: 'L3W-02',
    title: 'Looney Labs: the larger-group third Werewolf option',
    url: pdfUrl,
    locator:
      'PDF p2, Recommendations, Three Werewolves: three Wolf cards are included, with two recommended unless the group is larger than fourteen. PDF p1 prints 7-16 without explicitly resolving moderator inclusion. This app selects fifteen dealt players plus one separate moderator: both fifteen and sixteen exceed fourteen and remain within the printed range. This arithmetic does not settle every other group size.',
    accessedAt: null,
  },
  {
    id: 'L3W-03',
    title: 'Looney Labs: allocation, hidden cards and claims',
    url: pdfUrl,
    locator:
      'PDF p1, Setup and first Summary bullet: one hidden card per player, one Seer and remaining Villagers, secret random identities, spoken claims permitted and cards hidden until death. The p2 third-Wolf recommendation changes the Wolf count for this selected composition.',
    accessedAt: null,
  },
  {
    id: 'L3W-04',
    title: 'Looney Labs: the shared night and Seer before dawn',
    url: pdfUrl,
    locator:
      'PDF p1, Summary night bullet and complete Moderator script: Wolves silently agree one Village victim; Seer then indicates another player and privately receives the Wolf yes/no signal; only afterward does dawn eliminate and reveal the victim. Three Wolves do not create three attacks. A doomed Seer inquiry follows from this order. Unusual targets are not a separately completed contract.',
    accessedAt: null,
  },
  {
    id: 'L3W-05',
    title: 'Looney Labs: discussion, elimination and silence',
    url: pdfUrl,
    locator:
      'PDF p1, How to Play, Day, Summary and Nothing Means Nothing: a majority agrees one day elimination, the dead player reveals the card and remains silent. The complete ballot denominator, self-vote, abstention and untimed deadlock procedure are not specified.',
    accessedAt: null,
  },
  {
    id: 'L3W-06',
    title: 'Looney Labs: exact equality, final overrun and surviving winners',
    url: pdfUrl,
    locator:
      'PDF p1, Summary endings and How to Play, Game Over: no Wolves means Village victory; equal living Wolf and other-survivor numbers trigger an open overrun killing the remaining Village; only players still alive at the end win. Equality is not silently changed to greater-than-or-equal.',
    accessedAt: null,
  },
  {
    id: 'L3W-07',
    title: 'Looney Labs: recommendations kept outside this selected procedure',
    url: pdfUrl,
    locator:
      'PDF p2, Recommendations: first-night recognition without a real victim; secret ten- or fifteen-minute timed days ending without elimination if no agreement; odd counts, night noise and blank cards. The selected profile adopts only the explicit third-Wolf option, retaining the main active-first-night script and untimed manual day. Detective/Avenger on p2 are player styles, not added roles.',
    accessedAt: null,
  },
  {
    id: 'L3W-08',
    title: 'Mafia Play: fifteen-player manual application mapping',
    url: null,
    locator:
      'research/verification/looney-three-wolves-readings-2026-12-31.json. Version 1.0.0 is the app profile, not a publisher edition. Fifteen dealt players, three Wolves, one Seer and eleven Villagers; a separate moderator. Private notes, reasoned manual rulings, separate public announcements, final survivor selection and independent Backup are application instructions, not automatic publisher-rule certification.',
    accessedAt: null,
  },
];

function section(
  id: string,
  faTitle: string,
  enTitle: string,
  fa: string,
  en: string,
  ruleRefs: readonly string[],
): ScenarioGuideV1['sections'][number] {
  return { id, title: { fa: faTitle, en: enTitle }, body: { fa, en }, ruleRefs };
}

export const looneyThreeWolvesGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'گرگینه لوونی: راهنمای ۱۵ بازیکن با سه گرگینه',
    en: 'Looney Werewolf: fifteen players and three Wolves',
  },
  sections: [
    section(
      'scope',
      'همین ترکیب و همین نسخه',
      'Use this fifteen-player profile',
      'این تعریف دستی برای پانزده بازیکن کارت‌گیر و یک گرداننده جداست. مبنایش قاعده‌نامه انگلیسی دوصفحه‌ای Looney Labs و گزینه گرگ سوم برای گروه بزرگ‌تر از چهارده نفر است. نسخه ۱.۰.۰ شماره همین تعریف برنامه است؛ شماره چاپ یا تأیید ناشر نیست.\nتعریف قبلیِ دوگرگینه‌ای برنامه تغییر نکرده است. این ترکیب حفاظت، احیا، نقش خانگی یا برد خودکار اضافه نمی‌کند. انتخاب‌ها و نتیجه‌ها را گرداننده با دلیل ثبت می‌کند.',
      'This manual profile has fifteen dealt players and one separate moderator. It uses the two-page Looney Labs English rule sheet and its third-Wolf option for a group larger than fourteen. Version 1.0.0 identifies this app profile, not a publisher printing or endorsement.\nThe earlier two-Wolf app profile is unchanged. This composition adds no protection, revival, home role or automatic victory. The moderator records choices and results with reasons.',
      ['L3W-01', 'L3W-02', 'L3W-08'],
    ),
    section(
      'deck-and-count',
      'سه گرگینه، یک پیشگو و یازده روستایی',
      'Prepare exactly fifteen player cards',
      'ترکیب این تعریف دقیقاً سه گرگینه، یک پیشگو و یازده روستایی است. گرداننده کارت بازیکن نمی‌گیرد؛ پانزده کارت تقسیم می‌شود و با او شانزده نفر در جمع حضور دارند.\nمنبع روشن نکرده که بازه چاپی ۷ تا ۱۶، گرداننده را هم می‌شمارد یا نه. انتخاب حاضر در هر دو خوانش مجاز می‌ماند: پانزده کارت‌گیر و شانزده نفرِ کل هر دو در بازه‌اند و هر دو از چهارده بیشترند. این استدلال، تکلیف چهارده یا شانزده کارت‌گیر را حل نمی‌کند؛ برای آن‌ها ترکیب آماده‌ای در این تعریف نداریم.',
      'Use exactly three Werewolves, one Seer and eleven Villagers. The moderator receives no player card: fifteen cards are dealt and sixteen people are present including the moderator.\nThe source does not say whether its printed 7-16 range includes the moderator. This selection fits both readings: fifteen dealt players and sixteen people are within the range, and both exceed fourteen. That does not settle fourteen or sixteen dealt players; this profile supplies no preset for either.',
      ['L3W-02', 'L3W-03', 'L3W-08'],
    ),
    section(
      'deal-and-privacy',
      'تقسیم و دیدن خصوصی کارت',
      'Deal and reveal privately',
      'پیش از بازی گرداننده را جدا انتخاب کنید. فقط همین پانزده کارت را بر بزنید و به هر نام یک کارت پوشیده بدهید. هر نفر نقش خودش را خصوصی می‌بیند و دوباره پنهان می‌کند. در برنامه می‌توانید تقسیم تصادفی، ترتیب صندلی یا تخصیص دستیِ همین ترکیب را انتخاب کنید؛ نتیجه ذخیره می‌شود و بازکردن دوباره بازی تقسیم تازه نیست.\nزنده‌ها کارت را نشان نمی‌دهند. ادعای راست یا دروغ نقش مجاز است، اما ادعا اجازه افشای کارت زنده نیست. کارت فقط هنگام مرگ همان فرد آشکار می‌شود. نام گرداننده را به فهرست بازیکنان و برندگان اضافه نکنید.',
      'Choose the moderator separately before play. Shuffle only these fifteen cards and deal one face-down identity to each player. Each person privately checks the role and covers it. In the app choose random, seat-order or manual assignment of this exact deck; the saved deal does not reroll when reopened.\nLiving players keep cards hidden. True or false role claims are allowed, but a claim does not authorize showing a living card. Reveal only the card of the person who dies. The moderator is outside the player and winner lists.',
      ['L3W-03', 'L3W-08'],
    ),
    section(
      'first-night',
      'شب اول، شب فعال است',
      'Start with the main active-night script',
      'بازی با شب شروع می‌شود. سه گرگینه یکدیگر را می‌شناسند و در همان شب یک قربانی مشترک انتخاب می‌کنند. پیشگو پس از بسته‌شدن چشم گرگینه‌ها پرسش خود را می‌گیرد و قربانی در طلوع اعلام می‌شود. روز معرفی جداگانه‌ای در این تعریف ساخته نشده است.\nتوصیه «شب اول بدون قتل» در صفحه دوم منبع هست، اما این تعریف آن را انتخاب نکرده است. آن گزینه و روز زمان‌دار را وسط بازی فعال نکنید؛ برای انتخابشان از پیش یک نسخه شخصی روشن بسازید.',
      'Play starts at night. The three Wolves recognize one another and select one shared victim on that first night. Seer acts after the Wolves close their eyes; the victim is announced at dawn. This profile adds no separate introduction day.\nPage two recommends a first night without a kill, but this profile does not select it. Do not enable that option or a timed day midway through play; choose a clearly identified personal version beforehand.',
      ['L3W-04', 'L3W-07', 'L3W-08'],
    ),
    section(
      'werewolf-choice',
      'یک انتخاب مشترک برای همه گرگینه‌ها',
      'Collect one shared Werewolf choice',
      'گرگینه‌های زنده با هم بیدار می‌شوند، بی‌صدا روی یک قربانی از روستا توافق می‌کنند و گرداننده انتخاب را بی‌صدا تأیید می‌کند. سپس چشم‌ها را می‌بندند. سه گرگینه سه شلیک مستقل ندارند. اگر بعداً فقط یک گرگینه بماند، همان نوبت مشترک را تنها انجام می‌دهد.\nهنوز هدف را حذف نکنید. انتخاب را خصوصی نگه دارید تا نوبت پیشگو تمام شود. خلاصه منبع قربانی از روستا را می‌گوید؛ برای هدف‌های غیرعادی، نبود توافق گرگینه‌ها یا گذشتن داوطلبانه از قتل، دستور کامل نمی‌دهد. این‌ها را خودکار به «بدون خروج» یا قربانی دلخواه تبدیل نکنید.',
      'Living Wolves wake together, silently agree one Village victim and receive silent moderator confirmation, then close their eyes. Three Wolves do not have three independent shots. If only one remains later, that survivor takes the same shared turn alone.\nDo not eliminate the victim yet. Keep the choice private until Seer finishes. The printed summary specifies a Village victim but does not complete unusual targets, Wolf non-agreement or voluntarily omitting the attack. None becomes an automatic no-exit result or an arbitrary victim.',
      ['L3W-04', 'L3W-08'],
    ),
    section(
      'seer',
      'پرسش پیشگو، پیش از مرگ طلوع',
      'Answer Seer before dawn',
      'پس از خواب گرگینه‌ها، پیشگوی زنده یک بازیکن دیگر را نشان می‌دهد. گرداننده خصوصی با علامت دست می‌گوید گرگینه هست یا نه؛ سپس پیشگو چشم‌ها را می‌بندد. پاسخ، دانستن نقش دقیق همه افراد یا انتشار آن در نمایش عمومی نیست.\nاگر قربانی انتخابی همین پیشگو باشد، پرسش همان شبش هنوز پیش از طلوع انجام می‌شود؛ این نتیجه از ترتیب اسکریپت است. پیشگویی که قبلاً حذف شده دیگر بیدار نمی‌شود. جواب و انتخاب قربانی در یادداشت محرمانه بمانند.',
      'After Wolves sleep, the living Seer indicates one other player. The moderator privately signals Werewolf or not Werewolf, then Seer closes their eyes. This is not exact-role information about everyone or a public announcement.\nA Seer chosen as the victim still receives that night inquiry before dawn; this follows the script order. A Seer eliminated earlier does not wake. Keep the answer and victim choice in the private note.',
      ['L3W-04', 'L3W-08'],
    ),
    section(
      'dawn',
      'ثبت طلوع و افشای همان کارت',
      'Record dawn and that one revealed card',
      'پس از پایان نوبت پیشگو، همه بیدار می‌شوند و گرداننده قربانی را معرفی می‌کند. قربانی حذف می‌شود، کارت خود را نشان می‌دهد و ساکت می‌ماند. پیش از رفتن به روز، شرط پایان را بررسی کنید.\nدر برنامه ابتدا با داوری دستی حذف قربانی و پایان شب را یکجا ذخیره کنید؛ سپس نتیجه عمومی را جدا اعلان کنید. نقشِ حذف‌شده را با کارت فیزیکی یا متن روشن گرداننده اعلام کنید. صفحه عمومی نقش‌های خصوصی را خودکار کپی نمی‌کند و تا پیش از اعلان، نتیجه تازه را نشان نمی‌دهد.',
      'After Seer finishes, everyone wakes and the moderator names the victim. That person is eliminated, reveals the card and becomes silent. Check the ending before moving to day.\nIn the app save the victim elimination and resolved night together in a manual ruling, then announce the public result separately. Reveal the eliminated role through the physical card or explicit moderator text. The public display does not copy private roles automatically or show the new result before announcement.',
      ['L3W-04', 'L3W-05', 'L3W-06', 'L3W-08'],
    ),
    section(
      'day',
      'گفت‌وگو و توافق اکثریت',
      'Discuss and reach a majority',
      'بازماندگان درباره فردی که می‌خواهند حذف کنند گفت‌وگو و رأی می‌کنند. با توافق اکثریت بر یک نفر، او حذف می‌شود، کارتش را آشکار می‌کند و دیگر حرف نمی‌زند. بیشترین رأی بدون اکثریت را نتیجه قطعی معرفی نکنید.\nاین تعریف رأی مرحله‌بندی‌شده، دفاع رسمی، دور دوم یا زمان پایان روز خودکار ندارد. مخرج دقیق، رأی به خود، امتناع و بن‌بست عادی در متن کامل نشده‌اند. رویه لازم میز را پیش از شروع جدا و با عنوان قرارداد محلی ثبت کنید. آمار رأیِ برنامه فقط ثبت است و به‌جای داوری مستند، کسی را خودکار حذف نمی‌کند.',
      'Survivors discuss and vote on whom to remove. When a majority agrees on one person, eliminate that person, reveal the card and require silence. A mere plurality is not a settled majority result.\nThis profile has no staged ballot, formal defense, runoff or automatic day deadline. The text does not complete the denominator, self-vote, abstention or ordinary deadlock policy. Record any needed table procedure separately as a local convention before play. App vote totals are records; they do not eliminate someone instead of a documented ruling.',
      ['L3W-05', 'L3W-07', 'L3W-08'],
    ),
    section(
      'silence',
      'حذف‌شده، دیگر عضو فعال میز نیست',
      'Eliminated players stop participating',
      'حذف‌شده تا پایان بازی ساکت است: وصیت، راهنمایی، رأی یا انتخاب شب تازه ندارد. با اشاره هم اطلاعات نرساند و ادعای نادرست دیگران را تصحیح نکند. اگر حفظ سکوت ممکن نیست، از محل بازی فاصله بگیرد.\nاین محدودیت برای پیشگوی مرده و گرگینه مرده هم هست. آشکارشدن کارت هنگام خروج فقط هویت همان فرد را روشن می‌کند؛ مجوز ادامه همکاری با تیم نیست.',
      'An eliminated player stays silent until the game ends, with no final speech, coaching, vote or later night choice. Do not signal information or correct other claims. A person unable to stay quiet should leave the playing area.\nA dead Seer or dead Wolf follows the same restriction. Revealing the departing card identifies that person; it does not authorize continued team participation.',
      ['L3W-05'],
    ),
    section(
      'endings',
      'حذف همه گرگینه‌ها یا برابری دقیق',
      'Use the exact ending conditions',
      'با حذف همه گرگینه‌ها روستا پیروز می‌شود. با برابرشدن تعداد گرگینه‌های زنده و دیگر بازماندگان، گرگینه‌ها باقی روستا را آشکارا می‌کشند و بازی تمام می‌شود. برای این ترکیب، سه گرگینه در برابر سه عضو روستا هم همین پایان است.\nمتن برابری می‌گوید، نه بیشتر یا مساوی. در روند عادی، هر شب و هر روز یک حذف داریم و پیش از ادامه شرط پایان را بررسی می‌کنیم. از یک وضعیت غیرعادیِ اصلاح‌شده یا چند حذف خانگی، قانون جدیدی به ناشر نسبت ندهید.',
      'The Village wins when every Wolf is dead. When living Wolves equal all other survivors, Wolves openly kill the remaining Village and the game ends. In this composition, three Wolves against three Village players is such an ending.\nThe text says equality, not greater-than-or-equal. Ordinary play has one night victim and one day elimination, with the ending checked before continuing. An unusual corrected state or home-rule multiple death creates no new publisher rule.',
      ['L3W-04', 'L3W-05', 'L3W-06'],
    ),
    section(
      'surviving-winners',
      'برنده تیمی با برنده فردی یکی نیست',
      'Only survivors win personally',
      'پس از برد روستا، فقط روستاییان و پیشگوی زنده برنده فردی‌اند. پیشگوی مرده یا هم‌تیمیِ قبلاً حذف‌شده در این فهرست نیست.\nدر برد گرگینه، ابتدا حذف باقی روستا در یورش نهایی را ثبت کنید؛ سپس فقط گرگینه‌های زنده را برنده فردی بگذارید. گرگینه‌ای که پیش‌تر حذف شده، سهم برد شخصی ندارد. عضویت آماری در تیم پیروز را با برد شخصی بازمانده‌ها عوض نکنید.',
      'After a Village victory, only living Villagers and a living Seer are individual winners. A dead Seer or earlier dead teammate is excluded.\nFor a Werewolf victory, record the remaining Village deaths in the final overrun first, then select only surviving Wolves as individual winners. A Wolf eliminated earlier gets no personal win. Statistical membership in the winning team is distinct from those surviving personal winners.',
      ['L3W-06', 'L3W-08'],
    ),
    section(
      'complete-round',
      'یک دور کامل از پانزده نفر',
      'One complete fifteen-player round',
      'سه گرگینه A و B و C، پیشگو D و یازده روستایی E تا O داریم. شب اول گرگینه‌ها مشترکاً D را انتخاب می‌کنند. D پیش از طلوع درباره A می‌پرسد و خصوصی جواب گرگینه می‌گیرد؛ هنوز قربانی حذف نشده است. سپس در طلوع D خارج و کارت پیشگو آشکار می‌شود؛ ۱۴ نفر، شامل ۳ گرگینه و ۱۱ عضو روستا، مانده‌اند. D وصیت ندارد.\nروز، یک اکثریت روشن A را حذف می‌کند. نقش او آشکار می‌شود و با ۲ گرگینه و ۱۱ عضو روستا، بازی ادامه دارد. حذف روز و پایان مرحله را ذخیره و جدا اعلان کنید، سپس به شب بعد بروید. پیشگو دیگر عمل نمی‌کند. این مثال، نوشته پروژه است و فرمول رأی یا پاسخ منتشرشده ناشر برای یک مسابقه واقعی نیست.',
      'The deck has Wolves A, B and C, Seer D and eleven Villagers E through O. On night one Wolves jointly select D. Before dawn, D asks about A and privately receives a Wolf result; the victim has not been eliminated yet. At dawn D leaves and reveals Seer, leaving fourteen players: three Wolves and eleven Village. D has no final speech.\nDuring day a clear majority removes A. That role is revealed; with two Wolves and eleven Village the game continues. Save the day elimination and completed phase, announce separately, then advance to night. Seer no longer acts. This is an original teaching case, not an invented ballot formula or a publisher transcript of a real match.',
      ['L3W-03', 'L3W-04', 'L3W-05', 'L3W-06', 'L3W-08'],
    ),
    section(
      'village-example',
      'پایان روستا با پیشگوی مرده',
      'Village victory excludes its earlier dead',
      'همان دور را ادامه دهید: شب بعد یک روستایی و روز بعد B حذف می‌شوند؛ یک گرگینه و ده عضو روستا می‌مانند. شب بعد یک روستایی دیگر می‌میرد و روز بعد گروه C، آخرین گرگینه، را حذف می‌کند. اکنون نه عضو روستا زنده‌اند و هیچ گرگینه‌ای نمانده است.\nطرف پیروز روستاست، اما برندگان فردی فقط همین نه بازمانده‌اند. D و دو روستاییِ کشته‌شده برد شخصی ندارند. پیش از تأیید پایان، تعدادها و فهرست بازمانده‌ها را در دلیل نتیجه بررسی کنید.',
      'Continue that round: another Villager dies the next night and B leaves the next day, leaving one Wolf and ten Village. Another Villager dies the following night; the next day the group removes C, the last Wolf. Nine Village remain alive and no Wolves remain.\nThe winning side is Village, with only those nine survivors as individual winners. D and the two dead Villagers do not win personally. Check the counts and survivor list in the outcome reason before confirming the finish.',
      ['L3W-04', 'L3W-05', 'L3W-06', 'L3W-08'],
    ),
    section(
      'overrun-example',
      'سه در برابر سه، سپس یورش نهایی',
      'Three against three, then the overrun',
      'در یک شاخه دیگر، هیچ گرگینه‌ای حذف نشده و حذف‌های عادی نه عضو روستا را از بازی برده‌اند. سه گرگینه و سه عضو روستا زنده‌اند. همین برابری پایان عادی را ایجاد می‌کند؛ روز یا شب تازه‌ای برای رأی‌گیری اضافه آغاز نکنید.\nگرداننده با یک داوری دستی جدا و دلیل روشن، حذف آن سه عضو روستا در یورش نهایی را ثبت می‌کند. بعد از ثبت این خروج‌ها فقط سه گرگینه زنده‌اند؛ آن‌ها برندگان فردی‌اند. این یورشِ پایانی را با سه حمله مستقل شبِ گرگینه‌ها اشتباه نکنید.',
      'In a different branch, no Wolf has left and ordinary eliminations have removed nine Village players. Three Wolves and three Village remain alive. This equality reaches the ordinary ending; do not start a fresh day or night for an extra vote.\nThe moderator records the three remaining Village deaths in a separate reasoned overrun ruling. After those exits only the three Wolves survive and win personally. This final overrun is distinct from three independent nightly Wolf attacks.',
      ['L3W-04', 'L3W-06', 'L3W-08'],
    ),
    section(
      'record-and-announce',
      'داوری، اعلان و پایان را جدا ثبت کنید',
      'Save rulings before announcing',
      'انتخاب‌های شب و پاسخ پیشگو در یادداشت محرمانه‌اند. برای خروج عادی، داوری دستی با دلیل، وضعیت فرد و پایان مرحله را یکجا ثبت کنید. بعد اعلان عمومی را انجام دهید؛ فقط خروج و کارت آشکارشده را بگویید.\nدر برابری، یورش نهایی را پیش از اعلان و ثبت برندگان ذخیره کنید. پایان دستی، طرف برنده و بازماندگان همان طرف را جدا انتخاب می‌کند. اگر نتیجه قبلاً اعلان شده، از اصلاح مستند استفاده کنید؛ تاریخچه یا واقعیتِ دیده‌شدن کارت را پاک نکنید.',
      'Keep night choices and Seer answers in the private note. For an ordinary exit, one reasoned manual ruling records the status change and phase completion together. Announce separately, giving only the exit and revealed card.\nAt equality, save the overrun before announcing and recording winners. A manual finish selects the winning side and its surviving people separately. If a result was already announced, use a documented correction; do not erase history or pretend a revealed card was unseen.',
      ['L3W-04', 'L3W-05', 'L3W-06', 'L3W-08'],
    ),
    section(
      'other-recommendations',
      'توصیه‌های دیگر، پیش‌فرض این میز نیستند',
      'Other printed recommendations remain separate',
      'این تعریف فقط گزینه گرگ سوم را انتخاب کرده است. شب اولِ بدون قربانی و روز زمان‌دار از توصیه‌های جداگانه صفحه دوم‌اند. روز زمان‌دارِ منبع تایمر مخفی ۱۰ یا ۱۵ دقیقه دارد و اگر تا زنگ توافقی نشود، بدون حذف به شب می‌رود؛ چنین تایمری در این تعریف فعال نیست.\nتوصیه صدای یکنواخت میز یا زانو در شب می‌تواند صداهای ناخواسته را بپوشاند. «کارآگاه» و «انتقامجو» در پایین صفحه دوم سبک بازیکن‌اند، نه کارت یا توانایی تازه. کارت خالی و تبلیغ بازی دیگر هم ترکیب پانزده‌نفره را عوض نمی‌کنند.',
      'This profile selects only the third-Wolf option. First-night recognition without a real victim and timed days are separate page-two recommendations. The printed timed day uses a secret ten- or fifteen-minute timer and proceeds to night without an elimination if no agreement is reached; this profile does not enable it.\nSteady table or knee tapping can mask accidental night sounds. Detective and Avenger at the bottom of page two describe player styles, not added cards or powers. Blank cards and another game advertisement do not change the fifteen-player deck.',
      ['L3W-02', 'L3W-07'],
    ),
    section(
      'limits',
      'مرزهای متن و اجرای دستی',
      'Keep source-silent procedures explicit',
      'شمارش کلی گرداننده در همه اندازه‌ها، روش کامل رأی و بن‌بست، عدم توافق گرگینه‌ها و صرف‌نظر اختیاری از قربانی در این PDF کامل نشده‌اند. انتخاب پانزده کارت‌گیر فقط ابهامِ ترکیب حاضر را دور می‌زند؛ جواب عمومی برای همه اندازه‌ها نیست. هر قرارداد لازمِ میز را پیش از تقسیم، جدا و با نام خودش ثبت کنید.\nتعریف، توانایی خودکار، منابع مصرفی خیالی، حمله برای هر گرگینه یا برد محاسبه‌شده ندارد. قواعدِ حفاظت، احیا، تبدیل یا تعویض نقشِ سناریوهای دیگر، بند ناشر لوونی نمی‌شوند. وضعیت خارج از روند عادی، به داوری روشن نیاز دارد.',
      'The PDF does not complete general moderator counting, ballot/deadlock procedure, Wolf non-agreement or voluntarily omitting the victim. Choosing fifteen dealt players avoids the count ambiguity for this deck; it is not a universal answer for every size. State any needed local convention separately before dealing.\nThis definition has no automatic ability, invented resource counter, separate attack per Wolf or computed victory. Protection, revival, conversion or role swaps from other scenarios do not become Looney publisher rules. A state outside ordinary play requires an explicit ruling.',
      ['L3W-02', 'L3W-04', 'L3W-05', 'L3W-07', 'L3W-08'],
    ),
    section(
      'recovery-and-rights',
      'قواعد ذخیره‌شده و Backup مستقل',
      'Preserve this saved version and independent Backup',
      'راهنمای همین نسخه با بازی و Backup می‌ماند؛ تغییر کتابخانه، بازی قبلی را عوض نمی‌کند. انتخاب محرمانه را ذخیره کنید و برای جابه‌جایی مرورگر، دستگاه یا نشانی سایت، Backup مستقل بگیرید و در مقصد Restore کنید. بازکردن همان لینک داده را خودکار منتقل نمی‌کند.\nمتن فارسی و انگلیسی و نمونه‌های این راهنما نوشته پروژه‌اند. صفحه PDF، تصویر کارت و اسکریپت کامل ناشر در برنامه بازنشر نشده‌اند. بازخوانی کامل PDF و تست نرم‌افزار، آزمون حضوری با گرداننده یا تأیید ناشر نیست.',
      'The game and Backup keep this guide version; later library changes do not replace a saved game. Save the private choice and export an independent Backup before changing browser, device or site origin, then Restore at the destination. Opening the same link does not transfer data.\nThis Persian/English guide and its examples are original project writing. The app does not republish PDF pages, card art or the full publisher script. A complete PDF reading and software checks are not a moderator playtest or publisher endorsement.',
      ['L3W-01', 'L3W-08'],
    ),
  ],
};
