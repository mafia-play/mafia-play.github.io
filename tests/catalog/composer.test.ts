import { describe, expect, it } from 'vitest';
import { manualScenario } from '../../src/data/manual-scenario';
import { workshopScenario } from '../../src/data/workshop-scenario';
import {
  createGame,
  executeCommand,
  projectPrivateRole,
  projectPublicGame,
  replayGame,
  validateScenario,
} from '../../src/domain';
import type { GameEvent, ScenarioDefinition } from '../../src/domain/types';
import {
  addComposerSource,
  chooseCompositionContract,
  compileComposition,
  emptyCompositionDraft,
  pinComposerSource,
  validCompositionDraft,
  type CompositionDraftV1,
} from '../../src/features/catalog/composer';
import { exportScenarioPackage, parseScenarioPackage } from '../../src/features/catalog/packages';
import { votingGame } from '../domain/voting-fixtures';

const source = (id: string): ScenarioDefinition => ({ ...structuredClone(manualScenario), id, familyId: id });
const rawId = (hash: string, kind: string, index: number) => `c:${hash}:${kind}:${index}`;
async function ready(definitions: ScenarioDefinition[]): Promise<CompositionDraftV1> {
  let draft = emptyCompositionDraft('composed-fixture');
  for (const definition of definitions) draft = addComposerSource(draft, await pinComposerSource(definition));
  draft = chooseCompositionContract(draft, draft.sources[0].sha256);
  return {
    ...draft,
    roles: draft.roles.map((entry) => ({ ...entry, count: 1 })),
    phaseBindings: draft.phaseBindings.map((entry) => ({ ...entry, contractPhaseId: entry.phaseId })),
    manualAcknowledged: true,
  };
}
function richSource(): ScenarioDefinition {
  const value = structuredClone(source('donor')) as any;
  value.roles[0].requiresRoleIds = ['mafia'];
  value.roles[0].ruleRefs = ['native-rule'];
  value.provenance.sources = [
    {
      id: 'native-rule',
      title: 'TEST_ONLY source',
      url: 'https://example.invalid/native',
      locator: '#native-rule',
      accessedAt: null,
    },
  ];
  value.roles[0].abilities = [
    {
      id: 'borrowed',
      name: { fa: 'TEST_ONLY', en: 'TEST_ONLY borrowed' },
      description: { fa: '', en: 'Keep literal citizens, borrowed and native-rule text' },
      phaseIds: ['day', 'night'],
      targets: {
        min: 2,
        max: 2,
        unique: true,
        self: 'allowed',
        statuses: ['alive'],
        teams: ['citizens', 'mafia'],
        repeat: 'never',
        recheck: 'both',
        ruleRefs: ['native-rule'],
      },
      maxUses: 3,
      consumeOn: 'submission',
      ruleRefs: ['native-rule', 'unattributed'],
      effects: [
        { kind: 'eliminate', target: 'selected' },
        { kind: 'revive', target: 'actor' },
        { kind: 'change-team', target: 'selected', teamId: 'mafia' },
        { kind: 'observe', target: 'selected', observation: 'role' },
        {
          kind: 'protect',
          target: 'actor',
          against: ['eliminate'],
          limit: 'one-effect',
          duration: 'phase',
          stacking: 'queue',
        },
        { kind: 'block', target: 'selected', abilityIds: ['borrowed'], duration: 'phase' },
        {
          kind: 'redirect',
          from: { kind: 'selected', index: 1 },
          to: { kind: 'actor' },
          abilityIds: ['borrowed'],
          limit: 'one-intent',
          chaining: 'single-hop',
          duration: 'phase',
          stacking: 'first-match',
        },
        {
          kind: 'defer',
          target: 'selected',
          afterTransitions: 2,
          sourcePolicy: { statuses: ['alive', 'eliminated'], mayAct: 'ignored', role: 'any', team: 'any' },
          targetPolicy: { statuses: ['alive'], mayBeTargeted: 'required', teamIds: ['citizens', 'mafia'] },
          effect: { kind: 'change-team', teamId: 'mafia' },
        },
        { kind: 'manual', instruction: { fa: '', en: 'Do not rewrite citizens or native-rule here' } },
      ],
    },
  ];
  value.items = {
    version: 1,
    definitions: [
      {
        id: 'borrowed',
        name: { fa: '', en: 'TEST_ONLY item' },
        description: { fa: '', en: '' },
        ruleRefs: ['native-rule'],
      },
    ],
  };
  value.requiredCapabilities = [
    'phase-protection.v1',
    'phase-block.v1',
    'phase-redirect.v1',
    'phase-deferred.v1',
    'item-ownership.v1',
  ];
  return value;
}

