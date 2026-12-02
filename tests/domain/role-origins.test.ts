import { describe, expect, it } from 'vitest';
import { manualScenario } from '../../src/data/manual-scenario';
import { projectPrivateRole, projectPublicGame, roleOrigin, validateScenario } from '../../src/domain';
import { run } from './fixtures';
import { originGame, originScenario, SOURCE_A, SOURCE_B } from './composition-origin-fixtures';

const expectedA = {
  kind: 'derived',
  name: { fa: 'منبع مشترک', en: 'Same source name' },
  scenarioId: 'TEST_ONLY_source_a',
  version: '1.0.0',
  roleId: 'citizen',
};
const expectedB = { ...expectedA, scenarioId: 'TEST_ONLY_source_b' };

describe('current-role origin allowlist', () => {
  it('identifies equal role/source labels by exact definition IDs and returns detached text only', () => {
    const scenario = originScenario();
    expect(validateScenario(scenario).valid).toBe(true);
    const before = JSON.stringify(scenario);
    expect(roleOrigin(scenario, 'a-citizen')).toEqual(expectedA);
    expect(roleOrigin(scenario, 'b-citizen')).toEqual(expectedB);
    expect(roleOrigin(scenario, 'Citizen')).toBeNull();
    const origin = roleOrigin(scenario, 'a-citizen')!;
    expect(origin.name).not.toBe(scenario.composition!.sources[0].name);
    expect(JSON.stringify(scenario)).toBe(before);
  });

  it('projects only the current role origin and no other source, hashes, lineage or counts', () => {
    const scenario = structuredClone(originScenario()) as any;
    scenario.composition.derivations[0].lineage = [
      { sourceHash: SOURCE_B, sourceId: 'TEST_ONLY_ancestor_role' },
    ];
    const state = originGame(scenario);
    const view = projectPrivateRole(state, 'p1')!;
    expect(view.role?.origin).toEqual(expectedA);
    expect(JSON.stringify(view)).not.toMatch(
      /TEST_ONLY_source_b|TEST_ONLY_ancestor_role|sourceHash|sha256|lineage|derivations|presets|roleCounts/,
    );
    expect(JSON.stringify(view)).not.toContain(SOURCE_A);
    expect(Object.keys(view.role!.origin!).sort()).toEqual([
      'kind',
      'name',
      'roleId',
      'scenarioId',
      'version',
    ]);
  });

  it('uses current role identity after a reasoned role change instead of the initial dealt role', () => {
    let state = originGame();
    const publicBefore = projectPublicGame(state);
    state = run(state, { type: 'start-game' }).state;
    state = run(state, {
      type: 'record-manual-ruling',
      rulingId: 'TEST_ONLY_change_identity',
      issueCodes: [],
      reason: 'TEST_ONLY current role correction',
      effects: [{ kind: 'set-role', playerId: 'p1', roleId: 'b-citizen' }],
      resolvesPhase: false,
    }).state;
    expect(state.players[0].initialRoleId).toBe('a-citizen');
    expect(state.players[0].roleId).toBe('b-citizen');
    expect(projectPrivateRole(state, 'p1')?.role?.origin).toEqual(expectedB);
    expect(JSON.stringify(projectPublicGame(state))).not.toMatch(
      /"origin":|TEST_ONLY_source|Same source name|"composition":/,
    );
    expect(projectPublicGame(state).players).toEqual(publicBefore.players);
  });

  it('keeps current-role provenance separate from a borrowed ability grant', () => {
    const scenario = structuredClone(originScenario()) as any;
    scenario.abilityOwnership = { version: 1, initial: 'role-abilities' };
    scenario.requiredCapabilities = ['ability-ownership.v1'];
    scenario.roles[0].abilities = [
      {
        id: 'TEST_ONLY_power',
        name: { fa: '', en: 'TEST_ONLY borrowed ability' },
        description: { fa: '', en: 'TEST_ONLY owned description' },
        phaseIds: ['day'],
        maxUses: 1,
        consumeOn: 'success',
        targets: {
          min: 1,
          max: 1,
          unique: true,
          self: 'allowed',
          statuses: ['alive'],
          teams: null,
          repeat: 'allowed',
          recheck: 'both',
          ruleRefs: [],
        },
        effects: [{ kind: 'observe', observation: 'status', target: 'selected' }],
        ruleRefs: [],
      },
    ];
    let state = run(originGame(scenario), { type: 'start-game' }).state;
    state = run(state, {
      type: 'transfer-ability',
      abilityGrantId: 'ability:2:0',
      fromPlayerId: 'p1',
      toPlayerId: 'p2',
      reason: 'TEST_ONLY borrowed power',
    }).state;
    const view = projectPrivateRole(state, 'p2')!;
    expect(view.role?.origin).toEqual(expectedB);
    expect(view.abilities).toEqual([
      {
        name: { fa: '', en: 'TEST_ONLY borrowed ability' },
        description: { fa: '', en: 'TEST_ONLY owned description' },
      },
    ]);
    expect(JSON.stringify(view)).not.toMatch(/abilityGrantId|abilityOwnership|TEST_ONLY_source_a/);
  });

  it.each(['missing', 'ambiguous', 'unknown-pin'])(
    'uses a local custom identity for %s origin claims without choosing a source',
    (condition) => {
      const scenario = structuredClone(originScenario()) as any;
      if (condition === 'missing')
        scenario.composition.derivations = scenario.composition.derivations.filter(
          (entry: any) => entry.outputId !== 'a-citizen',
        );
      if (condition === 'ambiguous')
        scenario.composition.derivations.push({
          kind: 'role',
          outputId: 'a-citizen',
          sourceHash: SOURCE_B,
          sourceId: 'other-citizen',
          lineage: [],
        });
      if (condition === 'unknown-pin') scenario.composition.derivations[0].sourceHash = 'c'.repeat(64);
      expect(roleOrigin(scenario, 'a-citizen')).toEqual({
        kind: 'custom',
        name: scenario.name,
        scenarioId: scenario.id,
        version: scenario.version,
        roleId: 'a-citizen',
      });
      expect(JSON.stringify(roleOrigin(scenario, 'a-citizen'))).not.toContain('TEST_ONLY_source_');
    },
  );

  it('omits origin entirely for legacy private cards and leaves old snapshots/public bytes unchanged', () => {
    const scenario = structuredClone(manualScenario);
    const state = originGame(scenario);
    const encoded = JSON.stringify(state);
    const publicBefore = JSON.stringify(projectPublicGame(state));
    expect(roleOrigin(scenario, 'citizen')).toBeNull();
    const view = projectPrivateRole(state, 'p1')!;
    expect(view).toEqual({
      playerId: 'p1',
      playerName: 'TEST_ONLY first',
      seat: 1,
      role: {
        name: { fa: 'شهروند ساده', en: 'Citizen' },
        description: {
          fa: 'نقش پایه برای ترکیب شخصی. توانایی و نتیجه را بر اساس قواعد انتخابی خود ثبت کنید.',
          en: 'A base role for your custom composition. Record abilities and outcomes under your chosen rules.',
        },
        iconId: 'users',
      },
      team: { fa: 'شهروند', en: 'Town' },
      abilities: [],
    });
    expect(Object.keys(view.role!)).toEqual(['name', 'description', 'iconId']);
    expect(view.role).not.toHaveProperty('origin');
    expect(JSON.stringify(state)).toBe(encoded);
    expect(JSON.stringify(projectPublicGame(state))).toBe(publicBefore);
  });
});
