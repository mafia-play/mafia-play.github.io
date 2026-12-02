import { cloneJson, issue, LIMITS, sameJson, validTimestamp } from './safety';
import { usesAbilityOwnership } from './abilities';
import type {
  ActionIntent,
  DeferredEffectResult,
  DeferredPlayerFacts,
  EffectDefinition,
  EngineIssue,
  GamePosition,
  GameState,
  Observation,
  ObservationFact,
  PendingDeferredEffect,
  PlayerState,
  ResolvedEffect,
  ScenarioDefinition,
} from './types';

type Definition = Extract<EffectDefinition, { kind: 'defer' }>;
type Plan =
  | { readonly valid: true; readonly position: GamePosition; readonly warnings: readonly EngineIssue[] }
  | { readonly valid: false; readonly issues: readonly EngineIssue[] };

export function deferredFacts(player: PlayerState): DeferredPlayerFacts {
  return {
    playerId: player.id,
    roleId: player.roleId,
    teamId: player.teamId,
    status: player.status,
    mayAct: player.rights.mayAct,
    mayBeTargeted: player.rights.mayBeTargeted,
  };
}

export function makeDeferredEffect(
  state: GameState,
  intent: ActionIntent,
  effect: ResolvedEffect,
  definition: Definition,
  source: PlayerState,
  targetId: string,
  at: string,
): PendingDeferredEffect {
  const duePhaseNumber = state.phase!.number + definition.afterTransitions;
  if (duePhaseNumber > 1_000_000) throw new Error('DEFERRED_ENTRY_INVALID');
  return {
    id: `deferred:${effect.id.slice('effect:'.length)}`,
    sourceEffectId: effect.id,
    intentId: intent.id,
    abilityId: intent.abilityId,
    ...(intent.abilityGrantId !== undefined ? { abilityGrantId: intent.abilityGrantId } : {}),
    effectIndex: effect.effectIndex!,
    sourcePlayerId: source.id,
    sourceRoleId: source.roleId,
    sourceTeamId: source.teamId,
    targetPlayerId: targetId,
    scheduledPhaseId: state.phase!.phaseId,
    scheduledPhaseInstanceId: state.phase!.id,
    scheduledPhaseNumber: state.phase!.number,
    duePhaseNumber,
    scheduledAt: at,
  };
}

function decision(
  job: PendingDeferredEffect,
  definition: Definition,
  sourceBefore: DeferredPlayerFacts,
  targetBefore: DeferredPlayerFacts,
): Pick<DeferredEffectResult, 'status' | 'explanationKey' | 'beforeValue' | 'afterValue'> {
  const source = definition.sourcePolicy;
  const target = definition.targetPolicy;
  const unchanged = { beforeValue: null, afterValue: null };
  if (
    !source.statuses.includes(sourceBefore.status) ||
    (source.mayAct === 'required' && !sourceBefore.mayAct) ||
    (source.role === 'unchanged' && sourceBefore.roleId !== job.sourceRoleId) ||
    (source.team === 'unchanged' && sourceBefore.teamId !== job.sourceTeamId)
  )
    return { status: 'cancelled', explanationKey: 'engine.deferred_source_ineligible', ...unchanged };
  if (
    !target.statuses.includes(targetBefore.status) ||
    (target.mayBeTargeted === 'required' && !targetBefore.mayBeTargeted) ||
    (target.teamIds !== null &&
      (targetBefore.teamId === null || !target.teamIds.includes(targetBefore.teamId)))
  )
    return { status: 'invalid', explanationKey: 'engine.deferred_target_ineligible', ...unchanged };
  const primitive = definition.effect;
  if (primitive.kind === 'observe') {
    const value =
      primitive.observation === 'role'
        ? targetBefore.roleId
        : primitive.observation === 'team'
          ? targetBefore.teamId
          : targetBefore.status;
    return value === null
      ? { status: 'invalid', explanationKey: 'engine.deferred_target_fact_unavailable', ...unchanged }
      : {
          status: 'applied',
          explanationKey: `engine.observe_${primitive.observation}`,
          beforeValue: null,
          afterValue: value,
        };
  }
  if (primitive.kind === 'change-team') {
    const applies = targetBefore.teamId !== primitive.teamId;
    return {
      status: applies ? 'applied' : 'no-op',
      explanationKey: applies ? 'engine.team_changed' : 'engine.change_team_noop',
      beforeValue: targetBefore.teamId,
      afterValue: primitive.teamId,
    };
  }
  const from = primitive.kind === 'eliminate' ? 'alive' : 'eliminated';
  const to = primitive.kind === 'eliminate' ? 'eliminated' : 'alive';
  const applies = targetBefore.status === from;
  return {
    status: applies ? 'applied' : 'no-op',
    explanationKey: applies
      ? primitive.kind === 'eliminate'
        ? 'engine.player_eliminated'
        : 'engine.player_revived'
      : primitive.kind === 'eliminate'
        ? 'engine.eliminate_noop'
        : 'engine.revive_noop',
    beforeValue: targetBefore.status,
    afterValue: applies ? to : targetBefore.status,
  };
}

