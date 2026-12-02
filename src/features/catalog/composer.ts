import { boundedJson } from '../../app/utilities';
import { canonicalJson } from '../../storage/json';
import { validateJsonSafety } from '../../domain/safety';
import { validateScenario } from '../../domain/validation';
import type {
  CompositionDerivation,
  CompositionEntityKind,
  CompositionSourcePin,
  EffectDefinition,
  EngineIssue,
  LocalizedText,
  Predicate,
  ScenarioDefinition,
  TeamDefinition,
} from '../../domain/types';
import { exportScenarioPackage, PACKAGE_MAX_BYTES, PACKAGE_MAX_SCENARIOS } from './packages';

export interface ComposerSource extends CompositionSourcePin {
  readonly snapshot: ScenarioDefinition;
}
export interface ComposerRoleCount {
  readonly sourceHash: string;
  readonly roleId: string;
  readonly count: number;
}
export type ComposerTeamDestination =
  | { readonly kind: 'source'; readonly sourceHash: string; readonly teamId: string }
  | { readonly kind: 'custom'; readonly teamId: string };
export interface ComposerTeamBinding {
  readonly sourceHash: string;
  readonly teamId: string;
  readonly destination: ComposerTeamDestination;
}
export interface ComposerPhaseBinding {
  readonly sourceHash: string;
  readonly phaseId: string;
  readonly contractPhaseId: string | null;
}
export interface CompositionDraftV1 {
  readonly version: 1;
  readonly outputId: string;
  readonly outputVersion: string;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly sources: readonly ComposerSource[];
  readonly contractSourceHash: string | null;
  readonly roles: readonly ComposerRoleCount[];
  readonly teamBindings: readonly ComposerTeamBinding[];
  readonly phaseBindings: readonly ComposerPhaseBinding[];
  readonly customTeams: readonly TeamDefinition[];
  readonly manualAcknowledged: boolean;
}
export interface CompositionPreview {
  readonly scenario: ScenarioDefinition;
  readonly playerCount: number;
  readonly omissions: {
    readonly wins: number;
    readonly votingPhases: number;
    readonly orderedPhases: number;
    readonly ownershipMismatches: number;
  };
}
export class CompositionError extends Error {
  constructor(
    public readonly code: string,
    public readonly issues: readonly EngineIssue[] = [],
  ) {
    super(code);
    this.name = 'CompositionError';
  }
}
const fail = (code: string): never => {
  throw new CompositionError(code);
};
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const key = (hash: string, id: string) => `${hash}:${id}`;
const unique = <T>(values: readonly T[]): T[] => [...new Set(values)];
const identifier = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 128 && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value);
const hash = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const text = (value: unknown): value is LocalizedText =>
  !!value &&
  typeof value === 'object' &&
  Object.keys(value).length === 2 &&
  ['fa', 'en'].every((language) => {
    const entry = (value as Record<string, unknown>)[language];
    return typeof entry === 'string' && entry.length <= 20000;
  });

function bounded(input: unknown): void {
  if (!validateJsonSafety(input, PACKAGE_MAX_BYTES).valid) fail('COMPOSITION_UNSAFE_DATA');
  try {
    boundedJson(JSON.stringify(input), PACKAGE_MAX_BYTES);
  } catch {
    fail('COMPOSITION_LIMIT');
  }
}

