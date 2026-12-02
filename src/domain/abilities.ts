import { issue, LIMITS, sameJson, validTimestamp } from './safety';
import type {
  AbilityDefinition,
  AbilityGrant,
  AbilityOwnershipV1,
  AbilityResource,
  EngineIssue,
  GameCommand,
  GameEventType,
  GamePosition,
  GameState,
  PlayerState,
} from './types';

type Context = Pick<GameState, 'scenario' | 'players' | 'resources' | 'abilityOwnership'>;
type Ref = Pick<AbilityResource, 'playerId' | 'abilityId' | 'abilityGrantId'>;
export interface AbilityAccess {
  readonly ability: AbilityDefinition;
  readonly resource: AbilityResource | undefined;
  readonly abilityGrantId?: string;
  readonly grant?: AbilityGrant;
}

/** Build once for a whole resolution rather than scanning every grant for each player. */
export function indexPlayerAbilities(state: Context): ReadonlyMap<string, readonly AbilityAccess[]> {
  const result = new Map<string, AbilityAccess[]>();
  const roles = new Map(state.scenario.roles.map((role) => [role.id, role]));
  const resources = new Map(state.resources.map((resource) => [abilityResourceKey(resource), resource]));
  if (usesAbilityOwnership(state)) {
    if (!state.scenario.requiredCapabilities.includes('ability-ownership.v1')) return result;
    const definitions = new Map(
      state.scenario.roles.flatMap((role) => role.abilities).map((ability) => [ability.id, ability]),
    );
    for (const grant of state.abilityOwnership?.grants ?? []) {
      if (grant.state !== 'active') continue;
      const ability = definitions.get(grant.abilityId);
      if (!ability) continue;
      const key = abilityResourceKey({
        playerId: grant.ownerPlayerId,
        abilityId: grant.abilityId,
        abilityGrantId: grant.id,
      });
      const accesses = result.get(grant.ownerPlayerId) ?? [];
      accesses.push({ ability, grant, abilityGrantId: grant.id, resource: resources.get(key) });
      result.set(grant.ownerPlayerId, accesses);
    }
  } else {
    for (const player of state.players)
      result.set(
        player.id,
        (roles.get(player.roleId ?? '')?.abilities ?? []).map((ability) => ({
          ability,
          resource: resources.get(abilityResourceKey({ playerId: player.id, abilityId: ability.id })),
        })),
      );
  }
  return result;
}

export function usesAbilityOwnership(state: Pick<GameState, 'scenario'>): boolean {
  return state.scenario.abilityOwnership !== undefined;
}

export function abilityResourceKey(ref: Ref): string {
  return ref.abilityGrantId === undefined
    ? `${ref.playerId}/${ref.abilityId}`
    : `grant:${ref.abilityGrantId}`;
}

export function findAbilityResource(state: Context, ref: Ref): AbilityResource | undefined {
  if (usesAbilityOwnership(state)) {
    if (ref.abilityGrantId === undefined) return undefined;
    const grant = state.abilityOwnership?.grants.find((entry) => entry.id === ref.abilityGrantId);
    if (!grant || grant.ownerPlayerId !== ref.playerId || grant.abilityId !== ref.abilityId) return undefined;
    return state.resources.find(
      (entry) =>
        entry.abilityGrantId === grant.id &&
        entry.playerId === ref.playerId &&
        entry.abilityId === ref.abilityId,
    );
  }
  if (ref.abilityGrantId !== undefined) return undefined;
  return state.resources.find(
    (entry) =>
      entry.abilityGrantId === undefined &&
      entry.playerId === ref.playerId &&
      entry.abilityId === ref.abilityId,
  );
}