function countResults(position: GamePosition): number {
  const result = position.deferredResolution;
  return (
    (result?.boundary?.effects.length ?? 0) +
    (result?.cancellations.reduce((sum, group) => sum + group.effects.length, 0) ?? 0)
  );
}

/** Entry execution uses fixed player bindings and its own explicit policies. */
export function planDeferredBoundary(
  state: GameState,
  destination: GamePosition,
  at: string,
  remainingSteps: number,
): Plan {
  const { deferredResolution: _priorProof, deferredEffects: _priorQueue, ...plain } = destination;
  const queue = state.deferredEffects ?? [];
  if (!queue.length) return { valid: true, position: plain, warnings: [] };
  if (!state.scenario.requiredCapabilities.includes('phase-deferred.v1'))
    return { valid: false, issues: [issue('DEFERRED_CAPABILITY')] };
  const phase = destination.phase!;
  const due = queue.filter((job) => job.duePhaseNumber === phase.number);
  const remaining = queue.filter((job) => job.duePhaseNumber > phase.number);
  if (due.length + remaining.length !== queue.length)
    return { valid: false, issues: [issue('DEFERRED_ENTRY_INVALID')] };
  if (!due.length) return { valid: true, position: { ...plain, deferredEffects: remaining }, warnings: [] };
  const players = new Map(state.players.map((player) => [player.id, cloneJson(player)]));
  const observations = cloneJson([...state.observations]);
  const effects: DeferredEffectResult[] = [];
  const warnings: EngineIssue[] = [];
  const roles = new Map(state.scenario.roles.map((role) => [role.id, role]));
  const teams = new Map(state.scenario.teams.map((team) => [team.id, team]));
  const abilities = new Map(
    state.scenario.roles.flatMap((role) => role.abilities).map((ability) => [ability.id, ability]),
  );
  let budget = remainingSteps;
  const charge = (amount = 1): void => {
    budget -= amount;
    if (budget < 0) throw new Error('RESOLUTION_BUDGET');
  };
  try {
    charge(players.size + roles.size + teams.size + abilities.size + queue.length);
    for (const [index, job] of due.entries()) {
      const definition = abilities.get(job.abilityId)?.effects[job.effectIndex];
      const source = players.get(job.sourcePlayerId);
      const target = players.get(job.targetPlayerId);
      if (definition?.kind !== 'defer' || !source || !target) throw new Error('DEFERRED_ENTRY_INVALID');
      charge(
        1 +
          definition.sourcePolicy.statuses.length +
          definition.targetPolicy.statuses.length +
          (definition.targetPolicy.teamIds?.length ?? 0),
      );
      const sourceBefore = deferredFacts(source),
        targetBefore = deferredFacts(target);
      const evaluated = decision(job, definition, sourceBefore, targetBefore);
      let observationId: string | null = null;
      if (evaluated.status === 'applied') {
        const primitive = definition.effect;
        if (primitive.kind === 'eliminate' || primitive.kind === 'revive')
          players.set(target.id, {
            ...target,
            status: primitive.kind === 'eliminate' ? 'eliminated' : 'alive',
          });
        else if (primitive.kind === 'change-team')
          players.set(target.id, { ...target, teamId: primitive.teamId });
        else if (primitive.kind === 'observe') {
          let fact: ObservationFact;
          let text: string;
          if (primitive.observation === 'role') {
            const role = roles.get(target.roleId!);
            if (!role) throw new Error('DEFERRED_ENTRY_INVALID');
            fact = { kind: 'role', roleId: role.id, label: cloneJson(role.name) };
            text = role.name.fa;
          } else if (primitive.observation === 'team') {
            const team = teams.get(target.teamId!);
            if (!team) throw new Error('DEFERRED_ENTRY_INVALID');
            fact = { kind: 'team', teamId: team.id, label: cloneJson(team.name) };
            text = team.name.fa;
          } else {
            fact = { kind: 'status', status: target.status };
            text = target.status;
          }
          observationId = `observation:deferred:${state.lastSequence + 1}:${index}`;
          if (observations.some((entry) => entry.id === observationId))
            throw new Error('OBSERVATION_ID_COLLISION');
          const ability = abilities.get(job.abilityId)!;
          const observation: Observation = {
            id: observationId,
            playerId: source.id,
            subjectPlayerId: target.id,
            text,
            ruleRefs: [...ability.ruleRefs],
            fact,
            phaseInstanceId: phase.id,
            intentId: job.intentId,
            at,
          };
          observations.push(observation);
        } else throw new Error('DEFERRED_ENTRY_INVALID');
      }
      effects.push({ job, sourceBefore, targetBefore, ...evaluated, observationId });
      if (evaluated.status === 'cancelled' || evaluated.status === 'invalid')
        warnings.push(
          issue(evaluated.explanationKey.slice('engine.'.length).toUpperCase(), undefined, 'warning'),
        );
    }
  } catch (error) {
    return {
      valid: false,
      issues: [issue(error instanceof Error ? error.message : 'DEFERRED_ENTRY_INVALID')],
    };
  }
  return {
    valid: true,
    position: {
      ...plain,
      players: [...players.values()],
      observations,
      deferredEffects: remaining,
      deferredResolution: {
        phaseInstanceId: phase.id,
        boundary: { at, sequence: state.lastSequence + 1, effects },
        cancellations: [],
      },
    },
    warnings,
  };
}

