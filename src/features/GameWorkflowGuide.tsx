import { useMemo } from 'react';
import { abilityResourceKey, indexPlayerAbilities } from '../domain/abilities';
import { votingEligibleVoterIds } from '../domain/voting';
import { SUPPORTED_CAPABILITIES } from '../domain/validation';
import type { GameState, WinCheckpoint } from '../domain/types';
import { Badge, Button } from '../ui/components';
import { usePrefs } from '../ui/preferences';

export type GameWorkflowTarget =
  | {
      readonly kind:
        | 'table'
        | 'cards'
        | 'actions'
        | 'discussion'
        | 'voting'
        | 'phase-controls'
        | 'history'
        | 'learning'
        | 'scenario-guide';
    }
  | { readonly kind: 'finish'; readonly checkpoint: WinCheckpoint };
export type GameWorkflowStage =
  | 'setup'
  | 'paused'
  | 'actions'
  | 'voting'
  | 'manual'
  | 'review'
  | 'announcement'
  | 'transition'
  | 'finished'
  | 'archived';
export interface GameWorkflow {
  readonly stage: GameWorkflowStage;
  readonly primary: GameWorkflowTarget;
  readonly rolesAssigned: boolean;
  readonly undisclosedCards: number;
  readonly availableActionDecisions: number;
  readonly missingActionDecisions: number;
  readonly recordedActionDecisions: number;
  readonly eligibleVoters: number | null;
  readonly recordedBallots: number;
  readonly missingBallots: number | null;
  readonly minimumBallotsRemaining: number | null;
  readonly needsManualReview: boolean;
  readonly simultaneous: boolean;
  readonly unresolvedRules: number;
  readonly reviewCheckpoints: readonly Exclude<WinCheckpoint, 'manual'>[];
}