export function playerAbilities(state: Context, playerId: string): readonly AbilityAccess[] {
  if (usesAbilityOwnership(state)) {
    if (!state.scenario.requiredCapabilities.includes('ability-ownership.v1')) return [];
    const definitions = new Map(
      state.scenario.roles.flatMap((role) => role.abilities).map((ability) => [ability.id, ability]),
    );
    return (state.abilityOwnership?.grants ?? [])
      .filter((grant) => grant.state === 'active' && grant.ownerPlayerId === playerId)
      .flatMap((grant) => {
        const ability = definitions.get(grant.abilityId);
        return ability
          ? [
              {
                ability,
                abilityGrantId: grant.id,
                grant,
                resource: findAbilityResource(state, {
                  playerId,
                  abilityId: ability.id,
                  abilityGrantId: grant.id,
                }),
              },
            ]
          : [];
      });
  }
  const player = state.players.find((entry) => entry.id === playerId);
  return (state.scenario.roles.find((role) => role.id === player?.roleId)?.abilities ?? []).map(
    (ability) => ({ ability, resource: findAbilityResource(state, { playerId, abilityId: ability.id }) }),
  );
}

export function findPlayerAbility(
  state: Context,
  playerId: string,
  abilityId: string,
  abilityGrantId?: string,
): AbilityAccess | undefined {
  if (!usesAbilityOwnership(state) && abilityGrantId !== undefined) return undefined;
  if (usesAbilityOwnership(state) && abilityGrantId === undefined) return undefined;
  return playerAbilities(state, playerId).find(
    (access) => access.ability.id === abilityId && access.abilityGrantId === abilityGrantId,
  );
}

type AllocationPlan =
  | {
      readonly valid: true;
      readonly abilityOwnership: AbilityOwnershipV1;
      readonly resources: readonly AbilityResource[];
    }
  | { readonly valid: false; readonly issues: readonly EngineIssue[] };

export function initializeAbilityOwnership(
  state: GameState,
  players: readonly PlayerState[],
  at: string,
): AllocationPlan {
  if (!state.scenario.requiredCapabilities.includes('ability-ownership.v1'))
    return {
      valid: false,
      issues: [issue('ABILITY_OWNERSHIP_CAPABILITY_REQUIRED', undefined, 'needs-ruling')],
    };
  const roles = new Map(state.scenario.roles.map((role) => [role.id, role]));
  let budget =
    LIMITS.evaluationSteps -
    roles.size -
    players.length -
    state.scenario.roles.reduce((sum, role) => sum + role.abilities.length, 0);
  let count = 0;
  for (const player of players) {
    const size = roles.get(player.roleId ?? '')?.abilities.length ?? 0;
    count += size;
    budget -= size;
    if (budget < 0) return { valid: false, issues: [issue('RESOLUTION_BUDGET')] };
    if (count > LIMITS.abilityGrants) return { valid: false, issues: [issue('ABILITY_GRANT_LIMIT')] };
  }
  const grants: AbilityGrant[] = [],
    resources: AbilityResource[] = [];
  const sequence = state.lastSequence + 1;
  for (const player of players) {
    const role = roles.get(player.roleId ?? '')!;
    for (const ability of role.abilities) {
      const id = `ability:${sequence}:${grants.length}`;
      grants.push({
        id,
        abilityId: ability.id,
        ownerPlayerId: player.id,
        initialOwnerPlayerId: player.id,
        sourceRoleId: role.id,
        state: 'active',
        createdSequence: sequence,
        createdAt: at,
        updatedSequence: sequence,
        updatedAt: at,
      });
      resources.push({
        playerId: player.id,
        abilityId: ability.id,
        abilityGrantId: id,
        uses: 0,
        targetHistory: [],
      });
    }
  }
  return { valid: true, abilityOwnership: { version: 1, grants }, resources };
}

export type AbilityOwnershipCommand = Extract<GameCommand, { type: 'transfer-ability' | 'revoke-ability' }>;
type OwnershipPlan =
  | { readonly status: 'accepted'; readonly position: GamePosition; readonly eventType: GameEventType }
  | { readonly status: 'rejected' | 'needs-ruling'; readonly issues: readonly EngineIssue[] };