export function planDeferredCancellation(
  state: GameState,
  deferredIds: readonly string[],
  reason: string,
  at: string,
  position: GamePosition,
): Plan {
  if (!reason.trim()) return { valid: false, issues: [issue('REASON_REQUIRED')] };
  const ids = new Set(deferredIds);
  if (!ids.size || ids.size !== deferredIds.length)
    return { valid: false, issues: [issue('DEFERRED_DUPLICATE_ID')] };
  const selected = (state.deferredEffects ?? []).filter((job) => ids.has(job.id));
  if (selected.length !== ids.size) return { valid: false, issues: [issue('DEFERRED_NOT_FOUND')] };
  if (countResults(state) + selected.length > LIMITS.deferredResults)
    return { valid: false, issues: [issue('DEFERRED_RESULT_LIMIT')] };
  const players = new Map(state.players.map((player) => [player.id, player]));
  const effects: DeferredEffectResult[] = selected.map((job) => ({
    job,
    sourceBefore: deferredFacts(players.get(job.sourcePlayerId)!),
    targetBefore: deferredFacts(players.get(job.targetPlayerId)!),
    status: 'cancelled',
    explanationKey: 'engine.deferred_cancelled',
    beforeValue: null,
    afterValue: null,
    observationId: null,
  }));
  return {
    valid: true,
    position: {
      ...position,
      deferredEffects: (state.deferredEffects ?? []).filter((job) => !ids.has(job.id)),
      deferredResolution: {
        ...state.deferredResolution,
        phaseInstanceId: state.phase!.id,
        cancellations: [
          ...(state.deferredResolution?.cancellations ?? []),
          { at, reason: reason.trim(), effects },
        ],
      },
    },
    warnings: [],
  };
}

