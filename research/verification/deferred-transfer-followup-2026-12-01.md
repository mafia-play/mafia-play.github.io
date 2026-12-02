# Deferred effects and weapon or ability transfer follow-up

Access date: 2026-12-01. This memo supplements the two frozen question bundles and the One Night follow-up. It changes no question, identifier, research status, baseline or support level. Fresh source reading, a reread of an earlier source, model-generated text and identity-only leads are recorded separately.

## DTF-01: Secret Army publisher-media written guide

Source: [Filimoshot's Secret Army guide](https://www.filimo.com/shot/9590/آموزش-ارتش-سری), by Ali Naimi. Separate date elements show publication on 2023-02-13 and update on 2026-07-27. This is an editorial guide from the publisher's media outlet, not a numbered rulebook or signed designer erratum. The page does not identify which sentences changed on the update date.

Fresh scope read: main body from role introductions through the game-end paragraph, before comments, especially customers, the conversation room, emergency state and Reinhardt. The direct request returned HTTP 200. The article connects a customer's membership with buying a weapon. It allows two room opportunities per round, then says to wait until the following day. Its Reinhardt description covers an ally leaving, guessing a customer and that customer joining the Gestapo. Its voting section gives half plus one and no exit on a tie.

Relevant questions: 123 to 126, especially `EXT-Q-SECRET-04` and `EXT-Q-SECRET-05`. The text does not settle whether a guess is spent on a departing target, the atomic moment of trade confirmation or shooting entitlement after two shots. Its Reinhardt description differs from the pocket-product guide's role-guess-and-eliminate description. The new source does not resolve that conflict by allowing an arbitrary rule choice. Reader questions below the article are not designer answers.

## DTF-02: official video found, ASR text not established as reliable

Source: [Secret Army infographic tutorial](https://www.aparat.com/v/ZRUI0), on Aparat's `filimo` channel and embedded in DTF-01. Public player metadata showed the Filimo channel, official badge, a duration of 240 seconds and publication `2023-03-04T22:41:26+03:30`. The public MP4, offered for download by the player, was retrieved without login with HTTP 200. File duration is 240.373 seconds.

Media, raw text and research scripts were kept outside Git. The runtime and `Systran/faster-whisper-small` and `Systran/faster-whisper-large-v3` models already existed locally. Audio processing ran only on the local CPU with model networking disabled. No model/package was downloaded and no transcript-service API was used.

Actual review scope: the small model's 56 generated segments from 00:00 through 03:41.68 were read. Frames at 00:10, 01:00, 02:30 and 03:30 were inspected only for source identity and appearance; they do not confirm speech about transfer. Two clips, 01:59 to 02:27 and 03:20 to 03:45, were reprocessed with the local large model. The small model generated speech about weapons and factions, while the large model detected only music in the same clips. No independent human listening check was completed.

That inconsistency remains unresolved. The small model's text, including apparent references to moderator-supplied weapons or an end result, is not definitive rule evidence. No weapon count, usage, ownership, win, threshold or closed answer is derived from it. Possible relevance to questions 123 to 126 identifies only a future review path.

Artifact identifiers:

- Media SHA-256: `4a12cf64639db21c7947974b53c3fbf7d1a5c5821d95e269594d4fa91c2f5924`
- Small-model output SHA-256: `e4a610990c2f1825963ff899061f2b322e00af3e64f9da1d5307e979dbc89f64`
- Large-model two-clip reprocessing SHA-256: `f2ff2af20f5c7a17d1bcc8d77a3845f949c3a84bafc048b9c9e1688462182da4`

Another primary source, [Filimoshot message 7208](https://t.me/filimoshot/7208), published `2023-03-05T10:49:41Z`, announces a 3:47 tutorial. The announcement and its link were read; the public and embedded views did not provide a video file. It is not assumed to be the four-minute ZRUI0 clip, and its video content was not read.

## DTF-03: fresh scope for the Zodiac Bomber tutorial

Source: [Zodiac Bomber role explanation](https://www.youtube.com/watch?v=zuDdC0diFXE), channel `@khaales`, Mohammadreza Moazzenzadeh. The coordinating reviewer used the in-app browser to read the title, channel, date 2023-08-07, duration 8:36, expanded description and the specific comments below. Playback was at 00:08. No full viewing or spoken transcript reading is claimed. Caption retrieval failed and produced no transcript file or hash.

The written description explains only four wires with one safe wire. It does not settle bomb consumption after the target dies or the guardian ruling. A question about the target dying that night appeared in [this comment](https://www.youtube.com/watch?v=zuDdC0diFXE&lc=UgycmdvJBf5iD-mKZY94AaABAg); guardian refusal or public disclosure appeared in [this comment](https://www.youtube.com/watch?v=zuDdC0diFXE&lc=Ugyi1buqaQkhtRlpP0B4AaABAg). No instructor reply was visible in the inspected view. A reader's question is not a rule, and no visible reply in that view does not establish absence everywhere.

Relevant questions: 33 (`CORE-Q014`) and part of 35 (`CORE-Q017`). Teaching attribution is not treated as scenario-designer attribution. This video does not replace the guardian lesson `QgbyLEae8z4` or the Sherlock Mafia Zodiac lesson `I2jU1ArttzQ` in the earlier bundle.

## DTF-04: official role-transfer source limits

The [current Legendary Hannibal page](https://mafialegendary.com/scenarios/هانیبال) was read for its public ten-player and twelve-player rosters, role names and note that full ability descriptions were not yet ready. The direct request returned HTTP 200. Elite Sniper appears as Ranger, but the page gives no delay rule or Fan usage-transfer rule. Relevant questions: 110 (`EXT-Q-HANNI-04`) and 114 (`EXT-Q-HANNI-08`). A roster is neither a tutorial nor a resource-transfer table.

The first four body paragraphs before comments were read in [Filmnet's official Sherlock announcement](https://filmnet.ir/news/شرلوک-هولمز-به-پدرخوانده-آمد/), dated 2024-01-30. It reports season-three preproduction and an independent Sherlock role, but does not explain ability transfer, armor, usage or private information. Relevant questions: 63 (`CORE-Q047`) and edition-attribution limits for 64 to 66 (`CORE-Q048`, `CORE-Q049`, `CORE-Q050`). A preproduction announcement is not the final rule set for every season.

## DTF-05: limited product reread and video leads

The [Secret Army pocket-product description](https://jazireyebazi.com/product/secret-army/) is the earlier `SECRET-POCKET` source. Fresh reading in this pass covered Kessler, plain Gestapo, Curtis and the two rescue agents. These paragraphs describe arming customers with moderator-supplied weapons. They do not explicitly state a decrement to the donor's personal weapon, storage capacity or rollback of a failed trade. This retailer product guide is not assumed to be the television show's designer rulebook, and it does not definitively corroborate DTF-02's inconsistent ASR.

The following leads were identified in public platform search. Only title, channel and duration were checked. Attempts to retrieve their text failed or met service limits and were not repeated. Neither content nor official scenario authority is inferred from a title:

- [Dreadful Octopus, Mafibaaz, 9:09](https://www.youtube.com/watch?v=8kGchFRPxos), related to question 134 (`EXT-Q-OCTO-05`); designer attribution is unverified.
- [Sherlock tutorial, AS MAFIA, 15:17](https://www.youtube.com/watch?v=P4P9IqKTJcg), related to questions 64 to 66; an independent instructor, with no accessible transcript.
- [Godfather 3 tutorial, Mafia Ba Sherlock, 17:39](https://www.youtube.com/watch?v=MK30TgIKhe0), related to the same questions; its title alone establishes neither creator attribution nor a complete answer.

## Related original questions

The following wording and IDs are quoted exactly from the frozen bundles. No status changes. The table records this follow-up's relevance only; where there is no new evidence, earlier rules are not claimed to have been freshly verified.

| Original number | Stable ID       | Original question text, quoted unchanged                                                                                                                             |
| --------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 31              | CORE-Q012       | تفنگ جنگی استفاده‌نشده می‌سوزد، برمی‌گردد یا دارنده را حذف می‌کند؟ مهلت دقیق و اثر مرگ دارنده همان شب چیست؟                                                          |
| 33              | CORE-Q014       | اگر هدف بمب همان شب حذف شود، بمب مصرف می‌شود؟ اگر محافظ مسدود و خودش هدف بمب باشد چه می‌شود؟ حدس اشتباه کد چه خروجی و چه تقدم با رای ایجاد می‌کند؟                   |
| 35              | CORE-Q017       | بلاک، شلیک، حفاظت، بمب، گروه اوشن و مرگ‌های هم‌زمان با چه ترتیبی حل می‌شوند؟ برد در کدام مرحله بررسی می‌شود؟                                                         |
| 63              | CORE-Q047       | در فصل شرلوک، ترکیب دقیق و قواعد مشترک کدام نسخه را مبنا قرار دهیم؟                                                                                                  |
| 64              | CORE-Q048       | وقتی شرلوک ابتدای شب عمل می‌کند، بلاک ماتادور، دستبند و حس ششم پدرخوانده کدام وضعیت نقش را می‌بینند؟                                                                 |
| 65              | CORE-Q049       | آیا همه توانایی‌های مصرف‌شده، هدف قبلی، محدودیت تکرار، آثار کارت، جلیقه، اطلاعات خصوصی و تعهد برد همراه نقش منتقل می‌شوند؟                                           |
| 66              | CORE-Q050       | اگر شرلوک ساول را با فرصت مصرف‌شده بگیرد یا هدف همان شب جذب/احیا شود، نتیجه نقش و تیم چیست؟                                                                          |
| 97              | EXT-Q-MY12-07   | اگر اسنایپر اولین تیر را اشتباه بزند، همان شب حذف می‌شود یا شب بعد؟ نجات هدف یا برخورد با بادیگارد چه اثری بر تیر دوم دارد؟                                          |
| 103             | EXT-Q-SHAH-04   | اگر هدف سایه رستم یا خود رستم پیش از شب تایید حذف شود، فرصت رستم مصرف می‌شود؟ می‌تواند منصرف شود یا هدف دیگری انتخاب کند؟                                            |
| 104             | EXT-Q-SHAH-05   | آرش می‌تواند کمان را به خود بدهد؟ مهلت استفاده و برگشت کمان در مرگ گیرنده چیست؟                                                                                      |
| 110             | EXT-Q-HANNI-04  | اگر هانیبال برای پیشنهاد ریاست، خودش، سایه یا طرفدار را انتخاب کند، چه می‌شود؟ طرفدار نقش تازه را با فرصت‌های باقی‌مانده می‌گیرد یا توانایی‌هایش از نو فرصت می‌شوند؟ |
| 114             | EXT-Q-HANNI-08  | تیر شب اول اسنایپر الیت چرا تا روز سوم تاخیر دارد و در فاصله آن، تغییر نقش یا مرگ هدف چه می‌کند؟                                                                     |
| 123             | EXT-Q-SECRET-02 | استثنای آخرین فرد مسلح، بر باخت ناشی از تیر دوم خلبان و برابری تیم‌ها چه اولویتی دارد؟ خلبان جزو تعداد تیم نجات حساب می‌شود؟                                         |
| 124             | EXT-Q-SECRET-03 | با کم شدن بازیکنان، نصاب اضطراری نصف زنده‌هاست یا همیشه پنج رای؟ مشتری بی‌تیم در تعداد مبنای رای حساب می‌شود؟                                                        |
| 125             | EXT-Q-SECRET-04 | در هر دور چند اتاق و تیر مجاز است و دور پس از دومین شلیک چگونه ادامه پیدا می‌کند؟                                                                                    |
| 126             | EXT-Q-SECRET-05 | هدف درست راینهارت اگر همان دور با رای خارج شود، توانایی مصرف می‌شود؟ تیم مشتری از لحظه تایید معامله تغییر می‌کند؟                                                    |
| 134             | EXT-Q-OCTO-05   | روز انتخاب در سه‌روز تاخیر قاتل حساب می‌شود؟ هدف فوت‌شده یا محافظت‌شده فهرست سندیکا، نوبت بعدی را چگونه تغییر می‌دهد؟                                                |
| 138             | EXT-Q-EL-02     | پنج کارت خروج دقیقا چه نام، هدف، مدت و استثنایی دارند و چه حذف‌هایی کارت می‌گیرند؟                                                                                   |
| 141             | EXT-Q-EL-05     | خرید بلانکو با پوشش چاپلین یا تعویض نقش کارت در یک شب چگونه حل می‌شود؟ آیا خرید جای تیر است؟                                                                         |
| 143             | EXT-Q-EL-07     | حدنصاب دفاع/خروج، تساوی، مهلت تفنگ مورنو و شلیک در دفاع چگونه‌اند؟                                                                                                   |

Main gaps remain: bomb consumption on an eliminated target; the timing and cancellation of deferred Sniper and Professional Killer death; death of the actor or target of Rostam's shadow; bow self-gifting, deadline and return; transfer of spent resources through Fan, Sherlock or Mirror; and the valid trade moment when exit or conversion overlaps it. This memo does not justify filling those gaps with one general rule. The bounded fresh searches found no primary rulebook pinned to the same edition that settles those interactions.

Checks recorded for the original memo: each row's ID and wording matched the then-current JSON files; hashes of five frozen files were unchanged before and after creating it. Raw media/text, models, new dependencies, player data, credentials and contacts were not added to the repository. No question was closed from the inconsistent ASR.
