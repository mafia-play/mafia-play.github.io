import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

export const negotiationSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'NREF-01',
    title: 'Mafia Play: accepted ten-player Negotiation choices',
    url: null,
    locator:
      'docs/negotiation10-table-decisions.md; research/decisions/negotiation10-table-2026-12-29.json. December 3 fixed deck and powers, plus three exact December 29 owner answers for armor, shared night policy and disclosure. The later additive target-authority answer has its own NREF-18 reference; the original three-card packet is preserved.',
    accessedAt: '2026-12-03',
  },
  {
    id: 'NREF-02',
    title: 'Mafia Play: inherited opening and ordinary ballots',
    url: null,
    locator:
      'docs/classic10-table-rules.md, Confirmed owner decisions and Manual application mapping; only opening and ballot choices are inherited by Negotiation, not every Classic night or disclosure rule.',
    accessedAt: '2026-12-03',
  },
  {
    id: 'NREF-03',
    title: 'Mafia Play: completed-phase endings',
    url: null,
    locator:
      'docs/negotiation10-table-decisions.md, Accepted choices, completed-phase Dadsetan endings; simultaneous zero teams is a draw. No victory checkpoint is inserted midway through unresolved effects.',
    accessedAt: '2026-12-03',
  },
  {
    id: 'NREF-04',
    title: 'Mafia Persian: successful conversion and team recognition',
    url: 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-mozakere/',
    locator:
      'How negotiation takes place; Shot and inquiry during recruitment night. Same-night ordinary-Mafia conversion and positive Detective/Sniper classification, with teammate recognition the following night. Fresh article body read in-session and independently reviewed.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-05',
    title: 'Mafia Persian: night order and Doctor',
    url: 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-mozakere/',
    locator:
      'Night phase and supplementary note4. Mafia, Detective, Reporter, Sniper, Doctor; Doctor still wakes on recruitment night and can save Mafia from Sniper. This is not a complete source-death or finite-protection table.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-06',
    title: 'Mafia Persian: Boss, Sniper and inquiry',
    url: 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-mozakere/',
    locator:
      'Supplementary note3 and Boss/Detective/Sniper role sections. Sniper cannot remove Boss, its fired shot is spent, Boss is always Detective-negative and one Detective inquiry is described per night.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-07',
    title: 'Mafia Persian: Reporter result',
    url: 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-mozakere/',
    locator:
      'Supplementary note5 and Reporter role. Tests whether the target was recruited; original Mafia gives negative. Night-phase paragraph starts recurring activity from the request night.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-08',
    title: 'Mafia Persian: Armored',
    url: 'https://tgmafia.com/mafia-game/mafia-scenario/salamat-mozakere/',
    locator:
      'Recruitable-role paragraph, supplementary note2 and Armored role. Unlimited night-shot protection while armor remains, one day-vote armor, ordinary Town after loss and no recruitment after day loss.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-09',
    title: 'Gorgine: scenario article and inquiry reply',
    url: 'https://gorgine.com/scenarios/negotiator/',
    locator:
      'Role paragraphs, night order and supplementary notes; Doctor protection does not prevent Sniper own exit for shooting Town. Boss paragraph states general night immunity and vote-only removal. Actual site-authored reply dated2024-04-04 gives a recruited player negative for Detective, unlike Mafia Persian and the accepted owner table.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-10',
    title: 'Gorgine: all ten expanded Negotiation FAQ answers',
    url: 'https://gorgine.com/scenarios/negotiator/',
    locator:
      'All ten FAQ answers expanded and read. One attempt even after a powered-Town failure; failed request announced; Reporter wakes after failure and returns negative on its failed recipient. Same website as NREF-09, not independent corroboration.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-11',
    title: 'Gorgine: linked Negotiator role article',
    url: 'https://gorgine.com/roles/negotiator/',
    locator:
      'Role identity and limitations. Activation after one or two Mafia exits; one attempt; public success and failure announcements. Its Armored clauses are source-specific. Fresh article body read in-session and independently reviewed.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-12',
    title: 'Gorgine: linked Reporter role article',
    url: 'https://gorgine.com/roles/journalist/',
    locator:
      'Abilities, strategy and comparison with Detective. Recurring activity after a request, including failed requests, and recruitment-only result. A pre-request Tracker sentence conflicts with ordinary-Town wording in the same article and is not imported.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-13',
    title: 'MDS GAMES: short Negotiation teaching captions',
    url: 'https://www.youtube.com/watch?v=Tfkc9G1FdoQ',
    locator:
      'Preserved automatic captions, all39 segments from00:03.9 to01:45.9; local reread2026-12-29. Boss, one attempt, single Sniper shot, Doctor two opening nights and shared day-or-night armor. No fresh audio/card verification.',
    accessedAt: '2026-12-01',
  },
  {
    id: 'NREF-14',
    title: 'Mafia Play: authored examples and moderator notes',
    url: null,
    locator:
      'Nine bounded examples and private recording advice authored for this reference. They rehearse cited clauses only and are neither publisher presets nor a complete round or game.',
    accessedAt: '2026-12-29',
  },
  {
    id: 'NREF-15',
    title: 'Gorgine: mistaken Sniper target is not hit',
    url: 'https://gorgine.com/roles/sniper/',
    locator:
      'Actual role body and inline FAQ read in-session December 29, 2026. The article explicitly lists Negotiation and says a small-game Town target is not hit; Sniper exits instead. Generic larger-game conventions are not a ten-card scaling formula.',
    accessedAt: null,
  },
  {
    id: 'NREF-16',
    title: 'Amytis: recurring Reporter and different call order',
    url: 'https://amytisgames.com/آموزش-سناریو-مذاکره/',
    locator:
      'Whole visible scenario article read in-session December 29, 2026. Reporter receives one recruitment inquiry each night from the request night. Mafia, Detective, Sniper, Doctor, Reporter is its call order. The embedded 1:44 Namasha video was not watched; unrelated comments are not rule evidence.',
    accessedAt: null,
  },
  {
    id: 'NREF-17',
    title: 'RoundGangs: public day-armor break',
    url: 'https://roundgangs.com/fa/games/mafia/roles/armored-one/',
    locator:
      'Whole role body and visible FAQ read in-session December 29, 2026. First vote-caused exit breaks armor without removal and reveals Armored; ordinary Town then has no night armor or recruitment. The linked scenario introduction instead describes two hits and last-life recruitment; the conflict is retained.',
    accessedAt: null,
  },
  {
    id: 'NREF-18',
    title: 'Mafia Play: final recruitment choice after Boss exits',
    url: null,
    locator:
      'research/decisions/negotiation10-authority-2026-12-29.json, NEG10-20261229-RECRUITMENT-AUTHORITY. Exact owner answer received December 29, 2026: Negotiator has final recruitment-target choice after Boss exits, including with another Mafia present. Ordinary-shot survivor agreement is unchanged. No publisher-equivalence claim.',
    accessedAt: null,
  },
];

