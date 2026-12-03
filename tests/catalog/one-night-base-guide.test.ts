import { describe, expect, it } from 'vitest';
import { manualScenario } from '../../src/data/manual-scenario';
import {
  oneNightBaseGuide,
  oneNightBaseGuideEntry,
  oneNightBaseSources,
} from '../../src/data/guides/one-night-base-guide';
import { oneNightStarterGuide, oneNightStarterGuideEntry } from '../../src/data/one-night-guide';
import { createGame, projectPublicGame, replayGame, validateScenario } from '../../src/domain';
import {
  classifyImport,
  exportScenarioPackage,
  parseScenarioPackage,
} from '../../src/features/catalog/packages';
import { createInput } from '../domain/fixtures';

const entry = oneNightBaseGuideEntry;
function section(id: string) {
  const value = oneNightBaseGuide.sections.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing guide section: ${id}`);
  return value;
}
function fixture() {
  return {
    ...structuredClone(manualScenario),
    id: 'TEST_ONLY_inert_base_guide_fixture',
    guide: structuredClone(oneNightBaseGuide),
    provenance: { ...manualScenario.provenance, sources: structuredClone(oneNightBaseSources) },
  };
}

describe('additional One Night base role guide', () => {
  it('adds a separate physical guide without redefining the starter or an executable game', () => {
    expect(entry).toMatchObject({
      id: 'onuw-bezier-base-roles-guide',
      scenarioId: 'onuw_base_2015',
      candidateId: 'onuw-bezier-english-base-rulebook-3ed5be0765f5',
      version: 'publisher-files-base-roles-guide-1',
      support: 'manual-guide',
      centerCards: 3,
      playerCounts: [3, 4, 5, 6, 7, 8, 9, 10],
    });
    expect(entry).not.toHaveProperty('execution');
    expect(entry).not.toHaveProperty('phases');
    expect(entry).not.toHaveProperty('winRules');
    expect(entry).not.toHaveProperty('presets');
    expect(oneNightStarterGuideEntry).toMatchObject({
      id: 'onuw-bezier-starter-guide',
      version: 'publisher-files-starter-guide-1',
      playerCounts: [3, 4, 5],
      presets: [
        { players: 3, werewolf: 2, seer: 1, robber: 1, troublemaker: 1, villager: 1 },
        { players: 4, werewolf: 2, seer: 1, robber: 1, troublemaker: 1, villager: 2 },
        { players: 5, werewolf: 2, seer: 1, robber: 1, troublemaker: 1, villager: 3 },
      ],
    });
    expect(oneNightStarterGuide.sections).toHaveLength(22);
    expect(entry.id).not.toBe(oneNightStarterGuideEntry.id);
    expect(section('manual-use').body.en).toContain('Never enter center cards as players');
  });

  it('describes the actual 16-card inventory as 12 types, without making slot 9a another role', () => {
    expect(Object.fromEntries(entry.inventory.map((item) => [item.roleId, item.count]))).toEqual({
      doppelganger: 1,
      werewolf: 2,
      minion: 1,
      mason: 2,
      seer: 1,
      robber: 1,
      troublemaker: 1,
      drunk: 1,
      insomniac: 1,
      hunter: 1,
      tanner: 1,
      villager: 3,
    });
    expect(entry.inventory).toHaveLength(12);
    expect(entry.inventory.reduce((total, item) => total + item.count, 0)).toBe(16);
    expect(entry.inventory.some((item) => String(item.roleId) === 'doppelganger-insomniac')).toBe(false);
    expect(section('inventory').body.en).toContain('not a thirteenth role');
  });

  it('gives a complete authored 7-player deck with 10 cards, both Masons and the Insomniac prerequisite', () => {
    expect(entry.practiceDecks).toEqual([
      {
        id: 'app-example-7',
        players: 7,
        kind: 'app-example',
        roles: [
          { roleId: 'werewolf', count: 2 },
          { roleId: 'mason', count: 2 },
          { roleId: 'seer', count: 1 },
          { roleId: 'robber', count: 1 },
          { roleId: 'troublemaker', count: 1 },
          { roleId: 'drunk', count: 1 },
          { roleId: 'insomniac', count: 1 },
          { roleId: 'hunter', count: 1 },
        ],
      },
    ]);
    const deck = entry.practiceDecks[0];
    expect(deck.roles.reduce((total, item) => total + item.count, 0)).toBe(deck.players + 3);
    expect(section('example-deck').body.en).toContain('not a publisher preset or balance claim');
    expect(section('example-deck').body.en).toContain('starting Drunk still exchanges their current card');
    expect(section('inventory').body.en).toContain('Include both Mason cards');
    expect(section('inventory').body.en).toContain('Insomniac only with Robber and/or Troublemaker');
  });

  it('keeps the complete base wake order and omits no-wake roles from the authored deck calls', () => {
    expect(entry.wakeOrder).toEqual([
      'doppelganger',
      'werewolf',
      'minion',
      'mason',
      'seer',
      'robber',
      'troublemaker',
      'drunk',
      'insomniac',
      'doppelganger-insomniac',
    ]);
    const selected = new Set<string>(entry.practiceDecks[0].roles.map((item) => item.roleId));
    expect(entry.wakeOrder.filter((roleId) => selected.has(roleId))).toEqual([
      'werewolf',
      'mason',
      'seer',
      'robber',
      'troublemaker',
      'drunk',
      'insomniac',
    ]);
    expect(section('night-order').body.en).toContain(
      'Villager, Tanner and Hunter have no ordinary night call',
    );
    expect(section('doppelganger-late').body.en).toContain('after the ordinary Insomniac closes their eyes');
  });

  it('requires named choices before the deal and excludes the two unsettled Minion pairs', () => {
    expect(entry.excludedCombinations).toEqual([
      ['minion', 'tanner'],
      ['minion', 'doppelganger'],
    ]);
    expect(entry.profiles).toContainEqual({
      id: 'onuw-publisher-2021-02-09-minion-survival-context',
      kind: 'explicit-choice',
      whenSelected: ['minion'],
      ruleRefs: ['ONUW-B02', 'ONUW-B10', 'ONUW-B11', 'ONUW-B15'],
    });
    expect(entry.profiles).toContainEqual({
      id: 'onuw-designer-2013-11-08-uncopied-center-doppelganger',
      kind: 'explicit-choice',
      whenSelected: ['doppelganger', 'drunk'],
      ruleRefs: ['ONUW-B12'],
    });
    expect(section('choices').body.en).toContain('even if one might remain in the center');
    expect(section('limits').body.en).toContain('does not choose universal precedence');
    expect(section('limits').body.en).toContain('Squire or Traitor is not Doppelganger-Minion');
  });

  it('does not turn Minion into a Werewolf or apply wolfless survival to the normal Wolf case', () => {
    const normal = section('minion').body.en;
    expect(normal).toContain('werewolf team but is not a Werewolf');
    expect(normal).toContain('Minion dying does not stop the Werewolves and Minion from winning');
    expect(normal).toContain('do not extend that survival condition to the case with Werewolves');
    const chosen = section('minion-profile').body.en;
    expect(chosen).toContain('agree on this profile before dealing');
    expect(chosen).toContain('With exactly one final player Minion and no player Werewolves');
    expect(chosen).toContain('If nobody dies, village players win and Minion loses');
    expect(chosen).toContain(
      'If Minion survives and one or more village players die, Minion wins and the village loses',
    );
    expect(chosen).toContain('If Minion and one or more village players die, every player loses');
    expect(chosen).toContain('not a dedicated publisher example of joint death');
    expect(chosen).toContain('not every printing, two Minions or Minion with Tanner');
    expect(chosen).toContain('if Minion is in the center, apply ordinary Village/Werewolf results');
  });

  it('covers the sourced three-player sole-Minion death case and distinguishes it from the inferred joint-death result', () => {
    const finalPlayers = { A: 'minion', B: 'seer', C: 'robber' };
    const center = ['werewolf', 'werewolf', 'villager'];
    const votes = { A: 'B', B: 'A', C: 'A' };
    expect(Object.values(finalPlayers)).not.toContain('werewolf');
    expect(center).toHaveLength(3);
    expect(Object.values(votes).filter((target) => target === 'A')).toHaveLength(2);
    expect(Object.values(votes).filter((target) => target === 'B')).toHaveLength(1);
    const body = section('minion-profile').body;
    expect(body.en).toContain('If only Minion dies, every player loses');
    expect(body.fa).toContain('اگر فقط دستیار بمیرد، همه بازیکنان می‌بازند');
    expect(body.en).toContain('sole-Minion-death result has a direct 2013 designer answer');
    expect(body.en).toContain('joint-death result combines the ordinary wolfless village-win condition');
    expect(section('minion-profile').ruleRefs).toContain('ONUW-B15');
    expect(section('outcomes').body.en).toContain('including everybody losing when only Minion dies');
    expect(section('outcomes').body.en).toContain(
      'If Minion is in the center, merely selecting its card does not change player outcomes',
    );
  });

  it('keeps mandatory blind Drunk exchange separate from optional starter swaps', () => {
    expect(section('drunk').body.en).toContain('exchange is mandatory, unlike Robber');
    expect(section('drunk').body.en).toContain('Do not inspect the new card or the center card');
    expect(section('starter-actions').body.en).toContain(
      'Seer inspection and Robber/Troublemaker swaps are optional',
    );
    expect(section('insomniac').body.en).toContain('only the current card in front of them');
    expect(section('insomniac').body.en).toContain('merely received the Insomniac card');
  });

  it('keeps copied actions, physical copied-card identity and later role calls distinct', () => {
    const early = section('doppelganger-early').body.en;
    expect(early).toContain('one other player’s card, never a center card, without swapping');
    expect(early).toContain('acts immediately during the Doppelganger turn, not again');
    expect(early).toContain('new card determines the original copier');
    expect(early).toContain('copied identity travels with the Doppelganger card');
    const late = section('doppelganger-late').body.en;
    expect(late).toContain('Copying Insomniac does not give an immediate inspection');
    expect(late).toContain('Only the player who actually viewed Insomniac');
  });

  it('limits the 2013 center clarification to an uncopied card and provides no late copy', () => {
    const body = section('doppelganger-center').body.en;
    expect(body).toContain('only when chosen before dealing');
    expect(body).toContain('plain Villager on the village team, with no new late copy action');
    expect(body).toContain('applies only to that uncopied card');
    expect(body).toContain('already copied a role keeps that copied identity');
    expect(body).toContain('Without choosing it, do not combine Drunk and Doppelganger');
  });

  it('retains individual Tanner deaths and shared village victory when a Werewolf also dies', () => {
    const body = section('tanner').body.en;
    expect(body).toContain('belongs to neither village nor werewolf team');
    expect(body).toContain('Tanner wins only by dying');
    expect(body).toContain('Tanner and the village team win together');
    expect(body).toContain('all Werewolves are in the center and Tanner dies, the village loses');
    expect(body).toContain('other Tanner dying does not automatically win');
  });

  it('states every ordinary group branch when final Tanners survive and no player is Minion', () => {
    const body = section('outcomes').body;
    expect(body.en).toContain('With no final player Minion');
    expect(body.en).toContain('each dead Tanner wins and each surviving Tanner loses');
    expect(body.en).toContain('If any Tanner dies, the werewolf team loses');
    expect(body.en).toContain('the village wins if at least one Werewolf also dies and otherwise loses');
    expect(body.en).toContain('if no Tanner dies, including when no Tanner is among the players');
    expect(body.en).toContain('any Werewolf death makes the village win and the werewolf team lose');
    expect(body.en).toContain('if no Werewolf dies, the werewolf team wins and the village loses');
    expect(body.en).toContain('With no player Werewolves, nobody dying makes the village win');
    expect(body.en).toContain('if one or more village players die while all Tanners survive, nobody wins');
    expect(body.fa).toContain('هر دباغ مرده می‌برد و هر دباغ زنده می‌بازد');
    expect(body.fa).toContain(
      'اگر یک یا چند روستایی بمیرند و همه دباغ‌ها زنده بمانند، هیچ بازیکنی برنده نیست',
    );
    expect(body.en).toContain('not a dedicated publisher example');
  });

  it.each([
    {
      votes: { A: 'B', B: 'C', C: 'A' },
      tallies: { A: 1, B: 1, C: 1 },
      resultEn: 'Village players B and C win; Tanner A loses',
      resultFa: 'روستاییان B و C می‌برند و دباغ A می‌بازد',
    },
    {
      votes: { A: 'B', B: 'C', C: 'B' },
      tallies: { B: 2, C: 1 },
      resultEn: 'B dies on two votes while A survives; nobody wins',
      resultFa: 'B با دو رأی می‌میرد و A زنده می‌ماند؛ هیچ بازیکنی برنده نیست',
    },
  ])(
    'checks the surviving-Tanner three-player case with literal ballot totals ($resultEn)',
    ({ votes, tallies, resultEn, resultFa }) => {
      const finalPlayers = { A: 'tanner', B: 'seer', C: 'robber' };
      const center = ['werewolf', 'werewolf', 'villager'];
      const counts = new Map<string, number>();
      for (const [voter, target] of Object.entries(votes)) {
        expect(target).not.toBe(voter);
        expect(Object.hasOwn(finalPlayers, target)).toBe(true);
        counts.set(target, (counts.get(target) ?? 0) + 1);
      }
      expect(Object.fromEntries([...counts].sort())).toEqual(tallies);
      expect(Object.values(finalPlayers)).not.toContain('werewolf');
      expect(center).toHaveLength(3);
      expect(section('tanner').body.en).toContain('Robber passes');
      expect(section('tanner').body.en).toContain(resultEn);
      expect(section('tanner').body.fa).toContain(resultFa);
      expect(section('tanner').ruleRefs).toContain('ONUW-B10');
    },
  );

  it('keeps the two-Tanner comparison inside base inventory and labels the ballots as alternatives', () => {
    const selected = [
      'hunter',
      'tanner',
      'doppelganger',
      'werewolf',
      'villager',
      'villager',
      'villager',
      'werewolf',
      'seer',
      'robber',
    ];
    expect(selected).toHaveLength(7 + 3);
    for (const role of new Set(selected)) {
      const copies = selected.filter((value) => value === role).length;
      expect(copies).toBeLessThanOrEqual(entry.inventory.find((item) => item.roleId === role)!.count);
    }
    expect(selected).not.toContain('minion');
    expect(selected).not.toContain('drunk');
    const body = section('example-two-tanners').body;
    expect(body.en).toContain('C copies B and no cards move, so C finishes as Doppelganger-Tanner');
    expect(body.en).toContain('alternative ballots, not a second vote in one game');
    expect(body.fa).toContain('در یک دور واقعی فقط یک بار رأی می‌دهید');
    expect(section('example-two-tanners').ruleRefs).toEqual([
      'ONUW-B01',
      'ONUW-B06',
      'ONUW-B07',
      'ONUW-B08',
      'ONUW-B10',
    ]);
  });

  it.each([
    {
      votes: { A: 'B', B: 'A', C: 'D', D: 'A', E: 'C', F: 'E', G: 'F' },
      tallies: { A: 2, B: 1, C: 1, D: 1, E: 1, F: 1 },
      hunterTarget: 'B',
      resultEn: 'Deaths are A and B. Only B wins. C survives and loses despite copying Tanner',
      resultFa: 'مرگ‌ها A و B هستند. فقط B برنده است',
    },
    {
      votes: { A: 'C', B: 'A', C: 'B', D: 'A', E: 'B', F: 'D', G: 'F' },
      tallies: { A: 2, B: 2, C: 1, D: 1, F: 1 },
      hunterTarget: 'C',
      resultEn: 'Deaths are A, B and C. B and C each win by their own death',
      resultFa: 'مرگ‌ها A و B و C هستند. B و C هر دو با مرگ خودشان برنده‌اند',
    },
  ])(
    'checks the original/copied Tanner and Hunter comparison from seven literal ballots ($hunterTarget)',
    ({ votes, tallies, hunterTarget, resultEn, resultFa }) => {
      const counts = new Map<string, number>();
      for (const [voter, target] of Object.entries(votes)) {
        expect(target).not.toBe(voter);
        expect(Object.hasOwn(votes, target)).toBe(true);
        counts.set(target, (counts.get(target) ?? 0) + 1);
      }
      expect(Object.fromEntries([...counts].sort())).toEqual(tallies);
      expect(votes.A).toBe(hunterTarget);
      expect(counts.get(hunterTarget)).toBe(1);
      const body = section('example-two-tanners').body;
      expect(body.en).toContain(resultEn);
      expect(body.fa).toContain(resultFa);
      expect(body.en).toContain('Werewolf D and village members A, E, F and G lose');
      expect(body.en).toContain('neither case answers the excluded Minion/Tanner combination');
    },
  );

  it('keeps Hunter on the final role, using the fixed vote target only after Hunter dies', () => {
    const body = section('hunter').body.en;
    expect(body).toContain('If the final Hunter dies');
    expect(body).toContain('regardless of that target’s vote count');
    expect(body).toContain('chooses no new target after voting');
    expect(body).toContain('pointing alone kills nobody if Hunter survives');
    expect(body).toContain('Do not kill a player twice');
    expect(body).toContain('manual consequence of the printed vote and Hunter rules');
  });

  it('checks the copy-and-swap teaching case against a separately written physical-card trace', () => {
    const cards: Record<string, string> = {
      A: 'doppelganger',
      B: 'seer',
      C: 'robber',
      D: 'troublemaker',
      E: 'insomniac',
      F: 'werewolf',
      G: 'villager',
      center1: 'werewolf',
      center2: 'hunter',
      center3: 'villager',
    };
    // Fixed physical moves from the teaching example, not an engine or target validator.
    [cards.C, cards.F] = [cards.F, cards.C];
    [cards.A, cards.E] = [cards.E, cards.A];
    expect(cards).toEqual({
      A: 'insomniac',
      B: 'seer',
      C: 'werewolf',
      D: 'troublemaker',
      E: 'doppelganger',
      F: 'robber',
      G: 'villager',
      center1: 'werewolf',
      center2: 'hunter',
      center3: 'villager',
    });
    expect(section('example-identity').body.en).toContain('Only B acts on the ordinary Seer call');
    expect(section('example-identity').body.en).toContain('A now holds Insomniac, but copied Seer');
    expect(section('example-identity').body.en).toContain(
      'Final: A Insomniac, B Seer, C Werewolf, D Troublemaker, E Doppelganger-Seer, F Robber and G Villager',
    );
  });

  it('checks the Hunter/Tanner example from literal ballots and separate death consequences', () => {
    const votes = { A: 'B', B: 'A', C: 'A', D: 'C', E: 'C' };
    expect(Object.values(votes).filter((target) => target === 'A')).toHaveLength(2);
    expect(Object.values(votes).filter((target) => target === 'C')).toHaveLength(2);
    expect(Object.values(votes).filter((target) => target === 'B')).toHaveLength(1);
    expect(votes.A).toBe('B');
    const body = section('example-hunter-tanner').body.en;
    expect(body).toContain('A and C each receive two votes');
    expect(body).toContain('final death set is A, B and C');
    expect(body).toContain('Tanner B wins by their own death');
    expect(body).toContain('final village members A, D and E win too');
    expect(body).toContain('does not answer the excluded Minion/Tanner combination');
  });

  it('checks two-Hunter chain arithmetic without claiming a universal simultaneous engine', () => {
    const votes = { A: 'B', B: 'C', C: 'A', D: 'A', E: 'D' };
    expect(Object.values(votes).filter((target) => target === 'A')).toHaveLength(2);
    expect(votes.A).toBe('B');
    expect(votes.B).toBe('C');
    const body = section('example-hunter-chain').body.en;
    expect(body).toContain('A kills B, then B kills C');
    expect(body).toContain('already dead player creates no new death');
    expect(body).toContain('scoped inference, not a universal ruling');
  });

  it('keeps bilingual sections and source references inside the inert guide bounds', () => {
    expect(oneNightBaseGuide.version).toBe(1);
    expect(oneNightBaseGuide.sections).toHaveLength(24);
    expect(new Set(oneNightBaseGuide.sections.map((item) => item.id)).size).toBe(24);
    for (const value of [
      oneNightBaseGuide.title,
      ...oneNightBaseGuide.sections.flatMap((item) => [item.title, item.body]),
    ])
      for (const language of ['fa', 'en'] as const) {
        expect(value[language].trim()).not.toBe('');
        expect(value[language].length).toBeLessThanOrEqual(20000);
      }
    for (const item of oneNightBaseGuide.sections)
      expect(item.ruleRefs.every((id) => oneNightBaseSources.some((source) => source.id === id))).toBe(true);
    const validation = validateScenario(fixture());
    expect(validation.valid).toBe(true);
    expect(validation.executable).toBe(false);
  });

  it('pins the two primary files and distinguishes the fresh forum relay from cached PDF rereading', () => {
    expect(entry.sourcePins).toEqual([
      { sourceId: 'ONUW-B01', sha256: '3ed5be0765f50779139a4cec7dd765ded77a1d68cc6473c919375b9a067986a4' },
      { sourceId: 'ONUW-B10', sha256: '16b053afb9243aa15b2f1c59078acb6522983300f426648b11e982e63c7895ed' },
    ]);
    expect(oneNightBaseSources[0].locator).toContain('cached pages visually reread');
    expect(oneNightBaseSources[0].locator).toContain('Werewolf/Lone Wolf p. 3');
    expect(oneNightBaseSources[0].locator).toContain('Seer/Robber/Troublemaker p. 4');
    expect(oneNightBaseSources.find((source) => source.id === 'ONUW-B11')).toMatchObject({
      url: 'https://boardgamegeek.com/thread/2598353/article/36959943',
      accessedAt: null,
    });
    expect(oneNightBaseSources.find((source) => source.id === 'ONUW-B11')!.locator).toContain(
      'read on 2026-12-01 and freshly reread by the coordinating reviewer on 2026-12-02',
    );
    expect(oneNightBaseSources.find((source) => source.id === 'ONUW-B12')!.locator).toContain(
      'no later PDF revision established',
    );
    expect(oneNightBaseSources.find((source) => source.id === 'ONUW-B14')!.locator).toContain(
      'Question 2 rejects a shared Minion/Tanner win',
    );
    expect(oneNightBaseSources.find((source) => source.id === 'ONUW-B15')).toMatchObject({
      url: 'https://boardgamegeek.com/thread/1069779/article/13969777',
      accessedAt: null,
    });
    expect(oneNightBaseSources.find((source) => source.id === 'ONUW-B15')!.locator).toContain(
      'Question 1 directly answers',
    );
    expect(oneNightBaseSources.find((source) => source.id === 'ONUW-B15')!.locator).toContain(
      'Fresh browser reading by the coordinating reviewer on 2026-12-02',
    );
    for (const source of oneNightBaseSources) expect(new URL(source.url!).protocol).toBe('https:');
  });

  it('preserves the exact text through package and game pinning while leaving public views unchanged', () => {
    const value = fixture();
    const expected = structuredClone(value);
    const [parsed] = parseScenarioPackage(exportScenarioPackage([value]));
    expect(parsed).toEqual(expected);
    const created = createGame({ ...createInput(), scenario: value });
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    (value.guide.sections[0].body as { en: string }).en = 'TEST_ONLY later personal instructions';
    expect(created.nextState.scenario.guide).toEqual(expected.guide);
    expect(replayGame(null, created.events)).toEqual({ valid: true, state: created.nextState });
    expect(JSON.stringify(projectPublicGame(created.nextState))).not.toMatch(
      /ONUW-B|Doppelganger|Minion|guide|sources/,
    );
    expect(classifyImport({ ...expected, guide: value.guide }, [expected])).toBe('conflict');
  });

  it('refuses a dangling source or oversized guide instead of silently dropping sections', () => {
    const missing = fixture();
    missing.provenance.sources = missing.provenance.sources.filter((source) => source.id !== 'ONUW-B11');
    expect(validateScenario(missing).valid).toBe(false);
    expect(() => parseScenarioPackage(JSON.stringify(missing))).toThrow('INVALID_SCENARIO');
    const base = fixture();
    const tooMany = {
      ...base,
      guide: {
        ...base.guide,
        sections: Array.from({ length: 25 }, (_unused, index) => ({
          ...base.guide.sections[0],
          id: `TEST_ONLY_section_${index}`,
        })),
      },
    };
    expect(validateScenario(tooMany).valid).toBe(false);
    expect(() => parseScenarioPackage(JSON.stringify(tooMany))).toThrow('INVALID_SCENARIO');
  });
});
