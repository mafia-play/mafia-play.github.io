import type { ScenarioDefinition } from '../domain/types';
import { looneyWerewolfGuide, looneyWerewolfSources } from './guides/looney-werewolf-guide';

/** A bounded manual app adaptation, not a publisher edition or preset table. */
export const looneyWerewolfBase: ScenarioDefinition = {
  schemaVersion: 1,
  engineContract: '1.0.0',
  id: 'looney-werewolf-base',
  familyId: 'looney-werewolf',
  version: '1.0.0',
  name: { fa: 'گرگینه؛ قواعد پایه لوونی لبز', en: 'Are You a Werewolf?; Looney Labs base' },
  description: {
    fa: 'با دو گرگینه، یک پیشگو و یک گرداننده جدا بازی کنید. این پروفایل برنامه برای ۷ تا ۱۳ بازیکن کارت‌گیر است؛ ترکیب‌های ۷، ۹ و ۱۱ نفره نمونه‌های برنامه‌اند. نتیجه شب، حذف روز، هجوم پایانی و برندگان بازمانده را گرداننده ثبت می‌کند.',
    en: 'Play with two Werewolves, one Seer and a separate moderator. This app profile covers 7 to 13 dealt players; presets for 7, 9 or 11 players are app examples. The moderator records night choices, day eliminations, the final overrun and surviving winners.',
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
    { id: 'village', name: { fa: 'روستا', en: 'Village' }, symbol: 'shield' },
    { id: 'werewolves', name: { fa: 'گرگینه‌ها', en: 'Werewolves' }, symbol: 'moon' },
  ],
  roles: [
    {
      id: 'villager',
      name: { fa: 'روستایی', en: 'Villager' },
      description: {
        fa: 'عضو روستا بدون نوبت ویژه شب. روز گفت‌وگو و رأی بده تا همه گرگینه‌ها حذف شوند. ادعای نقش می‌تواند دروغ باشد، اما تا زنده‌ای کارتت را نشان نده. هنگام حذف کارتت را آشکار کن و ساکت بمان. فقط اگر در پایان برد روستا زنده باشی، برنده فردی هستی.',
        en: 'A Village player without a special night turn. Discuss and vote during the day to eliminate all Werewolves. Role claims may be false, but keep your card hidden while alive. Reveal it when eliminated and remain silent. You are an individual winner only if still alive when the Village wins.',
      },
      teamId: 'village',
      iconId: 'citizen',
      minCopies: 4,
      maxCopies: 10,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['LWB-02', 'LWB-03', 'LWB-07', 'LWB-08', 'LWB-09', 'LWB-12'],
    },
    {
      id: 'werewolf',
      name: { fa: 'گرگینه', en: 'Werewolf' },
      description: {
        fa: 'شب همراه گرگینه زنده دیگر بیدار شو و بی‌صدا بر یک قربانی مشترک توافق کن؛ سپس چشم‌ها را ببند. هر گرگینه حمله جداگانه ندارد. پیشگو پیش از اعلام قربانی در طلوع بیدار می‌شود. با برابری گرگینه‌های زنده و دیگر بازماندگان، گرگینه‌ها بقیه روستا را آشکارا از بین می‌برند. تنها گرگینه‌های زنده در پایان، برنده فردی‌اند.',
        en: 'Wake with the other living Werewolf, silently agree on one shared victim, then close your eyes. Each Werewolf does not make a separate attack. The Seer wakes before the victim is announced at dawn. At equal living Werewolf and other survivor counts, the Werewolves openly overrun the remaining Village. Only Werewolves alive at the end are individual winners.',
      },
      teamId: 'werewolves',
      iconId: 'werewolf',
      minCopies: 2,
      maxCopies: 2,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['LWB-02', 'LWB-03', 'LWB-04', 'LWB-06', 'LWB-08', 'LWB-09'],
    },
    {
      id: 'seer',
      name: { fa: 'پیشگو', en: 'Seer' },
      description: {
        fa: 'عضو روستا. هر شب پس از بسته‌شدن چشم گرگینه‌ها، به بازیکن دیگری اشاره کن. گرداننده بی‌صدا نشان می‌دهد گرگینه هست یا نه؛ سپس چشم‌ها را ببند. قربانی شب پس از این نوبت و در طلوع اعلام می‌شود. می‌توانی دانسته‌هایت را بگویی یا هویت دیگری ادعا کنی، اما کارتت در زمان حیات پنهان است. فقط با زنده‌ماندن تا پایان برد روستا، برنده فردی هستی.',
        en: 'A Village player. Each night after the Werewolves close their eyes, point to another player. The moderator silently indicates whether that player is a Werewolf, then you close your eyes. The night victim is announced at dawn after this turn. You may share your information or claim another identity, but keep your card hidden while alive. You are an individual winner only if alive at the end of a Village victory.',
      },
      teamId: 'village',
      iconId: 'seer',
      minCopies: 1,
      maxCopies: 1,
      requiresRoleIds: [],
      excludesRoleIds: [],
      abilities: [],
      ruleRefs: ['LWB-02', 'LWB-03', 'LWB-05', 'LWB-06', 'LWB-08', 'LWB-09', 'LWB-11'],
    },
  ],
  phases: [
    {
      id: 'night',
      name: { fa: 'شب؛ گرگینه‌ها، پیشگو و طلوع', en: 'Night; Werewolves, Seer and dawn' },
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
          ruleRefs: ['LWB-04', 'LWB-05', 'LWB-06', 'LWB-12'],
        },
      ],
      requiresAnnouncement: true,
    },
    {
      id: 'day',
      name: { fa: 'روز؛ گفت‌وگو و تصمیم اکثریت', en: 'Day; discussion and majority agreement' },
      publicLabel: { fa: 'روز', en: 'Day' },
      kind: 'day',
      wakeOrder: [],
      collectionOrder: [],
      resolution: 'manual',
      effectOrder: [],
      transitions: [
        { to: 'night', when: { op: 'literal', value: true }, ruleRefs: ['LWB-07', 'LWB-08', 'LWB-12'] },
      ],
      requiresAnnouncement: true,
    },
  ],
  initialPhaseId: 'night',
  presets: [
    {
      id: 'example-7',
      name: { fa: '۷ بازیکن و یک گرداننده؛ نمونه برنامه', en: '7 players plus a moderator; app example' },
      playerCount: 7,
      roles: [
        { roleId: 'werewolf', count: 2 },
        { roleId: 'seer', count: 1 },
        { roleId: 'villager', count: 4 },
      ],
    },
    {
      id: 'example-9',
      name: { fa: '۹ بازیکن و یک گرداننده؛ نمونه برنامه', en: '9 players plus a moderator; app example' },
      playerCount: 9,
      roles: [
        { roleId: 'werewolf', count: 2 },
        { roleId: 'seer', count: 1 },
        { roleId: 'villager', count: 6 },
      ],
    },
    {
      id: 'example-11',
      name: { fa: '۱۱ بازیکن و یک گرداننده؛ نمونه برنامه', en: '11 players plus a moderator; app example' },
      playerCount: 11,
      roles: [
        { roleId: 'werewolf', count: 2 },
        { roleId: 'seer', count: 1 },
        { roleId: 'villager', count: 8 },
      ],
    },
  ],
  winRules: [],
  provenance: {
    kind: 'adaptation',
    sources: looneyWerewolfSources,
    declaredRulesStatus: 'guide',
    unresolved: [
      'LWB-02: The publisher does not explicitly say whether printed headcounts include the moderator; the 7 to 13 dealt-player restriction is this app profile, not a resolution of that question.',
      'LWB-07: Majority agreement is given, but denominator, self-voting, formal abstention and a fixed deadlock/runoff procedure are not fully specified.',
      'LWB-04: The base does not supply a separate result for incomplete Werewolf agreement or optional night passes.',
    ],
  },
  guide: looneyWerewolfGuide,
};