export const negotiationSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'مذاکره: جذب، استعلام و تفاوت نسخه‌ها',
    en: 'Negotiation: recruitment, inquiries and edition differences',
  },
  sections: [
    {
      id: 'scope',
      title: {
        fa: 'هنگام گردانندگی از این مرجع استفاده کن',
        en: 'Use this reference during moderation',
      },
      body: {
        fa: 'ترتیب شب، جذب و جواب استعلام‌ها را با نام نسخه کنار هر بند مرور کن. بخش انتخاب‌های مافیابازی از متن مافیا پرشین، گرگینه و آموزش کوتاه MDS جداست. این مرجع همراه برگه کامل قواعد میز استفاده می‌شود؛ خودش تقسیم نقش، اجرای قدرت یا نتیجه بازی ایجاد نمی‌کند. مثال‌ها فقط همان موقعیت نوشته‌شده را توضیح می‌دهند.',
        en: 'Look up night order, recruitment and inquiry results with the named edition beside each clause. Accepted Mafia Play choices are separate from Mafia Persian, Gorgine and the short MDS teaching. Use this reference alongside the complete rules for your table. It supplies no dealing, power execution or game result. Each example covers only its stated position.',
      },
      ruleRefs: ['NREF-01', 'NREF-04', 'NREF-09', 'NREF-13', 'NREF-14'],
    },
    {
      id: 'owner-deck-and-opening',
      title: {
        fa: 'مافیابازی: ترکیب و آغاز پذیرفته‌شده',
        en: 'Mafia Play: accepted deck and opening',
      },
      body: {
        fa: 'نسخه انتخابی مالک ده کارت دارد: رئیس، مذاکره‌کننده و مافیای ساده در تیم مافیا؛ پزشک، کارآگاه، تک‌تیرانداز، زره‌پوش، خبرنگار و دو شهروند ساده در تیم شهر. گرداننده جداست و کارت نمی‌گیرد. آغاز از کلاسیک انتخاب شده است: روز معارفه، شب فقط شناسایی مافیا بدون شات و قدرت‌های فعال، سپس روز عادی. نام سناریوی مذاکره به‌تنهایی دک ۹، ۱۲ یا ۱۳نفره نمی‌سازد.',
        en: 'The accepted owner deck has ten cards: Boss, Negotiator and ordinary Mafia; Doctor, Detective, Sniper, Armored, Reporter and two ordinary Town. The separate moderator takes no card. The selected Classic opening is introduction day, a Mafia-recognition-only night without shots or active powers, then an ordinary day. The Negotiation name alone does not define a nine-, twelve- or thirteen-player deck.',
      },
      ruleRefs: ['NREF-01', 'NREF-02'],
    },
    {
      id: 'owner-ballots-and-endings',
      title: {
        fa: 'مافیابازی: رای و پایان پذیرفته‌شده',
        en: 'Mafia Play: accepted ballots and endings',
      },
      body: {
        fa: 'ورود به دفاع با ده زنده چهار رای است؛ در تعدادهای دیگر نصف زنده‌ها با گردکردن پایین. خودرای ممنوع و رای به چند نفر یا امتناع مجاز است. با یک یا دو مدافع، خود مدافعان رای نمی‌دهند؛ با بیش از دو مدافع رای دارند. خروج نصف رای‌دهندگان مجاز با گردکردن بالاست و امتناع مخرج را کم نمی‌کند. روز دارای مدافع، رای دوم دارد؛ بدون مدافع مستقیم شب می‌شود. میان بیشترین رای‌های واجد نصاب، سابقه بیشتر دفاع با احتساب امروز ملاک است؛ تساوی باقی‌مانده خروج ندارد. پس از همه اثرهای مرحله، صفرشدن هم‌زمان دو تیم مساوی است؛ در غیر این صورت حذف همه مافیا برد شهر و برابری یا بیشترشدن مافیا برد مافیاست.',
        en: 'Defense entry needs four votes with ten living players; otherwise use half the living count rounded down. No self-vote; multiple endorsements and abstention are allowed. One or two defenders do not vote; more than two may vote. Exit needs half the eligible voters rounded up, with abstentions retained in the denominator. A day with defenders has a second ballot; no defenders leads directly to night. Among highest qualifying totals, greater defense history including today decides; a remaining tie causes no exit. After all phase effects, simultaneous zero teams is a draw; otherwise no Mafia means Town wins, and Mafia at equality or greater numbers wins.',
      },
      ruleRefs: ['NREF-01', 'NREF-02', 'NREF-03'],
    },
    {
      id: 'owner-night-choices',
      title: {
        fa: 'مافیابازی: سهم‌ها و استثناهای ثبت‌شده',
        en: 'Mafia Play: accepted resources and exceptions',
      },
      body: {
        fa: 'پاسخ‌های مالک در ۲۹ دسامبر، شمار ابتدای شب را ملاک سهم پزشک کرده‌اند: با دست‌کم هشت زنده دو هدف متفاوت و با هفت یا کمتر یک هدف از هر تیم، یا گذشتن. دو انتخاب خود، مصرف با انتخاب و تکرار در شب بعد حفظ شده‌اند. نجات همه تیرهای عادی همان شب به هدف را می‌گیرد، نه جریمه شهروندزدن تک‌تیرانداز؛ عمل زنده‌های ابتدای شب و جواب خصوصی استعلام با مرگ همان‌شب عامل یا هدف لغو نمی‌شود. کارآگاه و خبرنگار فعال هر شب یک زنده غیرخودی را استعلام می‌کنند یا می‌گذرند؛ تکرار در شب بعد مجاز است.\nمافیا می‌تواند هر زنده، حتی خود یا هم‌تیمی را هدف تیر مشترک بگیرد یا بگذرد. رئیس تصمیم نهایی شات را می‌گیرد؛ پس از او توافق بازمانده‌ها لازم است. این حکمِ شات، اختیار انتخاب هدف جذب را تعیین نمی‌کند. یک تیر تک‌تیرانداز، مثبت‌بودن جذب‌شده برای هر دو استعلام‌گیر و جذب در تنهایی حفظ شده‌اند.',
        en: 'The December 29 owner answers fix the Doctor checkpoint at night start: at least eight living permits two distinct targets, seven or fewer permits one, of either team, or pass. Two self-choices, spending on choice and later repeats remain. Rescue stops every ordinary shot at each target that night, not Sniper Town penalty. Starting-night actors keep their actions and private inquiry results despite actor or target death that night. Detective and active Reporter may query one living nonself target or pass, with later repeats.\nMafia may target any living player with the joint shot, including self or teammates, or pass. Boss decides that shot; after Boss, survivors must agree. Shot authority does not define recruitment-target authority. One Sniper shot, positive recruits for both inquiry roles and lone recruitment remain accepted.',
      },
      ruleRefs: ['NREF-01'],
    },
    {
      id: 'wake-order',
      title: {
        fa: 'متن دو راهنما: ترتیب فراخوان شب',
        en: 'Two guides: night wake order',
      },
      body: {
        fa: 'مافیا پرشین و گرگینه این ترتیب را می‌نویسند: مافیا، کارآگاه، خبرنگار، تک‌تیرانداز و پزشک. خبرنگار از شب درخواست مذاکره وارد این ترتیب می‌شود. پزشک در شب مذاکره هم بیدار می‌شود، چون شلیک تک‌تیرانداز هنوز ممکن است. ترتیب بیداری را از زمان اعمال تبدیل، نجات و اعلام مرگ‌ها جدا نگه دار؛ این فهرست حکم همه برخوردها با مرگ عامل را نمی‌دهد.',
        en: 'Mafia Persian and Gorgine list Mafia, Detective, Reporter, Sniper and Doctor. Reporter joins from the recruitment-request night. Doctor still wakes then because Sniper may fire. Keep wake order separate from conversion, rescue and death-announcement checkpoints; this list does not decide every source-death interaction.',
      },
      ruleRefs: ['NREF-05', 'NREF-09', 'NREF-10'],
    },
    {
      id: 'request-and-cost',
      title: {
        fa: 'درخواست مذاکره و هزینه آن',
        en: 'Recruitment request and cost',
      },
      body: {
        fa: 'در گرگینه و MDS، فرصت مذاکره یک تلاش در کل بازی است. پرسش‌های متداول گرگینه می‌گوید انتخاب شهروند نقش‌دار و شکست مذاکره فرصت را برنمی‌گرداند. متن نقش مذاکره‌کننده گرگینه، قابلیت را پس از خروج یک یا دو مافیا باز می‌کند. مافیا پرشین حضور مذاکره‌کننده و یک هم‌تیمی را شرط می‌گذارد، تایید رئیس را لازم می‌داند و پس از درخواست، شات همان شب را حذف می‌کند. شرط دو مافیای زنده آن متن، اجازه تنهاییِ پذیرفته‌شده میز مالک را عوض نمی‌کند. در نسخه یک‌تلاش، پس از شکست یا موفقیت تلاش دوم نداریم و مذاکره جای شات معمول همان تیم است.\nپاسخ تازه مالک برای هر دو نسخه ده‌نفره روشن است: پس از خروج رئیس، انتخاب نهایی هدف جذب با مذاکره‌کننده است، حتی اگر مافیای ساده هم مانده باشد. نظر دیگران حق وتو ایجاد نمی‌کند. قانون توافق بازمانده‌ها همچنان برای شات عادی است.',
        en: 'Gorgine and MDS grant one recruitment attempt for the whole game. Gorgine FAQ does not refund a failed powered-Town selection. Its linked Negotiator article unlocks the ability after one or two Mafia exits. Mafia Persian requires Negotiator plus one teammate, Boss approval and loss of the team shot after a request. Its two-living-Mafia requirement does not replace the accepted owner permission for lone recruitment. In the one-attempt version there is no second try after failure or success, and recruitment replaces that team ordinary shot.\nThe new owner answer fixes both ten-player variants: after Boss exits, Negotiator has final recipient choice even with ordinary Mafia remaining. Advice does not create a veto. Survivor agreement still governs the ordinary shot.',
      },
      ruleRefs: ['NREF-01', 'NREF-04', 'NREF-10', 'NREF-11', 'NREF-13', 'NREF-18'],
    },
    {
      id: 'conversion-and-recognition',
      title: {
        fa: 'مافیا پرشین: تبدیل امشب، شناسایی شب بعد',
        en: 'Mafia Persian: convert tonight, recognize next night',
      },
      body: {
        fa: 'در این مقاله، جذب موفق از همان شب فرد را به مافیای ساده تبدیل می‌کند. کارآگاه در همان شب جواب مثبت می‌گیرد و تک‌تیرانداز می‌تواند او را به‌عنوان مافیا بزند. گرداننده فرد جذب‌شده را جدا بیدار می‌کند، ولی او همان شب هم‌تیمی‌ها را نمی‌شناسد؛ از شب بعد همراه مافیا بیدار می‌شود. گرگینه هم شناسایی شب بعد را می‌گوید، اما درباره جواب کارآگاه اختلاف دارد. انتخاب مثبتِ مالک مافیابازی جداگانه ثبت شده است.',
        en: 'In this article, successful recruitment makes the recipient ordinary Mafia that same night. Detective receives positive and Sniper can shoot that recipient as Mafia. The moderator wakes the recipient separately without revealing teammates that night; the recipient joins Mafia waking the following night. Gorgine agrees on next-night recognition but differs on Detective results. Mafia Play owner positive-result choice remains separately recorded.',
      },
      ruleRefs: ['NREF-01', 'NREF-04', 'NREF-09'],
    },
    {
      id: 'doctor-and-sniper',
      title: {
        fa: 'نجات، تک‌تیرانداز و رئیس',
        en: 'Doctor, Sniper and Boss',
      },
      body: {
        fa: 'مافیا پرشین نجات مافیا از تیر تک‌تیرانداز، مصونیت رئیس از آن تیر و منفی‌بودن همیشگی رئیس را می‌گوید؛ این با دان کلاسیکِ اولین استعلام منفی فرق دارد. شرح رئیس در مقاله گرگینه، مصونیت عمومی شب و خروج فقط با رأی را می‌نویسد؛ اجازه هدف‌گرفتن، به‌تنهایی این مصونیت را حذف نمی‌کند.\nنقش‌نامه تازه‌خوانده‌شده تک‌تیرانداز گرگینه صریح است: در حالت برگشت تیر برای جمع کم، هدف شهروند از این تیر آسیب نمی‌بیند و خود تک‌تیرانداز خارج می‌شود. پس تیر اشتباه به زره‌پوش شهروند، زره را مصرف نمی‌کند. نجات خود تک‌تیرانداز مانع جریمه نیست. هدف شهروند هنوز ممکن است با شات جداگانه مافیا کشته شود؛ متن نگفته او در برابر همه خطرها نجات یافته است.',
        en: 'Mafia Persian permits rescue of Mafia from Sniper, makes Boss immune to that shot and always Detective-negative, unlike Classic Don first-negative. Gorgine scenario Boss paragraph states general night immunity and vote-only removal; target permission alone does not remove immunity.\nThe freshly read Gorgine Sniper article is explicit: under small-game fireback the Town target is not hit and Sniper exits instead. A mistaken shot at Town Armored therefore spends no armor. Protecting Sniper cannot stop that penalty. A separate Mafia shot may still kill the Town target; the source does not grant protection from every threat.',
      },
      ruleRefs: ['NREF-05', 'NREF-06', 'NREF-09', 'NREF-15'],
    },
    {
      id: 'reporter',
      title: {
        fa: 'خبرنگار چه چیزی را استعلام می‌کند؟',
        en: 'What does Reporter inquire about?',
      },
      body: {
        fa: 'در مافیا پرشین، خبرنگار جذب‌شدن را می‌سنجد؛ مافیای اولیه، حتی رئیس، منفی دارد. FAQ گرگینه هدف ناموفق را هم منفی می‌داند و درخواست ناموفق را برای فعال‌شدن خبرنگار کافی می‌گوید. آمیتیس صریحاً یک استعلام در هر شب، از شب درخواست به بعد، دارد؛ متن اصلی و نقش‌نامه گرگینه هم فعالیت تکرارشونده را شرح می‌دهند، در حالی که زیرنویس کوتاه MDS از یک شب صحبت می‌کند. جمله ردگیری پیش از مذاکره در نقش‌نامه گرگینه با شهروند ساده همان متن ناسازگار است؛ قدرت ردگیری اضافه نمی‌شود. در میز مالک، سهم یک زنده غیرخودی در هر شب فعال، حق گذشتن و تکرار در شب بعد پذیرفته شده است.',
        en: 'Mafia Persian Reporter tests recruitment; original Mafia including Boss is negative. Gorgine FAQ also makes failed recipients negative and activates Reporter after a failed request. Amytis explicitly permits one inquiry each night from the request night. Gorgine main and linked role text also describe recurring activity, while short MDS captions describe one night. A pre-request Tracker sentence conflicts with the Gorgine ordinary-Town paragraph, so no tracking power is added. The owner table accepts one living nonself inquiry per active night, passing and later repeats.',
      },
      ruleRefs: ['NREF-01', 'NREF-07', 'NREF-10', 'NREF-12', 'NREF-13', 'NREF-16'],
    },
    {
      id: 'public-announcements',
      title: {
        fa: 'اعلان عمومی را از اطلاعات خصوصی جدا کن',
        en: 'Separate public announcements from private information',
      },
      body: {
        fa: 'مافیا پرشین و گرگینه درخواست و نقش‌نامه مذاکره‌کننده گرگینه موفقیت یا شکست را عمومی می‌گویند. مالک نیز این روش را برای میز خود پذیرفته است: درخواست و نتیجه بدون نام هدف یا مذاکره‌کننده؛ تبدیل موفق قطعی، اطلاع خصوصی فقط به گیرنده موفق، بدون خبر خصوصی به هدف ناموفق، و شناسایی تیم از شب بعد. پس از خروج عادی فقط تیم اعلام می‌شود و کشته شب وصیت دارد. شکستن زره روز، استثنای اعلام علنی نقش زره‌پوش است. این انتخاب‌ها را به همه نسخه‌های ناشران تعمیم نده.',
        en: 'Mafia Persian and Gorgine announce the request; Gorgine Negotiator text also announces success or failure. The owner accepts this procedure: request and result without recipient/recruiter names, compulsory successful conversion, private notice only to a successful recipient, no private failed-target notice, and following-night recognition. Ordinary exits disclose team only; night victims have a will. Public Armored-role revelation on a day break is the specific exception. These choices do not certify every publisher edition.',
      },
      ruleRefs: ['NREF-01', 'NREF-04', 'NREF-10', 'NREF-11', 'NREF-14', 'NREF-17'],
    },
    {
      id: 'armor-editions',
      title: {
        fa: 'زره را با نام نسخه بخوان',
        en: 'Read armor by edition',
      },
      body: {
        fa: 'مافیا پرشین حفاظت نامحدود شب تا باقی‌بودن زره، MDS یک زره مشترک روز یا شب، و گرگینه جذب پس از افتادن خصوصی زره شب ولی نه افتادن زره روز را شرح می‌دهند. نقش‌نامه راندگنگز اولین خروج رأیی را با شکستن زره و اعلام نقش جایگزین می‌کند؛ مقدمه سناریوی همان سایت به‌جای آن از دو ضربه و جذب در جان آخر می‌گوید. این اختلاف را پنهان نکن.\nانتخاب تازه مالک برای دو حالت میز روشن است: نجات پیش از زره؛ فقط شات مافیای نجات‌نیافته سهم یک‌بار شب را خرج می‌کند، بدون ازبین‌بردن زره روز یا قابلیت جذب. با شکستن علنی زره روز، همان روز بی‌خروج و بدون رأی تازه پایان می‌یابد و حفاظت شب تمام می‌شود. نقش فعلی شهروند ساده شود، اما سابقه دائمیِ غیرقابل‌جذب در دفتر بماند. جذب موفق هیچ زرهی نگه نمی‌دارد؛ مصرف شب فقط نزد گرداننده است.',
        en: 'Mafia Persian describes unlimited protection while armor remains, MDS one shared day/night shield, and Gorgine recruitment after private night loss but not day loss. RoundGangs role replaces the first vote exit with a public armor break; its scenario introduction instead describes two hits and last-life recruitment. Preserve that conflict.\nThe owner now fixes both table modes: rescue before armor; only an unsaved Mafia shot spends once-only night armor, without removing day armor or recruitability. Public day break ends that day without an exit or new vote and ends night protection. Set current role to ordinary Town while permanently retaining a nonrecruitable marker in the private ledger. Successful recruitment retains no armor; night consumption stays moderator-private.',
      },
      ruleRefs: ['NREF-01', 'NREF-08', 'NREF-10', 'NREF-13', 'NREF-17'],
    },
    {
      id: 'source-differences',
      title: {
        fa: 'اختلاف نسخه، انتخاب قبلی را عوض نمی‌کند',
        en: 'Source differences preserve the chosen table',
      },
      body: {
        fa: 'انتخاب مالک برای دکتر، تعداد زنده‌هاست. MDS دو شب اول را می‌گوید؛ خود مقاله گرگینه در شرح نقش از سه شب اول و در نکات تکمیلی از حداقل هشت زنده می‌گوید. این اختلاف درون‌متنی، انتخاب قبلی را عوض نمی‌کند. مثبت‌بودن استعلام جذب‌شده برای هر دو نقش هم انتخاب ثبت‌شده مالک است، با وجود پاسخ منفی کارآگاه در دیدگاه نویسنده گرگینه. برای دک ده‌نفره همان یک تیر تک‌تیرانداز ثبت شده است. مثال پذیرفته‌شده ۱۲نفره با چهار مافیا و دو تیر، به‌تنهایی ترکیب کامل یا فرمول تعدادهای دیگر نمی‌دهد.',
        en: 'The owner Doctor policy uses living count. MDS says two opening nights; the same Gorgine article says three opening nights in its role paragraph and at least eight living players in its supplementary notes. This internal difference does not replace the accepted choice. Positive recruited-player results for both inquiry roles remain the owner choice despite Gorgine negative Detective reply. The ten-player deck retains one Sniper shot. The accepted twelve-player example with four Mafia and two shots does not supply a complete larger deck or a scaling formula.',
      },
      ruleRefs: ['NREF-01', 'NREF-06', 'NREF-09', 'NREF-13'],
    },
    {
      id: 'moderator-record',
      title: {
        fa: 'یادداشت کوتاه گرداننده',
        en: 'A short private moderator record',
      },
      body: {
        fa: 'پیشنهاد مافیابازی: نام نسخه را بالای برگه بنویس و درخواست مذاکره، مصرف فرصت، نتیجه تبدیل، شب شناسایی و جواب خصوصی هر استعلام را جدا ثبت کن. سهم پزشک، خودنجات و تیر تک‌تیرانداز را در ستون‌های جدا نگه دار. پیش از نشان دادن صفحه به جمع، نقش‌ها و جواب‌های خصوصی را ببند. این پیشنهاد ثبت است و حق تازه‌ای برای افشا، هدف یا لغو اثر نمی‌سازد.',
        en: 'Mafia Play advice: write the edition at the top, then record the request, spent opportunity, conversion result, recognition night and private inquiries separately. Keep Doctor quota, self-choices and Sniper shot in separate columns. Cover roles and private answers before showing the screen. Recording advice grants no additional disclosure, targets or cancellation rule.',
      },
      ruleRefs: ['NREF-14'],
    },
    {
      id: 'example-no-mafia-exit',
      title: {
        fa: 'مثال ۱: هنوز هر سه مافیا در بازی‌اند',
        en: 'Example 1: all three Mafia remain',
      },
      body: {
        fa: 'مثال ساخته‌شده مافیابازی: دک اولیه سه مافیا دارد و هنوز هیچ مافیایی خارج نشده است. مذاکره در متن گرگینه باز نیست، حتی اگر شب سوم شده باشد. این مثال فقط شرط بازشدن قابلیت را بررسی می‌کند؛ درباره شات یا بقیه انتخاب‌های شب حکمی اضافه نمی‌دهد.',
        en: 'Mafia Play authored example: the initial deck has three Mafia and none has left. Gorgine does not unlock recruitment merely because it is night three. This example checks only the unlock condition and adds no rule for shots or other night choices.',
      },
      ruleRefs: ['NREF-10', 'NREF-11', 'NREF-14'],
    },
    {
      id: 'example-lone-negotiator',
      title: {
        fa: 'مثال ۲: مذاکره‌کننده تنها',
        en: 'Example 2: a lone Negotiator',
      },
      body: {
        fa: 'مثال مافیابازی: از سه مافیای اولیه، دو نفر خارج شده‌اند و مذاکره‌کننده هنوز فرصت خود را مصرف نکرده است. اجازه جذب در تنهایی قبلا برای میز مالک پذیرفته شده و با عبارت خروج یک یا دو مافیا در نقش‌نامه گرگینه سازگار است. این مثال اجازه جذب می‌دهد؛ موفقیت هدف یا حل مرگ همان شب را از آن نتیجه نمی‌گیریم.',
        en: 'Mafia Play example: two of the initial three Mafia have left, and Negotiator has not spent the attempt. The owner already permits lone recruitment, matching the linked Gorgine role article one-or-two-exit wording. This establishes permission only, not target success or same-night death handling.',
      },
      ruleRefs: ['NREF-01', 'NREF-11', 'NREF-14'],
    },
    {
      id: 'example-failed-request',
      title: {
        fa: 'مثال ۳: انتخاب شهروند نقش‌دار',
        en: 'Example 3: selecting powered Town',
      },
      body: {
        fa: 'مثال بر پایه پرسش‌های متداول گرگینه: در یک درخواست مجاز، هدف پزشک است و جذب نمی‌شود. فرصت یگانه مصرف می‌شود، شات معمول آن شب نداریم و شکست عمومی اعلام می‌شود. خبرنگار از همین درخواست فعال می‌شود؛ استعلام همین پزشک برای خبرنگار منفی است چون جذب نشده است. این حالتِ انتخاب نقش نامناسب است، نه انتخاب مرده، رد پیشنهاد یا لغو به‌علت مرگ عامل.',
        en: 'Gorgine FAQ example: a permitted request selects Doctor and fails. The single attempt is spent, the ordinary team shot is absent, and failure is announced. The request activates Reporter; querying that Doctor gives negative because no recruitment occurred. This is an ineligible-role case, not a dead target, refusal or actor-death cancellation.',
      },
      ruleRefs: ['NREF-09', 'NREF-10', 'NREF-11', 'NREF-14'],
    },
    {
      id: 'example-successful-conversion',
      title: {
        fa: 'مثال ۴: شهروند ساده جذب می‌شود',
        en: 'Example 4: ordinary Town is recruited',
      },
      body: {
        fa: 'مثال مافیا پرشین: درخواست مجاز، شهروند ساده را با موفقیت جذب می‌کند. از همان شب نقش او مافیای ساده است و جواب کارآگاه مثبت می‌شود. در این شب هم‌تیمی‌ها را نمی‌شناسد؛ شناسایی همراه تیم از شب بعد انجام می‌شود. فقط همین تبدیل و شناسایی را دنبال می‌کنیم؛ مرگ یا قدرت دیگری در این مثال حل نمی‌شود.',
        en: 'Mafia Persian example: a valid request successfully recruits ordinary Town. The role becomes ordinary Mafia that night and Detective receives positive. The recipient does not recognize teammates that night; recognition with the team starts the next night. This example follows conversion and recognition only, without resolving another death or power.',
      },
      ruleRefs: ['NREF-04', 'NREF-14'],
    },
    {
      id: 'example-recruit-sniper-doctor',
      title: {
        fa: 'مثال ۵: نجات فرد جذب‌شده از تیر',
        en: 'Example 5: save the recruited player from a shot',
      },
      body: {
        fa: 'مثال محدود مافیا پرشین: یک شهروند ساده همان شب با موفقیت مافیای ساده شده است. تک‌تیرانداز او را می‌زند و پزشک همان مافیا را نجات می‌دهد. طبق بند نجات شلیک تک‌تیرانداز به مافیا، این تیر باعث خروج هدف نمی‌شود. در این مثال زره، مرگ عامل، شلیک دیگری یا اعلام برد نداریم. از این نجات، مصونیت در برابر چند تیر یا لغو خود جذب نتیجه نمی‌گیریم.',
        en: 'Bounded Mafia Persian example: ordinary Town has successfully become ordinary Mafia that night. Sniper shoots that player and Doctor protects the same Mafia. The stated save against a Sniper shot prevents this shot from removing the target. There is no armor, actor death, other shot or victory decision in this example. It establishes neither multi-hit protection nor cancellation of recruitment.',
      },
      ruleRefs: ['NREF-04', 'NREF-05', 'NREF-14'],
    },
    {
      id: 'example-sniper-boss',
      title: {
        fa: 'مثال ۶: تیر تک‌تیرانداز به رئیس',
        en: 'Example 6: Sniper targets Boss',
      },
      body: {
        fa: 'مثال مافیا پرشین: تک‌تیرانداز با تیر موجودش رئیس را هدف می‌گیرد. رئیس از این تیر خارج نمی‌شود و همان تیر مصرف می‌شود. این نتیجه فقط مربوط به این شلیک است؛ درباره حذف‌های دیگر شب یا نتیجه کل بازی چیزی نمی‌گوید.',
        en: 'Mafia Persian example: Sniper fires an available shot at Boss. Boss does not leave from that shot and the shot is spent. This is the result of this shot only; it says nothing about other night exits or the game outcome.',
      },
      ruleRefs: ['NREF-06', 'NREF-14'],
    },
    {
      id: 'example-reporter-results',
      title: {
        fa: 'مثال ۷: سه جواب خبرنگار در حالت‌های جدا',
        en: 'Example 7: three separate Reporter results',
      },
      body: {
        fa: 'سه موقعیت مستقل: در مافیا پرشین، خبرنگار برای رئیس اولیه منفی و برای فرد جذب‌شده مثبت می‌گیرد. برای هدفِ درخواست ناموفق، پرسش‌های متداول گرگینه جواب منفی می‌دهد چون تبدیل نشده است. این سه مثال اجازه سه استعلام در یک شب نمی‌دهند و درباره خوداستعلام یا تکرار هدف حکمی ندارند.',
        en: 'Three independent positions: Mafia Persian Reporter receives negative for the original Boss and positive for a recruited player. For a failed request recipient, Gorgine FAQ gives negative because conversion did not occur. These are separate examples, not permission for three inquiries in one night or a rule for self-query or repeated targets.',
      },
      ruleRefs: ['NREF-07', 'NREF-10', 'NREF-14'],
    },
    {
      id: 'example-unlimited-armor',
      title: {
        fa: 'مثال ۸: زره شب نامحدود در متن مافیا پرشین',
        en: 'Example 8: Mafia Persian unlimited night armor',
      },
      body: {
        fa: 'مثال همین نسخه: زره روز هنوز نیفتاده است. زره‌پوش در یک شب هدف شات مافیا می‌شود و زنده می‌ماند. در شب دیگری، با همان زره باقی‌مانده دوباره هدف شات مافیا می‌شود و از آن تیر هم خارج نمی‌شود. این فقط مثال زره نامحدود این منبع است؛ درباره حالت یک‌بار انتخابی مالک، نجات هم‌زمان یا تساوی رای روز قانون تازه‌ای نمی‌سازد.',
        en: 'In this edition, day armor has not been lost. Armored survives a Mafia shot one night and another Mafia shot on a later night while armor remains. This rehearses only that source unlimited night mode. It adds no rule for the owner once-only option, simultaneous Doctor protection or day-vote ties.',
      },
      ruleRefs: ['NREF-08', 'NREF-14'],
    },
    {
      id: 'example-sniper-own-exit',
      title: {
        fa: 'مثال ۹: نجات خود تک‌تیرانداز جریمه را نمی‌گیرد',
        en: 'Example 9: Doctor does not stop Sniper own exit',
      },
      body: {
        fa: 'مثال دو بند گرگینه: تک‌تیرانداز به یک شهروند شلیک کرده و پزشک خود تک‌تیرانداز را نجات داده است. تک‌تیرانداز با وجود نجات از جریمه خارج می‌شود. طبق نقش‌نامه تک‌تیرانداز، هدف شهروند از این تیر آسیب نمی‌بیند؛ اگر زره‌پوش شهر باشد سهم زره‌اش هم مصرف نمی‌شود. در مثال شات جداگانه‌ای نداریم؛ از این نتیجه، مصونیت هدف در برابر شات مستقل مافیا نساز.',
        en: 'Example combining two explicit Gorgine clauses: Sniper shoots Town while Doctor protects Sniper. The penalty still removes Sniper. The Sniper role article says the Town target is not hit; Town Armored therefore spends no armor on that mistaken shot. This example has no separate shot and does not grant immunity against an independent Mafia attack.',
      },
      ruleRefs: ['NREF-09', 'NREF-14', 'NREF-15'],
    },
    {
      id: 'before-full-play',
      title: {
        fa: 'مرز کاربرد هنگام اجرای یک بازی کامل',
        en: 'Using the reference in a full session',
      },
      body: {
        fa: 'قواعد میز ده‌نفره مافیابازی اکنون برای هر دو انتخاب زره شب کامل ثبت شده‌اند. پس از خروج رئیس، مذاکره‌کننده هدف نهایی جذب را تعیین می‌کند؛ توافق شات عادی جداست. برای بازی، نسخه زره شب یک‌بار یا نامحدود را از سناریوهای بازی انتخاب کن و راهنمای همان تعریف را دنبال کن. این مرجع برای مقایسه منابع می‌ماند و دک بزرگ‌تر یا همه اجراهای ناشران را تأیید نمی‌کند. راهنما و انتخاب زره بازی ذخیره‌شده ثابت می‌مانند. قواعد مرگ عامل و زره یک‌بار در راهنمای همان نسخه قرار دارند.',
        en: 'The Mafia Play ten-player table is now fully recorded for both night-armor choices. After Boss exits, Negotiator chooses the final recruitment recipient; ordinary-shot agreement is separate. To play, select the once-only or unlimited night-armor definition from Game scenarios and follow its guide. This reference remains a source comparison and certifies neither larger decks nor every publisher edition. A saved game keeps its pinned guide and armor choice. Actor death and once-only armor use follow that definition’s instructions.',
      },
      ruleRefs: ['NREF-01', 'NREF-04', 'NREF-09', 'NREF-14', 'NREF-18'],
    },
    {
      id: 'source-scope',
      title: {
        fa: 'منابع و بازنویسی این مرجع',
        en: 'Sources and original paraphrase',
      },
      body: {
        fa: 'متن، بازنویسی مستقل مافیابازی است. پس از خواندن مقاله مافیا پرشین، متن و ده FAQ گرگینه و نقش‌نامه‌های مرتبط، نقش‌نامه تک‌تیرانداز گرگینه، درس آمیتیس و نقش زره‌پوش راندگنگز هم در مرورگر همین نشست خوانده شدند. مقاله و FAQ یک سایت دو شاهد مستقل نیستند. ویدیوی جاسازی‌شده آمیتیس دیده نشد و زیرنویس MDS فقط بازخوانی محلی بود؛ بررسی تازه صدا یا همه کارت‌ها نداریم. انتخاب مالک، نقل ناشر و استنتاج محدود جدا مانده‌اند.',
        en: 'This is Mafia Play original paraphrase. After the Mafia Persian article, Gorgine article with ten FAQ answers and linked roles, the Gorgine Sniper role, Amytis lesson and RoundGangs Armored role were actually read in the in-session browser. An article and FAQ are not independent witnesses. The embedded Amytis video was not watched; MDS captions were a local reread without new audio or all-card verification. Owner choices, publisher statements and bounded deductions remain separate.',
      },
      ruleRefs: [
        'NREF-01',
        'NREF-04',
        'NREF-09',
        'NREF-10',
        'NREF-11',
        'NREF-12',
        'NREF-13',
        'NREF-14',
        'NREF-15',
        'NREF-16',
        'NREF-17',
      ],
    },
  ],
};

