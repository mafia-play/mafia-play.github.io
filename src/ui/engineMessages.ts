import type { EngineIssue, GameState, ScenarioDefinition } from '../domain/types';
import type { Language } from './preferences';

const messages: Record<string, [string, string]> = {
  WIN_CHECKPOINT_CAPABILITY_REQUIRED: [
    'این نسخه سناریو، ثبت زمان بررسی برد را اعلام نکرده است.',
    'This scenario version does not declare victory checkpoints.',
  ],
  WIN_CHECKPOINT_REQUIRED: [
    'زمان بررسی برد معتبر نیست یا منقضی شده است.',
    'The victory checkpoint is missing or has expired.',
  ],
  WIN_CHECKPOINT_MISMATCH: [
    'زمان بررسی برد تغییر کرده است. وضعیت کنونی را دوباره بررسی کن.',
    'The victory checkpoint changed. Review the current state again.',
  ],
  WIN_CHECKPOINT_REQUIRES_RULE_OUTCOME: [
    'زمان بررسی پس از مرحله یا حذف فقط برای نتیجه مبتنی بر قاعده است.',
    'An after-phase or after-elimination checkpoint requires a rule-based result.',
  ],
  WIN_CHECKPOINT_MANUAL_ID: [
    'درخواست دستی نباید شناسه زمان بررسی داشته باشد.',
    'A manual request cannot carry a checkpoint ID.',
  ],
  WIN_CHECKPOINT_PROOF: [
    'مدرک زمان بررسی برد با وضعیت بازی سازگار نیست.',
    'The victory checkpoint evidence does not match the game state.',
  ],
  EXPLICIT_PASS: [
    'بازیکن صریحا از این توانایی صرف‌نظر کرد؛ مصرفی ثبت نشد.',
    'The player explicitly passed this ability; no use was charged.',
  ],
  ABILITY_OWNERSHIP_REQUIRED: [
    'این نسخه مالکیت مستقل توانایی ندارد.',
    'This version does not use independent ability ownership.',
  ],
  ABILITY_OWNERSHIP_CAPABILITY_REQUIRED: [
    'این نسخه قرارداد انتقال توانایی را اعلام نکرده است.',
    'This version does not declare ability ownership and transfer.',
  ],
  ABILITY_TRANSFER_INTAKE_REQUIRED: [
    'انتقال را پیش از تصمیم‌های مرحله و رای‌گیری باز ثبت کن؛ مرحله حل‌شده باید به مرحله بعد برود.',
    'Record transfers before phase decisions or an open ballot; advance a resolved phase first.',
  ],
  ABILITY_GRANT_NOT_FOUND: [
    'حق استفاده انتخاب‌شده وجود ندارد.',
    'The selected ability grant does not exist.',
  ],
  ABILITY_GRANT_OWNER_MISMATCH: [
    'دارنده توانایی تغییر کرده است. مالکیت فعلی را بررسی کن.',
    'The ability owner changed. Review current ownership.',
  ],
  ABILITY_GRANT_REVOKED: [
    'این حق استفاده باطل شده و قابل اقدام یا انتقال نیست.',
    'This ability grant is revoked and cannot act or transfer.',
  ],
  ABILITY_OWNER_UNCHANGED: [
    'گیرنده توانایی باید بازیکن دیگری باشد.',
    'Choose a different player as the ability recipient.',
  ],
  ABILITY_ALREADY_OWNED: [
    'گیرنده همین توانایی را دارد؛ حتی توانایی مصرف‌شده، مالکیت فعال است.',
    'The recipient already owns this ability; an exhausted grant still has active ownership.',
  ],
  ABILITY_GRANT_LIMIT: [
    'تخصیص بیش از ۱۰۰۰ حق استفاده در یک بازی مجاز نیست.',
    'A game cannot allocate more than 1000 ability grants.',
  ],
  ABILITY_GRANT_PROOF: [
    'هویت، مالکیت یا مصرف حق استفاده با قرارداد سازگار نیست.',
    'Ability grant identity, ownership or resource binding does not match the contract.',
  ],
  EVENT_ABILITY_OWNERSHIP_COMMAND: [
    'رویداد تغییر مالکیت با فرمان ثبت‌شده سازگار نیست.',
    'The ownership event does not match its recorded command.',
  ],
  ITEM_CAPABILITY_REQUIRED: [
    'این نسخه قرارداد انتقال آیتم را اعلام نکرده است.',
    'This version does not declare item ownership and transfer.',
  ],
  ITEM_REGISTRY_REQUIRED: [
    'نوع آیتم باید در نسخه سناریوی بازی تعریف شده باشد.',
    'Item types must be defined in this game’s pinned scenario version.',
  ],
  ITEM_UNKNOWN: ['نوع آیتم در این نسخه وجود ندارد.', 'This item type is not defined in this version.'],
  ITEM_LOT_NOT_FOUND: ['ثبت موجودی انتخاب‌شده وجود ندارد.', 'The selected item lot does not exist.'],
  ITEM_OWNER_MISMATCH: [
    'دارنده موجودی تغییر کرده است. ثبت فعلی را بررسی کن.',
    'The item owner changed. Review the current entry.',
  ],
  ITEM_OWNER_UNCHANGED: ['گیرنده باید بازیکن دیگری باشد.', 'Choose a different player as the recipient.'],
  ITEM_NOT_HELD: [
    'این ثبت مصرف‌شده یا باطل‌شده و قابل تغییر نیست.',
    'This entry has been consumed or revoked and cannot be changed.',
  ],
  ITEM_QUANTITY: [
    'مقدار آیتم باید عدد صحیح مثبت در محدوده موجودی باشد.',
    'Item quantity must be a positive integer within the available amount.',
  ],
  ITEM_LOT_LIMIT: [
    'سقف ۱۰۰۰ ثبت موجودی، شامل مصرف‌شده و باطل‌شده، پر شده است.',
    'The 1000-lot limit includes consumed and revoked entries.',
  ],
  ITEM_PROOF: [
    'اطلاعات مقدار، مالکیت یا هویت موجودی با قرارداد سازگار نیست.',
    'Item quantity, ownership or identity does not match the contract.',
  ],
  DEFERRED_QUEUE_LIMIT: [
    'صف به سقف ۲۵۶ اثر رسیده است. اثرهای موجود را بررسی کن یا با دلیل لغو کن.',
    'The queue reached its 256-effect limit. Review existing effects or cancel them with a reason.',
  ],
  DEFERRED_ENTRY_INVALID: [
    'موعد یا ارجاع اثر معوق معتبر نیست. داده صف و نسخه سناریو را بررسی کن.',
    'A deferred effect has an invalid due phase or reference. Review the queue and scenario version.',
  ],
  DEFERRED_PROOF: [
    'مدرک ثبت یا اجرای اثر معوق با وضعیت بازی سازگار نیست.',
    'Deferred scheduling or execution evidence does not match the game state.',
  ],
  DEFERRED_CAPABILITY: [
    'این نسخه سناریو، قرارداد اثرهای معوق را اعلام نکرده است.',
    'This scenario version does not declare the deferred-effects capability.',
  ],
  DEFERRED_SOURCE_INELIGIBLE: [
    'شرایط عامل هنگام اجرا برقرار نبود؛ اثر از صف لغو شد.',
    'The source did not meet execution conditions; the queued effect was cancelled.',
  ],
  DEFERRED_TARGET_INELIGIBLE: [
    'شرایط هدف هنگام اجرا برقرار نبود؛ اثر نامعتبر ثبت شد.',
    'The target did not meet execution conditions; the effect was recorded as invalid.',
  ],
  DEFERRED_TARGET_FACT_UNAVAILABLE: [
    'دانسته مورد نیاز درباره هدف هنگام اجرا موجود نبود؛ مشاهده ساخته نشد.',
    'The required target fact was unavailable at execution; no observation was created.',
  ],
  DEFERRED_NOT_FOUND: [
    'یکی از اثرهای انتخابی دیگر در صف نیست. صف را دوباره بررسی کن.',
    'A selected effect is no longer pending. Review the queue again.',
  ],
  DEFERRED_DUPLICATE_ID: [
    'شناسه اثرهای انتخابی باید یکتا و فهرست آن خالی نباشد.',
    'Select a nonempty list of distinct deferred effect IDs.',
  ],
  DEFERRED_RESULT_LIMIT: [
    'نتیجه‌های اثر معوق این مرحله به سقف ۷۶۸ مورد رسیده‌اند.',
    'This phase reached its limit of 768 retained deferred results.',
  ],
  DEFERRED_SCHEDULED: [
    'اثر با گیرنده ثابت در صف زمان‌بندی شد.',
    'The effect was queued with a fixed recipient.',
  ],
  DEFERRED_CANCELLED: [
    'اثر با دلیل گرداننده از صف برداشته شد.',
    'The effect was removed from the queue with a moderator reason.',
  ],
  VOTING_POLICY_REQUIRED: [
    'برای این فرمان، قواعد رای‌گیری این مرحله لازم است.',
    'This command needs a voting policy for the current phase.',
  ],
  VOTING_ACTIONS_REQUIRE_SEPARATE_PHASES: [
    'توانایی‌ها و رای‌گیری را در دو مرحله جدا تعریف کن.',
    'Define abilities and voting in separate phases.',
  ],
  VOTE_COMPLETE: ['رای‌گیری این مرحله پایان یافته است.', 'Voting for this phase is complete.'],
  VOTE_ALREADY_OPEN: [
    'رای‌گیری باز است؛ ابتدا همین دور را ببند.',
    'Voting is already open. Close the current round first.',
  ],
  VOTE_STAGE_ORDER: [
    'مرحله بعد را طبق ترتیب همین نسخه باز کن.',
    'Open the next stage in this version’s defined order.',
  ],
  VOTE_ROUND_LIMIT: [
    'تعداد دورهای مجاز این رای‌گیری تمام شده است.',
    'This vote has reached its allowed round limit.',
  ],
  VOTE_CANDIDATE_INELIGIBLE: [
    'نامزدها را از بازیکنان واجد شرایط همین مرحله انتخاب کن.',
    'Choose candidates eligible for this stage.',
  ],
  VOTE_CANDIDATE_SOURCE: [
    'نامزدهای این مرحله باید از نتیجه مرحله قبل گرفته شوند.',
    'This stage must use candidates from the preceding result.',
  ],
  VOTE_NOT_OPEN: ['پیش از ثبت رای، رای‌گیری را باز کن.', 'Open voting before recording a ballot.'],
  VOTE_ALREADY_CLOSED: [
    'این دور بسته شده است؛ رای آن قابل تغییر نیست.',
    'This round is closed and its ballots cannot be edited.',
  ],
  VOTE_NOT_RECORDED: ['برای این بازیکن هنوز رایی ثبت نشده است.', 'This player has no recorded ballot.'],
  VOTE_INCOMPLETE: [
    'رای همه واجدان ثبت نشده است. رای‌های جاافتاده را پیش از بستن وارد کن.',
    'Some eligible voters have no ballot. Record the missing ballots before closing.',
  ],
  VOTE_MINIMUM_BALLOTS: [
    'تعداد برگه‌های ثبت‌شده به حداقل این مرحله نرسیده است.',
    'The recorded ballot count is below this stage’s minimum.',
  ],
  VOTE_VOTER_INELIGIBLE: [
    'این رای‌دهنده اکنون واجد شرایط نیست. رای ثبت‌شده او را بردار و دوباره بررسی کن.',
    'This voter is no longer eligible. Remove their recorded ballot and review again.',
  ],
  VOTE_TARGET_NOT_CANDIDATE: [
    'هدف یکی از رای‌ها نامزد معتبر این مرحله نیست. آن رای را اصلاح کن یا بردار.',
    'A ballot targets a player who is not a valid candidate. Edit or remove that ballot.',
  ],
  SELF_VOTE_FORBIDDEN: ['در این مرحله خودرای مجاز نیست.', 'Self-voting is not allowed in this stage.'],
  ABSTENTION_FORBIDDEN: ['در این مرحله امتناع از رای مجاز نیست.', 'Abstention is not allowed in this stage.'],
  VOTE_CLOSURE_REQUIRED: [
    'برای پایان این مرحله، رای‌گیری را با فرمان بستن کامل کن.',
    'Use Close and count voting to complete this phase.',
  ],
  GAME_NOT_FINISHED: [
    'اصلاح نتیجه فقط برای بازی پایان‌یافته مجاز است.',
    'Only a finished game can have its result corrected.',
  ],
  CORRECTION_REQUIRES_MANUAL_OUTCOME: [
    'نتیجه اصلاحی را با دلیل گرداننده ثبت کن.',
    'Record a corrected result with a moderator reason.',
  ],
  OUTCOME_UNCHANGED: ['نتیجه تازه با نتیجه فعلی یکسان است.', 'The new result matches the current result.'],
  EMPTY_NAME: ['نام خالی است.', 'A name is empty.'],
  SCHEMA_INVALID: [
    'ساختار داده با نسخه قرارداد سازگار نیست.',
    'The data does not match the contract schema.',
  ],
  DUPLICATE_ID: ['شناسه تکراری وجود دارد.', 'An identifier is duplicated.'],
  UNKNOWN_REFERENCE: [
    'یک ارجاع به نقش، تیم یا مرحله موجود نیست.',
    'A referenced role, team or phase is missing.',
  ],
  ROLE_COPY_LIMIT: [
    'تعداد این نقش خارج از محدودیت تعریف‌شده است.',
    'This role count is outside its defined limits.',
  ],
  ROLE_DEPENDENCY: [
    'این نقش به حضور نقش دیگری وابسته است.',
    'This role requires another role in the composition.',
  ],
  ROLE_CONFLICT: [
    'نقش‌های ناسازگار در یک ترکیب انتخاب شده‌اند.',
    'The composition contains incompatible roles.',
  ],
  ROLE_COPY_RANGE: ['حداقل تعداد نقش از حداکثر بیشتر است.', 'The minimum role count exceeds the maximum.'],
  TARGET_RANGE: ['بازه تعداد هدف سازگار نیست.', 'The target count range is inconsistent.'],
  PRESET_SIZE_MISMATCH: [
    'تعداد بازیکنان با ترکیب انتخابی یکسان نیست.',
    'The player count does not match the selected preset.',
  ],
  PRESET_COMPOSITION_MISMATCH: [
    'تعداد نقش‌ها با ترکیب استاندارد این نسخه یکسان نیست.',
    'The role counts differ from this version’s standard composition.',
  ],
  STANDARD_REQUIRES_PRESET: [
    'برای حالت استاندارد یک ترکیب مشخص انتخاب کن.',
    'Choose a defined composition for standard mode.',
  ],
  ALLOCATION_SIZE: ['هر بازیکن باید دقیقا یک کارت داشته باشد.', 'Every player must have exactly one card.'],
  ALLOCATION_REQUIRED: [
    'پیش از شروع، کارت تمام بازیکنان را تعیین کن.',
    'Assign every player a card before starting.',
  ],
  ROLE_DISCLOSURE_REQUIRED: [
    'اصلاح ثبت‌شده برای تقسیم نمایش‌داده‌شده است. پیش از نمایش کارت، از ویرایش عادی نقش‌ها استفاده کن.',
    'This correction applies to a revealed deal. Before a card is shown, use the ordinary allocation editor.',
  ],
  ALLOCATION_UNCHANGED: [
    'اصلاح باید نقش دست‌کم یک بازیکن را تغییر دهد.',
    'A correction must change at least one player’s assignment.',
  ],
  ALLOCATION_DECK_MISMATCH: [
    'اصلاح باید همان کارت‌ها و تعداد نقش‌های تقسیم فعلی را حفظ کند.',
    'Keep the same role cards and counts as the current deal.',
  ],
  SETUP_RESOURCES_USED: [
    'در این تقسیم، مصرف یا سابقه توانایی ثبت شده است. پیش از اصلاح، تاریخچه بازی را بررسی کن.',
    'This deal already has ability usage or history. Review the game history before correcting it.',
  ],
  SETUP_OWNERSHIP_CHANGED: [
    'مالکیت توانایی‌ها دیگر با تقسیم اولیه یکسان نیست. وضعیت بازی به بررسی نیاز دارد.',
    'Ability ownership no longer matches the starting deal. Review the game state.',
  ],
  EVENT_ALLOCATION_CORRECTION: [
    'رویداد اصلاح نقش‌ها با فرمان ثبت‌شده سازگار نیست.',
    'The allocation correction event does not match its command.',
  ],
  EVENT_ALLOCATION_CORRECTION_PROOF: [
    'سابقه تقسیم قبلی با اصلاح ثبت‌شده سازگار نیست.',
    'The previous allocation does not match the recorded correction.',
  ],
  SEAT_COUNT: [
    'تعداد صندلی‌ها با تعداد بازیکنان یکسان نیست.',
    'The seat count does not match the player count.',
  ],
  SETUP_LOCKED: [
    'بعد از افشای کارت یا شروع، قرعه این بازی قفل است.',
    'The deal is locked after disclosure or game start.',
  ],
  STALE_REVISION: [
    'وضعیت بازی تغییر کرده؛ آخرین نسخه را بررسی کن.',
    'The game changed. Review the latest state.',
  ],
  CLOCK_BEFORE_STATE: [
    'ساعت دستگاه از زمان آخرین ذخیره عقب‌تر است.',
    'The device clock is earlier than the last saved time.',
  ],
  GAME_NOT_ACTIVE: ['برای این اقدام بازی باید فعال باشد.', 'Resume the game before this action.'],
  GAME_NOT_RUNNING: ['این اقدام فقط در بازی در جریان مجاز است.', 'This action requires a running game.'],
  PHASE_NOT_COLLECTING: [
    'این مرحله دیگر انتخاب تازه نمی‌پذیرد.',
    'This phase is no longer collecting choices.',
  ],
  PHASE_NOT_RESOLVED: ['ابتدا نتیجه این مرحله را کامل کن.', 'Resolve this phase first.'],
  ANNOUNCEMENT_REQUIRED: [
    'پیش از انتقال، نتیجه باید به‌طور صریح اعلام شود.',
    'Explicitly announce the result before advancing.',
  ],
  TRANSITION_CONDITION: ['شرط رفتن به مرحله بعد برقرار نیست.', 'The transition condition is not satisfied.'],
  PHASE_ALREADY_DISCLOSED: [
    'نتیجه اعلام شده؛ از اصلاح ثبت‌شده استفاده کن.',
    'This result has been announced. Use a recorded correction.',
  ],
  DUPLICATE_INTENT: [
    'برای این توانایی قبلا انتخاب ثبت شده است.',
    'A choice is already recorded for this ability.',
  ],
  ACTOR_ABILITY: [
    'این توانایی متعلق به نقش فعلی بازیکن نیست.',
    'The player’s current role does not own this ability.',
  ],
  ABILITY_PHASE: ['این توانایی در این مرحله فعال نیست.', 'This ability is not available in this phase.'],
  ACTOR_CANNOT_ACT: [
    'بازیکن در این لحظه زنده یا دارای حق اکشن نیست.',
    'The player is not alive or lacks action rights at this step.',
  ],
  TARGET_COUNT: [
    'تعداد هدف‌ها با محدودیت توانایی سازگار نیست.',
    'The number of targets does not satisfy the ability.',
  ],
  DUPLICATE_TARGET: ['انتخاب تکراری یک هدف مجاز نیست.', 'A target cannot be selected twice.'],
  SELF_TARGET_FORBIDDEN: [
    'این توانایی اجازه انتخاب خود را نمی‌دهد.',
    'This ability cannot target its actor.',
  ],
  SELF_TARGET_REQUIRED: [
    'این توانایی فقط باید خود بازیکن را هدف بگیرد.',
    'This ability must target its actor.',
  ],
  TARGET_STATUS: [
    'وضعیت یا حق هدف‌پذیری بازیکن مجاز نیست.',
    'The target’s status or targeting rights are not eligible.',
  ],
  TARGET_TEAM: ['تیم فعلی هدف برای این توانایی مجاز نیست.', 'The target’s current team is not eligible.'],
  REPEATED_TARGET: [
    'این هدف طبق محدودیت تکرار، دوباره مجاز نیست.',
    'The target repetition policy forbids this choice.',
  ],
  ABILITY_EXHAUSTED: ['سقف مصرف این توانایی تمام شده است.', 'This ability has no uses remaining.'],
  RESOURCE_LIMIT: ['مصرف واردشده از سقف توانایی بیشتر است.', 'The usage count exceeds the ability’s limit.'],
  MISSING_RESOURCE: ['سابقه مصرف این توانایی وجود ندارد.', 'The ability’s usage record is missing.'],
  UNKNOWN_TARGET: [
    'هدف انتخاب‌شده در این بازی وجود ندارد.',
    'The selected target does not exist in this game.',
  ],
  MANUAL_RESOLUTION_REQUIRED: [
    'این مرحله با داوری دستی اجرا می‌شود.',
    'This phase requires a manual ruling.',
  ],
  SIMULTANEOUS_RESOLUTION_UNSUPPORTED: [
    'اجرای همزمان هنوز پشتیبانی نشده؛ داوری دستی لازم است.',
    'Simultaneous resolution is unsupported; a manual ruling is required.',
  ],
  UNSUPPORTED_CAPABILITY: [
    'سناریو به مکانیزمی نیاز دارد که موتور پشتیبانی نمی‌کند.',
    'The scenario requires an unsupported engine capability.',
  ],
  UNRESOLVED_RULES: [
    'قواعد حل‌نشده وجود دارند؛ نتیجه خودکار مجاز نیست.',
    'Unresolved rules prevent automatic resolution.',
  ],
  INCOMPLETE_EFFECT_ORDER: [
    'ترتیب اجرای اثر تمام توانایی‌های مرحله کامل نیست.',
    'The phase does not order every available ability’s effects.',
  ],
  AMBIGUOUS_ACTOR_ORDER: [
    'چند بازیکن از یک توانایی استفاده کرده‌اند؛ ترتیب صندلی در نسخه سناریو تعیین نشده و داوری لازم است.',
    'Multiple actors share an ability. This scenario version has no seat order, so a ruling is required.',
  ],
  ACTOR_ORDER_REQUIRES_SEQUENTIAL: [
    'ترتیب بازیکنان فقط در مرحله ترتیبی بدون رای‌گیری اجرا می‌شود.',
    'Actor order requires a sequential phase without voting.',
  ],
  MISSING_ACTION_DECISION: [
    'برای این بازیکن و توانایی، اقدام یا صرف‌نظر ثبت نشده است.',
    'An explicit action or pass is missing for this player and ability.',
  ],
  MANUAL_EFFECT_UNSUPPORTED: [
    'این مرحله اثر دستی دارد و باید با داوری کامل شود.',
    'A manual effect requires moderator resolution.',
  ],
  MANUAL_CONSUMPTION_REQUIRED: [
    'زمان مصرف توانایی به تصمیم دستی نیاز دارد.',
    'Ability consumption requires a manual ruling.',
  ],
  INCOMPLETE_AUTOMATION_CONTRACT: [
    'قرارداد همه مراحل برای اجرای کامل خودکار کافی نیست.',
    'The complete phase contract is insufficient for full automation.',
  ],
  REASON_REQUIRED: ['دلیل تصمیم را وارد کن.', 'Enter the reason for this decision.'],
  WIN_RULES_INCOMPLETE: [
    'طرف و بازیکنان برنده را طبق قواعد همین سناریو مشخص کن.',
    'Choose the winning side and players according to this scenario’s rules.',
  ],
  CONFLICTING_WIN_RULES: [
    'شرط‌های برد هم‌اولویت تعارض دارند.',
    'Victory conditions with equal priority conflict.',
  ],
  WINNER_PLAYERS_EMPTY: [
    'هیچ بازیکنی با فیلتر این شرط برد منطبق نیست؛ برنده را با داوری مشخص کنید.',
    'No player matches this winning rule. A ruling is required to determine the winners.',
  ],
  DISCLOSURE_BARRIER: [
    'بازگردانی از مرز اطلاعات افشاشده عبور نمی‌کند.',
    'Undo cannot cross an information-disclosure barrier.',
  ],
  RESOLUTION_BUDGET: [
    'بررسی از سقف محاسبات ایمن عبور کرد؛ نتیجه‌ای ثبت نشد.',
    'Resolution exceeded its safe computation budget. No result was committed.',
  ],
  DATA_LIMIT: ['داده از سقف ایمن این نسخه بیشتر است.', 'The data exceeds this build’s safe resource limit.'],
  VOTER_CANNOT_VOTE: ['این بازیکن اکنون حق رای ندارد.', 'This player is not currently eligible to vote.'],
  NOT_A_VOTING_PHASE: ['این مرحله، روز یا رای‌گیری نیست.', 'This is not a day or voting phase.'],
  PLAYER_ELIMINATED: ['بازیکن زنده حذف شد.', 'The living player was eliminated.'],
  PLAYER_REVIVED: ['بازیکن حذف‌شده احیا شد.', 'The eliminated player was revived.'],
  TEAM_CHANGED: ['تیم فعلی بازیکن تغییر کرد.', 'The player’s current team changed.'],
  ELIMINATE_NOOP: [
    'هدف زنده نبود؛ حذف تغییری ایجاد نکرد.',
    'The target was not alive; elimination made no change.',
  ],
  REVIVE_NOOP: [
    'هدف حذف‌شده نبود؛ احیا تغییری ایجاد نکرد.',
    'The target was not eliminated; revival made no change.',
  ],
  CHANGE_TEAM_NOOP: ['هدف از قبل عضو این تیم بود.', 'The target already belonged to this team.'],
  OBSERVE_TEAM: [
    'تیم هدف در همین لحظه به‌صورت محرمانه ثبت شد.',
    'The target’s team at this step was recorded privately.',
  ],
  OBSERVE_ROLE: [
    'نقش هدف در همین لحظه به‌صورت محرمانه ثبت شد.',
    'The target’s role at this step was recorded privately.',
  ],
  OBSERVE_STATUS: [
    'وضعیت هدف در همین لحظه به‌صورت محرمانه ثبت شد.',
    'The target’s status at this step was recorded privately.',
  ],
  ACTION_PASSED: ['بازیکن از این توانایی صرف‌نظر کرد.', 'The player passed on this ability.'],
  NO_EFFECT_TARGETS: ['برای این اثر هدفی تعیین نشده بود.', 'This effect had no selected targets.'],
  NO_STATE_CHANGE: ['وضعیت تغییری نکرد.', 'No state changed.'],
  PROTECTION_APPLIED: [
    'حفاظت تا پایان این مرحله برقرار شد.',
    'Protection was applied for the rest of this phase.',
  ],
  EFFECT_PROTECTED: ['حفاظت مانع این اثر شد.', 'Protection prevented this effect.'],
  BLOCK_APPLIED: [
    'بلاک توانایی تا پایان این مرحله برقرار شد.',
    'An ability block was applied for the rest of this phase.',
  ],
  BLOCK_NOOP: ['این دامنه توانایی از قبل بلاک بود.', 'This ability scope was already blocked.'],
  INTENT_BLOCKED: ['تصمیم این بازیکن به دلیل بلاک اجرا نشد.', 'An ability block prevented this intent.'],
  MECHANIC_CAPABILITY_REQUIRED: [
    'تعریف نسخه، پشتیبانی لازم برای این اثر را اعلام نکرده است.',
    'This version does not declare the capability required for this effect.',
  ],
  REDIRECT_BINDING_RANGE: [
    'جای هدف تغییر مسیر باید با حداقل تعداد هدف توانایی تضمین شده باشد.',
    'A redirect target position must be guaranteed by the ability’s minimum target count.',
  ],
  REDIRECT_CYCLE: [
    'مسیر تغییر هدف به چرخه رسید؛ هیچ نتیجه‌ای ثبت نشد. با دلیل داوری کن.',
    'Redirection reached a cycle. No result was committed; record a reasoned ruling.',
  ],
  REDIRECT_HOP_LIMIT: [
    'زنجیره تغییر هدف از سقف این نسخه گذشت؛ داوری لازم است.',
    'The redirection chain exceeded this version’s hop limit; a ruling is required.',
  ],
  REDIRECT_STEP_LIMIT: [
    'مجموع مسیرهای تغییر هدف از سقف این نسخه گذشت؛ داوری لازم است.',
    'The redirection paths exceeded this version’s total step limit; a ruling is required.',
  ],
  REDIRECT_TARGET_INVALID: [
    'مقصد تغییر هدف با محدودیت‌های توانایی اصلی سازگار نبود؛ آن تصمیم اجرا نشد.',
    'The redirected destination did not satisfy the original ability’s restrictions; the intent was not applied.',
  ],
  RESOLUTION_ROUTING_PROOF: [
    'شاهد مسیر تغییر هدف سازگار نیست. فایل یا تاریخچه را بررسی کن.',
    'The redirection proof is inconsistent. Check the file or recorded history.',
  ],
  REDIRECT_APPLIED: [
    'نگاشت تغییر هدف برای تصمیم‌های بعدی ثبت شد.',
    'A redirection mapping was installed for later intents.',
  ],
  REDIRECT_NOOP: [
    'مبدا و مقصد یکی بودند؛ نگاشت تازه‌ای ثبت نشد.',
    'Source and destination were identical; no mapping was installed.',
  ],
  TARGETS_REDIRECTED: [
    'مسیر هدف‌های این تصمیم تغییر کرد.',
    'This intent’s selected targets were redirected.',
  ],
};

export function engineMessage(code: string, language: Language): string {
  const normalized = code.replace(/^engine\./, '').toUpperCase();
  return (
    messages[normalized]?.[language === 'fa' ? 0 : 1] ||
    (language === 'fa'
      ? `این مورد به بررسی نیاز دارد (${normalized}).`
      : `This issue requires review (${normalized}).`)
  );
}
export function issueContext(
  issue: EngineIssue,
  scenario: ScenarioDefinition,
  game?: GameState,
  language: Language = 'fa',
): string {
  const ids = [
    ...(issue.path || []).filter((x): x is string => typeof x === 'string'),
    ...Object.values(issue.params || {}).filter((x): x is string => typeof x === 'string'),
  ];
  return [
    ...new Set(
      ids.flatMap((id) => {
        const role = scenario.roles.find((r) => r.id === id),
          ability = scenario.roles.flatMap((r) => r.abilities).find((a) => a.id === id),
          player = game?.players.find((p) => p.id === id);
        return [role?.name[language], ability?.name[language], player?.name].filter((s): s is string => !!s);
      }),
    ),
  ].join(' · ');
}
