import type { RuleSource, ScenarioGuideV1 } from '../../domain/types';

const lessonUrl = 'https://www.youtube.com/watch?v=I2jU1ArttzQ';

export const zodiacSourceReferenceSources: readonly RuleSource[] = [
  {
    id: 'ZREF-01',
    title: 'Mafia ba Sherlock: preserved Zodiac teaching transcript',
    url: lessonUrl,
    locator:
      'Independent-instructor transcript-service export originally read December 1, 2026; all 53 timestamped segments from 00:00 through 27:01 reread locally December 31, 2026 UTC. The file reports Persian auto-generated text, duration 27:27 and 4,216 words. Pinned size 36,823 bytes; SHA-256 2be8384c48004b1b8e382aef22b1946be40e98a0a8380051f001e370eaffb83a. Zodiac and endings 00:00-06:53; Mafia, bomb and blocking 06:53-12:31; Doctor, Detective and Professional 12:31-15:39; guns 15:39-18:45; Ocean 18:45-21:50; Bodyguard 21:50-24:58; endings and shot pass 24:26-26:30. This is a full local text reread, not a fresh remote retrieval, independent audio check, complete visual review or confirmation of a numbered Filimo season. The earlier failed transcript-API attempt remains separate from this successfully preserved text.',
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

export const zodiacSourceReferenceExamples: readonly ReferenceExample[] = [
  {
    id: 'zodiac-two-night-shots',
    title: { fa: 'دو شلیک شب به زودیاک', en: 'Two ordinary night shots hit Zodiac' },
    situation: {
      fa: 'مافیا و حرفه‌ای در یک شب به زودیاک شلیک کرده‌اند. زودیاک به محافظ شلیک نکرده و هیچ بمب یا رویداد روزی در این مثال نیست.',
      en: 'Mafia and Professional both shoot Zodiac in one night. Zodiac does not shoot Bodyguard, and no bomb or day event is involved.',
    },
    result: {
      fa: 'در توضیح صریح مدرس، زودیاک با همین دو شلیک شب هم از بازی خارج نمی‌شود.',
      en: 'The lesson explicitly keeps Zodiac in play even after those two night shots.',
    },
    limits: {
      fa: 'این مصونیت برای شلیک‌های شب است. حکم بمب، تفنگ روز و واکنش محافظ جداست؛ از آن، مصونیت همیشگی در همه رویدادها نسازید.',
      en: 'This is night-shot immunity. Bombs, day guns and the Bodyguard reaction are separate; this example grants no immunity to every event.',
    },
    expected: { zodiacEliminated: false, mafiaNightShotCanKill: false, professionalNightShotCanKill: false },
    source: { sourceId: 'ZREF-01', url: lessonUrl, windows: ['00:31-01:36'], basis: 'direct-source-clause' },
  },
  {
    id: 'zodiac-doctor-saves-mafia',
    title: { fa: 'نجات اشتباهیِ هدف مافیا', en: 'Doctor saves the Mafia target' },
    situation: {
      fa: 'حرفه‌ایِ مسدودنشده به یک مافیا شلیک می‌کند و پزشک همان مافیا را نجات داده است. هیچ شلیک یا خروج دیگری نداریم.',
      en: 'An unblocked Professional shoots a Mafia player whom Doctor has saved. No other shot or exit occurs.',
    },
    result: {
      fa: 'مافیای هدف و حرفه‌ای هر دو می‌مانند. باقی‌ماندن هر دو، به‌تنهایی ثابت نمی‌کند که هدف زودیاک بوده است.',
      en: 'Both the Mafia target and Professional remain. Their joint survival does not by itself prove that the target was Zodiac.',
    },
    limits: {
      fa: 'این یک شلیکِ مشخص و یک نجات است. ظرفیت نجات در برابر دو شلیک به یک هدف و تقدم همه اثرهای شب از آن معلوم نمی‌شود.',
      en: 'This is one specified shot and one save. It does not establish double-hit rescue capacity or complete night-effect priority.',
    },
    expected: { mafiaTargetEliminated: false, professionalEliminated: false, zodiacIdentityProved: false },
    source: { sourceId: 'ZREF-01', url: lessonUrl, windows: ['12:31-15:39'], basis: 'direct-source-clause' },
  },
  {
    id: 'zodiac-professional-town-penalty',
    title: {
      fa: 'نجات حرفه‌ای، جریمه اشتباه را برنمی‌دارد',
      en: 'Saving Professional does not cancel the Town-shot penalty',
    },
    situation: {
      fa: 'حرفه‌ای به شهروند شلیک می‌کند. نجات همان شب پزشک روی خودِ حرفه‌ای قرار گرفته است.',
      en: 'Professional shoots a Town player. Doctor has saved Professional that night.',
    },
    result: {
      fa: 'حرفه‌ای بابت انتخاب شهروند از بازی خارج می‌شود؛ مدرس این خروج را با مرگ ناشی از شلیک عادی یکی نمی‌داند.',
      en: 'Professional exits for selecting Town. The lesson distinguishes that penalty from an ordinary shot death.',
    },
    limits: {
      fa: 'بند مورد استناد، خروج حرفه‌ای را روشن می‌کند. سرنوشت هدف شهروند و برخورد جریمه با همه اثرهای دیگر را به این مثال اضافه نکنید.',
      en: 'The cited clause establishes Professional’s exit. This example does not add the Town target’s fate or every collision with other effects.',
    },
    expected: {
      professionalEliminated: true,
      doctorOnProfessionalCancelsPenalty: false,
      townTargetFateSpecified: false,
    },
    source: { sourceId: 'ZREF-01', url: lessonUrl, windows: ['14:04-15:39'], basis: 'direct-source-clause' },
  },
  {
    id: 'zodiac-blocked-live-gun',
    title: { fa: 'تفنگ جنگیِ بازیکن مسدودشده', en: 'A blocked player fires a live day gun' },
    situation: {
      fa: 'شعبده‌باز شب یک بازیکن را مسدود کرده و همان بازیکن برای روز بعد تفنگ جنگی گرفته است. او در همان روز شلیک می‌کند.',
      en: 'Trickster blocks a player at night, and that player receives a live gun for the following day. The player fires during that day.',
    },
    result: {
      fa: 'شلیک مشقی اعلام می‌شود و تفنگ جنگی می‌سوزد. این شلیک، هدف را حذف نمی‌کند.',
      en: 'The shot is announced as practice and the live gun is burned. That shot does not eliminate its target.',
    },
    limits: {
      fa: 'این حکم برای تفنگی است که در بازه همان بلاک شلیک شده است. انقضای تفنگِ شلیک‌نشده، بازگشت آن یا مرگ شبانه گیرنده در این مثال حل نمی‌شود.',
      en: 'This applies to a gun fired within that block window. Unfired-gun expiry, returns and a recipient’s night death remain outside the example.',
    },
    expected: { announcement: 'practice', liveGunBurned: true, targetEliminatedByShot: false },
    source: {
      sourceId: 'ZREF-01',
      url: lessonUrl,
      windows: ['10:28-11:29', '17:43-18:14'],
      basis: 'direct-source-clause',
    },
  },
  {
    id: 'zodiac-blocked-bodyguard-own-bomb',
    title: { fa: 'بمب جلوی محافظِ مسدودشده', en: 'Blocked Bodyguard faces its own bomb' },
    situation: {
      fa: 'بمب جلوی خودِ محافظ است و او همان شب مسدود شده است. در خواب نیمروزی، محافظ رمز را اشتباه حدس می‌زند. اثر دیگری در این مثال نیست.',
      en: 'Bodyguard is the bomb target and was blocked that night. During the midday wake, Bodyguard guesses the wrong code. No other effect is involved.',
    },
    result: {
      fa: 'گرداننده رمز را به محافظ نمی‌دهد، اما حق حدس از او گرفته نشده است. با حدس اشتباه، خودِ محافظ هدف خروج بمب است.',
      en: 'The moderator does not give Bodyguard the code, but Bodyguard still gets to guess. The wrong guess leaves Bodyguard as the bomb’s exit target.',
    },
    limits: {
      fa: 'این حالتِ بمبِ خود محافظ است. اعلام عمومی نقش در بند فداکاری برای شخص دیگر آمده؛ همان اعلام را برای این حالت به‌طور خودکار فرض نکنید.',
      en: 'This is Bodyguard’s own bomb. Public role disclosure is explicit in the substitution case; it is not automatically added here.',
    },
    expected: { codePrivatelyGiven: false, mayGuess: true, wrongGuessEliminatesBodyguard: true },
    source: {
      sourceId: 'ZREF-01',
      url: lessonUrl,
      windows: ['11:29-12:31', '23:55-24:58'],
      basis: 'consequence-of-explicit-clauses',
    },
  },
  {
    id: 'zodiac-bodyguard-substitution',
    title: { fa: 'فداکاری ناموفق محافظ', en: 'Bodyguard substitutes and guesses wrong' },
    situation: {
      fa: 'بمب جلوی بازیکن دیگری است. محافظِ مسدودنشده داوطلب می‌شود به جای او رمز را حدس بزند و اشتباه می‌کند. اثر دیگری در کار نیست.',
      en: 'Another player has the bomb. An unblocked Bodyguard volunteers to guess in that player’s place and guesses wrong. No other effect is involved.',
    },
    result: {
      fa: 'محافظ خارج می‌شود و گرداننده نقش محافظ را همراه توضیح فداکاری اعلام می‌کند. هدف اولیه به خاطر همین بمب خارج نمی‌شود.',
      en: 'Bodyguard exits and the moderator announces the Bodyguard role with the sacrifice. The original target does not exit from that bomb.',
    },
    limits: {
      fa: 'درباره محافظِ از قبل مسدودشده یا نجات و خروج‌های هم‌زمان حکم اضافه‌ای نداریم. اعلام نقشِ این مورد، قانون افشای همه حذف‌ها نیست.',
      en: 'This adds no rule for an already blocked substitute, rescue or concurrent exits. This disclosure is not a general rule for every elimination.',
    },
    expected: {
      bodyguardEliminated: true,
      originalTargetEliminatedByBomb: false,
      bodyguardRoleAnnounced: true,
    },
    source: { sourceId: 'ZREF-01', url: lessonUrl, windows: ['22:21-23:55'], basis: 'direct-source-clause' },
  },
  {
    id: 'zodiac-ocean-group-continues',
    title: { fa: 'ادامه گروه پس از خروج اوشن', en: 'Ocean’s two surviving Town contacts keep meeting' },
    situation: {
      fa: 'اوشن در دو فرصت خود، دو شهروند را به‌درستی وارد گروه کرده است. سپس اوشن کشته می‌شود و هر دو عضو دیگر زنده‌اند.',
      en: 'Ocean correctly invites two Town players across its two opportunities. Ocean is then killed while both other members survive.',
    },
    result: {
      fa: 'دو عضو باقی‌مانده همچنان با هم بیدار می‌شوند و می‌توانند درباره مظنون‌ها مشورت کنند. گفتن یا نشان‌دادن نقش‌ها همچنان مجاز نیست.',
      en: 'The two survivors continue waking together to discuss suspects. They still cannot state or signal their roles.',
    },
    limits: {
      fa: 'این مثال دو دعوتِ درست و دو عضوِ زنده دارد. دعوت تکراری، مرگ پیش از تشکیل گروه و مصرف فرصت ناموفق را تعیین نمی‌کند.',
      en: 'This assumes two successful Town invitations and two living contacts. Repeated invites, death before group formation and failed-attempt charges remain unspecified.',
    },
    expected: { survivingContacts: 2, groupContinues: true, roleDisclosureAllowed: false },
    source: { sourceId: 'ZREF-01', url: lessonUrl, windows: ['20:48-21:50'], basis: 'direct-source-clause' },
  },
  {
    id: 'zodiac-two-mafia-handshake',
    title: { fa: 'دو مافیا و یک زودیاک در سه‌نفره', en: 'Two Mafia and Zodiac reach the handshake' },
    situation: {
      fa: 'طبق حالت مشخص همین درس، سه بازیکن باقی مانده‌اند: دو مافیا و زودیاک. دو مافیا با یکدیگر دست متقابل می‌دهند.',
      en: 'In the lesson’s explicit three-player case, two Mafia and Zodiac remain. The two Mafia form the mutual handshake.',
    },
    result: {
      fa: 'در این روایت، سه‌نفره برگزار می‌شود و این دست متقابل به برد مافیا می‌رسد. صرف تعدادِ دو مافیا پیش از دست‌دادن، پایان خودکار اعلام نمی‌کند.',
      en: 'This teaching proceeds to the three-player handshake and awards Mafia the resulting win. It does not end automatically from the Mafia count before the handshake.',
    },
    limits: {
      fa: 'این پایانِ همین آموزش است و با همه فصل‌ها یکسان فرض نمی‌شود. ترتیب حذف هم‌زمان و لحظه سنجش برد در همه حالت‌های شب هنوز کامل نیست.',
      en: 'This ending belongs to this lesson and is not assumed for every season. Concurrent eliminations and every night victory checkpoint remain incomplete.',
    },
    expected: {
      players: 3,
      handshakeRequired: true,
      pair: 'mafia-mafia',
      winner: 'mafia',
      automaticParityWinBeforeHandshake: false,
    },
    source: { sourceId: 'ZREF-01', url: lessonUrl, windows: ['04:49-06:53'], basis: 'direct-source-clause' },
  },
];

const section = (id: string, faTitle: string, enTitle: string, fa: string, en: string) => ({
  id,
  title: { fa: faTitle, en: enTitle },
  body: { fa, en },
  ruleRefs: ['ZREF-01'],
});

export const zodiacSourceReferenceGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'زودیاک: نقش‌ها و مثال‌های درس شرلوک',
    en: 'Zodiac: roles and cases from the Sherlock lesson',
  },
  sections: [
    section(
      'scope',
      'این راهنما مربوط به کدام روایت است؟',
      'One named Zodiac teaching',
      'این مرجع، توضیح مدرس کانال «مافیا با شرلوک» درباره زودیاکِ شب‌های مافیا را دنبال می‌کند. برای شناخت نقش‌ها، بمب، تفنگ روز، گروه اوشن و پایان‌های توضیح‌داده‌شده از آن استفاده کنید. مثال‌ها فقط همان حالت‌های مستند را پوشش می‌دهند.\nمبنای مطالعه، متن فارسی خودکارِ نگهداری‌شده است. شماره فصل رسمی و تطبیق کامل صوت و تصویر تأیید نشده است. این صفحه تقسیم نقش یا اجرای خودکار سناریو ندارد؛ جزئیاتِ باز در پایان راهنما آمده‌اند.',
      'This reference follows the Zodiac lesson by the independent Mafia ba Sherlock instructor. Use it to read the roles, bomb procedure, day guns, Ocean group and taught endings. Examples cover only their stated cases.\nThe reading uses preserved Persian automatic transcript text. A numbered official season and complete audio/visual alignment are unverified. This page provides no dealing or automatic scenario execution; its open details are listed at the end.',
    ),
    section(
      'sides-and-roster',
      'تیم‌ها و نقش‌های معرفی‌شده',
      'Sides and named roles',
      'سه سمت داریم: شهر، مافیا و زودیاکِ مستقل. مافیای معرفی‌شده شامل آلکاپون، بمب‌گذار و شعبده‌باز است. در شهر، پزشک، کارآگاه، حرفه‌ای، تفنگدار، اوشن، محافظ و شهروند ساده توضیح داده می‌شوند.\nتعداد دقیق شهروندهای ساده و یک ترکیب ثابتِ قابل تقسیم از این متن به دست نمی‌آید. اشاره مدرس به ماسون و جاسوس در مقایسه با بازی‌های دیگر، آن نقش‌ها را به ترکیب زودیاک اضافه نمی‌کند.',
      'The three sides are Town, Mafia and independent Zodiac. The named Mafia roles are Al Capone, Bomber and Trickster. Town explanations cover Doctor, Detective, Professional, Gunsmith, Ocean, Bodyguard and ordinary Town.\nThe text does not freeze the ordinary-Town count or a complete dealable deck. The instructor’s comparison with Mason and Spy in other games does not add those roles to this Zodiac roster.',
    ),
    section(
      'zodiac-night-shots',
      'مصونیت شب و شلیک شب‌های زوج',
      'Night-shot immunity and even-night offense',
      'زودیاک با شلیک عادی مافیا یا حرفه‌ای در شب خارج نمی‌شود؛ مدرس حتی برخورد هم‌زمان هر دو شلیک را مثال می‌زند. در شب‌های فرد شلیکِ نقش زودیاک ندارد و در شب‌های زوج یک شلیک دارد.\nشلیک زودیاک به مافیا یا شهروند می‌تواند هدف را خارج کند، مگر اینکه نجات پزشک روی هدف باشد. محافظ استثنای جداگانه این شلیک است. شماره‌گذاری شب معارفه و تمام ترتیب‌های برخورد از این بند معلوم نمی‌شود.',
      'Ordinary Mafia or Professional night shots do not eliminate Zodiac, even when both hit in the same night. Zodiac has no role shot on odd nights and has one on even nights.\nIts shot can eliminate a Mafia or Town target unless Doctor saves that target. Bodyguard is a separate exception. This clause does not establish introduction-night numbering or every collision order.',
    ),
    section(
      'zodiac-exit-routes',
      'راه‌های خروج زودیاک',
      'Zodiac can still leave play',
      'درس چهار مسیر خروج را نام می‌برد: رأی روز، بمب خنثی‌نشده، تفنگ جنگی روز و شلیکِ خود زودیاک به محافظ. مصونیت شلیک شب، به بمب یا تفنگ روز تعمیم داده نمی‌شود.\nعبارت اکثریت آرا در درس، جدول کامل نصاب دفاع و خروج، مخرج، گردکردن و تساوی را تعیین نمی‌کند. برای رأی‌گیری یک نسخه کامل لازم است؛ قانون رأی کلاسیک را خودبه‌خود وارد زودیاک نکنید.',
      'The lesson names four exit routes: a day vote, an undefused bomb, a live day gun and Zodiac’s own shot at Bodyguard. Night-shot immunity does not extend to bombs or day guns.\nIts majority-vote wording does not supply full defense and elimination thresholds, denominators, rounding or ties. Those require a complete chosen edition; Classic voting rules do not automatically apply.',
    ),
    section(
      'zodiac-bodyguard-shot',
      'برخورد شلیک زودیاک با محافظ',
      'Zodiac’s own shot at Bodyguard',
      'اگر شلیکِ نقش زودیاک به محافظ برسد، مدرس خروج خود زودیاک را در صبح بیان می‌کند. این یک استثنا برای قدرت شب زودیاک است.\nاز این توضیح، حکم تفنگ روز در دست زودیاک، برخورد بلاک با واکنش محافظ یا اثر نجات پزشک روی خروج واکنشی را نتیجه نگیرید. مصونیت نامحدود زودیاک در برابر تیرهای عادی شب، این استثنا را حذف نمی‌کند.',
      'When Zodiac’s role shot hits Bodyguard, the instructor says Zodiac itself exits in the morning. This is an exception to Zodiac’s night power.\nThe statement does not settle a day gun held by Zodiac, blocking the Bodyguard reaction or Doctor rescue of that reaction. Unlimited ordinary night-shot immunity does not erase this exception.',
    ),
    section(
      'mafia-authority',
      'صاحب تصمیم شلیک مافیا',
      'Mafia shot authority and passing',
      'تا وقتی آلکاپون در بازی است، او هدف شلیک تیم را تعیین می‌کند. پس از خروج او، اختیار شلیک به بمب‌گذار و پس از او به شعبده‌باز می‌رسد. این ترتیب، جانشینی تصمیم شلیک است؛ ترتیب کامل حل همه توانایی‌ها نیست.\nدر بخش پایانی درس، مافیا می‌تواند آن شب هیچ‌کس را هدف نگیرد. مدرس این گذشتن از شلیک را تیر هوایی می‌نامد؛ این کار به معنای آسیب‌زدن به هدف پنهانی نیست.',
      'Al Capone chooses the team-shot target while in play. After Al Capone exits, shot authority passes to Bomber and then Trickster. This is shot-decision succession, not a complete ability-resolution order.\nThe closing explanation allows Mafia to target nobody for the night. Its air-shot term means passing the shot, with no hidden damaged target.',
    ),
    section(
      'bomb-placement',
      'یک بمب و یک رمز از یک تا چهار',
      'One bomb and a code from one to four',
      'بمب‌گذار یک فرصت در کل بازی دارد و شبِ استفاده را انتخاب می‌کند. هدف می‌تواند از مافیا، شهر یا زودیاک باشد. بمب‌گذار یک عدد از یک تا چهار را برای خنثی‌سازی تعیین می‌کند.\nاگر حدس با رمز برابر باشد، بمب خنثی می‌شود. خنثی‌شدن، فرصت دوم به بمب‌گذار نمی‌دهد. متن هنوز مصرف بمب روی هدفی را که همان شب پیش از اجرای روز می‌میرد تعیین نمی‌کند.',
      'Bomber has one opportunity for the game and chooses its night. The target can be Mafia, Town or Zodiac. Bomber sets a defusing number from one through four.\nA matching guess defuses the bomb. Defusing does not grant Bomber a second use. The text does not settle bomb spending when the target dies that night before the day procedure.',
    ),
    section(
      'bomb-before-vote',
      'بمب پیش از رأی روز تعیین تکلیف می‌شود',
      'Resolve the described bomb before the ordinary vote',
      'گرداننده در روز نام بازیکنِ دارای بمب را اعلام می‌کند. او در گفت‌وگوی روز می‌ماند. پس از صحبت‌ها و پیش از رأی‌گیری، خواب کوتاه نیمروزی برای فرایند محافظ و حدس رمز برگزار می‌شود.\nدر توضیح مشخص درس، حدس اشتباه خروج بمب را پیش از رأی ایجاد می‌کند و حدس درست بمب را خنثی می‌کند. این تقدم محدود، جدول همه مرگ‌های روز و شب یا زمان سنجش برد میان چند خروج نیست.',
      'The moderator announces the bomb target during the day, and that player remains for discussion. After speeches and before voting, a short midday sleep handles Bodyguard’s involvement and the code guess.\nThe described wrong guess causes the bomb exit before the vote; a correct guess defuses it. This limited ordering does not provide every day/night death priority or victory checks between several exits.',
    ),
    section(
      'trickster-window',
      'مسدودشدن در همان شب و روز بعد',
      'Trickster’s night and following-day block',
      'شعبده‌باز در کنار شلیک تیم، یک بازیکن را انتخاب می‌کند. بازه بیان‌شده شامل همان شب و روز بعد است؛ تعبیر ۲۴ ساعت در درس به همین دو بخش بازی اشاره دارد. توانایی شبِ هدف در این بازه بسته می‌شود.\nاگر هدف در روز بعد تفنگ جنگی بگیرد و شلیک کند، شلیک مشقی اعلام می‌شود و تفنگ جنگی می‌سوزد. در بیان مدرس، فقط تفنگدار از این نتیجه می‌فهمد که گیرنده مسدود شده است. این بند، انقضای همه تفنگ‌های استفاده‌نشده یا قواعد تکرار هدف شعبده‌باز را تعیین نمی‌کند.',
      'Trickster selects a player alongside the team shot. The stated block covers that night and the following day; the lesson’s 24-hour phrase refers to those two game segments. The target’s night power is blocked in that window.\nIf the target receives and fires a live gun the next day, it is announced as practice and the live gun burns. The lesson says only Gunsmith learns from this outcome that the recipient was blocked. This does not establish every unused-gun expiry or Trickster repeat-target policy.',
    ),
    section(
      'blocked-bomb-guess',
      'بلاک، حق حدس رمز را نمی‌گیرد',
      'Blocking does not remove the bomb guess',
      'انتخاب هم‌زمان یک نفر برای بمب و بلاک، حق حدس رمز را از او نمی‌گیرد. مدرس حدس رمز هدف بمب را از توانایی اختیاریِ قابل مسدودشدن جدا می‌کند.\nمحافظ هم در صورت مسدودبودن هنوز می‌تواند برای بمب خودش حدس بزند؛ چیزی که از دست می‌دهد، دریافت خودکار رمز از گرداننده است. وضعیت فداکاریِ محافظِ مسدودشده برای شخص دیگر، از این استثنا کامل به دست نمی‌آید.',
      'Targeting the same player with the bomb and a block does not remove that player’s code guess. The instructor separates the bomb-target guess from an optional blockable ability.\nA blocked Bodyguard can still guess for its own bomb, but loses the moderator’s automatic code disclosure. This exception does not fully define a blocked Bodyguard substituting for somebody else.',
    ),
    section(
      'doctor',
      'پزشک چه شلیک‌هایی را نجات می‌دهد؟',
      'Doctor’s saves and the Mafia-target case',
      'پزشک هر شب یک نفر را نجات می‌دهد و یک بار در کل بازی می‌تواند خودش را نجات دهد. نجاتِ هدف، در مثال‌های درس می‌تواند شلیک حرفه‌ای یا زودیاک به یک مافیا را خنثی کند.\nمدرس برای آلکاپون، بمب‌گذار و شعبده‌باز جلیقه‌ای در برابر آن دو شلیک تعریف نمی‌کند. بااین‌حال، تعداد شلیک‌هایی که یک نجات هم‌زمان می‌گیرد، لحظه مصرف خودنجات و نجات تکراری را نباید از این مثال‌ها حدس زد.',
      'Doctor saves one player each night and can save self once in the game. In the lesson’s examples, a target save can stop Professional’s or Zodiac’s shot at a Mafia player.\nThe instructor gives Al Capone, Bomber and Trickster no armor against those two shots. The examples do not settle double-hit rescue capacity, when the self-save is charged or repeat-save rules.',
    ),
    section(
      'detective',
      'منفی‌بودن استعلام، شهروندبودن را ثابت نمی‌کند',
      'A negative check is not proof of Town',
      'شعبده‌باز و بمب‌گذار برای کارآگاه مثبت‌اند. آلکاپون همواره منفی معرفی می‌شود و زودیاک هم منفی است، چون مافیای تیم نیست.\nکارآگاه هر شب یک نفر را بررسی می‌کند. منفیِ آلکاپون یا زودیاک را به نقش‌ها و شمارش‌های استعلام در سناریوی کلاسیک تعمیم ندهید؛ رفتار انتخاب تکراری و مرگ همان شب هنوز در این درس کامل نیست.',
      'Trickster and Bomber check positive to Detective. Al Capone is described as always negative, and Zodiac is negative because it is outside the Mafia team.\nDetective checks one player each night. These negatives do not import Classic investigation counters or role rules. Repeat-target and same-night death behavior remain incomplete in this lesson.',
    ),
    section(
      'professional',
      'دو تیر حرفه‌ای و خطر انتخاب شهروند',
      'Professional has two shots and a Town-target penalty',
      'حرفه‌ای دو تیر دارد. شلیک به زودیاک او را خارج نمی‌کند. شلیک به مافیا می‌تواند مافیا را خارج کند، مگر آنکه نجات پزشک روی مافیا باشد. اگر حرفه‌ای شهروند بزند، خود حرفه‌ای خارج می‌شود، حتی وقتی پزشک خودِ حرفه‌ای را نجات داده باشد.\nمدرس این خروجِ اشتباه را جریمه می‌داند. در مثال مافیای نجات‌یافته، حرفه‌ای و هدف هر دو می‌مانند؛ پس چنین باقی‌ماندنی به‌تنهایی نشانه قطعی زودیاک نیست. جزئیات سرنوشت هدف شهروند و مصرف تیر در همه شکست‌ها همچنان نیاز به قاعده دارد.',
      'Professional has two shots. Shooting Zodiac does not eliminate Zodiac. Shooting Mafia can eliminate that target unless Doctor saves it. Shooting Town makes Professional exit even when Doctor has saved Professional itself.\nThe instructor treats that exit as a penalty. In the saved-Mafia example, both shooter and target remain, so joint survival alone does not identify Zodiac. The Town target’s fate and shot consumption in every failed case still need exact rules.',
    ),
    section(
      'gunsmith',
      'دو تفنگ مشقی و یک تفنگ جنگی',
      'Two practice guns and one live gun',
      'تفنگدار در مجموع سه تفنگ دارد: دو مشقی و یک جنگی. در هر شب حداکثر یک تفنگ می‌دهد و می‌تواند نوع و شب تحویل را از موجودی باقی‌مانده انتخاب کند؛ تحویل هر سه در یک شب مجاز معرفی نشده است.\nتفنگ مشقی اثر کشنده ندارد. تفنگ جنگی روز یکی از راه‌های خروج زودیاک است. پیشنهادهای تاکتیکی مدرس درباره شخصِ گیرنده، قانون قطعیِ نقش یا اثبات تیم بازیکن محسوب نمی‌شوند.',
      'Gunsmith has three guns in total: two practice and one live. At most one is delivered per night; its type and delivery night are chosen from the remaining stock. The lesson does not allow all three to be delivered in one night.\nA practice gun has no lethal effect. A live day gun is one of Zodiac’s exit routes. The instructor’s tactical suggestions about recipients are not role restrictions or proof of alignment.',
    ),
    section(
      'gun-policy-gaps',
      'تفنگِ شلیک‌نشده را با سوختنِ ناشی از بلاک یکی نکنید',
      'Keep blocked firing separate from unused-gun rules',
      'این درس سوختن تفنگ جنگیِ شلیک‌شده در بازه بلاک را روشن می‌کند. درباره تفنگی که دارنده اصلاً شلیک نمی‌کند، پایان مهلت، بازگشت به تفنگدار و مرگ شبانه گیرنده، دستور کامل نمی‌دهد.\nاصلاحیه فصل، راهنمای یک اپ یا قواعد یک میز ممکن است در همین موارد فرق داشته باشند. برای یک نسخه قابل بازی، آن سیاست را جدا تثبیت کنید؛ از سکوت این درس، حذف دارنده یا برگشت تفنگ را نتیجه نگیرید.',
      'The lesson explains a live gun burned when fired during a block. It does not fully define a holder who never fires, the deadline, return to Gunsmith or a recipient’s night death.\nA season amendment, app guide or table profile may differ on those details. A playable edition needs that policy fixed separately; silence here establishes neither holder elimination nor a gun return.',
    ),
    section(
      'ocean-invitations',
      'دو فرصت اوشن برای دعوت',
      'Ocean’s two invitation opportunities',
      'اوشن دو بار در کل بازی می‌تواند از توانایی استفاده کند. توضیح بعدی مدرس روشن می‌کند که در شبِ استفاده، یک نفر را برای بیدارشدن کنار خود انتخاب می‌کند. با دو دعوت، گروه می‌تواند اوشن و دو عضو دیگر را داشته باشد.\nاگر مافیا یا زودیاک وارد گروه شود، آن شب گفت‌وگو انجام می‌شود و صبح اوشن خارج می‌شود. مصرف دعوت تکراری، هدفی که زودتر همان شب می‌میرد و همه شرایط تشکیل گروه از این توضیح معلوم نیست.',
      'Ocean can use its ability twice in the game. The later role explanation specifies one chosen person on an activation night. Two invitations can make a group of Ocean and two contacts.\nIf a Mafia player or Zodiac joins, that night’s discussion still happens and Ocean exits in the morning. Repeated invites, a target dying earlier that night and every group-formation condition are not fully specified.',
    ),
    section(
      'ocean-privacy-and-continuation',
      'گروه اوشن، اجازه افشای نقش نیست',
      'Ocean discussion keeps role identities private',
      'اعضای گروه می‌توانند درباره مظنونِ مافیا یا زودیاک صحبت کنند، اما نباید نقش خود را بگویند یا با اشاره به هم بفهمانند. اجازه مشورت، اجازه نمایش کارت نیست.\nدر مثال دو دعوتِ درست، اگر اوشن کشته شود و دو شهروند دیگر بمانند، آن دو همچنان با هم بیدار می‌شوند. مدرس ادامه بیداری گروه را حتی با دعوت اشتباهیِ مافیا یا زودیاک هم بیان می‌کند؛ جزئیات دعوت تکراری یا مرگ پیش از تشکیل گروه همچنان روشن نیست. مرگ اوشن به‌تنهایی اثبات نمی‌کند که آخرین دعوت‌شده مافیا بوده؛ مدرس شلیک عادی مافیا به اوشن را هم یادآوری می‌کند.',
      'Group members may discuss suspected Mafia or Zodiac, but cannot state or signal their roles. Consultation does not authorize a card reveal.\nIn the two-correct-invitation example, the two surviving Town contacts keep waking together after Ocean is killed. An established group also continues meeting when Ocean mistakenly invited Mafia or Zodiac; repeated invites and death before group formation remain unspecified. Ocean’s death alone does not prove that the last invitee was Mafia; the instructor also notes an ordinary Mafia shot at Ocean.',
    ),
    section(
      'bodyguard-substitution',
      'محافظ می‌تواند ریسک بمب دیگری را بپذیرد',
      'Bodyguard can take another player’s bomb risk',
      'در خواب نیمروزی، محافظ می‌تواند داوطلب شود به جای هدف بمب رمز را حدس بزند. اگر اشتباه کند، خودش خارج می‌شود؛ اگر درست بگوید، او و هدف اولیه از همان بمب خارج نمی‌شوند. انتخاب هدف مافیا یا زودیاک هم برای این فداکاری ممکن است.\nدر شاخه فداکاریِ ناموفق، گرداننده نقش محافظ و فداکاری او را علنی می‌کند. این استثنای افشا را به همه کشته‌ها تعمیم ندهید. برخورد با محافظِ مسدودشده یا خروج‌های هم‌زمان، کامل توضیح داده نشده است.',
      'During the midday wake, Bodyguard can volunteer to guess instead of the bomb target. A wrong guess removes Bodyguard; a correct guess leaves both it and the original target safe from that bomb. The protected original target can also be Mafia or Zodiac.\nFor failed substitution, the moderator publicly identifies Bodyguard and its sacrifice. This disclosure exception is not extended to every death. Blocking the substitute and concurrent exits are not fully explained.',
    ),
    section(
      'bodyguard-own-bomb',
      'بمب روی خود محافظ و تفاوت بلاک',
      'Bodyguard’s own bomb and the block exception',
      'اگر بمب جلوی خود محافظ باشد و او مسدود نشده باشد، گرداننده در خواب نیمروزی رمز را خصوصی به او می‌دهد تا همان عدد را انتخاب کند.\nاگر همان محافظ مسدود شده باشد، رمز خودکار را دریافت نمی‌کند و باید حدس بزند. حق حدس باقی است؛ با حدس نادرست، محافظ همچنان هدف بمب است. اعلام نقشِ این حالت و اثر نجات‌های دیگر، جدا از مثال صریح فداکاری باقی می‌مانند.',
      'When an unblocked Bodyguard is the bomb target, the moderator privately gives it the code during the midday wake so it can choose that number.\nA blocked Bodyguard receives no automatic code and must guess. The guess remains available; a wrong guess leaves it as the bomb target. Role disclosure in this branch and other rescue interactions remain separate from the explicit substitution example.',
    ),
    section(
      'endings-and-handshake',
      'پایان‌های همین درس',
      'Endings taught in this lesson',
      'شهر برای برد باید مافیا و زودیاک را خارج کند. مدرس، برد عادی مافیا را پس از خروج زودیاک و برابری با شهر بیان می‌کند؛ تا وقتی زودیاک مانده، شمار بالای مافیا به‌تنهایی پایان خودکار نیست. مثال صریح سه مافیا و یک زودیاک نیز هنوز ادامه دارد.\nزودیاک با رسیدن به دو نفر پایانیِ روز می‌برد، چه نفر دیگر شهر باشد چه مافیا. در سه‌نفره، دو نفر پایانیِ این روایت، دستِ متقابل می‌دهند: هر جفتِ شامل زودیاک، او را برنده می‌کند؛ جفت شهر و مافیا، مافیا را برنده می‌کند؛ دو مافیا و زودیاک نیز به سه‌نفره می‌روند و دست متقابل دو مافیا برد مافیا است. زمان سنجش برد میان تمام اثرهای هم‌زمان هنوز مشخص نیست.',
      'Town must remove Mafia and Zodiac to win. The instructor describes ordinary Mafia victory after Zodiac exits and Mafia reaches parity with Town; a high Mafia count alone does not automatically end play while Zodiac remains. The stated three-Mafia/one-Zodiac case also continues.\nZodiac wins on reaching the final two in the day, whether the other player is Town or Mafia. In the three-player ending, the mutual handshake selects this lesson’s final pair: a pair containing Zodiac wins for Zodiac; a Town/Mafia pair wins for Mafia. Two Mafia plus Zodiac also proceed to the handshake, where the Mafia pair wins. Victory checks between every simultaneous effect remain unspecified.',
    ),
    section(
      'worked-examples',
      'چند مثال با فرض‌های روشن',
      'Worked cases with explicit assumptions',
      'دو شلیک عادیِ شب، زودیاک را حذف نمی‌کنند. نجات پزشک روی مافیای هدفِ حرفه‌ای می‌تواند هر دو بازیکن را در بازی نگه دارد؛ نجات روی خود حرفه‌ای، جریمه شلیک به شهروند را لغو نمی‌کند.\nتفنگ جنگیِ شلیک‌شده در بلاک، مشقی اعلام می‌شود و می‌سوزد. محافظِ مسدودشده برای بمب خودش رمز نمی‌گیرد، ولی حدس می‌زند. فداکاریِ ناموفق محافظ، او را با اعلام نقش خارج می‌کند. دو عضو زنده گروه اوشن پس از مرگ او همچنان مشورت می‌کنند. حالت دو مافیا و زودیاک، در همین روایت به دست متقابل می‌رسد.',
      'Two ordinary night shots do not eliminate Zodiac. Doctor saving Professional’s Mafia target can leave both players in play; saving Professional itself does not cancel the Town-shot penalty.\nA live gun fired during a block is announced as practice and burns. Blocked Bodyguard receives no code for its own bomb but still guesses. Failed substitution removes Bodyguard with role disclosure. Ocean’s two surviving contacts still meet after its death. This lesson’s two-Mafia/Zodiac ending proceeds to a mutual handshake.',
    ),
    section(
      'moderator-checkpoints',
      'چه چیزهایی را پیش از بازی روشن کنید؟',
      'Confirm the missing procedures before a full session',
      'برای یک میز کامل، ابتدا نسخه و ترکیب را مشخص کنید، سپس نصاب‌ها و حقوق رأی، سیاست تفنگ استفاده‌نشده، مصرف توانایی در شکست یا مرگ هدف و ترتیب حل اثرها را جدا ثبت کنید. عددهای روشن همین درس، مثل سه تفنگ یا دو فرصت اوشن، دوباره مجهول محسوب نمی‌شوند.\nدر طول بازی، شلیک تیم، بلاک، بمب و رمز، نجات، دعوت اوشن و نوع تفنگ را جدا نگه دارید. ترتیب توضیح نقش‌ها در ویدیو، ترتیب کامل بیداری یا حل خودکار نیست. برای داوریِ برخوردی که هنوز قاعده ندارد، از مثالِ تک‌اثر نتیجه عمومی نسازید.',
      'A full table still needs its edition and deck, ballot thresholds and rights, unused-gun policy, failed/dead-target charges and effect order recorded separately. Explicit counts such as three guns and two Ocean opportunities are already answered within this lesson.\nKeep the team shot, block, bomb/code, save, Ocean invitation and gun type separate in moderation. The video’s explanation order is not a complete wake or automatic-resolution order. A single-effect example does not settle an undeclared collision.',
    ),
    section(
      'remaining-scope',
      'مرز نسخه‌ها و قواعد باز',
      'Edition boundaries and remaining rules',
      'این درس شماره فصل و هم‌ارزی با اصلاحیه مافیا پرشین، راهنماهای Farid یا گرگینه و همه فصل‌های برنامه را ثابت نمی‌کند. نسخه‌هایی که درباره تفنگ یا پایان بازی فرق دارند باید جدا بمانند.\nترکیب کامل، رأی عادی و تساوی، مهلت و بازگشت تفنگ، دو شلیک به یک نجات، همه هدف‌ها و هزینه‌های ناموفق، مرگ پیش از تشکیل گروه، برخورد نجات با واکنش محافظ، نبود بازمانده و جدول جامع تقدم و سنجش برد هنوز کامل نیستند. رونوشت خودکار هم جای بررسی مستقل صوت، تصویر و کارت‌ها را نمی‌گیرد. این مرجع سطح پشتیبانی سناریو یا وضعیت پرسش‌های تاریخی را تغییر نمی‌دهد.',
      'This lesson does not establish a numbered season or equivalence with the Mafia Persian amendment, Farid, Gorgine or every program season. Editions with different gun or ending policies stay separate.\nThe full deck, ordinary voting and ties, gun deadline/returns, double-hit saves, all target and failed-use policies, death before group formation, rescue of the Bodyguard reaction, zero-survivor cases and complete priority/victory checkpoints remain incomplete. Automatic transcript text also leaves independent audio, visual and card review outstanding. This reference changes no scenario support level or historical question state.',
    ),
  ],
};

export const zodiacSourceReferenceEntry = {
  id: 'zodiac-source-reference',
  scenarioId: 'fa_zodiac',
  version: 'sources-2026-12-31-reference-1',
  support: 'source-reference',
  scope: {
    fa: 'مرجع نقش‌ها، بمب و خواب نیمروزی، تفنگ، اوشن و پایان‌های مشخص در درس شرلوک، با مرز روشن نسخه‌ها.',
    en: 'Reference for roles, bomb and midday procedure, guns, Ocean and stated endings in the Sherlock lesson, with explicit edition limits.',
  },
  examples: zodiacSourceReferenceExamples,
  sourcePins: [
    {
      sourceId: 'ZREF-01',
      sha256: '2be8384c48004b1b8e382aef22b1946be40e98a0a8380051f001e370eaffb83a',
      bytes: 36823,
    },
  ],
  sources: zodiacSourceReferenceSources,
  guide: zodiacSourceReferenceGuide,
} as const;
