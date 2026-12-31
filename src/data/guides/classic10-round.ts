/** An authored teaching sequence for the accepted manual table, not another ruleset. */
export const classic10Round = {
  id: 'classic10-first-round',
  scenarioKey: 'mafia-play-classic10@1.0.0',
  title: { fa: 'یک دور کلاسیک، قدم‌به‌قدم', en: 'Follow a Classic10 round' },
  scope: {
    fa: 'این یک مثال آموزشی برای کلاسیک ۱۰نفره مافیابازی، نسخه ۱.۰.۰ است. قواعد و بازی‌های ذخیره‌شده را تغییر نمی‌دهد. انتخاب‌های شب و رأی‌ها را گرداننده طبق راهنمای همین میز اجرا و ثبت می‌کند.',
    en: 'This teaching example uses Mafia Play Classic10 version 1.0.0. It changes no saved rules or games. The moderator applies this table’s guide and records the night choices and ballots.',
  },
  source: {
    title: { fa: 'قواعد تأییدشده همین میز', en: 'Accepted rules for this table' },
    url: 'https://github.com/mafia-play/mafia-play.github.io/blob/5d71013038c134f2de5df9ab9e506e268647b073/docs/classic10-table-rules.md',
  },
  steps: [
    {
      id: 'prepare',
      title: { fa: '۱. نقش‌ها را پیش از ساخت بازی تعیین کن', en: '1. Choose roles before creating the game' },
      body: {
        fa: 'ده بازیکن و یک گرداننده جدا داریم: یک دان، دو مافیای ساده، پزشک، کارآگاه و پنج شهروند ساده. در آماده‌سازی، ابتدا همین سناریو را انتخاب کن، ترکیب را بررسی کن و سپس نقش هر نفر را در گام تقسیم تعیین کن. توانایی به نقش او تعلق دارد؛ مثلاً با انتخاب پزشک، روش نجات همین نسخه را می‌گیرد.\nپس از ذخیره، کارت هر نفر را خصوصی نشان بده و قبل از تحویل دستگاه آن را ببند. شروع بازی جدا از ساختن آن است.',
        en: 'There are ten players and a separate moderator: one Don, two Mafia members, Doctor, Detective and five ordinary Town. In setup, choose this scenario, review the deck, then assign each player’s role in the dealing step. The role supplies its ability; choosing Doctor gives that player this version’s protection rules.\nAfter saving, show each card privately and hide it before passing the device. Start play separately from creating the game.',
      },
      ruleRefs: ['MPC10-01', 'MPC10-04', 'MPC10-05'],
    },
    {
      id: 'recognition',
      title: { fa: '۲. معارفه، سپس فقط شناسایی', en: '2. Introductions, then recognition only' },
      body: {
        fa: 'اول روز معارفه را اجرا کن. شب بعد فقط دان و دو مافیا همدیگر را می‌شناسند. تیر، نجات و استعلامی نداریم؛ کسی هم با این شب حذف نمی‌شود.\nپایان هر مرحله را ثبت و اعلان کن، سپس به روز عادی برو. هنوز هر ده بازیکن زنده‌اند.',
        en: 'Run the introduction day first. The following night only lets Don and the two Mafia recognize one another. There is no shot, protection or inquiry, and no one is eliminated.\nRecord and announce each completed phase, then move to the ordinary day. All ten players remain alive.',
      },
      ruleRefs: ['MPC10-02', 'MPC10-12'],
    },
    {
      id: 'defense',
      title: { fa: '۳. دو نفر وارد دفاع می‌شوند', en: '3. Two players enter defense' },
      body: {
        fa: 'در نخستین روز عادی، دو نامزد هر کدام چهار تأیید می‌گیرند. با ده زنده، چهار تأیید برای ورود کافی است. رأی به خود ممنوع است، ولی هر فرد می‌تواند چند نام را تأیید کند یا رأی ندهد.\nبعد از دفاع این دو نفر، رأی خروج را هم اجرا کن. پیش از رفتن به گام بعد، شمار رأی‌دهندگان مجاز را حساب کن: وقتی دقیقاً دو مدافع داریم، خود آن دو حق رأی خروج ندارند.',
        en: 'On the first ordinary day, two candidates each receive four endorsements. With ten alive, four is enough to enter defense. Self-votes are forbidden; each person may endorse several names or abstain.\nAfter both defenses, run the exit ballot too. Before continuing, count the eligible voters: when there are exactly two defenders, neither defender votes in the exit ballot.',
      },
      ruleRefs: ['MPC10-06', 'MPC10-07'],
    },
    {
      id: 'exit-ballot',
      title: { fa: '۴. این روز خروج ندارد', en: '4. No one leaves this day' },
      body: {
        fa: 'هشت نفر حق رأی دارند؛ نصفِ گرد به بالا، چهار رأی است. در این مثال، مدافع اول سه رأی خروج و مدافع دوم دو رأی می‌گیرد. هیچ‌کدام به چهار نرسیده‌اند، پس کسی خارج نمی‌شود. رأی ممتنع حدنصاب را پایین نمی‌آورد.\nرأی‌های هر نامزد و حضور مدافعان در دفاع را در یادداشت محرمانه ثبت کن. رأی تأییدی چندنفره را با رأی تک‌هدفه برنامه جایگزین نکن. پایان روز بدون خروج را ثبت و جدا اعلان کن، سپس شب فعال را شروع کن.',
        en: 'Eight people may vote. Half, rounded up, is four. In this example the first defender receives three exit votes and the second receives two. Neither reaches four, so neither leaves. Abstentions do not lower the threshold.\nKeep each candidate’s tally and defense appearance in the private note. The app’s single-target ballot does not replace a multiple-approval vote. Record the day as completed without an exit, announce it separately, then begin the active night.',
      },
      ruleRefs: ['MPC10-07', 'MPC10-08', 'MPC10-09', 'MPC10-12'],
    },
    {
      id: 'private-night',
      title: { fa: '۵. انتخاب‌های شب را خصوصی بگیر', en: '5. Collect the night choices privately' },
      body: {
        fa: 'هر ده نفر در آغاز شب زنده‌اند. دان، کارآگاه را برای تیر مشترک مافیا انتخاب می‌کند. پزشک یک شهروند دیگر را نجات می‌دهد؛ هدفش کارآگاه نیست و خودش هم نیست. کارآگاه برای نخستین بار دان را استعلام می‌کند.\nهنوز کسی را خارج نکن. همه انتخاب‌ها و مصرف‌ها را خصوصی ثبت کن و جواب استعلام را فقط به کارآگاه بده: نخستین استعلام دان منفی است. هدف تیر بودن، استعلام همین شب کارآگاه را لغو نمی‌کند. انتخاب پزشک هم یک نجات معتبر است؛ چون خودش را انتخاب نکرده، هر دو خودنجات او باقی‌اند.',
        en: 'All ten players are alive at night start. Don chooses Detective for the shared Mafia shot. Doctor protects another Town player, neither Detective nor self. Detective queries Don for the first time.\nDo not eliminate anyone yet. Record the choices and uses privately, and give only Detective the answer: Don’s first inquiry is negative. Being the shot target does not cancel Detective’s inquiry that night. Doctor’s choice is also valid; both self-saves remain because Doctor chose someone else.',
      },
      ruleRefs: ['MPC10-03', 'MPC10-04', 'MPC10-05', 'MPC10-12'],
    },
    {
      id: 'dawn',
      title: { fa: '۶. نتیجه را ثبت کن، بعد اعلان کن', en: '6. Record the result, then announce it' },
      body: {
        fa: 'پزشک هدف تیر را نجات نداده است؛ پس کارآگاه بعد از دریافت جواب خصوصی خارج می‌شود. نتیجه کامل شب را با داوری دستی ثبت کن: کارآگاه حذف شده و شب پایان یافته است. انتخاب‌ها و جواب منفی در یادداشت محرمانه بمانند.\nتا پیش از اعلان، نتیجه را برای نمایش عمومی منتشر نکن. در اعلان فقط خروج آن بازیکن و تیم شهر او را بگو، نه نقش کارآگاه یا جواب استعلام را. کشته شب وصیت دارد؛ زمان آن را پیش از تقسیم مشخص کرده بودید.',
        en: 'Doctor did not protect the shot target, so Detective is eliminated after receiving the private answer. Record the complete night result with a manual ruling: Detective is out and the night is resolved. Keep the choices and negative answer in the private note.\nPublish the result separately. Announce only that player’s exit and Town team, without naming Detective or sharing the inquiry answer. The night victim has a final speech, using the duration agreed before dealing.',
      },
      ruleRefs: ['MPC10-04', 'MPC10-05', 'MPC10-09', 'MPC10-11', 'MPC10-12'],
    },
    {
      id: 'next-day',
      title: { fa: '۷. با وضعیت درست به روز بعد برو', en: '7. Continue with the correct remaining state' },
      body: {
        fa: 'پس از پایان همه اثرهای شب، سه مافیا و شش شهر زنده‌اند. نه همه مافیا حذف شده‌اند و نه تعداد دو تیم برابر است؛ بازی ادامه دارد و بردی ثبت نمی‌شود. روز بعد با نه زنده، حد ورود به دفاع چهار است.\nکارآگاه در شب‌های بعد عمل تازه ندارد. پزشک هنوز دو انتخاب خود در کل بازی دارد. دان فقط در نخستین استعلام منفی بود. این مثال برای میز کلاسیک انتخابی است و قواعد سناریوهای دیگر را تعیین نمی‌کند.',
        en: 'After all night effects, three Mafia and six Town remain alive. Mafia are still present and the teams are not equal, so play continues without recording a winner. With nine alive next day, defense entry needs four endorsements.\nDetective cannot take new actions on later nights. Doctor still has both lifetime self-choices. Don was negative only on the first inquiry. This example belongs to the selected Classic table and does not set another scenario’s rules.',
      },
      ruleRefs: ['MPC10-04', 'MPC10-05', 'MPC10-06', 'MPC10-10'],
    },
  ],
} as const;