describe('manual composition compilation', () => {
  it('keeps exact source identities and deterministically namespaces reused IDs', async () => {
    const a = source('source-a'),
      b = source('source-b');
    const before = JSON.stringify([a, b]);
    const draft = await ready([a, b]);
    const { scenario, playerCount } = await compileComposition(draft);
    expect(scenario.execution).toBe('manual');
    expect(scenario.winRules).toEqual([]);
    expect(scenario.roles).toHaveLength(6);
    expect(scenario.teams).toHaveLength(6);
    expect(playerCount).toBe(6);
    expect(
      scenario.roles
        .filter((role) => role.name.en === 'Citizen')
        .map((role) => role.id)
        .sort(),
    ).toEqual(draft.sources.map((pin) => rawId(pin.sha256, 'r', 0)).sort());
    expect(scenario.initialPhaseId).toBe(rawId(draft.sources[0].sha256, 'p', 0));
    expect(scenario.provenance).toMatchObject({ kind: 'user', declaredRulesStatus: 'custom' });
    expect(scenario.composition?.sources).toEqual(
      expect.arrayContaining(draft.sources.map(({ snapshot: _snapshot, ...pin }) => pin)),
    );
    expect(JSON.stringify([a, b])).toBe(before);
    expect(validateScenario(scenario)).toMatchObject({ valid: true, executable: false });
    expect(parseScenarioPackage(exportScenarioPackage([scenario]))).toEqual([scenario]);
    const reversed = await compileComposition({
      ...draft,
      sources: [...draft.sources].reverse(),
      roles: [...draft.roles].reverse(),
      teamBindings: [...draft.teamBindings].reverse(),
      phaseBindings: [...draft.phaseBindings].reverse(),
    });
    expect(reversed).toEqual({
      scenario,
      playerCount,
      omissions: { wins: 0, votingPhases: 0, orderedPhases: 0, ownershipMismatches: 0 },
    });
  });

  it('never adds cards when a source or its companions are added', async () => {
    const pin = await pinComposerSource(workshopScenario);
    const draft = addComposerSource(emptyCompositionDraft('empty-deck'), pin);
    expect(draft.roles.every((entry) => entry.count === 0)).toBe(true);
    await expect(
      compileComposition({ ...chooseCompositionContract(draft, pin.sha256), manualAcknowledged: true }),
    ).rejects.toMatchObject({ code: 'COMPOSITION_DECK_SIZE' });
  });

  it('maps every native effect/reference explicitly and preserves native text, art and selected indexes', async () => {
    const donor = richSource();
    const initial = await ready([source('base'), donor]);
    const donorPin = initial.sources[1];
    const basePin = initial.sources[0];
    const draft = {
      ...initial,
      teamBindings: initial.teamBindings.map((entry) =>
        entry.sourceHash === donorPin.sha256
          ? {
              ...entry,
              destination: { kind: 'source' as const, sourceHash: basePin.sha256, teamId: 'citizens' },
            }
          : entry,
      ),
      phaseBindings: initial.phaseBindings.map((entry) =>
        entry.sourceHash === donorPin.sha256 ? { ...entry, contractPhaseId: 'night' } : entry,
      ),
    };
    const { scenario } = await compileComposition(draft);
    const role = scenario.roles.find((entry) => entry.id === rawId(donorPin.sha256, 'r', 0))!;
    const ability = role.abilities[0];
    const team = rawId(basePin.sha256, 't', 0);
    const nativeRef = rawId(donorPin.sha256, 's', 0);
    expect(role.teamId).toBe(team);
    expect(role.requiresRoleIds).toEqual([rawId(donorPin.sha256, 'r', 2)]);
    expect(role.iconId).toBe(donor.roles[0].iconId);
    expect(role.ruleRefs).toEqual([nativeRef]);
    expect(ability.phaseIds).toEqual([rawId(basePin.sha256, 'p', 1)]);
    expect(ability.targets.teams).toEqual([team]);
    expect(ability.targets.ruleRefs).toEqual([nativeRef]);
    expect(ability.ruleRefs).toEqual([nativeRef, rawId(donorPin.sha256, 'q', 0)]);
    expect(ability.description.en).toBe('Keep literal citizens, borrowed and native-rule text');
    expect(ability.consumeOn).toBe('submission');
    expect(ability.maxUses).toBe(3);
    expect(ability.effects).toEqual([
      donor.roles[0].abilities[0].effects[0],
      donor.roles[0].abilities[0].effects[1],
      { kind: 'change-team', target: 'selected', teamId: team },
      donor.roles[0].abilities[0].effects[3],
      donor.roles[0].abilities[0].effects[4],
      { kind: 'block', target: 'selected', abilityIds: [rawId(donorPin.sha256, 'a', 0)], duration: 'phase' },
      { ...donor.roles[0].abilities[0].effects[6], abilityIds: [rawId(donorPin.sha256, 'a', 0)] },
      {
        ...donor.roles[0].abilities[0].effects[7],
        targetPolicy: { statuses: ['alive'], mayBeTargeted: 'required', teamIds: [team] },
        effect: { kind: 'change-team', teamId: team },
      },
      donor.roles[0].abilities[0].effects[8],
    ]);
    expect(scenario.items?.definitions[0]).toMatchObject({
      id: rawId(donorPin.sha256, 'i', 0),
      ruleRefs: [nativeRef],
    });
    expect(scenario.provenance.sources[0]).toEqual({ ...donor.provenance.sources[0], id: nativeRef });
    expect(scenario.composition?.derivations).toContainEqual({
      kind: 'team',
      outputId: team,
      sourceHash: donorPin.sha256,
      sourceId: 'mafia',
      lineage: [],
    });
  });

  it('requires manual acknowledgement and explicit donor phase bindings', async () => {
    let draft = await ready([source('a'), source('b')]);
    await expect(compileComposition({ ...draft, manualAcknowledged: false })).rejects.toMatchObject({
      code: 'COMPOSITION_ACKNOWLEDGMENT_REQUIRED',
    });
    draft = {
      ...draft,
      phaseBindings: draft.phaseBindings.map((entry, index) =>
        index === 2 ? { ...entry, contractPhaseId: null } : entry,
      ),
    };
    await expect(compileComposition(draft)).rejects.toMatchObject({
      code: 'COMPOSITION_PHASE_BINDING_REQUIRED',
    });
    await expect(compileComposition({ ...draft, contractSourceHash: null })).rejects.toMatchObject({
      code: 'COMPOSITION_CONTRACT_REQUIRED',
    });
  });

  it('does not inherit source wins, voting or automatic order semantics', async () => {
    const definition = structuredClone(workshopScenario) as any;
    definition.phases[1].actorOrder = 'seat-descending';
    definition.requiredCapabilities.push('phase-actor-order.v1');
    const draft = await ready([definition]);
    const preview = await compileComposition(draft);
    expect(preview.omissions.wins).toBe(2);
    expect(preview.omissions.orderedPhases).toBe(1);
    expect(preview.scenario.winRules).toEqual([]);
    for (const phase of preview.scenario.phases) {
      expect(phase.resolution).toBe('manual');
      expect(phase).not.toHaveProperty('actorOrder');
      expect(phase).not.toHaveProperty('voting');
    }
    expect(preview.scenario.phases[1].effectOrder).toEqual([
      rawId(draft.sources[0].sha256, 'a', 0),
      rawId(draft.sources[0].sha256, 'a', 1),
    ]);
  });

  it('omits an actual staged policy rather than leaving a hidden configured ballot', async () => {
    const draft = await ready([votingGame().scenario]);
    const preview = await compileComposition(draft);
    expect(preview.omissions.votingPhases).toBe(1);
    expect(preview.scenario.phases.every((phase) => !('voting' in phase))).toBe(true);
    expect(preview.scenario.winRules).toEqual([]);
  });

  it('preserves count limits, companion requirements and exclusions under Custom', async () => {
    const draft = await ready([workshopScenario]);
    const attacker = draft.roles.find((entry) => entry.roleId === 'attacker')!;
    await expect(
      compileComposition({
        ...draft,
        roles: draft.roles.map((entry) => (entry === attacker ? { ...entry, count: 2 } : entry)),
      }),
    ).rejects.toMatchObject({
      code: 'COMPOSITION_RESTRICTIONS',
      issues: expect.arrayContaining([expect.objectContaining({ code: 'ROLE_COPY_LIMIT' })]),
    });
    const required = await ready([richSource()]);
    await expect(
      compileComposition({
        ...required,
        roles: required.roles.map((entry) => (entry.roleId === 'mafia' ? { ...entry, count: 0 } : entry)),
      }),
    ).rejects.toMatchObject({
      issues: expect.arrayContaining([expect.objectContaining({ code: 'ROLE_DEPENDENCY' })]),
    });
    const conflicting = structuredClone(source('conflict')) as any;
    conflicting.roles[0].excludesRoleIds = ['mafia'];
    await expect(compileComposition(await ready([conflicting]))).rejects.toMatchObject({
      issues: expect.arrayContaining([expect.objectContaining({ code: 'ROLE_CONFLICT' })]),
    });
  });

  it('accepts bounded cyclic companions without silently filling their counts', async () => {
    const definition = structuredClone(source('cycle')) as any;
    definition.roles[0].requiresRoleIds = ['mafia'];
    definition.roles[1].requiresRoleIds = ['citizen'];
    const draft = await ready([definition]);
    expect((await compileComposition(draft)).playerCount).toBe(3);
    await expect(
      compileComposition({
        ...draft,
        roles: draft.roles.map((entry) => (entry.roleId === 'mafia' ? { ...entry, count: 0 } : entry)),
      }),
    ).rejects.toMatchObject({ code: 'COMPOSITION_RESTRICTIONS' });
  });

  it('preserves 128-character original IDs without truncation or output overflow', async () => {
    const definition = structuredClone(source('long-ids')) as any;
    definition.roles[0].id = 'r'.repeat(128);
    const draft = await ready([definition]);
    const { scenario } = await compileComposition(draft);
    const origin = scenario.composition!.derivations.find(
      (entry) => entry.kind === 'role' && entry.sourceId === 'r'.repeat(128),
    )!;
    expect(origin.outputId.length).toBeLessThan(90);
    expect(origin.sourceId).toBe('r'.repeat(128));
    expect(scenario.roles.map((role) => role.id)).toContain(origin.outputId);
  });

  it('rewrites selected base predicate teams and refuses source player identities', async () => {
    const definition = structuredClone(source('predicates')) as any;
    definition.phases[0].transitions[0].when = {
      op: 'all',
      args: [
        { op: 'count-players', teamId: 'mafia', status: 'alive', compare: 'gte', value: 1 },
        {
          op: 'not',
          arg: {
            op: 'compare-team-counts',
            leftTeamId: 'mafia',
            rightTeamId: 'citizens',
            status: 'alive',
            compare: 'eq',
          },
        },
      ],
    };
    const draft = await ready([definition]);
    const { scenario } = await compileComposition(draft);
    expect(scenario.phases[0].transitions[0].when).toEqual({
      op: 'all',
      args: [
        {
          op: 'count-players',
          teamId: rawId(draft.sources[0].sha256, 't', 2),
          status: 'alive',
          compare: 'gte',
          value: 1,
        },
        {
          op: 'not',
          arg: {
            op: 'compare-team-counts',
            leftTeamId: rawId(draft.sources[0].sha256, 't', 2),
            rightTeamId: rawId(draft.sources[0].sha256, 't', 0),
            status: 'alive',
            compare: 'eq',
          },
        },
      ],
    });
    definition.phases[0].transitions[0].when = {
      op: 'player-status',
      playerId: 'literal-player',
      status: 'alive',
    };
    await expect(compileComposition(await ready([definition]))).rejects.toMatchObject({
      code: 'COMPOSITION_PLAYER_PREDICATE',
    });
  });

  it('supports explicitly created independent teams without matching labels', async () => {
    const draft = await ready([source('teams')]);
    const { scenario } = await compileComposition({
      ...draft,
      customTeams: [{ id: 'independent-two', name: { fa: '', en: 'Independent' }, symbol: 'star' }],
      teamBindings: draft.teamBindings.map((entry) =>
        entry.teamId === 'mafia'
          ? { ...entry, destination: { kind: 'custom', teamId: 'independent-two' } }
          : entry,
      ),
    });
    expect(scenario.teams.filter((team) => team.name.en === 'Independent')).toHaveLength(2);
    expect(scenario.roles.find((role) => role.name.en === 'Mafia member')?.teamId).toBe('independent-two');
  });

  it('retains only the explicitly selected ownership contract and exposes mismatches', async () => {
    const owned = {
      ...source('owned'),
      abilityOwnership: { version: 1 as const, initial: 'role-abilities' as const },
    };
    const draft = await ready([source('legacy'), owned]);
    const first = await compileComposition(draft);
    expect(first.scenario).not.toHaveProperty('abilityOwnership');
    expect(first.omissions.ownershipMismatches).toBe(1);
    const chosen = chooseCompositionContract(draft, draft.sources[1].sha256);
    const second = await compileComposition({
      ...chosen,
      phaseBindings: chosen.phaseBindings.map((entry) => ({ ...entry, contractPhaseId: entry.phaseId })),
      manualAcknowledged: true,
    });
    expect(second.scenario.abilityOwnership).toEqual({ version: 1, initial: 'role-abilities' });
    expect(second.scenario.requiredCapabilities).toContain('ability-ownership.v1');
  });

  it('preserves bounded flat composition ancestry when a composed source is reused', async () => {
    const original = await ready([source('ancestor')]);
    const first = (await compileComposition(original)).scenario;
    const secondDraft = { ...(await ready([first])), outputId: 'descendant' };
    const second = (await compileComposition(secondDraft)).scenario;
    expect(second.composition?.sources).toHaveLength(2);
    const origin = second.composition!.derivations.find((entry) => entry.kind === 'role')!;
    expect(origin.lineage).toHaveLength(1);
    expect(origin.lineage[0].sourceHash).toBe(original.sources[0].sha256);
    expect(second).not.toHaveProperty('composition.sources.0.snapshot');
  });

  it.each(['1.0.0', '2.0.0'])(
    'rejects an inherited source output identity at version %s without changing inputs',
    async (outputVersion) => {
      const original = source('original-source');
      const originalBefore = JSON.stringify(original);
      const firstDraft = { ...(await ready([original])), outputId: 'first-composition' };
      const first = (await compileComposition(firstDraft)).scenario;
      const inheritedPins = structuredClone(first.composition!.sources);
      const nextDraft = await ready([first]);
      const before = JSON.stringify([first, nextDraft]);

      await expect(
        compileComposition({ ...nextDraft, outputId: original.id, outputVersion }),
      ).rejects.toMatchObject({ code: 'COMPOSITION_OUTPUT_SOURCE' });
      expect(JSON.stringify([first, nextDraft])).toBe(before);

      const second = (
        await compileComposition({ ...nextDraft, outputId: 'distinct-composition', outputVersion })
      ).scenario;
      expect(second.composition!.sources).toEqual(expect.arrayContaining([...inheritedPins]));
      expect(second.composition!.sources.map((pin) => pin.scenarioId).sort()).toEqual([
        'first-composition',
        'original-source',
      ]);
      const third = (await compileComposition({ ...(await ready([second])), outputId: 'third-composition' }))
        .scenario;
      expect(third.composition!.sources).toEqual(expect.arrayContaining([...second.composition!.sources]));
      expect(third.composition!.sources.map((pin) => pin.scenarioId).sort()).toEqual([
        'distinct-composition',
        'first-composition',
        'original-source',
      ]);
      expect(validateScenario(third).valid).toBe(true);
      expect(first.composition!.sources).toEqual(inheritedPins);
      expect(JSON.stringify([first, nextDraft])).toBe(before);
      expect(JSON.stringify(original)).toBe(originalBefore);
    },
  );

  it('retains both earlier team origins after explicit aliases are composed again', async () => {
    const initial = await ready([source('aliased-ancestor')]);
    const aliased = {
      ...initial,
      teamBindings: initial.teamBindings.map((entry) =>
        entry.teamId === 'mafia'
          ? {
              ...entry,
              destination: {
                kind: 'source' as const,
                sourceHash: initial.sources[0].sha256,
                teamId: 'citizens',
              },
            }
          : entry,
      ),
    };
    const first = (await compileComposition(aliased)).scenario;
    const next = { ...(await ready([first])), outputId: 'aliased-descendant' };
    const second = (await compileComposition(next)).scenario;
    const origin = second.composition!.derivations.find(
      (entry) => entry.kind === 'team' && entry.sourceId === rawId(initial.sources[0].sha256, 't', 0),
    )!;
    expect(origin.lineage.map((entry) => entry.sourceId)).toEqual(['citizens', 'mafia']);
  });
});