/** Recovery accepts incomplete selections, but never substituted source identities. */
export function validCompositionDraft(input: unknown): input is CompositionDraftV1 {
  try {
    bounded(input);
    const value = input as CompositionDraftV1;
    if (
      !value ||
      typeof value !== 'object' ||
      Object.keys(value).length !== 12 ||
      value.version !== 1 ||
      !identifier(value.outputId) ||
      typeof value.outputVersion !== 'string' ||
      !value.outputVersion.trim() ||
      value.outputVersion.length > 80 ||
      !text(value.name) ||
      !text(value.description) ||
      (value.contractSourceHash !== null && !hash(value.contractSourceHash)) ||
      typeof value.manualAcknowledged !== 'boolean' ||
      !Array.isArray(value.sources) ||
      value.sources.length > PACKAGE_MAX_SCENARIOS ||
      !Array.isArray(value.roles) ||
      value.roles.length > 500 ||
      !Array.isArray(value.teamBindings) ||
      value.teamBindings.length > 100 ||
      !Array.isArray(value.phaseBindings) ||
      value.phaseBindings.length > 2500 ||
      !Array.isArray(value.customTeams) ||
      value.customTeams.length > 100
    )
      return false;
    return (
      value.sources.every(
        (source) =>
          Object.keys(source).length === 5 &&
          identifier(source.scenarioId) &&
          typeof source.version === 'string' &&
          hash(source.sha256) &&
          text(source.name) &&
          validateScenario(source.snapshot).valid &&
          source.scenarioId === source.snapshot.id &&
          source.version === source.snapshot.version &&
          canonicalJson(source.name) === canonicalJson(source.snapshot.name),
      ) &&
      value.roles.every(
        (entry) =>
          Object.keys(entry).length === 3 &&
          hash(entry.sourceHash) &&
          identifier(entry.roleId) &&
          Number.isSafeInteger(entry.count) &&
          entry.count >= 0 &&
          entry.count <= 1000,
      ) &&
      value.teamBindings.every(
        (entry) =>
          Object.keys(entry).length === 3 &&
          hash(entry.sourceHash) &&
          identifier(entry.teamId) &&
          !!entry.destination &&
          identifier(entry.destination.teamId) &&
          ((entry.destination.kind === 'source' &&
            Object.keys(entry.destination).length === 3 &&
            hash(entry.destination.sourceHash)) ||
            (entry.destination.kind === 'custom' && Object.keys(entry.destination).length === 2)),
      ) &&
      value.phaseBindings.every(
        (entry) =>
          Object.keys(entry).length === 3 &&
          hash(entry.sourceHash) &&
          identifier(entry.phaseId) &&
          (entry.contractPhaseId === null || identifier(entry.contractPhaseId)),
      ) &&
      value.customTeams.every(
        (team) =>
          Object.keys(team).length === 3 &&
          identifier(team.id) &&
          text(team.name) &&
          typeof team.symbol === 'string' &&
          team.symbol.length <= 100,
      )
    );
  } catch {
    return false;
  }
}

export function emptyCompositionDraft(outputId: string): CompositionDraftV1 {
  return {
    version: 1,
    outputId,
    outputVersion: '1.0.0',
    name: { fa: 'ترکیب شخصی من', en: 'My custom composition' },
    description: { fa: '', en: '' },
    sources: [],
    contractSourceHash: null,
    roles: [],
    teamBindings: [],
    phaseBindings: [],
    customTeams: [],
    manualAcknowledged: false,
  };
}

export async function scenarioDigest(scenario: ScenarioDefinition): Promise<string> {
  if (!globalThis.crypto?.subtle) return fail('COMPOSITION_HASH_UNAVAILABLE');
  const digest = await globalThis.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(canonicalJson(scenario)),
  );
  return [...new Uint8Array(digest)].map((value) => value.toString(16).padStart(2, '0')).join('');
}

export async function pinComposerSource(input: ScenarioDefinition): Promise<ComposerSource> {
  const checked = validateScenario(input);
  if (!checked.valid || !checked.scenario)
    throw new CompositionError('COMPOSITION_INVALID_SOURCE', checked.issues);
  exportScenarioPackage([checked.scenario]);
  return {
    scenarioId: checked.scenario.id,
    version: checked.scenario.version,
    name: structuredClone(checked.scenario.name),
    sha256: await scenarioDigest(checked.scenario),
    snapshot: checked.scenario,
  };
}

export function addComposerSource(draft: CompositionDraftV1, source: ComposerSource): CompositionDraftV1 {
  if (
    draft.sources.some((entry) => entry.scenarioId === source.scenarioId && entry.version === source.version)
  )
    return fail('COMPOSITION_DUPLICATE_SOURCE');
  const value: CompositionDraftV1 = {
    ...draft,
    sources: [...draft.sources, source],
    roles: [
      ...draft.roles,
      ...source.snapshot.roles.map((role) => ({ sourceHash: source.sha256, roleId: role.id, count: 0 })),
    ],
    teamBindings: [
      ...draft.teamBindings,
      ...source.snapshot.teams.map((team) => ({
        sourceHash: source.sha256,
        teamId: team.id,
        destination: { kind: 'source' as const, sourceHash: source.sha256, teamId: team.id },
      })),
    ],
    phaseBindings: [
      ...draft.phaseBindings,
      ...source.snapshot.phases.map((phase) => ({
        sourceHash: source.sha256,
        phaseId: phase.id,
        contractPhaseId: null,
      })),
    ],
    manualAcknowledged: false,
  };
  if (!validCompositionDraft(value)) return fail('COMPOSITION_LIMIT');
  return value;
}