export function planAbilityOwnershipCommand(
  state: GameState,
  position: GamePosition,
  command: AbilityOwnershipCommand,
  at: string,
): OwnershipPlan {
  const refuse = (code: string): OwnershipPlan => ({ status: 'rejected', issues: [issue(code)] });
  if (!['active', 'paused'].includes(state.lifecycle) || !state.phase) return refuse('GAME_NOT_RUNNING');
  if (!command.reason.trim()) return refuse('REASON_REQUIRED');
  if (!usesAbilityOwnership(state)) return refuse('ABILITY_OWNERSHIP_REQUIRED');
  if (!state.scenario.requiredCapabilities.includes('ability-ownership.v1'))
    return {
      status: 'needs-ruling',
      issues: [issue('ABILITY_OWNERSHIP_CAPABILITY_REQUIRED', undefined, 'needs-ruling')],
    };
  if (
    state.phase.resolved ||
    state.intents.length ||
    state.phaseResolution ||
    (state.voting && state.voting.closedAt === null)
  )
    return refuse('ABILITY_TRANSFER_INTAKE_REQUIRED');
  const grant = state.abilityOwnership?.grants.find((entry) => entry.id === command.abilityGrantId);
  if (!grant) return refuse('ABILITY_GRANT_NOT_FOUND');
  const claimed = command.type === 'transfer-ability' ? command.fromPlayerId : command.ownerPlayerId;
  if (grant.ownerPlayerId !== claimed) return refuse('ABILITY_GRANT_OWNER_MISMATCH');
  if (grant.state !== 'active') return refuse('ABILITY_GRANT_REVOKED');
  const resource = findAbilityResource(state, {
    playerId: grant.ownerPlayerId,
    abilityId: grant.abilityId,
    abilityGrantId: grant.id,
  });
  if (!resource) return refuse('MISSING_RESOURCE');
  let ownerPlayerId = grant.ownerPlayerId;
  if (command.type === 'transfer-ability') {
    if (command.toPlayerId === ownerPlayerId) return refuse('ABILITY_OWNER_UNCHANGED');
    if (!state.players.some((player) => player.id === command.toPlayerId)) return refuse('UNKNOWN_PLAYER');
    if (
      state.abilityOwnership!.grants.some(
        (entry) =>
          entry.state === 'active' &&
          entry.ownerPlayerId === command.toPlayerId &&
          entry.abilityId === grant.abilityId,
      )
    )
      return refuse('ABILITY_ALREADY_OWNED');
    ownerPlayerId = command.toPlayerId;
  }
  const changed: AbilityGrant = {
    ...grant,
    ownerPlayerId,
    state: command.type === 'revoke-ability' ? 'revoked' : 'active',
    updatedSequence: state.lastSequence + 1,
    updatedAt: at,
  };
  return {
    status: 'accepted',
    eventType: command.type === 'transfer-ability' ? 'ability.transferred' : 'ability.revoked',
    position: {
      ...position,
      abilityOwnership: {
        version: 1,
        grants: state.abilityOwnership!.grants.map((entry) => (entry.id === grant.id ? changed : entry)),
      },
      resources: state.resources.map((entry) =>
        entry.abilityGrantId === grant.id ? { ...entry, playerId: ownerPlayerId } : entry,
      ),
    },
  };
}