describe('composition refusal and provenance boundaries', () => {
  it('rejects a substituted snapshot and keeps the entire input untouched', async () => {
    const draft = structuredClone(await ready([source('pin')])) as any;
    draft.sources[0].snapshot.description.en = 'Changed after pin';
    const before = JSON.stringify(draft);
    await expect(compileComposition(draft)).rejects.toMatchObject({ code: 'COMPOSITION_PIN_CHANGED' });
    expect(JSON.stringify(draft)).toBe(before);
  });

  it('rejects duplicate/conflicting identities, bindings and a source output identity', async () => {
    const draft = await ready([source('unique')]);
    expect(() => addComposerSource(draft, draft.sources[0])).toThrow('COMPOSITION_DUPLICATE_SOURCE');
    await expect(
      compileComposition({ ...draft, sources: [...draft.sources, draft.sources[0]] }),
    ).rejects.toMatchObject({ code: 'COMPOSITION_DUPLICATE_SOURCE' });
    await expect(
      compileComposition({ ...draft, roles: [draft.roles[0], draft.roles[0], draft.roles[2]] }),
    ).rejects.toMatchObject({ code: 'COMPOSITION_DUPLICATE_BINDING' });
    await expect(compileComposition({ ...draft, outputId: 'unique' })).rejects.toMatchObject({
      code: 'COMPOSITION_OUTPUT_SOURCE',
    });
  });

  it('refuses missing, extra and unknown bindings without a name fallback', async () => {
    const draft = await ready([source('bindings')]);
    await expect(compileComposition({ ...draft, roles: draft.roles.slice(1) })).rejects.toMatchObject({
      code: 'COMPOSITION_BINDING_REQUIRED',
    });
    await expect(
      compileComposition({
        ...draft,
        roles: draft.roles.map((entry, index) => (index === 0 ? { ...entry, roleId: 'Citizen' } : entry)),
      }),
    ).rejects.toMatchObject({ code: 'COMPOSITION_UNKNOWN_REFERENCE' });
    await expect(
      compileComposition({
        ...draft,
        teamBindings: draft.teamBindings.map((entry) => ({
          ...entry,
          destination: { kind: 'custom', teamId: 'missing' },
        })),
      }),
    ).rejects.toMatchObject({ code: 'COMPOSITION_UNKNOWN_REFERENCE' });
  });

  it.each([0, 1001])('refuses total card count %s before allocation expansion', async (count) => {
    const draft = await ready([source('counts')]);
    const roles = draft.roles.map((entry, index) => ({
      ...entry,
      count: count === 1001 ? (index < 2 ? (index ? 1 : 1000) : 0) : 0,
    }));
    await expect(compileComposition({ ...draft, roles })).rejects.toMatchObject({
      code: 'COMPOSITION_DECK_SIZE',
    });
  });

  it('accepts allowed repeats at the application ceiling and records one definition', async () => {
    const draft = await ready([source('repeat')]);
    const result = await compileComposition({
      ...draft,
      roles: draft.roles.map((entry, index) => ({ ...entry, count: index === 0 ? 1000 : 0 })),
    });
    expect(result.playerCount).toBe(1000);
    expect(result.scenario.roles).toHaveLength(3);
    expect(result.scenario.presets[0].roles).toEqual([
      { roleId: rawId(draft.sources[0].sha256, 'r', 0), count: 1000 },
    ]);
  });

  it('rejects unknown future effects, unsafe keys, incomplete arrays and oversized draft text', async () => {
    const draft = await ready([richSource()]);
    const future = structuredClone(draft) as any;
    future.sources[0].snapshot.roles[0].abilities[0].effects[0] = { kind: 'run-script', body: 'TEST_ONLY' };
    expect(validCompositionDraft(future)).toBe(false);
    const hostile = JSON.parse(JSON.stringify(draft));
    Object.defineProperty(hostile, '__proto__', { value: {}, enumerable: true });
    expect(validCompositionDraft(hostile)).toBe(false);
    expect(validCompositionDraft({ ...draft, roles: Array(2) })).toBe(false);
    expect(validCompositionDraft({ ...draft, name: { fa: '', en: 'x'.repeat(20001) } })).toBe(false);
    const getter = { ...draft };
    Object.defineProperty(getter, 'name', {
      enumerable: true,
      get: () => {
        throw new Error('must not execute');
      },
    });
    expect(validCompositionDraft(getter)).toBe(false);
  });

  it('refuses aggregate team overflow at source admission and leaves the earlier draft intact', async () => {
    const manyTeams = (id: string) => ({
      ...source(id),
      teams: [
        ...source(id).teams,
        ...Array.from({ length: 48 }, (_, index) => ({
          id: `extra-${index}`,
          name: { fa: '', en: 'TEST_ONLY team' },
          symbol: 'star',
        })),
      ],
    });
    const draft = addComposerSource(
      emptyCompositionDraft('bounded-teams'),
      await pinComposerSource(manyTeams('many-a')),
    );
    const before = JSON.stringify(draft);
    const pin = await pinComposerSource(manyTeams('many-b'));
    expect(() => addComposerSource(draft, pin)).toThrow('COMPOSITION_LIMIT');
    expect(JSON.stringify(draft)).toBe(before);
  });

  it('rejects lineage overflow rather than dropping older origin evidence', async () => {
    const first = structuredClone(
      (await compileComposition(await ready([source('lineage-root')]))).scenario,
    ) as any;
    const origin = first.composition.derivations.find((entry: any) => entry.kind === 'role');
    origin.lineage = Array.from({ length: 16 }, (_, index) => ({
      sourceHash: index.toString(16).padStart(64, '0'),
      sourceId: `earlier-${index}`,
    }));
    first.composition.sources.push(
      ...origin.lineage.map((entry: any, index: number) => ({
        scenarioId: `earlier-${index}`,
        version: '1.0.0',
        sha256: entry.sourceHash,
        name: { fa: '', en: 'TEST_ONLY earlier source' },
      })),
    );
    expect(validateScenario(first).valid).toBe(true);
    const draft = { ...(await ready([first])), outputId: 'lineage-overflow' };
    await expect(compileComposition(draft)).rejects.toMatchObject({ code: 'COMPOSITION_LINEAGE_LIMIT' });
  });

  it('validates pin membership, unique ancestry and unknown metadata versions', async () => {
    const scenario = (await compileComposition(await ready([source('metadata')]))).scenario;
    for (const change of [
      (value: any) => {
        value.composition.contractSourceHash = 'f'.repeat(64);
      },
      (value: any) => {
        value.composition.sources.push(value.composition.sources[0]);
      },
      (value: any) => {
        value.composition.derivations[0].lineage = [
          {
            sourceHash: value.composition.derivations[0].sourceHash,
            sourceId: value.composition.derivations[0].sourceId,
          },
        ];
      },
      (value: any) => {
        value.composition.version = 2;
      },
    ]) {
      const malformed = structuredClone(scenario);
      change(malformed);
      expect(validateScenario(malformed).valid).toBe(false);
    }
    const old = structuredClone(manualScenario);
    const encoded = JSON.stringify(old);
    expect(validateScenario(old).valid).toBe(true);
    expect(JSON.stringify(old)).toBe(encoded);
    expect(old).not.toHaveProperty('composition');
  });

  it('runs through unchanged setup, private/public views and full replay', async () => {
    const { scenario } = await compileComposition(await ready([source('playable')]));
    const players = [1, 2, 3].map((seat) => ({ id: `p${seat}`, name: `TEST_ONLY ${seat}` }));
    const created = createGame({
      id: 'composed-game',
      commandId: 'create-composed',
      at: '2026-12-01T00:00:00.000Z',
      name: 'TEST_ONLY composed session',
      scenario,
      mode: 'custom',
      presetId: 'composition-deck',
      players,
      seats: players.map((player, index) => ({ playerId: player.id, number: index + 1 })),
    });
    expect(created.status).toBe('accepted');
    if (created.status !== 'accepted') throw new Error('creation failed');
    const assigned = executeCommand(created.nextState, {
      commandId: 'allocate-composed',
      gameId: 'composed-game',
      expectedRevision: 1,
      at: '2026-12-01T00:00:01.000Z',
      actor: { kind: 'moderator' },
      command: {
        type: 'set-allocation',
        allocation: players.map((player, index) => ({
          playerId: player.id,
          roleId: scenario.roles[index].id,
        })),
        method: 'ordered',
      },
    });
    expect(assigned.status).toBe('accepted');
    if (assigned.status !== 'accepted') throw new Error('allocation failed');
    expect(projectPrivateRole(assigned.nextState, 'p1')?.role?.name).toEqual(scenario.roles[0].name);
    const publicText = JSON.stringify(projectPublicGame(assigned.nextState));
    expect(publicText).not.toContain('composition');
    expect(publicText).not.toContain('sha256');
    expect(publicText).not.toContain('sourceHash');
    const events: GameEvent[] = [...created.events, ...assigned.events];
    const replayed = replayGame(null, events);
    expect(replayed).toEqual({ valid: true, state: assigned.nextState });
  });
});