/** Descriptive workflow facts only. Existing engine controls decide whether an action may be accepted. */
export function deriveGameWorkflow(game: GameState): GameWorkflow {
  const phase = game.scenario.phases.find((entry) => entry.id === game.phase?.phaseId);
  const revealed = new Set(
    game.disclosures.filter((entry) => entry.kind === 'role').map((entry) => entry.factId),
  );
  const rolesAssigned =
    game.allocationMethod !== 'unassigned' && game.players.every((player) => player.roleId !== null);
  const undisclosedCards = game.players.filter(
    (player) => player.roleId !== null && !revealed.has(player.id),
  ).length;
  let availableActionDecisions = 0;
  let missingActionDecisions = 0;
  let recordedActionDecisions = 0;
  let eligibleVoters: number | null = null;
  let recordedBallots = 0;
  let missingBallots: number | null = null;
  let minimumBallotsRemaining: number | null = null;
  if (phase && game.phase && !game.phase.resolved && ['active', 'paused'].includes(game.lifecycle)) {
    const accesses = indexPlayerAbilities(game);
    const intents = new Map(
      game.intents.map((intent) => [
        abilityResourceKey({
          playerId: intent.actorPlayerId,
          abilityId: intent.abilityId,
          abilityGrantId: intent.abilityGrantId,
        }),
        intent,
      ]),
    );
    for (const player of game.players) {
      if (player.status !== 'alive' || !player.rights.mayAct) continue;
      for (const access of accesses.get(player.id) ?? []) {
        const ability = access.ability;
        if (!ability.phaseIds.includes(phase.id) || !access.resource) continue;
        const intent = intents.get(
          abilityResourceKey({
            playerId: player.id,
            abilityId: ability.id,
            abilityGrantId: access.abilityGrantId,
          }),
        );
        const ownSubmission =
          intent && intent.decision !== 'pass' && ability.consumeOn === 'submission' ? 1 : 0;
        if (ability.maxUses !== null && Math.max(0, access.resource.uses - ownSubmission) >= ability.maxUses)
          continue;
        availableActionDecisions += 1;
        if (intent) recordedActionDecisions += 1;
        else missingActionDecisions += 1;
      }
    }
    const voting = game.voting;
    const stage = phase.voting?.stages.find((entry) => entry.id === voting?.stageId);
    if (voting && stage && voting.closedAt === null) {
      const voters =
        stage.eligibilityMoment === 'opening' ? voting.eligibleVoterIds : votingEligibleVoterIds(game, stage);
      const voterSet = new Set(voters);
      const votes = game.votes.filter(
        (vote) => vote.phaseInstanceId === game.phase!.id && vote.ballotId === voting.id,
      );
      const recordedVoters = new Set(
        votes.filter((vote) => voterSet.has(vote.voterId)).map((vote) => vote.voterId),
      );
      eligibleVoters = voters.length;
      recordedBallots = votes.length;
      missingBallots = voters.filter((id) => !recordedVoters.has(id)).length;
      minimumBallotsRemaining = Math.max(0, stage.minimumBallots - votes.length);
    }
  }
  const simultaneous = phase?.resolution === 'simultaneous';
  const phaseAbilities = game.scenario.roles
    .flatMap((role) => role.abilities)
    .filter((ability) => ability.phaseIds.includes(phase?.id ?? ''));
  const needsManualReview =
    game.scenario.execution === 'manual' ||
    simultaneous ||
    (!phase?.voting && phase?.resolution === 'manual') ||
    game.scenario.provenance.unresolved.length > 0 ||
    game.scenario.requiredCapabilities.some((capability) => !SUPPORTED_CAPABILITIES.includes(capability)) ||
    (game.scenario.abilityOwnership !== undefined &&
      !game.scenario.requiredCapabilities.includes('ability-ownership.v1')) ||
    phaseAbilities.some(
      (ability) =>
        ability.consumeOn === 'manual' || ability.effects.some((effect) => effect.kind === 'manual'),
    );
  let stage: GameWorkflowStage;
  let primary: GameWorkflowTarget;
  if (game.lifecycle === 'archived') {
    stage = 'archived';
    primary = { kind: 'history' };
  } else if (game.lifecycle === 'finished') {
    stage = 'finished';
    primary = { kind: 'history' };
  } else if (game.lifecycle === 'setup') {
    stage = 'setup';
    primary = { kind: !rolesAssigned ? 'table' : undisclosedCards ? 'cards' : 'phase-controls' };
  } else if (game.lifecycle === 'paused') {
    stage = 'paused';
    primary = { kind: 'phase-controls' };
  } else if (game.phase?.resolved) {
    stage =
      !game.phase.announced && (phase?.requiresAnnouncement || game.phase.correctionPending)
        ? 'announcement'
        : 'transition';
    primary = { kind: 'phase-controls' };
  } else if (phase?.voting) {
    stage = 'voting';
    primary = { kind: 'voting' };
  } else if (availableActionDecisions > 0) {
    stage = 'actions';
    primary = { kind: 'actions' };
  } else {
    stage = needsManualReview ? 'manual' : 'review';
    primary = { kind: needsManualReview ? 'phase-controls' : 'actions' };
  }
  return {
    stage,
    primary,
    rolesAssigned,
    undisclosedCards,
    availableActionDecisions,
    missingActionDecisions,
    recordedActionDecisions,
    eligibleVoters,
    recordedBallots,
    missingBallots,
    minimumBallotsRemaining,
    needsManualReview,
    simultaneous,
    unresolvedRules: game.scenario.provenance.unresolved.length,
    reviewCheckpoints: ['active', 'paused'].includes(game.lifecycle)
      ? (game.winCheckpoint?.checkpoints ?? [])
      : [],
  };
}

