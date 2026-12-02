import type { ScenarioDefinition } from '../domain/types';
import { plotkinBaseGuide, plotkinBaseSources } from './guides/plotkin-base-guide';

/** App profile 1.0.0 of the observed base text, not a publisher edition number. */
export const plotkinWerewolfBase: ScenarioDefinition = {
  schemaVersion: 1,
  engineContract: '1.0.0',
  id: 'plotkin-werewolf-base',
  familyId: 'plotkin-werewolf',
  version: '1.0.0',
  name: { fa: 'گرگینه؛ قواعد پایه پلاتکین', en: 'Werewolf; Plotkin base rules' },
  description: {
    fa: 'با دو گرگینه و یک پیشگو بازی کنید. ترکیب‌های آماده برای ۶، ۸ یا ۱۰ بازیکن به یک گرداننده جدا نیاز دارند. انتخاب‌های شب، حذف روز و برد با گرداننده است؛ راهنمای همین نسخه همراه بازی می‌ماند.',
    en: 'Play with two Werewolves and one Seer. Presets for 6, 8 or 10 players need a separate moderator. The moderator handles night choices, day eliminations and victory; this edition’s guide is saved with the game.',
  },
  requiredCapabilities: [
    'setup.v1',
    'allocation.v1',
    'phase-graph.v1',
    'manual-ruling.v1',
    'predicate.v1',
    'vote-record.v1',
  ],
  execution: 'manual',
  teams: [
    { id: 'humans', name: { fa: 'انسان‌ها', en: 'Humans' }, symbol: 'shield' },
    { id: 'werewolves', name: { fa: 'گرگینه‌ها', en: 'Werewolves' }, symbol: 'moon' },
  ],
  roles: [
    {
      id: 'villager',
      name: { fa: 'روستایی', en: 'Villager' },
      description: {
        fa: 'انسان بدون نقش ویژه شب. روز گفت‌وگو و رأی بده و هر دو گرگینه را پیدا کن. ادعای نقش می‌تواند دروغ باشد، اما زنده‌ها کارتشان را نشان نمی‌دهند. پس از حذف، کارتت را آشکار کن و بی‌درنگ ساکت بمان؛ سخن پایانی نداری.',
        en: 'A human with no special night role. Discuss and vote during the day to find both werewolves. Role claims may be false, but living players do not show their cards. Reveal your card when eliminated and become silent immediately, with no final speech.',
      },
      teamId: 'humans',
      iconId: 'citizen',
      minCopies: 3,
      maxCopies: null,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['PLB-02', 'PLB-03', 'PLB-07', 'PLB-08', 'PLB-09'],
    },
    {
      id: 'werewolf',
      name: { fa: 'گرگینه', en: 'Werewolf' },
      description: {
        fa: 'شب با گرگینه زنده دیگر بیدار شو و بی‌صدا بر یک قربانی انسان توافق کن؛ سپس چشم‌ها را ببند. این یک انتخاب مشترک است، نه دو حمله مستقل. قربانی پس از نوبت پیشگو و در سپیده‌دم حذف می‌شود. روز می‌توانی نقش دیگری ادعا کنی، اما تا زنده‌ای کارت را نشان نده.',
        en: 'Wake with the other living werewolf at night, silently agree on one human victim, then close your eyes. This is one joint choice, not two separate attacks. The victim is eliminated at dawn after the Seer’s turn. You may claim another role during the day, but do not show your card while alive.',
      },
      teamId: 'werewolves',
      iconId: 'werewolf',
      minCopies: 2,
      maxCopies: 2,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['PLB-02', 'PLB-03', 'PLB-04', 'PLB-06', 'PLB-07', 'PLB-08', 'PLB-09'],
    },
    {
      id: 'seer',
      name: { fa: 'پیشگو', en: 'Seer' },
      description: {
        fa: 'عضو تیم انسان‌ها. هر شب پس از بسته‌شدن چشم گرگینه‌ها، به بازیکن دیگری اشاره کن؛ گرداننده بی‌صدا می‌گوید گرگینه هست یا نه. سپس چشم‌ها را ببند. حتی اگر همان شب قربانی گرگینه‌ها شده باشی، پیش از اعلام حذف در سپیده‌دم پاسخ می‌گیری. پس از حذف در شب‌های بعد نوبتی نداری.',
        en: 'A member of the human team. Each night after the werewolves close their eyes, point to another player. The moderator silently answers whether that player is a werewolf, then you close your eyes. You still receive this answer if chosen as that night’s victim, before the dawn elimination. After elimination you have no turn on later nights.',
      },
      teamId: 'humans',
      iconId: 'seer',
      minCopies: 1,
      maxCopies: 1,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['PLB-02', 'PLB-03', 'PLB-05', 'PLB-06', 'PLB-08', 'PLB-09'],
    },
  ],
  phases: [
    {
      id: 'night',
      name: { fa: 'شب؛ گرگینه‌ها، پیشگو و سپیده‌دم', en: 'Night; werewolves, Seer and dawn' },
      publicLabel: { fa: 'شب', en: 'Night' },
      kind: 'night',
      wakeOrder: ['werewolf', 'seer'],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      transitions: [
        {
          to: 'day',
          when: { op: 'literal', value: true },
          ruleRefs: ['PLB-04', 'PLB-05', 'PLB-06', 'PLB-12'],
        },
      ],
      requiresAnnouncement: true,
    },
    {
      id: 'day',
      name: { fa: 'روز؛ گفت‌وگو و اکثریت', en: 'Day; discussion and majority' },
      publicLabel: { fa: 'روز', en: 'Day' },
      kind: 'day',
      wakeOrder: [],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      transitions: [
        { to: 'night', when: { op: 'literal', value: true }, ruleRefs: ['PLB-07', 'PLB-08', 'PLB-12'] },
      ],
      requiresAnnouncement: true,
    },
  ],
  initialPhaseId: 'night',
  presets: [
    {
      id: 'base-6',
      name: { fa: '۶ بازیکن و یک گرداننده؛ حداقل گروه', en: '6 players plus a moderator; minimum group' },
      playerCount: 6,
      roles: [
        { roleId: 'werewolf', count: 2 },
        { roleId: 'seer', count: 1 },
        { roleId: 'villager', count: 3 },
      ],
    },
    {
      id: 'base-8',
      name: {
        fa: '۸ بازیکن و یک گرداننده؛ اندازه پیشنهادی منبع',
        en: '8 players plus a moderator; source-recommended size',
      },
      playerCount: 8,
      roles: [
        { roleId: 'werewolf', count: 2 },
        { roleId: 'seer', count: 1 },
        { roleId: 'villager', count: 5 },
      ],
    },
    {
      id: 'base-10',
      name: {
        fa: '۱۰ بازیکن و یک گرداننده؛ اندازه پیشنهادی منبع',
        en: '10 players plus a moderator; source-recommended size',
      },
      playerCount: 10,
      roles: [
        { roleId: 'werewolf', count: 2 },
        { roleId: 'seer', count: 1 },
        { roleId: 'villager', count: 7 },
      ],
    },
  ],
  winRules: [],
  provenance: {
    kind: 'adaptation',
    sources: plotkinBaseSources,
    declaredRulesStatus: 'guide',
    unresolved: [
      'PLB-10: The base text does not specify self-voting, abstention or a bounded no-majority/runoff procedure.',
      'PLB-10: No separate result is supplied for werewolves failing to agree on their one victim.',
    ],
  },
  guide: plotkinBaseGuide,
};