export function abilityOwnershipPositionIssues(
  position: GamePosition,
  context: Pick<GameState, 'scenario' | 'lastSequence' | 'createdAt' | 'updatedAt'>,
): EngineIssue[] {
  const issues: EngineIssue[] = [];
  const fail = (code = 'ABILITY_GRANT_PROOF'): void => {
    issues.push(issue(code, ['abilityOwnership']));
  };
  if (!usesAbilityOwnership(context)) {
    if (
      position.abilityOwnership !== undefined ||
      position.resources.some((entry) => entry.abilityGrantId !== undefined) ||
      position.intents.some((entry) => entry.abilityGrantId !== undefined) ||
      position.rulings.some((ruling) =>
        ruling.effects.some((effect) => effect.kind === 'set-uses' && effect.abilityGrantId !== undefined),
      )
    )
      fail();
    return issues;
  }
  if (!context.scenario.requiredCapabilities.includes('ability-ownership.v1'))
    fail('ABILITY_OWNERSHIP_CAPABILITY_REQUIRED');
  if (!position.abilityOwnership) {
    fail();
    return issues;
  }
  const grants = position.abilityOwnership.grants;
  const players = new Set(position.players.map((player) => player.id));
  const roles = new Map(context.scenario.roles.map((role) => [role.id, role]));
  const expected: { playerId: string; roleId: string; abilityId: string }[] = [];
  if (position.allocationMethod !== 'unassigned') {
    for (const player of position.players) {
      const role = roles.get(player.initialRoleId ?? '');
      if (!role) {
        fail();
        continue;
      }
      if (expected.length + role.abilities.length > LIMITS.abilityGrants) {
        fail('ABILITY_GRANT_LIMIT');
        return issues;
      }
      for (const ability of role.abilities)
        expected.push({ playerId: player.id, roleId: role.id, abilityId: ability.id });
    }
  }
  if (
    grants.length !== expected.length ||
    position.resources.length !== grants.length ||
    !sameJson(
      position.resources.map((resource) => resource.abilityGrantId),
      grants.map((grant) => grant.id),
    )
  )
    fail();
  const active = new Set<string>();
  const latestOperations = new Map<number, string>();
  const createdSequence = grants[0]?.createdSequence;
  const createdAt = grants[0]?.createdAt;
  const grantById = new Map(grants.map((grant) => [grant.id, grant]));
  if (grantById.size !== grants.length) fail();
  for (const [index, grant] of grants.entries()) {
    const source = expected[index],
      resource = position.resources[index];
    if (
      !source ||
      grant.id !== `ability:${createdSequence}:${index}` ||
      grant.createdSequence !== createdSequence ||
      grant.createdAt !== createdAt ||
      grant.abilityId !== source.abilityId ||
      grant.sourceRoleId !== source.roleId ||
      grant.initialOwnerPlayerId !== source.playerId ||
      !players.has(grant.ownerPlayerId) ||
      grant.updatedSequence < grant.createdSequence ||
      grant.updatedSequence > context.lastSequence ||
      !validTimestamp(grant.createdAt) ||
      !validTimestamp(grant.updatedAt) ||
      grant.createdAt < context.createdAt ||
      grant.createdAt > grant.updatedAt ||
      grant.updatedAt > context.updatedAt ||
      (grant.createdSequence === grant.updatedSequence &&
        (grant.state !== 'active' ||
          grant.ownerPlayerId !== grant.initialOwnerPlayerId ||
          grant.createdAt !== grant.updatedAt)) ||
      !resource ||
      resource.abilityGrantId !== grant.id ||
      resource.abilityId !== grant.abilityId ||
      resource.playerId !== grant.ownerPlayerId
    )
      fail();
    if (grant.state === 'active') {
      const key = `${grant.ownerPlayerId}/${grant.abilityId}`;
      if (active.has(key)) fail('ABILITY_ALREADY_OWNED');
      active.add(key);
    }
    if (grant.updatedSequence > grant.createdSequence) {
      if (latestOperations.has(grant.updatedSequence)) fail();
      latestOperations.set(grant.updatedSequence, grant.updatedAt);
    }
    const setup = position.lifecycle === 'setup' || position.archivedFrom === 'setup';
    if (
      setup &&
      (grant.updatedSequence !== grant.createdSequence ||
        grant.state !== 'active' ||
        resource?.uses !== 0 ||
        resource.targetHistory.length !== 0)
    )
      fail();
  }
  let previousAt = createdAt ?? context.createdAt;
  for (const [, at] of [...latestOperations.entries()].sort(([left], [right]) => left - right)) {
    if (at < previousAt) fail();
    previousAt = at;
  }
  for (const intent of position.intents) {
    const grant = grantById.get(intent.abilityGrantId ?? '');
    if (
      !grant ||
      grant.state !== 'active' ||
      grant.ownerPlayerId !== intent.actorPlayerId ||
      grant.abilityId !== intent.abilityId
    )
      fail();
  }
  for (const ruling of position.rulings)
    for (const change of ruling.effects) {
      if (change.kind !== 'set-uses') continue;
      const grant = grantById.get(change.abilityGrantId ?? '');
      if (!grant || grant.abilityId !== change.abilityId) fail();
    }
  return issues;
}
