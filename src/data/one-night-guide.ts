import type { RuleSource, ScenarioGuideV1 } from '../domain/types';

export const oneNightStarterSources: readonly RuleSource[] = [
  {
    id: 'ONUW-S02',
    title: 'Bezier Games: One Night Ultimate Werewolf base role rulebook',
    url: 'https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_rules-updated_for_BGG.pdf?337=',
    locator: 'Pages 2-6; Werewolf, Seer, Robber, Troublemaker, Villager and night wake order',
    accessedAt: '2026-12-02T18:22:56.000Z',
  },
  {
    id: 'ONUW-S03',
    title: 'Bezier Games: One Night Ultimate Werewolf Getting Started Guide',
    url: 'https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_Getting_Started_for_BGG.pdf?v=1687188092',
    locator: 'Pages 1-4; first game setup, night, day, game end and announcer tips',
    accessedAt: '2026-12-02T18:22:56.000Z',
  },
  {
    id: 'ONUW-S04',
    title: 'Bezier Games: One Night Ultimate Werewolf narration',
    url: 'https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_Online_Narration.pdf?v=1665571388',
    locator: 'Page 1 basic five-player sequence; pages 2-3 starter-role actions and Lone Wolf option',
    accessedAt: '2026-12-02T18:22:56.000Z',
  },
];

