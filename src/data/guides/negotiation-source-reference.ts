import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

export const negotiationSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'NREF-01',
    title: 'Mafia Play: accepted ten-player Negotiation choices',
    url: null,
    locator:
      'docs/negotiation10-table-decisions.md, Accepted choices; owner answers received2026-12-03; fixed deck, Doctor, Sniper, inquiry, lone Negotiator and optional night armor. Pending interactions are not accepted rules.',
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
      'Role paragraphs, night order and supplementary notes; Doctor protection does not prevent Sniper own exit for shooting Town. Actual site-authored reply dated2024-04-04 gives a recruited player negative for Detective, unlike Mafia Persian and the accepted owner table.',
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
        fa: 'سهم پزشک با هشت زنده یا بیشتر دو نجات و با هفت یا کمتر یک نجات است. دو خودنجات دارد، تکرار نجات مجاز است و انتخاب خود حتی بدون شات سهم را مصرف می‌کند. تک‌تیرانداز در دک ده‌نفره یک تیر دارد؛ هدف زنده غیرخودی یا گذشتن مجاز است و تیر شلیک‌شده حتی با نجات هدف مصرف می‌شود. شهروندزدن باعث خروج خود تک‌تیرانداز می‌شود. استعلام فرد جذب‌شده برای کارآگاه و خبرنگار مثبت است و مذاکره‌کننده تنها هم حق جذب دارد. گرداننده پیش از بازی، زره شب یک‌بار یا نامحدود را انتخاب می‌کند؛ افتادن علنی زره روز مانع جذب است. لحظه سنجش سهم پزشک و جزئیات حالت زره یک‌بار را از این فهرست به‌تنهایی نتیجه نگیر.',
        en: 'Doctor has two saves at eight or more living players and one at seven or fewer. Two self-choices are available, repeat saves are allowed, and choosing self spends a self-choice even without a shot. The ten-player Sniper has one shot, may choose a living nonself target or pass, and spends a fired shot even if the target is saved. Shooting Town causes Sniper own exit. Recruited players are positive for Detective and Reporter; a lone Negotiator may recruit. The moderator chooses once-only or unlimited night armor before play, and public day-armor loss bars recruitment. This list alone does not fix the Doctor count checkpoint or once-only armor details.',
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
        fa: 'در گرگینه و MDS، فرصت مذاکره یک تلاش در کل بازی است. پرسش‌های متداول گرگینه می‌گوید انتخاب شهروند نقش‌دار و شکست مذاکره فرصت را برنمی‌گرداند. متن نقش مذاکره‌کننده گرگینه، قابلیت را پس از خروج یک یا دو مافیا باز می‌کند. مافیا پرشین حضور مذاکره‌کننده و یک هم‌تیمی را شرط می‌گذارد، تایید رئیس را لازم می‌داند و پس از درخواست، شات همان شب را حذف می‌کند. شرط دو مافیای زنده آن متن، اجازه تنهاییِ پذیرفته‌شده میز مالک را عوض نمی‌کند. در نسخه یک‌تلاش، پس از شکست یا موفقیت تلاش دوم نداریم و مذاکره جای شات معمول همان تیم است.',
        en: 'Gorgine and MDS grant one recruitment attempt for the whole game. Gorgine FAQ does not refund a failed powered-Town selection. Its linked Negotiator article unlocks the ability after one or two Mafia exits. Mafia Persian requires Negotiator plus one teammate, Boss approval and loss of the team shot after a request. Its two-living-Mafia requirement does not replace the accepted owner permission for lone recruitment. In the one-attempt version there is no second try after failure or success, and recruitment replaces that team ordinary shot.',
      },
      ruleRefs: ['NREF-01', 'NREF-04', 'NREF-10', 'NREF-11', 'NREF-13'],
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
        fa: 'مافیا پرشین می‌گوید نجات پزشک می‌تواند شلیک تک‌تیرانداز به مافیا را خنثی کند. اگر تک‌تیرانداز رئیس را بزند، رئیس از این تیر خارج نمی‌شود و تیر مصرف می‌شود. استعلام رئیس برای کارآگاه در این منبع همیشه منفی است؛ این حکم با قانون اولین استعلام منفیِ دان کلاسیک فرق دارد. یادداشت گرگینه می‌گوید اگر تک‌تیرانداز شهروند بزند، نجات پزشک جلوی خروج خود تک‌تیرانداز را نمی‌گیرد. این جمله به‌تنهایی سرنوشت هدف شهروند یا برخورد زره هدف را مشخص نمی‌کند.',
        en: 'Mafia Persian allows Doctor to stop a Sniper shot against Mafia. A Sniper shot does not remove Boss and is spent. Boss is always Detective-negative in that source, unlike the separate Classic Don first-negative rule. Gorgine says Doctor cannot prevent Sniper own exit after mistakenly shooting Town. That sentence alone does not settle the Town target fate or the target armor interaction.',
      },
      ruleRefs: ['NREF-05', 'NREF-06', 'NREF-09'],
    },
    {
      id: 'reporter',
      title: {
        fa: 'خبرنگار چه چیزی را استعلام می‌کند؟',
        en: 'What does Reporter inquire about?',
      },
      body: {
        fa: 'در مافیا پرشین، خبرنگار جذب‌شدن را می‌سنجد؛ مافیای اولیه، حتی رئیس، جواب منفی دارد. پرسش‌های متداول گرگینه هدف درخواست ناموفق را هم منفی می‌داند و صریحا می‌گوید درخواست ناموفق خبرنگار را فعال می‌کند. متن اصلی و نقش‌نامه خبرنگار، فعالیت هر شب بعد از مذاکره را می‌گویند، در حالی که آموزش کوتاه MDS از یک شب صحبت می‌کند. جمله ردگیری پیش از مذاکره در نقش‌نامه با بخش شهروند ساده همان متن ناسازگار است؛ از آن قدرت ردگیری وارد این مرجع نمی‌شود. سهم دقیق استعلام و شرایط هدف را به نسخه انتخابی وابسته نگه دار.',
        en: 'In Mafia Persian, Reporter tests recruitment; original Mafia, including Boss, is negative. Gorgine FAQ also makes a failed request recipient negative and explicitly activates Reporter after a failed request. Its main and linked role articles describe recurring nights, while the short MDS captions describe one night. A pre-recruitment Tracker sentence conflicts with the same role article ordinary-Town paragraph, so no tracking ability is imported here. Keep inquiry quotas and target conditions tied to the chosen edition.',
      },
      ruleRefs: ['NREF-07', 'NREF-10', 'NREF-12', 'NREF-13'],
    },
    {
      id: 'public-announcements',
      title: {
        fa: 'اعلان عمومی را از اطلاعات خصوصی جدا کن',
        en: 'Separate public announcements from private information',
      },
      body: {
        fa: 'درخواست مذاکره در متن مافیا پرشین و گرگینه عمومی اعلام می‌شود. نقش‌نامه مذاکره‌کننده گرگینه، برای نتیجه موفق و ناموفق هم اعلان عمومی دارد تا جمع بداند تبدیل انجام شده یا نشده است. این بندها دستور اعلام نام هدف یا مذاکره‌کننده نمی‌دهند. جواب خصوصی استعلام را به اعلان عمومی تبدیل نکن؛ نام‌ها و جزییات محرمانه فقط طبق قواعد کامل همان میز گفته شوند.',
        en: 'Mafia Persian and Gorgine announce the recruitment request publicly. Gorgine linked Negotiator article also announces success or failure so the group knows whether conversion occurred. Those clauses do not instruct the moderator to name the recipient or Negotiator. Keep private inquiry results separate; names and other private details need the complete disclosure rule for the table.',
      },
      ruleRefs: ['NREF-04', 'NREF-10', 'NREF-11', 'NREF-14'],
    },
    {
      id: 'armor-editions',
      title: {
        fa: 'زره را با نام نسخه بخوان',
        en: 'Read armor by edition',
      },
      body: {
        fa: 'مافیا پرشین، تا وقتی زره باقی است، در برابر همه تیرهای شب مصونیت می‌دهد؛ زره روز یک خروج رأیی را می‌گیرد و با افتادن زره، فرد شهروند ساده و غیرقابل جذب می‌شود. آموزش MDS یک زره مشترک شرح می‌دهد که با یک استفاده روز یا شب تمام می‌شود. گرگینه در مقابل، جذب بعد از افتادن زره شب را مجاز و بعد از افتادن زره روز را ممنوع می‌داند. انتخاب ثبت‌شده مالک درباره افتادن علنی زره روز حفظ می‌شود؛ از این سه توصیف یک زره ترکیبی نساز.',
        en: 'Mafia Persian grants immunity to all night shots while armor remains; one day-vote armor prevents an exit, and armor loss makes the player ordinary Town and no longer recruitable. MDS describes one shared shield spent by either a day or night use. Gorgine instead permits recruitment after night armor loss but not day loss. Retain the owner public-day-loss gate and keep these source modes distinct.',
      },
      ruleRefs: ['NREF-01', 'NREF-08', 'NREF-10', 'NREF-13'],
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
        fa: 'مثال یادداشت گرگینه: تک‌تیرانداز به شهروند شلیک کرده و پزشک خود تک‌تیرانداز را نجات داده است. متن می‌گوید با وجود این نجات، تک‌تیرانداز از بازی خارج می‌شود. تمرین فقط همین جریمه را بررسی می‌کند؛ زنده‌ماندن هدف شهروند یا اثر زره او در این بند مشخص نشده است.',
        en: 'Gorgine supplementary-note example: Sniper shoots Town while Doctor protects Sniper. The source still removes Sniper. This checks only that penalty; the clause does not establish whether the Town target survives or how that target armor works.',
      },
      ruleRefs: ['NREF-09', 'NREF-14'],
    },
    {
      id: 'before-full-play',
      title: {
        fa: 'مرز کاربرد هنگام اجرای یک بازی کامل',
        en: 'Using the reference in a full session',
      },
      body: {
        fa: 'برای بازی کامل، برگه قواعد همان میز باید تکلیف زره یک‌بار، تقدم نجات و زره، لحظه شمارش سهم پزشک، مرگ عامل، تحویل جواب خصوصی، هدف‌های مجاز، رد پیشنهاد و افشای اطلاعات را روشن کند. این مرجع فقط بندهای مستند و مثال‌های محدود بالا را پوشش می‌دهد. در موقعیتی خارج از این محدوده، حکم از قواعد کامل همان نسخه می‌آید؛ ترتیب بیداری یا نام نقش جای آن را نمی‌گیرد.',
        en: 'A full table rules card must settle once-only armor, rescue/armor priority, Doctor count timing, actor death, private-result delivery, legal targets, refusal and disclosure. This reference covers the cited clauses and bounded examples above. For a position outside that scope, use the complete rules of the chosen edition; wake order or a role name cannot supply the missing ruling.',
      },
      ruleRefs: ['NREF-01', 'NREF-04', 'NREF-09', 'NREF-14'],
    },
    {
      id: 'source-scope',
      title: {
        fa: 'منابع و بازنویسی این مرجع',
        en: 'Sources and original paraphrase',
      },
      body: {
        fa: 'متن، بازنویسی مستقل مافیابازی است. مقاله مافیا پرشین، متن و ده پاسخ بازشده گرگینه و دو نقش‌نامه مرتبط در ۲۹ دسامبر ۲۰۲۶ خوانده شدند. مقاله و پرسش‌های متداول گرگینه دو نمای یک منبع‌اند. آموزش کوتاه MDS بر پایه زیرنویس خودکارِ قبلا دریافت‌شده است؛ بررسی تازه صدا و تصویر همه کارت‌ها انجام نشده است. تفاوت زره و استعلام و تعدادهای نامشخص به قانون مشترک تبدیل نشده‌اند.',
        en: 'This is Mafia Play original paraphrase. The Mafia Persian article, Gorgine article with all ten expanded FAQ answers, and two linked role articles were read on December29,2026. Gorgine article and FAQ are two views of one source. The short MDS teaching uses previously captured automatic captions, without a fresh audio or all-card visual check. Different armor, inquiry and unspecified-count clauses have not been blended into a common rule.',
      },
      ruleRefs: ['NREF-04', 'NREF-09', 'NREF-10', 'NREF-11', 'NREF-12', 'NREF-13', 'NREF-14'],
    },
  ],
};

export const negotiationSourceReferenceEntry = {
  id: 'negotiation-source-reference',
  scenarioId: 'fa_negotiation',
  version: 'sources-2026-12-29-reference-1',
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
      },
      scope: 'Only the stated source-defined position; no complete-night or game outcome is inferred',
    },
  ],
  sourcePins: [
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