export function chooseCompositionContract(draft: CompositionDraftV1, sourceHash: string): CompositionDraftV1 {
  const source = draft.sources.find((entry) => entry.sha256 === sourceHash);
  if (!source) return fail('COMPOSITION_CONTRACT_REQUIRED');
  return {
    ...draft,
    contractSourceHash: sourceHash,
    phaseBindings: draft.phaseBindings.map((entry) => ({
      ...entry,
      contractPhaseId: entry.sourceHash === sourceHash ? entry.phaseId : null,
    })),
    manualAcknowledged: false,
  };
}

/** Deterministic data compilation. No allocation, game commands or source writes. */
export async function compileComposition(raw: CompositionDraftV1): Promise<CompositionPreview> {
  if (!validCompositionDraft(raw)) return fail('COMPOSITION_INVALID_DRAFT');
  const draft = structuredClone(raw);
  if (!draft.manualAcknowledged) return fail('COMPOSITION_ACKNOWLEDGMENT_REQUIRED');
  if (!draft.name.fa.trim() && !draft.name.en.trim()) return fail('COMPOSITION_NAME_REQUIRED');
  if (!draft.sources.length) return fail('COMPOSITION_SOURCE_REQUIRED');
  const sources = [...draft.sources].sort((a, b) => compare(a.sha256, b.sha256));
  const base = sources.find((source) => source.sha256 === draft.contractSourceHash);
  if (!base) return fail('COMPOSITION_CONTRACT_REQUIRED');
  const identities = new Set<string>();
  for (const source of sources) {
    if (source.scenarioId === draft.outputId) return fail('COMPOSITION_OUTPUT_SOURCE');
    const identity = JSON.stringify([source.scenarioId, source.version]);
    if (identities.has(identity)) return fail('COMPOSITION_DUPLICATE_SOURCE');
    identities.add(identity);
  }
  const hashes = await Promise.all(sources.map((source) => scenarioDigest(source.snapshot)));
  if (hashes.some((value, index) => value !== sources[index].sha256)) return fail('COMPOSITION_PIN_CHANGED');
  let budget = 100000;
  const charge = (steps = 1) => {
    budget -= steps;
    if (budget < 0) fail('COMPOSITION_BUDGET');
  };
  const totalRoles = sources.reduce((sum, source) => sum + source.snapshot.roles.length, 0);
  const totalTeams = sources.reduce((sum, source) => sum + source.snapshot.teams.length, 0);
  const totalItems = sources.reduce(
    (sum, source) => sum + (source.snapshot.items?.definitions.length ?? 0),
    0,
  );
  if (totalRoles > 500 || totalTeams + draft.customTeams.length > 100 || totalItems > 1000)
    return fail('COMPOSITION_LIMIT');
  const exactMap = <T>(entries: readonly T[], getKey: (entry: T) => string) => {
    const map = new Map<string, T>();
    for (const entry of entries) {
      charge();
      const id = getKey(entry);
      if (map.has(id)) fail('COMPOSITION_DUPLICATE_BINDING');
      map.set(id, entry);
    }
    return map;
  };
  const roleCounts = exactMap(draft.roles, (entry) => key(entry.sourceHash, entry.roleId));
  const teams = exactMap(draft.teamBindings, (entry) => key(entry.sourceHash, entry.teamId));
  const phases = exactMap(draft.phaseBindings, (entry) => key(entry.sourceHash, entry.phaseId));
  const customTeams = exactMap(draft.customTeams, (entry) => entry.id);
  if (
    roleCounts.size !== totalRoles ||
    teams.size !== totalTeams ||
    phases.size !== sources.reduce((sum, source) => sum + source.snapshot.phases.length, 0)
  )
    return fail('COMPOSITION_BINDING_REQUIRED');
  const mappings = new Map<string, string>();
  const registry = new Map<string, TeamDefinition>();
  const tag: Record<CompositionEntityKind, string> = {
    team: 't',
    role: 'r',
    ability: 'a',
    phase: 'p',
    item: 'i',
    source: 's',
    'rule-ref': 'q',
  };
  const idKey = (sourceHash: string, kind: CompositionEntityKind, id: string) =>
    JSON.stringify([sourceHash, kind, id]);
  const originalId = (sourceHash: string, kind: CompositionEntityKind, id: string) => {
    charge();
    return mappings.get(idKey(sourceHash, kind, id)) ?? fail('COMPOSITION_UNKNOWN_REFERENCE');
  };
  const allRuleRefs = (value: unknown, found: Set<string>): void => {
    charge();
    if (Array.isArray(value)) value.forEach((child) => allRuleRefs(child, found));
    else if (value && typeof value === 'object')
      for (const [property, child] of Object.entries(value)) {
        if (property === 'ruleRefs' && Array.isArray(child)) child.forEach((ref) => found.add(ref as string));
        else if (property !== 'composition') allRuleRefs(child, found);
      }
  };
  for (const source of sources) {
    const s = source.snapshot;
    const refs = new Set<string>();
    allRuleRefs(s, refs);
    const knownSources = new Set(s.provenance.sources.map((entry) => entry.id));
    const ids: Record<CompositionEntityKind, string[]> = {
      team: s.teams.map((entry) => entry.id),
      role: s.roles.map((entry) => entry.id),
      ability: s.roles.flatMap((entry) => entry.abilities.map((ability) => ability.id)),
      phase: s.phases.map((entry) => entry.id),
      item: s.items?.definitions.map((entry) => entry.id) ?? [],
      source: [...knownSources],
      'rule-ref': [...refs].filter((ref) => !knownSources.has(ref)),
    };
    for (const kind of Object.keys(ids) as CompositionEntityKind[])
      unique(ids[kind])
        .sort(compare)
        .forEach((id, index) => {
          charge();
          mappings.set(idKey(source.sha256, kind, id), `c:${source.sha256}:${tag[kind]}:${index}`);
        });
    for (const team of s.teams) registry.set(key(source.sha256, team.id), team);
  }
  for (const id of customTeams.keys())
    if ([...mappings].some(([mappedKey, mappedId]) => JSON.parse(mappedKey)[1] === 'team' && mappedId === id))
      return fail('COMPOSITION_ID_COLLISION');
  const sourceIds = new Set(sources.map((source) => source.sha256));
  for (const entry of draft.roles)
    if (
      !sources.some(
        (source) =>
          source.sha256 === entry.sourceHash &&
          source.snapshot.roles.some((role) => role.id === entry.roleId),
      )
    )
      return fail('COMPOSITION_UNKNOWN_REFERENCE');
  for (const entry of draft.teamBindings)
    if (!registry.has(key(entry.sourceHash, entry.teamId))) return fail('COMPOSITION_UNKNOWN_REFERENCE');
  const basePhases = new Set(base.snapshot.phases.map((phase) => phase.id));
  for (const entry of draft.phaseBindings) {
    if (
      !sourceIds.has(entry.sourceHash) ||
      !sources
        .find((source) => source.sha256 === entry.sourceHash)!
        .snapshot.phases.some((phase) => phase.id === entry.phaseId)
    )
      return fail('COMPOSITION_UNKNOWN_REFERENCE');
    if (entry.contractPhaseId === null || !basePhases.has(entry.contractPhaseId))
      return fail('COMPOSITION_PHASE_BINDING_REQUIRED');
    if (entry.sourceHash === base.sha256 && entry.contractPhaseId !== entry.phaseId)
      return fail('COMPOSITION_BASE_PHASE_CHANGED');
  }
  const teamId = (sourceHash: string, id: string): string => {
    const entry = teams.get(key(sourceHash, id)) ?? fail('COMPOSITION_BINDING_REQUIRED');
    if (entry.destination.kind === 'custom') {
      if (!customTeams.has(entry.destination.teamId)) return fail('COMPOSITION_UNKNOWN_REFERENCE');
      return entry.destination.teamId;
    }
    if (!registry.has(key(entry.destination.sourceHash, entry.destination.teamId)))
      return fail('COMPOSITION_UNKNOWN_REFERENCE');
    return originalId(entry.destination.sourceHash, 'team', entry.destination.teamId);
  };
  const phaseId = (sourceHash: string, id: string): string => {
    const target = phases.get(key(sourceHash, id))?.contractPhaseId;
    if (!target) return fail('COMPOSITION_PHASE_BINDING_REQUIRED');
    return originalId(base.sha256, 'phase', target);
  };
  const sourceRefs = new Map(
    sources.map((source) => [
      source.sha256,
      new Set(source.snapshot.provenance.sources.map((entry) => entry.id)),
    ]),
  );
  const refs = (sourceHash: string, ids: readonly string[]) =>
    ids.map((id) => originalId(sourceHash, sourceRefs.get(sourceHash)!.has(id) ? 'source' : 'rule-ref', id));
  const predicate = (sourceHash: string, value: Predicate): Predicate => {
    charge();
    switch (value.op) {
      case 'literal':
      case 'phase-resolved':
        return value;
      case 'all':
      case 'any':
        return { ...value, args: value.args.map((arg) => predicate(sourceHash, arg)) };
      case 'not':
        return { ...value, arg: predicate(sourceHash, value.arg) };
      case 'count-players':
        return { ...value, teamId: value.teamId === null ? null : teamId(sourceHash, value.teamId) };
      case 'compare-team-counts':
        return {
          ...value,
          leftTeamId: teamId(sourceHash, value.leftTeamId),
          rightTeamId: teamId(sourceHash, value.rightTeamId),
        };
      case 'player-status':
      case 'player-team':
        return fail('COMPOSITION_PLAYER_PREDICATE');
      default:
        return fail('COMPOSITION_UNSUPPORTED_VARIANT');
    }
  };
  const effect = (sourceHash: string, value: EffectDefinition): EffectDefinition => {
    charge();
    switch (value.kind) {
      case 'manual':
      case 'eliminate':
      case 'revive':
      case 'observe':
      case 'protect':
        return value;
      case 'change-team':
        return { ...value, teamId: teamId(sourceHash, value.teamId) };
      case 'block':
      case 'redirect':
        return {
          ...value,
          abilityIds:
            value.abilityIds === null
              ? null
              : value.abilityIds.map((id) => originalId(sourceHash, 'ability', id)),
        };
      case 'defer':
        return {
          ...value,
          targetPolicy: {
            ...value.targetPolicy,
            teamIds:
              value.targetPolicy.teamIds === null
                ? null
                : unique(value.targetPolicy.teamIds.map((id) => teamId(sourceHash, id))),
          },
          effect:
            value.effect.kind === 'change-team'
              ? { ...value.effect, teamId: teamId(sourceHash, value.effect.teamId) }
              : value.effect,
        };
      default:
        return fail('COMPOSITION_UNSUPPORTED_VARIANT');
    }
  };
  const outputTeams = new Map<string, TeamDefinition>();
  for (const entry of draft.teamBindings) {
    const id = teamId(entry.sourceHash, entry.teamId);
    const definition =
      entry.destination.kind === 'custom'
        ? customTeams.get(entry.destination.teamId)!
        : registry.get(key(entry.destination.sourceHash, entry.destination.teamId))!;
    outputTeams.set(id, { ...definition, id });
  }
  for (const team of draft.customTeams) {
    if (outputTeams.has(team.id) && canonicalJson(outputTeams.get(team.id)) !== canonicalJson(team))
      return fail('COMPOSITION_ID_COLLISION');
    outputTeams.set(team.id, team);
  }
  const roles = sources.flatMap((source) =>
    source.snapshot.roles.map((role) => {
      charge();
      return {
        ...role,
        id: originalId(source.sha256, 'role', role.id),
        teamId: teamId(source.sha256, role.teamId),
        requiresRoleIds: role.requiresRoleIds.map((id) => originalId(source.sha256, 'role', id)),
        excludesRoleIds: role.excludesRoleIds.map((id) => originalId(source.sha256, 'role', id)),
        ruleRefs: refs(source.sha256, role.ruleRefs),
        abilities: role.abilities.map((ability) => {
          charge();
          return {
            ...ability,
            id: originalId(source.sha256, 'ability', ability.id),
            phaseIds: unique(ability.phaseIds.map((id) => phaseId(source.sha256, id))),
            targets: {
              ...ability.targets,
              teams:
                ability.targets.teams === null
                  ? null
                  : unique(ability.targets.teams.map((id) => teamId(source.sha256, id))),
              ruleRefs: refs(source.sha256, ability.targets.ruleRefs),
            },
            effects: ability.effects.map((entry) => effect(source.sha256, entry)),
            ruleRefs: refs(source.sha256, ability.ruleRefs),
          };
        }),
      };
    }),
  );
  const counts = sources.flatMap((source) =>
    source.snapshot.roles.map((role) => ({
      roleId: originalId(source.sha256, 'role', role.id),
      count: roleCounts.get(key(source.sha256, role.id))?.count ?? fail('COMPOSITION_BINDING_REQUIRED'),
    })),
  );
  const playerCount = counts.reduce((sum, entry) => sum + entry.count, 0);
  if (playerCount < 1 || playerCount > 1000) return fail('COMPOSITION_DECK_SIZE');
  const pins = new Map<string, CompositionSourcePin>();
  const pinIdentities = new Map<string, string>();
  for (const source of sources) {
    for (const pin of [source, ...(source.snapshot.composition?.sources ?? [])]) {
      charge();
      if (pin.scenarioId === draft.outputId) return fail('COMPOSITION_OUTPUT_SOURCE');
      const identity = JSON.stringify([pin.scenarioId, pin.version]);
      if (pinIdentities.has(identity) && pinIdentities.get(identity) !== pin.sha256)
        return fail('COMPOSITION_SOURCE_CONFLICT');
      pinIdentities.set(identity, pin.sha256);
      const summary = {
        scenarioId: pin.scenarioId,
        version: pin.version,
        sha256: pin.sha256,
        name: pin.name,
      };
      if (pins.has(pin.sha256) && canonicalJson(pins.get(pin.sha256)) !== canonicalJson(summary))
        return fail('COMPOSITION_SOURCE_CONFLICT');
      pins.set(pin.sha256, summary);
    }
  }
  if (pins.size > 100) return fail('COMPOSITION_LINEAGE_LIMIT');
  const inherited = new Map<string, CompositionDerivation[]>();
  for (const source of sources)
    for (const entry of source.snapshot.composition?.derivations ?? []) {
      charge();
      const lookup = idKey(source.sha256, entry.kind, entry.outputId);
      inherited.set(lookup, [...(inherited.get(lookup) ?? []), entry]);
    }
  const derivations: CompositionDerivation[] = [];
  for (const [mapKey, output] of mappings) {
    charge();
    const [sourceHash, kind, sourceId] = JSON.parse(mapKey) as [string, CompositionEntityKind, string];
    const ancestors = new Map<string, { sourceHash: string; sourceId: string }>();
    for (const previous of inherited.get(idKey(sourceHash, kind, sourceId)) ?? []) {
      charge();
      for (const origin of [previous, ...previous.lineage]) {
        charge();
        ancestors.set(key(origin.sourceHash, origin.sourceId), {
          sourceHash: origin.sourceHash,
          sourceId: origin.sourceId,
        });
      }
    }
    if (ancestors.size > 16) return fail('COMPOSITION_LINEAGE_LIMIT');
    derivations.push({
      kind,
      outputId:
        kind === 'team'
          ? teamId(sourceHash, sourceId)
          : kind === 'phase'
            ? phaseId(sourceHash, sourceId)
            : output,
      sourceHash,
      sourceId,
      lineage: [...ancestors.values()].sort((a, b) =>
        compare(key(a.sourceHash, a.sourceId), key(b.sourceHash, b.sourceId)),
      ),
    });
  }
  if (derivations.length > 5000) return fail('COMPOSITION_LINEAGE_LIMIT');
  const items = sources.flatMap((source) =>
    (source.snapshot.items?.definitions ?? []).map((item) => ({
      ...item,
      id: originalId(source.sha256, 'item', item.id),
      ruleRefs: refs(source.sha256, item.ruleRefs),
    })),
  );
  const scenario: ScenarioDefinition = {
    schemaVersion: 1,
    engineContract: '1.0.0',
    id: draft.outputId,
    familyId: draft.outputId,
    version: draft.outputVersion,
    name: draft.name,
    description: draft.description,
    execution: 'manual',
    requiredCapabilities: unique([
      'setup.v1',
      'allocation.v1',
      'phase-graph.v1',
      'manual-ruling.v1',
      'target-validation.v1',
      'vote-record.v1',
      ...sources.flatMap((source) => source.snapshot.requiredCapabilities),
      ...(base.snapshot.abilityOwnership ? ['ability-ownership.v1'] : []),
      ...(sources.some((source) => source.snapshot.items) ? ['item-ownership.v1'] : []),
    ]).sort(compare),
    teams: [...outputTeams.values()].sort((a, b) => compare(a.id, b.id)),
    roles,
    phases: base.snapshot.phases.map((phase) => {
      const { voting: _voting, actorOrder: _actorOrder, ...retained } = phase;
      return {
        ...retained,
        id: phaseId(base.sha256, phase.id),
        resolution: 'manual',
        wakeOrder: phase.wakeOrder.map((id) => originalId(base.sha256, 'role', id)),
        collectionOrder: phase.collectionOrder.map((id) => originalId(base.sha256, 'ability', id)),
        effectOrder: phase.effectOrder.map((id) => originalId(base.sha256, 'ability', id)),
        transitions: phase.transitions.map((transition) => ({
          ...transition,
          to: phaseId(base.sha256, transition.to),
          when: predicate(base.sha256, transition.when),
          ruleRefs: refs(base.sha256, transition.ruleRefs),
        })),
      };
    }),
    initialPhaseId: phaseId(base.sha256, base.snapshot.initialPhaseId),
    presets: [
      {
        id: 'composition-deck',
        name: { fa: 'ترکیب شخصی انتخاب‌شده', en: 'Selected custom deck' },
        playerCount,
        roles: counts.filter((entry) => entry.count > 0),
      },
    ],
    winRules: [],
    provenance: {
      kind: 'user',
      declaredRulesStatus: 'custom',
      sources: sources.flatMap((source) =>
        source.snapshot.provenance.sources.map((ruleSource) => ({
          ...ruleSource,
          id: originalId(source.sha256, 'source', ruleSource.id),
        })),
      ),
      unresolved: sources.flatMap((source) =>
        source.snapshot.provenance.unresolved.map(
          (entry) => `${source.scenarioId}@${source.version}: ${entry}`,
        ),
      ),
    },
    ...(sources.some((source) => source.snapshot.items) ? { items: { version: 1, definitions: items } } : {}),
    ...(base.snapshot.abilityOwnership ? { abilityOwnership: base.snapshot.abilityOwnership } : {}),
    composition: {
      version: 1,
      sources: [...pins.values()].sort((a, b) => compare(a.sha256, b.sha256)),
      contractSourceHash: base.sha256,
      derivations,
      manualAcknowledged: true,
    },
  };
  const checked = validateScenario(scenario);
  if (!checked.valid || !checked.scenario)
    throw new CompositionError('COMPOSITION_RESTRICTIONS', checked.issues);
  exportScenarioPackage([checked.scenario]);
  return {
    scenario: checked.scenario,
    playerCount,
    omissions: compositionOmissions(draft),
  };
}

export function compositionOmissions(draft: CompositionDraftV1): CompositionPreview['omissions'] {
  const base = draft.sources.find((source) => source.sha256 === draft.contractSourceHash);
  return {
    wins: draft.sources.reduce((sum, source) => sum + source.snapshot.winRules.length, 0),
    votingPhases: draft.sources.reduce(
      (sum, source) => sum + source.snapshot.phases.filter((phase) => phase.voting).length,
      0,
    ),
    orderedPhases: draft.sources.reduce(
      (sum, source) =>
        sum +
        source.snapshot.phases.filter(
          (phase) =>
            phase.resolution !== 'manual' ||
            phase.effectOrder.length ||
            phase.collectionOrder.length ||
            phase.actorOrder,
        ).length,
      0,
    ),
    ownershipMismatches: base
      ? draft.sources.filter(
          (source) =>
            canonicalJson(source.snapshot.abilityOwnership ?? null) !==
            canonicalJson(base.snapshot.abilityOwnership ?? null),
        ).length
      : 0,
  };
}