export const oneNightStarterGuide: ScenarioGuideV1 = {
  version: 1,
  title: {
    fa: 'گرگینه یک‌شب: راهنمای ترکیب‌های شروع ناشر',
    en: 'One Night Ultimate Werewolf: starter decks',
  },
  sections: [
    {
      id: 'scope',
      title: { fa: 'دامنه این راهنما', en: 'Choose this rules profile' },
      body: {
        fa: 'این راهنمای مستقل برای ترکیب‌های شروع ۳، ۴ و ۵ نفره نسخه انگلیسی پایه Bezier Games است. بازی فقط یک شب و یک روز دارد. دستیار، دباغ، همزاد، مست، شکارچی، بنا، بی‌خواب و بسته‌های الحاقی در این ترکیب‌ها نیستند. افزودن آن‌ها به قواعد دیگری نیاز دارد. متن، تصویر کارت و گویندگی ناشر در این راهنما بازنشر نشده است.',
        en: 'This original guide covers the Bezier Games English base starter decks for 3, 4 or 5 players. Each game has one night and one day. Minion, Tanner, Doppelganger, Drunk, Hunter, Mason, Insomniac and expansion roles are outside these decks. Adding them needs further rules. Publisher card art, rulebook text and narration are not reproduced here.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03'],
    },
    {
      id: 'decks',
      title: { fa: 'کارت‌های لازم', en: 'Build the deck' },
      body: {
        fa: 'برای ۳ نفر: ۲ گرگینه، ۱ پیشگو، ۱ سارق، ۱ آشوبگر و ۱ روستایی، جمعا ۶ کارت. برای ۴ نفر همین ترکیب با ۲ روستایی، جمعا ۷ کارت. برای ۵ نفر همین ترکیب با ۳ روستایی، جمعا ۸ کارت. در هر ترکیب تعداد کارت‌ها سه تا بیشتر از بازیکنان است. همه نقش‌های انتخاب‌شده و تعدادشان را پیش از تقسیم به گروه بگو؛ نشان‌های نقش می‌توانند این فهرست عمومی را نشان دهند.',
        en: 'For 3 players use 2 Werewolves, 1 Seer, 1 Robber, 1 Troublemaker and 1 Villager: 6 cards. For 4 players use the same deck with 2 Villagers: 7 cards. For 5 players use 3 Villagers: 8 cards. Every deck has exactly three more cards than players. Tell everyone which roles and how many copies are included before dealing; matching role tokens can display this public inventory.',
      },
      ruleRefs: ['ONUW-S03'],
    },
    {
      id: 'deal',
      title: { fa: 'چیدمان و تقسیم', en: 'Deal and look privately' },
      body: {
        fa: 'کارت‌های همین ترکیب را بر بزن. به هر بازیکن یک کارت پوشیده بده و سه کارت باقی‌مانده را جداگانه و پوشیده در مرکز بگذار. هر نفر فقط کارت آغازین خودش را ببیند، به خاطر بسپارد و پوشیده مقابل خود بگذارد. همه باید بتوانند به کارت‌ها برسند. کارت‌های مرکز بازیکن نیستند، رای نمی‌دهند و برنده شخصی ندارند.',
        en: 'Shuffle only the selected deck. Deal one face-down card to each player and put the remaining three cards face down in separate center positions. Each player privately checks and remembers their starting card, then returns it face down in front of them. Keep all cards within reach. Center cards are separate card positions, not players, voters or individual winners.',
      },
      ruleRefs: ['ONUW-S03'],
    },
    {
      id: 'teams',
      title: { fa: 'هدف و تیم‌ها', en: 'Know the teams and objective' },
      body: {
        fa: 'گرگینه عضو تیم گرگینه است. پیشگو، سارق، آشوبگر و روستایی عضو تیم روستا هستند. روستایی توانایی شب ندارد. هدف روستا شناسایی و کشتن دست‌کم یک گرگینه است؛ حالت نبود گرگینه میان بازیکنان قاعده جدا دارد. تعویض کارت می‌تواند تیم نهایی را عوض کند؛ تیم آغازین تضمین نمی‌کند در پایان با همان تیم برنده شوی.',
        en: 'Werewolf belongs to the werewolf team. Seer, Robber, Troublemaker and Villager belong to the village team. Villager has no night action. The village aims to identify and kill at least one Werewolf; having no Werewolf among the players has a separate outcome rule. A card swap can change the final team, so the starting team does not determine the winner.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03'],
    },
    {
      id: 'night-order',
      title: { fa: 'آغاز شب و ترتیب بیداری', en: 'Run the night in order' },
      body: {
        fa: 'یکی از بازیکنان می‌تواند گوینده باشد و خودش هم بازی کند؛ گرداننده بیرون از بازی الزامی نیست. همه چشم‌ها را می‌بندند. ترتیب این ترکیب: گرگینه‌ها، پیشگو، سارق، آشوبگر، سپس بیداری همه. هر نقش را صدا بزن، حتی اگر کارت آن در مرکز باشد. فقط صاحب نقش آغازین در نوبت همان نقش عمل می‌کند؛ با گرفتن کارت تازه نوبت یا عمل اضافه نمی‌گیرد. بین نوبت‌ها چشم همه بسته باشد. افراد غیرفعال حرکت، اشاره یا ارتباطی نداشته باشند.',
        en: 'A player can announce the steps and still play; an outside moderator is not required. Everyone closes their eyes. For these decks call Werewolves, Seer, Robber and Troublemaker, then wake everyone. Call each included role even when its card is in the center. Follow the starting role for the night turn; receiving another card does not grant an extra turn or action. Close eyes between calls. Inactive players must not move, signal or communicate.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03', 'ONUW-S04'],
    },
    {
      id: 'werewolves',
      title: { fa: 'گرگینه‌ها', en: 'Werewolves' },
      body: {
        fa: 'صاحبان کارت آغازین گرگینه با هم چشم باز می‌کنند و یکدیگر را می‌شناسند، سپس چشم می‌بندند. هیچ قربانی شب انتخاب نمی‌کنند. گزینه اختیاری گرگ تنها باید پیش از تقسیم مشخص شود: اگر فعال باشد و فقط یک گرگینه بیدار باشد، او می‌تواند یک کارت مرکز را خصوصی ببیند و پوشیده برگرداند. با دو گرگینه بیدار این دیدن مجاز نیست. دیدن کارت اختیاری است و تعویضی انجام نمی‌شود.',
        en: 'Starting Werewolves open their eyes together, identify one another, then close their eyes. They do not choose a night victim. Agree on the optional Lone Wolf rule before dealing: if enabled and only one Werewolf wakes, that player may privately inspect one center card and return it face down. Two waking Werewolves do not receive this peek. The peek is optional and moves no cards.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S04'],
    },
    {
      id: 'seer',
      title: { fa: 'پیشگو', en: 'Seer' },
      body: {
        fa: 'پیشگو می‌تواند یکی از این دو کار را انجام دهد: دیدن کارت یک بازیکن دیگر، یا دیدن دو کارت مرکز. هر دو گزینه را با هم انجام نمی‌دهد و کارتی را جابه‌جا نمی‌کند. کارت‌های دیده‌شده را در همان جای قبلی پوشیده برگرداند و چشم ببندد. انجام این دیدن اختیاری است. اطلاعات او مربوط به همین لحظه است و با تعویض‌های بعدی به‌روز نمی‌شود.',
        en: 'The Seer may inspect either one other player card or two center cards, not both choices. Do not swap any cards. Return inspected cards face down to their original positions and close eyes. The inspection is optional. What the Seer learned is true at that moment and does not update when later swaps occur.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S04'],
    },
    {
      id: 'robber',
      title: { fa: 'سارق', en: 'Robber' },
      body: {
        fa: 'سارق می‌تواند کارت خودش را با کارت یک بازیکن دیگر عوض کند و بعد فقط کارت تازه مقابل خودش را ببیند. کارت تازه را پوشیده بگذارد و چشم ببندد. در این عمل کارت مرکز هدف نیست. اگر از تعویض بگذرد، سارق و عضو روستا می‌ماند. بعد از تعویض، نقش و تیم کارت تازه را دارد، اما توانایی شب آن نقش را اجرا نمی‌کند. صاحب کارت سارقِ منتقل‌شده هم عمل اضافه نمی‌گیرد.',
        en: 'The Robber may exchange their own card with a card belonging to one other player, then inspect only the new card in front of them. Return it face down and close eyes. This action does not target a center card. Passing leaves the Robber on the village team. After swapping, the Robber has the role and team shown by the new card but does not perform its action. The recipient of the Robber card gets no extra action.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S04'],
    },
    {
      id: 'troublemaker',
      title: { fa: 'آشوبگر', en: 'Troublemaker' },
      body: {
        fa: 'آشوبگر می‌تواند کارت دو بازیکن دیگر را با هم عوض کند؛ خودش جزو آن دو نیست و کارت مرکز هم انتخاب نمی‌شود. هیچ‌یک از کارت‌های این تعویض را نمی‌بیند. می‌تواند از تعویض بگذرد. سپس چشم می‌بندد. دریافت‌کنندگان کارت‌ها از این تعویض مطلع نمی‌شوند و تا پایان بازی اجازه دیدن کارت نهایی خود را ندارند.',
        en: 'The Troublemaker may swap cards belonging to two other players. Neither target is the Troublemaker, and neither is a center position. Do not inspect either card. The action is optional. Close eyes afterward. Recipients are not privately told about the swap and cannot check their final cards before the game ends.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S04'],
    },
    {
      id: 'end-night',
      title: { fa: 'پایان شب', en: 'Finish the night' },
      body: {
        fa: 'پیش از بیداری، جای نهایی هر کارت را حفظ کن. راهنمای ناشر جابه‌جایی جزئی کارت در همان جای خودش با چشم بسته را برای پنهان ماندن آثار لمس پیشنهاد می‌کند؛ این کار تعویض کارت بین افراد نیست. گوینده سپس همه را بیدار می‌کند. از این لحظه تا پایان بازی هیچ‌کس کارت‌ها را نمی‌بیند. دیگر شبی در همین بازی وجود ندارد.',
        en: 'Keep every card at its final position. The publisher suggests slightly shifting cards within their own positions while eyes stay closed to hide handling clues; this is not an exchange between players. Then the announcer wakes everyone. Nobody inspects cards again until the game ends. This game has no second night.',
      },
      ruleRefs: ['ONUW-S03', 'ONUW-S04'],
    },
    {
      id: 'discussion',
      title: { fa: 'گفت‌وگوی روز', en: 'Discuss without showing cards' },
      body: {
        fa: 'گروه درباره هویت‌ها و اتفاقات شب گفت‌وگو می‌کند. ادعای خلاف نقش یا پنهان کردن اطلاعات مجاز است، اما کسی کارت خود را نشان نمی‌دهد. نقش فعلی همان کارت مقابل فرد است، حتی اگر خودش تصور دیگری داشته باشد. زمان گفت‌وگو را گروه تعیین می‌کند؛ پیشنهاد ناشر چند دقیقه و در صورت تمایل زمان‌سنج است. نوبت دفاع رسمی، سهمیه چالش یا زمان ثابت حرف زدن از این قواعد نتیجه نمی‌شود.',
        en: 'Discuss identities and night events. Players may bluff or withhold information, but must not show their cards. The current role is the card in front of a player even when they believe otherwise. The group chooses discussion time; the publisher suggests a few minutes and an optional timer. These rules do not add a formal defense round, challenge quota or fixed individual speaking time.',
      },
      ruleRefs: ['ONUW-S03'],
    },
    {
      id: 'vote',
      title: { fa: 'رای هم‌زمان', en: 'Vote together' },
      body: {
        fa: 'پس از گفت‌وگو، با شمارش مشترک همه هم‌زمان به یک بازیکن دیگر اشاره می‌کنند. رای به خود یا کارت مرکز مجاز نیست. در این ترکیب‌ها همه بازیکنان در همین یک رای شرکت دارند؛ رای ممتنع یا دور دوم به این قواعد اضافه نشده است. پیش از شمارش، همه رای‌ها را به‌عنوان یک مجموعه نهایی مشخص کن؛ نتیجه را از رای‌های ناقص زودتر اعلام نکن.',
        en: 'After discussion, use a shared countdown and have everyone point simultaneously to one other player. Do not vote for yourself or a center card. Every player votes in this one ballot; these decks do not add abstention or a second ballot. Establish the complete final set of votes before counting, rather than announcing an outcome from a partial ballot.',
      },
      ruleRefs: ['ONUW-S03'],
    },
    {
      id: 'tally',
      title: { fa: 'شمارش و تساوی', en: 'Count votes and ties' },
      body: {
        fa: 'اگر بیشترین تعداد رای دست‌کم دو باشد، همه کسانی که در همان بیشینه برابرند می‌میرند. تساوی به رای‌گیری دوباره تبدیل نمی‌شود. اگر هیچ‌کس بیش از یک رای نگیرد، هیچ‌کس نمی‌میرد. برای رسیدن به حالت بدون مرگ، گروه می‌تواند پیش از رای توافق کند هر نفر به نفر بعدی در یک جهت رای بدهد؛ این توافق جای رای واقعی هم‌زمان را نمی‌گیرد.',
        en: 'When the highest total is at least two, every player tied at that highest total dies. A tie does not trigger another ballot. If nobody receives more than one vote, nobody dies. To aim for no death, players may agree beforehand to vote for the next player around the table in one direction; that agreement does not replace the actual simultaneous vote.',
      },
      ruleRefs: ['ONUW-S03'],
    },
    {
      id: 'reveal',
      title: { fa: 'رو کردن و نقش نهایی', en: 'Reveal and use final roles' },
      body: {
        fa: 'ابتدا مجموعه مرگ‌های رای را کامل کن. کشته‌شدگان کارتشان را رو می‌کنند؛ پس از پایان بازی برای تعیین تیم‌های نهایی و بررسی نتیجه، کارت‌های باقی‌مانده هم قابل دیدن‌اند. برنده از کارت نهایی تعیین می‌شود، نه کارت آغازین یا ادعای روز. دانسته قدیمی پیشگو یا سارق دلیل قطعی نقش نهایی فرد نیست. در این ترکیب‌ها اثر مرگِ شکارچی یا برد شخصیِ دباغ وجود ندارد.',
        en: 'Determine the full set of vote deaths first. Killed players reveal their cards. After the game has ended, remaining cards can also be checked to establish final teams and review the result. Winners follow final cards, not starting cards or daytime claims. A past Seer or Robber observation does not prove a final role. These decks have no Hunter death effect or personal Tanner outcome.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03'],
    },
    {
      id: 'winners',
      title: { fa: 'شرط برد این ترکیب‌ها', en: 'Determine the winners' },
      body: {
        fa: 'اگر دست‌کم یک گرگینه نهایی میان بازیکنان باشد: با مرگ حداقل یک گرگینه، همه اعضای نهایی روستا برنده‌اند، حتی عضو روستایی که خودش هم مرده باشد؛ گرگینه‌ها بازنده‌اند. اگر هیچ گرگینه‌ای نمرده باشد، همه اعضای نهایی تیم گرگینه برنده‌اند و روستا می‌بازد. اگر هر دو گرگینه در مرکز باشند: با نبود هیچ مرگی، همه بازیکنان روستا برنده‌اند؛ با مرگ هر بازیکن، روستا می‌بازد و هیچ بازیکن گرگینه‌ای برای برد وجود ندارد. حالت آخر حاصل کنار هم گذاشتن دو شرط صریح ناشر است و مثال نقل‌شده از ناشر نیست.',
        en: 'If at least one final player is a Werewolf: killing any Werewolf makes every final village member win, including a village member who also died; the Werewolves lose. If no Werewolf dies, every final werewolf-team member wins and the village loses. If both Werewolves are in the center: no deaths makes all village players win; any player death makes the village lose, with no Werewolf player present to win. That last case follows from the two published conditions together, rather than a quoted publisher example.',
      },
      ruleRefs: ['ONUW-S03'],
    },
    {
      id: 'example-swaps',
      title: { fa: 'تمرین: اطلاعات قدیمی و دو تعویض', en: 'Practice: old information and two swaps' },
      body: {
        fa: 'مثال آموزشی ساخته‌شده برای ۵ نفر: آغاز A پیشگو، B سارق، C آشوبگر، D گرگینه، E روستایی؛ مرکز یک گرگینه و دو روستایی. A کارت گرگینه D را می‌بیند. B با D عوض می‌کند و گرگینه خود را می‌بیند. C کارت‌های A و B را عوض می‌کند. پایان: A گرگینه، B پیشگو، C آشوبگر، D سارق، E روستایی. اطلاعات A درباره D و دیدن B درباره خودش در زمان خود درست بود، ولی نقش نهایی را نشان نمی‌دهد. اگر A با بیشترین رای حداقل دو کشته شود، B و C و D و E برنده‌اند.',
        en: 'Original five-player practice case: start A Seer, B Robber, C Troublemaker, D Werewolf, E Villager; center one Werewolf and two Villagers. A sees D as Werewolf. B swaps with D and sees their new Werewolf. C swaps A and B. Final: A Werewolf, B Seer, C Troublemaker, D Robber, E Villager. The observations were accurate when made, but no longer identify final cards. If A dies with the highest vote total of at least two, B, C, D and E win.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03'],
    },
    {
      id: 'example-no-wolves',
      title: { fa: 'تمرین: هر دو گرگینه در مرکز', en: 'Practice: both Werewolves in the center' },
      body: {
        fa: 'مثال آموزشی ساخته‌شده برای ۳ نفر: A پیشگو، B سارق، C آشوبگر؛ مرکز دو گرگینه و یک روستایی. سارق و آشوبگر از عمل اختیاری می‌گذرند. اگر A به B، B به C و C به A رای بدهند، هر نفر یک رای دارد، کسی نمی‌میرد و هر سه برنده‌اند. اگر A و B به C و C به A رای بدهند، C با دو رای می‌میرد؛ هیچ گرگینه‌ای میان بازیکنان نیست و هیچ‌کدام از این سه بازیکن برنده نمی‌شوند.',
        en: 'Original three-player practice case: A Seer, B Robber, C Troublemaker; center both Werewolves and one Villager. Robber and Troublemaker pass. Votes A to B, B to C and C to A give everyone one vote: nobody dies and all three win. Instead, votes A and B to C, with C to A, kill C on two votes. With no Werewolf among the players, none of these three players wins.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03'],
    },
    {
      id: 'example-tie',
      title: { fa: 'تمرین: مرگ هم‌زمان در تساوی', en: 'Practice: a tied highest vote' },
      body: {
        fa: 'مثال آموزشی ساخته‌شده برای ۴ نفر: نقش‌های نهایی A گرگینه، B پیشگو، C سارق، D روستایی؛ مرکز گرگینه، آشوبگر و روستایی. رای‌ها A به B، B به A، C به A، D به B است. A و B هر دو دو رای دارند و هر دو می‌میرند. چون یک گرگینه مرده، همه اعضای نهایی روستا، یعنی B و C و D برنده‌اند؛ مرگ B برد تیمی او را از بین نمی‌برد.',
        en: 'Original four-player practice case: final roles A Werewolf, B Seer, C Robber, D Villager; center Werewolf, Troublemaker and Villager. Votes A to B, B to A, C to A and D to B give A and B two votes each. Both die. A Werewolf died, so final village members B, C and D all win. B dying does not remove that team win.',
      },
      ruleRefs: ['ONUW-S03'],
    },
    {
      id: 'choices',
      title: { fa: 'توافق‌های پیش از بازی', en: 'Agree on options before dealing' },
      body: {
        fa: 'پیش از تقسیم، تعداد بازیکنان و ترکیب دقیق، فعال یا غیرفعال بودن دیدن کارت مرکز برای گرگ تنها، گوینده و زمان گفت‌وگو را مشخص کنید. خود دیدن یا تعویض اختیاریِ نقش‌ها را صاحب نقش در نوبتش انتخاب می‌کند. قانون خانگی مثل رای به خود، ممتنع، دور دوم، شب دوم یا کارت اضافی را به نام همین ترکیب استاندارد ثبت نکنید.',
        en: 'Before dealing, agree on the exact player count and deck, whether the Lone Wolf peek is enabled, who announces and the discussion time. Each role holder chooses whether to use their optional inspection or swap on their turn. House rules such as self-voting, abstention, a second ballot, another night or extra cards need a separate custom profile.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03', 'ONUW-S04'],
    },
    {
      id: 'manual-use',
      title: { fa: 'اجرای دستی کنار برنامه', en: 'Use physical cards for this guide' },
      body: {
        fa: 'این صفحه راهنمای بازی با کارت فیزیکی است. تقسیم کارت، سه جایگاه مرکز، دیدن خصوصی، تعویض‌ها، رای هم‌زمان و محاسبه نتیجه را خود گروه انجام می‌دهد. راهنما به‌تنهایی سناریوی اجرایی در برنامه نمی‌سازد. کارت‌های مرکز را به‌جای بازیکن وارد نکنید و تغییر تیم را جای تعویض واقعی کارت فرض نکنید. برای خواندن این متن اینترنت لازم نیست؛ باز کردن پیوند منبع اینترنت می‌خواهد.',
        en: 'This is a guide for physical-card play. The group handles dealing, three center positions, private inspections, swaps, the simultaneous ballot and final outcomes. Reading the guide does not create an executable app scenario. Do not enter center cards as players or treat a team change as a card swap. This text works offline; opening source links needs internet.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03'],
    },
    {
      id: 'edition',
      title: { fa: 'نسخه و مرز منابع', en: 'Source and edition boundary' },
      body: {
        fa: 'طراحان بازی Ted Alspach و Akihisa Okui و ناشر این نسخه Bezier Games هستند. مبنای خلاصه فایل‌های انگلیسی پایه با اثرانگشت ثبت‌شده است، نه ادعای شماره چاپ رسمی. حق‌نشر ۲۰۲۳ فایل گویندگی تاریخ ویرایش قواعد برد را ثابت نمی‌کند. پاسخ‌های جداگانه درباره دستیار، دباغ و همزاد به این ترکیب‌های بدون آن نقش‌ها اضافه نشده‌اند. ترجمه فارسی و مثال‌ها نوشته مستقل پروژه‌اند، نه ترجمه رسمی ناشر یا آزمون اجرای خودکار.',
        en: 'The designers are Ted Alspach and Akihisa Okui; this edition is published by Bezier Games. The summary follows fingerprinted English base files without claiming an official printing number. The narration copyright of 2023 does not date an outcome-rule revision. Separate Minion, Tanner and Doppelganger rulings are not imported into these decks without those roles. The Persian wording and practice cases are original project writing, not an official translation or automated-rule test.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03', 'ONUW-S04'],
    },
    {
      id: 'next-game',
      title: { fa: 'شروع بازی بعدی', en: 'Start a fresh game' },
      body: {
        fa: 'پس از بررسی کارت‌ها و نتیجه، همین مجموعه کامل را دوباره جمع کنید، بر بزنید و از نو تقسیم کنید. نقش، دانسته و کارت نهایی بازی قبلی به بازی بعد منتقل نمی‌شود. برای افزودن نقش‌های دیگر به راهنمای کامل همان نقش و ترکیب مراجعه کنید؛ این صفحه فقط همین سه ترکیب شروع را پوشش می‌دهد.',
        en: 'After checking final cards and the result, collect the complete chosen deck, shuffle and deal again. Roles, observations and final cards from the previous game do not carry over. Consult the additional role rules before changing the deck; this guide covers only the three starter presets.',
      },
      ruleRefs: ['ONUW-S02', 'ONUW-S03'],
    },
  ],
};