export function GameWorkflowGuide({
  game,
  onOpen,
}: {
  game: GameState;
  onOpen: (target: GameWorkflowTarget) => void;
}) {
  const { prefs, t, n } = usePrefs();
  const mode = prefs.usageMode ?? 'expert';
  const workflow = useMemo(() => (mode === 'expert' ? null : deriveGameWorkflow(game)), [game, mode]);
  if (!workflow) return null;
  const beginner = prefs.usageMode === 'beginner';
  const phase = game.scenario.phases.find((entry) => entry.id === game.phase?.phaseId);
  const title = {
    setup: t('آماده‌سازی و نمایش خصوصی کارت‌ها', 'Prepare and reveal cards privately'),
    paused: t('بازی متوقف است', 'The game is paused'),
    actions:
      workflow.missingActionDecisions > 0
        ? t('انتخاب‌های ثبت‌نشده را بررسی کن', 'Review unrecorded choices')
        : t('نتیجه را پیش از ثبت مرور کن', 'Preview the result before recording'),
    voting: t('مرحله رای‌گیری را بررسی کن', 'Review the voting stage'),
    manual: t('تصمیم مرحله را همراه دلیل ثبت کن', 'Record the phase decision with a reason'),
    review: t('پیش‌نمایش نتیجه این مرحله را بررسی کن', 'Review this phase’s result preview'),
    announcement: t('نتیجه خصوصی را پیش از اعلان مرور کن', 'Review the private result before announcement'),
    transition: t('برد و مرحله بعد را بررسی کن', 'Review victory and the next phase'),
    finished: t('نتیجه و سابقه بازی را مرور کن', 'Review the result and game history'),
    archived: t('این بازی آرشیو شده است', 'This game is archived'),
  }[workflow.stage];
  const primaryLabel =
    workflow.primary.kind === 'cards'
      ? t('نمایش خصوصی کارت‌ها', 'Open private cards')
      : workflow.stage === 'setup' && !workflow.rolesAssigned
        ? t('بررسی تخصیص نقش‌ها', 'Review role allocation')
        : workflow.primary.kind === 'actions'
          ? t('رفتن به توانایی‌ها', 'Open abilities')
          : workflow.primary.kind === 'voting'
            ? t('رفتن به رای‌گیری', 'Open voting')
            : workflow.primary.kind === 'history'
              ? t('مرور تاریخچه', 'Review history')
              : t('باز کردن کنترل‌های بازی', 'Open game controls');
  return (
    <section className="panel game-workflow-guide" aria-label={t('گام بعد بازی', 'Next game step')}>
      <div className="section-heading">
        <Badge>{beginner ? t('راهنمای مبتدی', 'Beginner guide') : t('راهنمای سریع', 'Quick guide')}</Badge>
        <h2>{title}</h2>
      </div>
      {phase && (
        <p>
          {t('مرحله', 'Phase')}:{' '}
          <bdi>{phase.name[prefs.language] || phase.name.fa || phase.name.en || phase.id}</bdi>
        </p>
      )}
      {workflow.availableActionDecisions > 0 && (
        <p>
          {t('انتخاب‌های ثبت‌شده', 'Recorded choices')}: {n(workflow.recordedActionDecisions)} /{' '}
          {n(workflow.availableActionDecisions)}.{' '}
          {t('انتخاب یا صرف‌نظر ثبت‌نشده', 'Unrecorded action or pass')}: {n(workflow.missingActionDecisions)}
          .
        </p>
      )}
      {workflow.eligibleVoters !== null && (
        <p>
          {t('برگه‌های ثبت‌شده', 'Recorded ballots')}: {n(workflow.recordedBallots)}.{' '}
          {t('رای‌دهندگان واجد شرایط بدون برگه', 'Eligible voters without a ballot')}:{' '}
          {n(workflow.missingBallots ?? 0)} / {n(workflow.eligibleVoters)}.
          {(workflow.minimumBallotsRemaining ?? 0) > 0 && (
            <>
              {' '}
              {t('برگه‌های لازم برای حداقل تعیین‌شده', 'Ballots still needed for the declared minimum')}:{' '}
              {n(workflow.minimumBallotsRemaining ?? 0)}.
            </>
          )}
        </p>
      )}
      {workflow.stage === 'setup' && workflow.rolesAssigned && (
        <p>
          {t('کارت‌هایی که هنوز نمایششان ثبت نشده', 'Cards without a recorded reveal')}:{' '}
          {n(workflow.undisclosedCards)}.
        </p>
      )}
      {workflow.stage === 'paused' && (
        <p>
          {t(
            'برای ثبت توانایی و رای، از کنترل‌های بازی ادامه بده.',
            'Resume from game controls before recording actions or votes.',
          )}
        </p>
      )}
      {workflow.needsManualReview && !['setup', 'finished', 'archived'].includes(workflow.stage) && (
        <p className="help-text">
          {workflow.simultaneous
            ? t(
                'اجرای هم‌زمان خودکار پشتیبانی نمی‌شود. تصمیم این نسخه را با دلیل در داوری دستی ثبت کن.',
                'Automatic simultaneous resolution is unsupported. Record a reasoned ruling for this version.',
              )
            : t(
                'این مرحله یا نسخه به بررسی دستی نیاز دارد. برنامه نتیجه قواعد ناقص را حدس نمی‌زند.',
                'This phase or version needs manual review. The app does not invent missing rules.',
              )}
        </p>
      )}
      {beginner && (
        <div className="help-text">
          {workflow.stage === 'setup' ? (
            <p>
              {t(
                'نام‌ها، صندلی‌ها و نسخه قواعد را بررسی کن. هر کارت فقط به صاحبش نشان داده شود. بعد از نمایش کارت‌ها، شروع بازی همچنان با انتخاب خودت انجام می‌شود.',
                'Check names, seats and the rules version. Show each card only to its owner. Starting the game remains a separate choice after the reveals.',
              )}
            </p>
          ) : ['finished', 'archived'].includes(workflow.stage) ? (
            <p>
              {t(
                'نتیجه ثبت‌شده و تاریخچه را مرور کن و از ابزار پشتیبان، یک نسخه مستقل بگیر.',
                'Review the saved result and history, then use Backup to save an independent copy.',
              )}
            </p>
          ) : (
            <>
              <p>
                {t(
                  'ترتیب بیداری با ترتیب اجرای اثر متفاوت است. برای انتخاب‌ها و مصرف توانایی، همان نسخه قواعد را دنبال کن. تعدادهای بالا فقط وضعیت ثبت را نشان می‌دهند؛ پیش‌نمایش یا کنترل رای، اعتبار تصمیم‌ها را بررسی می‌کند.',
                  'Wake order differs from effect order. Follow the pinned rules for choices and consumption. These counts describe recorded decisions; preview and voting controls check their validity.',
                )}
              </p>
              <p>
                {t(
                  'ثبت نتیجه خصوصی، اعلان عمومی و رفتن به مرحله بعد اقدام‌های جدا هستند. افشای نقش یا نتیجه، امکان بازگردانی معمول را محدود می‌کند.',
                  'Recording a private result, announcing it and advancing are separate actions. Revealing a role or result limits ordinary undo.',
                )}
              </p>
            </>
          )}
          <p>
            {t(
              'حالت راهنما به‌تنهایی چیزی ثبت یا افشا نمی‌کند. ابزارهای دستی و اصلاح در همه حالت‌ها در دسترس می‌مانند.',
              'The guide alone records or reveals nothing. Manual and correction tools remain available in every mode.',
            )}
          </p>
        </div>
      )}
      <div className="actions">
        <Button variant="secondary" onClick={() => onOpen(workflow.primary)}>
          {primaryLabel}
        </Button>
        {workflow.reviewCheckpoints.map((checkpoint) => (
          <Button key={checkpoint} variant="secondary" onClick={() => onOpen({ kind: 'finish', checkpoint })}>
            {checkpoint === 'after-phase'
              ? t('بررسی برد پس از مرحله', 'Review victory after phase')
              : t('بررسی برد پس از حذف', 'Review victory after elimination')}
          </Button>
        ))}
        {beginner && (
          <>
            <Button variant="ghost" onClick={() => onOpen({ kind: 'scenario-guide' })}>
              {t('راهنمای همین نسخه', 'This version’s guide')}
            </Button>
            <Button variant="ghost" onClick={() => onOpen({ kind: 'learning' })}>
              {t('آموزش استفاده', 'Learn the workflow')}
            </Button>
            {phase?.kind === 'day' && workflow.primary.kind !== 'discussion' && (
              <Button variant="ghost" onClick={() => onOpen({ kind: 'discussion' })}>
                {t('صحبت و دفاع', 'Discussion and defense')}
              </Button>
            )}
          </>
        )}
      </div>
      {workflow.reviewCheckpoints.length > 0 && (
        <p className="help-text">
          {t(
            'بررسی برد خصوصی است. فقط تایید جداگانه نتیجه، بازی را پایان می‌دهد و نتیجه مجاز را منتشر می‌کند. تغییر تصمیم‌ها یا مرحله ممکن است این فرصت بررسی را ببندد.',
            'Victory review is private. Only separate result confirmation finishes the game and publishes the permitted outcome. New decisions or a phase change may expire this review window.',
          )}
        </p>
      )}
    </section>
  );
}