export function deferredJobOrder(job: PendingDeferredEffect): readonly [number, number] | null {
  const match = /^effect:([1-9][0-9]*):(0|[1-9][0-9]*)$/.exec(job.sourceEffectId);
  return match ? [Number(match[1]), Number(match[2])] : null;
}

function ordered(jobs: readonly PendingDeferredEffect[]): boolean {
  let previous = [0, -1] as readonly [number, number];
  for (const job of jobs) {
    const key = deferredJobOrder(job);
    if (!key || key[0] < previous[0] || (key[0] === previous[0] && key[1] <= previous[1])) return false;
    previous = key;
  }
  return true;
}

export function deferredPositionIssues(
  position: GamePosition,
  context: Pick<GameState, 'scenario' | 'lastSequence' | 'createdAt' | 'updatedAt'>,
): EngineIssue[] {
  const issues: EngineIssue[] = [];
  const fail = (code = 'DEFERRED_PROOF') => issues.push(issue(code, ['deferredEffects']));
  const { scenario } = context;
  const installed = position.phaseResolution?.effects.filter((effect) => effect.effectKind === 'defer') ?? [];
  if (
    position.deferredEffects === undefined &&
    position.deferredResolution === undefined &&
    !installed.length
  )
    return issues;
  const phase = position.phase;
  if (!scenario.requiredCapabilities.includes('phase-deferred.v1')) fail('DEFERRED_CAPABILITY');
  if (!phase || position.lifecycle === 'setup' || position.archivedFrom === 'setup') {
    fail();
    return issues;
  }
  const players = new Map(position.players.map((player) => [player.id, player]));
  const teams = new Set(scenario.teams.map((team) => team.id));
  const roles = new Map(scenario.roles.map((role) => [role.id, role]));
  const abilities = new Map(
    scenario.roles.flatMap((role) => role.abilities).map((ability) => [ability.id, ability]),
  );
  const time = (value: string): boolean =>
    validTimestamp(value) && value >= context.createdAt && value <= context.updatedAt;
  let budget = LIMITS.evaluationSteps;
  const jobValid = (job: PendingDeferredEffect): Definition | undefined => {
    const definition = abilities.get(job.abilityId)?.effects[job.effectIndex];
    const key = deferredJobOrder(job);
    const capturedGrant = position.abilityOwnership?.grants.find((grant) => grant.id === job.abilityGrantId);
    if (
      definition?.kind !== 'defer' ||
      !key ||
      key[0] > context.lastSequence ||
      key[1] >= LIMITS.resolvedEffects ||
      job.id !== `deferred:${job.sourceEffectId.slice('effect:'.length)}` ||
      !players.has(job.sourcePlayerId) ||
      !players.has(job.targetPlayerId) ||
      (job.sourceTeamId !== null && !teams.has(job.sourceTeamId)) ||
      (usesAbilityOwnership(context)
        ? !capturedGrant ||
          capturedGrant.abilityId !== job.abilityId ||
          capturedGrant.createdSequence >= (key?.[0] ?? 0) ||
          capturedGrant.createdAt > job.scheduledAt ||
          !roles.has(job.sourceRoleId ?? '')
        : job.abilityGrantId !== undefined ||
          !roles.get(job.sourceRoleId ?? '')?.abilities.some((ability) => ability.id === job.abilityId)) ||
      !abilities.get(job.abilityId)?.phaseIds.includes(job.scheduledPhaseId) ||
      job.scheduledPhaseInstanceId !== `phase:${job.scheduledPhaseNumber}` ||
      job.scheduledPhaseNumber > phase.number ||
      job.duePhaseNumber !== job.scheduledPhaseNumber + definition.afterTransitions ||
      !time(job.scheduledAt)
    ) {
      fail('DEFERRED_ENTRY_INVALID');
      return undefined;
    }
    budget -= 1;
    if (budget < 0) fail('RESOLUTION_BUDGET');
    return definition;
  };
  const factsValid = (facts: DeferredPlayerFacts, playerId: string): boolean =>
    facts.playerId === playerId &&
    players.has(playerId) &&
    (facts.roleId === null || roles.has(facts.roleId)) &&
    (facts.teamId === null || teams.has(facts.teamId));
  const queue = position.deferredEffects ?? [];
  if (!ordered(queue)) fail();
  const allJobs: PendingDeferredEffect[] = [...queue];
  for (const job of queue) {
    jobValid(job);
    if (job.duePhaseNumber <= phase.number) fail('DEFERRED_ENTRY_INVALID');
  }
  const result = position.deferredResolution;
  if (result) {
    if (
      result.phaseInstanceId !== phase.id ||
      position.deferredEffects === undefined ||
      (!result.boundary && !result.cancellations.length)
    )
      fail();
    if (countResults(position) > LIMITS.deferredResults) fail('DEFERRED_RESULT_LIMIT');
    const checkGroup = (effects: readonly DeferredEffectResult[], at: string, manual: boolean): void => {
      if (!time(at) || at < phase.startedAt || !ordered(effects.map((effect) => effect.job))) fail();
      const known = new Map<string, DeferredPlayerFacts>();
      for (const [ordinal, effect] of effects.entries()) {
        const { job, sourceBefore, targetBefore } = effect;
        allJobs.push(job);
        const definition = jobValid(job);
        if (
          !factsValid(sourceBefore, job.sourcePlayerId) ||
          !factsValid(targetBefore, job.targetPlayerId) ||
          (sourceBefore.playerId === targetBefore.playerId && !sameJson(sourceBefore, targetBefore)) ||
          job.scheduledAt > at ||
          (!manual &&
            (deferredJobOrder(job)?.[0] ?? context.lastSequence) >= (result.boundary?.sequence ?? 0)) ||
          (manual ? job.duePhaseNumber <= phase.number : job.duePhaseNumber !== phase.number)
        )
          fail();
        for (const facts of [sourceBefore, targetBefore]) {
          const prior = known.get(facts.playerId);
          if (prior && !sameJson(prior, facts)) fail();
          known.set(facts.playerId, facts);
        }
        if (!definition) continue;
        budget -=
          definition.sourcePolicy.statuses.length +
          definition.targetPolicy.statuses.length +
          (definition.targetPolicy.teamIds?.length ?? 0);
        if (budget < 0) {
          fail('RESOLUTION_BUDGET');
          return;
        }
        const expected = manual
          ? {
              status: 'cancelled',
              explanationKey: 'engine.deferred_cancelled',
              beforeValue: null,
              afterValue: null,
            }
          : decision(job, definition, sourceBefore, targetBefore);
        if (
          !sameJson(
            {
              status: effect.status,
              explanationKey: effect.explanationKey,
              beforeValue: effect.beforeValue,
              afterValue: effect.afterValue,
            },
            expected,
          )
        )
          fail();
        if (effect.status === 'applied') {
          if (definition.effect.kind === 'eliminate' || definition.effect.kind === 'revive')
            known.set(targetBefore.playerId, {
              ...targetBefore,
              status: definition.effect.kind === 'eliminate' ? 'eliminated' : 'alive',
            });
          if (definition.effect.kind === 'change-team')
            known.set(targetBefore.playerId, { ...targetBefore, teamId: definition.effect.teamId });
        }
        if (!manual && definition.effect.kind === 'observe' && effect.status === 'applied') {
          const observation = position.observations.find((entry) => entry.id === effect.observationId);
          const fact = observation?.fact;
          const value =
            fact?.kind === 'role'
              ? fact.roleId
              : fact?.kind === 'team'
                ? fact.teamId
                : fact?.kind === 'status'
                  ? fact.status
                  : null;
          if (
            !observation ||
            effect.observationId !== `observation:deferred:${result.boundary?.sequence}:${ordinal}` ||
            observation.playerId !== job.sourcePlayerId ||
            observation.subjectPlayerId !== job.targetPlayerId ||
            observation.intentId !== job.intentId ||
            observation.phaseInstanceId !== phase.id ||
            observation.at !== at ||
            !sameJson(observation.ruleRefs, abilities.get(job.abilityId)?.ruleRefs) ||
            fact?.kind !== definition.effect.observation ||
            value !== effect.afterValue
          )
            fail();
        } else if (effect.observationId !== null) fail();
      }
      if (!manual) {
        for (const [id, facts] of known) {
          const current = players.get(id)!;
          const atEntry: { -readonly [Key in keyof DeferredPlayerFacts]?: DeferredPlayerFacts[Key] } =
            deferredFacts(current);
          for (const effect of [...(position.phaseResolution?.effects ?? [])].reverse()) {
            if (effect.targetId !== id || effect.status !== 'applied') continue;
            if (effect.effectKind === 'eliminate' || effect.effectKind === 'revive')
              atEntry.status = effect.beforeValue as PlayerState['status'];
            if (effect.effectKind === 'change-team') atEntry.teamId = effect.beforeValue;
          }
          for (const ruling of position.rulings) {
            if (ruling.phaseInstanceId !== phase.id || ruling.at < at) continue;
            for (const change of ruling.effects) {
              if (change.playerId !== id) continue;
              if (change.kind === 'set-status') delete atEntry.status;
              if (change.kind === 'set-team') delete atEntry.teamId;
              if (change.kind === 'set-role') delete atEntry.roleId;
              if (change.kind === 'set-rights') {
                delete atEntry.mayAct;
                delete atEntry.mayBeTargeted;
              }
            }
          }
          for (const key of Object.keys(atEntry) as (keyof DeferredPlayerFacts)[])
            if (atEntry[key] !== facts[key]) fail();
        }
      }
    };
    if (result.boundary) {
      if (result.boundary.at !== phase.startedAt || result.boundary.sequence > context.lastSequence) fail();
      checkGroup(result.boundary.effects, result.boundary.at, false);
    }
    let previousAt = phase.startedAt;
    for (const group of result.cancellations) {
      if (!group.reason.trim() || group.at < previousAt) fail();
      previousAt = group.at;
      checkGroup(group.effects, group.at, true);
    }
  }
  if (new Set(allJobs.map((job) => job.id)).size !== allJobs.length) fail('DEFERRED_DUPLICATE_ID');
  const jobsById = new Map(allJobs.map((job) => [job.id, job]));
  const installedById = new Map(installed.map((effect) => [effect.deferredEffect?.id, effect]));
  for (const job of allJobs) {
    if (job.scheduledPhaseNumber !== phase.number) continue;
    const effect = installedById.get(job.id);
    if (!effect || !sameJson(effect.deferredEffect, job)) fail();
  }
  for (const effect of installed) {
    const job = effect.deferredEffect;
    const intent = position.intents.find((entry) => entry.id === effect.intentId);
    if (
      !job ||
      !jobValid(job) ||
      !sameJson(jobsById.get(job.id), job) ||
      job.sourceEffectId !== effect.id ||
      job.intentId !== effect.intentId ||
      job.abilityId !== intent?.abilityId ||
      job.abilityGrantId !== intent?.abilityGrantId ||
      job.effectIndex !== effect.effectIndex ||
      job.sourcePlayerId !== intent?.actorPlayerId ||
      job.targetPlayerId !== effect.targetId ||
      job.scheduledPhaseId !== phase.phaseId ||
      job.scheduledPhaseNumber !== phase.number ||
      job.scheduledAt !== position.phaseResolution?.at ||
      effect.status !== 'applied' ||
      effect.beforeValue !== null ||
      effect.afterValue !== job.id ||
      effect.observationId !== null ||
      effect.preventedByEffectId !== undefined ||
      effect.explanationKey !== 'engine.deferred_scheduled'
    )
      fail();
  }
  return issues;
}