export const oneNightStarterGuideEntry = {
  id: 'onuw-bezier-starter-guide',
  scenarioId: 'onuw_base_2015',
  candidateId: 'onuw-bezier-english-base-rulebook-3ed5be0765f5',
  version: 'publisher-files-starter-guide-1',
  support: 'manual-guide',
  playerCounts: [3, 4, 5],
  centerCards: 3,
  presets: [
    { players: 3, werewolf: 2, seer: 1, robber: 1, troublemaker: 1, villager: 1 },
    { players: 4, werewolf: 2, seer: 1, robber: 1, troublemaker: 1, villager: 2 },
    { players: 5, werewolf: 2, seer: 1, robber: 1, troublemaker: 1, villager: 3 },
  ],
  sources: oneNightStarterSources,
  sourcePins: [
    {
      sourceId: 'ONUW-S02',
      sha256: '3ed5be0765f50779139a4cec7dd765ded77a1d68cc6473c919375b9a067986a4',
    },
    {
      sourceId: 'ONUW-S03',
      sha256: '16b053afb9243aa15b2f1c59078acb6522983300f426648b11e982e63c7895ed',
    },
    {
      sourceId: 'ONUW-S04',
      sha256: '0f6f1037aba67581cb9d30afead6d6423e744c3e98b585109b017c78bbbd381b',
    },
  ],
  guide: oneNightStarterGuide,
} as const;