export const negotiationSourceReferenceEntry = {
  id: 'negotiation-source-reference',
  scenarioId: 'fa_negotiation',
  version: 'sources-2026-12-29-reference-3',
  support: 'source-reference',
  scope: {
    fa: 'مرجع جذب، ترتیب شب و استعلام‌ها با مثال‌های محدود و نام نسخه.',
    en: 'Source reference for recruitment, night order and inquiries, with bounded examples and named editions.',
  },
  referenceRoster: [
    {
      roleId: 'boss',
      count: 1,
      side: 'mafia',
    },
    {
      roleId: 'negotiator',
      count: 1,
      side: 'mafia',
    },
    {
      roleId: 'mafia',
      count: 1,
      side: 'mafia',
    },
    {
      roleId: 'doctor',
      count: 1,
      side: 'town',
    },
    {
      roleId: 'detective',
      count: 1,
      side: 'town',
    },
    {
      roleId: 'sniper',
      count: 1,
      side: 'town',
    },
    {
      roleId: 'armored',
      count: 1,
      side: 'town',
    },
    {
      roleId: 'reporter',
      count: 1,
      side: 'town',
    },
    {
      roleId: 'citizen',
      count: 2,
      side: 'town',
    },
  ],
  examples: [
    {
      id: 'example-no-mafia-exit',
      kind: 'project-authored',
      outcomes: {
        initialMafia: 3,
        departedMafia: 0,
        recruitmentUnlocked: false,
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
    {
      id: 'example-lone-negotiator',
      kind: 'project-authored',
      outcomes: {
        initialMafia: 3,
        departedMafia: 2,
        unusedAttempt: true,
        loneRecruitmentPermitted: true,
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
    {
      id: 'example-failed-request',
      kind: 'project-authored',
      outcomes: {
        recipient: 'doctor',
        success: false,
        attemptSpent: true,
        ordinaryTeamShot: false,
        reporterUnlocked: true,
        failedRecipientReporterPositive: false,
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
    {
      id: 'example-successful-conversion',
      kind: 'project-authored',
      outcomes: {
        sourceEdition: 'mafia-persian',
        convertedRole: 'ordinary-mafia',
        detectivePositiveSameNight: true,
        teamRecognition: 'following-night',
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
    {
      id: 'example-recruit-sniper-doctor',
      kind: 'project-authored',
      outcomes: {
        sourceEdition: 'mafia-persian',
        targetConverted: true,
        sniperShot: true,
        doctorProtectsTarget: true,
        targetExitsFromThisShot: false,
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
    {
      id: 'example-sniper-boss',
      kind: 'project-authored',
      outcomes: {
        sourceEdition: 'mafia-persian',
        target: 'boss',
        shotSpent: true,
        targetExitsFromThisShot: false,
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
    {
      id: 'example-reporter-results',
      kind: 'project-authored',
      outcomes: {
        independentCases: 3,
        originalBossPositive: false,
        recruitedPositive: true,
        failedRecipientPositive: false,
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
    {
      id: 'example-unlimited-armor',
      kind: 'project-authored',
      outcomes: {
        sourceEdition: 'mafia-persian',
        dayArmorLost: false,
        separateAttackedNights: 2,
        targetExitsFromEitherShot: false,
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
    {
      id: 'example-sniper-own-exit',
      kind: 'project-authored',
      outcomes: {
        sourceEdition: 'gorgine',
        sniperTargetsTown: true,
        doctorProtectsSniper: true,
        sniperOwnExit: true,
        townTargetHitBySniper: false,
        townArmoredChargeSpentBySniper: false,
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
  ],
  sourcePins: [
    {
      sourceId: 'NREF-15',
      sha256: 'ddcbd226948f6dfd8c754405bde103546eb1103a59c141e7703bd5a050aa3ec2',
      bytes: 29828,
    },
    {
      sourceId: 'NREF-16',
      sha256: 'bcc1e44aeda85b3ea6774cd8b446e1f58c249c3e1b94abdf8ba32fbb0604371d',
      bytes: 13103,
    },
    {
      sourceId: 'NREF-17',
      sha256: '6d5770fac2c00d7855f954b35e8ac0973a751f1705b368af560e75c582ebd019',
      bytes: 10561,
    },
    {
      sourceId: 'NREF-04',
      sha256: '40261593c9a424c45f789fab410f0238184d01f4f2d4569f20b167852ca8530b',
      bytes: 11079,
    },
    {
      sourceId: 'NREF-09',
      sha256: '545222027bcdc79a81fefee0742930cc7b482f99773e0df7a8e7fbfbe32b8977',
      bytes: 19523,
    },
    {
      sourceId: 'NREF-10',
      sha256: '4e4fab72f2d4d8c0cf5f7c07bc427662d01f0b78978b9d04078526fb0375d4a0',
      bytes: 15670,
    },
    {
      sourceId: 'NREF-11',
      sha256: 'f80e4d1ad077fedbb97a8ccadba44ac1a87063f3e5c34fffae8802ba1548a0e4',
      bytes: 11854,
    },
    {
      sourceId: 'NREF-12',
      sha256: '430e00a8dbc1610fb52a5e98608e20a50ff61fa793ce7224e2a76fb38036ae55',
      bytes: 10599,
    },
  ],
  sources: negotiationSourceReferenceSources,
  guide: negotiationSourceReferenceGuide,
} as const;
