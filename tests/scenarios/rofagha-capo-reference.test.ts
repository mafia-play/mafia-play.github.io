import { describe, expect, it } from 'vitest';
import {
  rofaghaCapoReferenceEntry as entry,
  rofaghaCapoReferenceGuide as guide,
  rofaghaCapoReferenceSources as sources,
} from '../../src/data/guides/rofagha-capo-reference';
import { manualScenario } from '../../src/data/manual-scenario';
import { projectScenarios } from '../../src/features/catalog/builtins';
import { createGame, projectPublicGame, replayGame, validateScenario } from '../../src/domain';
import { exportScenarioPackage, parseScenarioPackage } from '../../src/features/catalog/packages';
import { createInput } from '../domain/fixtures';

function section(id: string) {
  const value = guide.sections.find((item) => item.id === id);
  if (!value) throw new Error(`TEST_ONLY missing reference section ${id}`);
  return value;
}

describe('Rofagha source reference and bounded examples', () => {
  it('adds a standalone reference without declaring a playable or executable profile', () => {
    expect(entry).toMatchObject({
      id: 'rofagha-capo-role-reference',
      scenarioId: 'fa_capo',
      version: 'pdf-1dab1815f052-reference-1',
      support: 'source-reference',
    });
    for (const field of ['execution', 'phases', 'winRules', 'presets', 'startGame', 'route'])
      expect(entry).not.toHaveProperty(field);
    expect(projectScenarios.some((item) => item.id === entry.id || item.id === 'fa_capo')).toBe(false);
    expect(validateScenario(entry).valid).toBe(false);
    expect(section('scope').body.en).toContain('not an executable app scenario or a complete game procedure');
    expect(section('scope').body.fa).toContain('راهنمای کامل یک بازی نیست');
  });

  it('keeps the ten-card Rofagha roster distinct from larger or other Capo decks', () => {
    expect(Object.fromEntries(entry.referenceRoster.map((role) => [role.roleId, role.count]))).toEqual({
      don: 1,
      witch: 1,
      executioner: 1,
      blacksmith: 1,
      detective: 1,
      apothecary: 1,
      heir: 1,
      suspect: 1,
      citizen: 2,
    });
    expect(entry.referenceRoster.reduce((sum, role) => sum + role.count, 0)).toBe(10);
    expect(
      entry.referenceRoster
        .filter((role) => role.side === 'mafia')
        .reduce((sum, role) => sum + role.count, 0),
    ).toBe(3);
    expect(section('roster').ruleRefs).toContain('RCR-02');
    expect(section('roster').body.en).toContain('not a fifteen-player deck');
    expect(section('roster').body.fa).toContain('نه ترکیب پانزده‌نفره');
  });

  it('closes every bilingual section over exact source locators with bounded inert text', () => {
    expect(guide.sections).toHaveLength(20);
    expect(new Set(guide.sections.map((item) => item.id)).size).toBe(20);
    expect(new Set(sources.map((item) => item.id)).size).toBe(11);
    const ids = new Set(sources.map((item) => item.id));
    for (const item of guide.sections) {
      expect(item.ruleRefs.length).toBeGreaterThan(0);
      for (const id of item.ruleRefs) expect(ids.has(id)).toBe(true);
      for (const text of [item.title, item.body]) {
        expect(text.fa.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
        expect(text.fa.length).toBeLessThanOrEqual(20000);
        expect(text.en.length).toBeLessThanOrEqual(20000);
        expect(`${text.fa}${text.en}`).not.toMatch(
          /<\/?(?:script|iframe|img|svg)|javascript:|[\u2013\u2014]/iu,
        );
      }
    }
    for (const source of sources) {
      expect(source.locator?.trim()).not.toBe('');
      if (source.url) {
        const url = new URL(source.url);
        expect(url.protocol).toBe('https:');
        expect(url.username).toBe('');
        expect(url.password).toBe('');
      }
    }
  });

  it('pins the actual PDF and keeps the inherited caption roster separate from fresh access', () => {
    expect(entry.sourcePins).toEqual([
      {
        sourceId: 'RCR-01',
        sha256: '1dab1815f0523574ef219e5edf3a8127244dc30d7c3da4222d940f3d98330b10',
        bytes: 1633096,
      },
    ]);
    const pdf = sources.find((item) => item.id === 'RCR-01')!;
    expect(pdf.url).toBe('https://drive.google.com/file/d/1STX_BsQ13P-Fbr2qS0K0n8pqNdGDepDm/view');
    expect(pdf.locator).toContain('All 12 cached pages visually reread');
    expect(pdf.locator).toContain('Telegram attachment bytes not compared');
    expect(pdf.locator).toContain('no numbered rules edition established');
    const video = sources.find((item) => item.id === 'RCR-02')!;
    expect(video.url).toBe('https://www.youtube.com/watch?v=ZutG6ku6qqU');
    expect(video.accessedAt).toBeNull();
    expect(video.locator).toContain('00:25-03:20');
    expect(video.locator).toContain('previously read Persian automatic captions');
    expect(video.locator).toContain('no independent audio verification or full-match claim');
    expect(
      sources.every((item) => !item.url?.includes('LhuB7gyFAaI') && !item.url?.includes('96U_uQMmnMQ')),
    ).toBe(true);
  });

  it('retains Don authority without importing the separate gun-only transfer condition', () => {
    expect(section('don').body.en).toContain('one personal antidote');
    expect(section('don').body.en).toContain('determines the trusted player’s live/blank shot order');
    expect(section('don').body.en).toContain('does not define recruitment cost or failure');
    expect(section('witch').body.en).toContain('Don’s day-one exit passes his antidote');
    expect(section('witch').body.en).toContain('does not narrow that sentence to a gun-only exit');
    expect(section('witch').body.fa).toContain('جزئیات آن حالت‌ها در این فایل نیست');
  });

  it('states the Witch direction and inquiry exceptions without creating a general block', () => {
    expect(section('witch').body.en).toContain('chooses a Town player');
    expect(section('witch').body.en).toContain('turned onto its owner');
    const inquiry = section('detective-and-suspect');
    expect(inquiry.body.en).toContain('one player each night');
    expect(inquiry.body.en).toContain('Don returns Town; Suspect returns Mafia');
    expect(inquiry.body.en).toContain('A Witch-hit Detective receives Town');
    expect(inquiry.body.fa).toContain('پاسخ هر هدفی برای آن شب شهروندی می‌شود');
    expect(inquiry.body.en).toContain(
      'Self-query, repeated targets and conversion timing need further rules',
    );
  });

  it('leaves the referenced NATO procedure incomplete instead of importing rescue or failure rules', () => {
    const value = section('executioner');
    expect(value.body.en).toContain('one NATO night');
    expect(value.body.en).toContain('do not provide a complete rule for wrong guesses');
    expect(value.body.en).toContain('rescue exceptions');
    expect(value.body.fa).toContain('قواعد یک سناریوی دیگر را فقط به خاطر نام ناتو');
    expect(value.ruleRefs).toEqual(['RCR-02', 'RCR-05']);
  });

  it('preserves the ordinary self-save and inherited spent-resource exceptions', () => {
    expect(section('blacksmith').body.en).toContain('one ordinary self-save');
    expect(section('blacksmith').body.en).toContain('without spending the ordinary self-save');
    expect(section('blacksmith').body.en).toContain('does not create two saves');
    expect(section('resource-examples').body.en).toContain('self-save still spent');
    expect(section('resource-examples').body.fa).toContain('فرصت تازه دریافت نمی‌کند');
    expect(section('resource-examples').body.en).toContain('do not decide death/inheritance ordering');
  });

  it('keeps one Heir anchor and does not invent a team conversion or immunity class', () => {
    const value = section('heir');
    expect(value.body.en).toContain('chooses one player on introduction night');
    expect(value.body.en).toContain('choosing Mafia makes Heir mortal');
    expect(value.body.en).toContain('without resetting spent abilities');
    expect(value.body.en).toContain('nor supplies an all-cause death table');
    expect(value.body.en).toContain('does not itself say that Heir becomes Mafia');
    expect(value.body.fa).toContain('یکی از دو شهروند ساده');
  });

  it('keeps both poison-recipient presence checks and delays identifying the target until night', () => {
    const value = section('poison-disclosure');
    expect(value.body.en).toContain('If the poisoned recipient remains in play');
    expect(value.body.en).toContain('without naming the recipient');
    expect(value.body.en).toContain('If that player has not left by the following night');
    expect(value.body.en).toContain('Both presence checks matter');
    expect(value.body.fa).toContain('اگر گیرنده زهر هنوز در بازی باشد');
    expect(value.body.fa).toContain('اگر تا آغاز شب بعد از بازی خارج نشده باشد');
  });

  it('excludes only the poisoned voter and limits a present Apothecary veto to the favorable branch', () => {
    const value = section('antidote-vote');
    expect(value.body.en).toContain('Only the poisoned recipient is excluded');
    expect(value.body.en).toContain('Apothecary is not separately excluded');
    expect(value.body.en).toContain('half plus one, with no odd-number rounding method');
    expect(value.body.en).toContain('After favorable approval at that threshold');
    expect(value.body.en).toContain(
      'negative or below-threshold vote with Apothecary present is not fully specified',
    );
    expect(value.body.en).toContain('If Apothecary is out');
    expect(value.body.fa).toContain('فقط گیرنده زهر حق رای ندارد');
    expect(value.body.fa).toContain('شاخه رای ناموافق یا کمتر از حدنصاب با عطار حاضر کامل نشده');
  });

  it('uses a genuine plurality without self-trust or a hidden tie rule in the authored example', () => {
    const sample = entry.dayOneExample;
    const seats = new Set<string>(sample.seats);
    const totals = new Map<string, number>();
    expect(Object.keys(sample.trustVotes).sort()).toEqual([...sample.seats].sort());
    for (const [from, to] of Object.entries(sample.trustVotes)) {
      expect(seats.has(to)).toBe(true);
      expect(from).not.toBe(to);
      totals.set(to, (totals.get(to) ?? 0) + 1);
    }
    expect(Object.fromEntries(totals)).toEqual({ C: 4, D: 2, E: 1, F: 1, G: 1, H: 1 });
    const ordered = [...totals].sort((a, b) => b[1] - a[1]);
    expect(ordered[0]![0]).toBe('C');
    expect(ordered[0]![1]).toBeGreaterThan(ordered[1]![1]);
    expect(ordered[0]![1]).toBeLessThan(sample.seats.length / 2);
    expect(section('trust-vote').body.en).toContain('Self-trust is forbidden');
    expect(section('trust-vote').body.en).toContain('no trust-tie procedure');
    expect(section('day-one-example').body.en).toContain('not a publisher example');
  });

  it('keeps the gun example on blank-first/live-second with distinct defenders without asserting a team winner', () => {
    const sample = entry.dayOneExample;
    expect(sample.kind).toBe('project-authored');
    expect(sample.defenders).toEqual(['A', 'B']);
    expect(sample.shots.map((shot) => shot.ammunition)).toEqual(['blank', 'live']);
    expect(sample.shots.map((shot) => shot.target)).toEqual(['A', 'B']);
    expect(sample.shots.map((shot) => shot.exits)).toEqual([false, true]);
    expect(sample.victimSide).toBe('town');
    expect(sample.stopAt).toBe('night-entry');
    const limits = section('shots-and-exit');
    expect(limits.body.en).toContain('At most one may be fired into the air');
    expect(limits.body.en).toContain('same person cannot be shot twice');
    expect(limits.body.en).toContain('This passage states no will');
    expect(limits.body.en).toContain('do not settle the unused second shot after a live first shot');
    expect(section('day-one-example').body.en).toContain('It establishes no team victory');
  });

  it('demonstrates the favorable antidote threshold with an even denominator including Apothecary', () => {
    const sample = entry.antidoteExample;
    expect(sample.kind).toBe('project-authored');
    expect(sample.presentPlayers).toBe(9);
    expect(sample.excludedPoisonedRecipients).toBe(1);
    expect(sample.eligibleVoters).toBe(sample.presentPlayers - sample.excludedPoisonedRecipients);
    expect(sample.eligibleVoters % 2).toBe(0);
    expect(sample.threshold).toBe(sample.eligibleVoters / 2 + 1);
    expect(sample.favorableVotes).toBe(sample.threshold);
    expect(sample.apothecaryIncluded).toBe(true);
    expect(sample.branch).toBe('favorable-only');
    expect(section('antidote-example').body.en).toContain('does not settle a negative vote');
    expect(section('antidote-example').body.fa).toContain('عطار یکی از آن‌هاست');
  });

  it('states the missing full-game rules in both languages and keeps private-recording advice distinct', () => {
    const value = section('before-full-play');
    for (const term of [
      'ordinary-day thresholds',
      'wake order and night effect order',
      'recruitment cost',
      'victory conditions and checkpoints',
    ])
      expect(value.body.en).toContain(term);
    for (const term of ['تساوی', 'ترتیب حل', 'سوداگری', 'شرط برد']) expect(value.body.fa).toContain(term);
    expect(section('private-recording').body.en).toContain('Mafia Play moderator advice');
    expect(section('private-recording').ruleRefs).toEqual(['RCR-11']);
    expect(section('source-boundary').body.en).toContain(
      'Do not treat the 2024 Don lesson, 2025 program narration or larger decks as identical',
    );
  });

  it('preserves optional inert reference text through a personal package and private game snapshot only', () => {
    const fixture = {
      ...structuredClone(manualScenario),
      id: 'TEST_ONLY_rofagha_reference_fixture',
      guide: structuredClone(guide),
      provenance: { ...manualScenario.provenance, sources: structuredClone(sources) },
    };
    expect(validateScenario(fixture).valid).toBe(true);
    const [parsed] = parseScenarioPackage(exportScenarioPackage([fixture]));
    expect(parsed?.guide).toEqual(guide);
    expect(parsed?.provenance.sources).toEqual(sources);
    const created = createGame({ ...createInput(), scenario: fixture });
    if (created.status !== 'accepted') throw new Error(JSON.stringify(created));
    (fixture.guide.sections[0]!.body as { en: string }).en = 'TEST_ONLY later personal note';
    expect(created.nextState.scenario.guide).toEqual(guide);
    expect(replayGame(null, created.events)).toEqual({ valid: true, state: created.nextState });
    expect(JSON.stringify(projectPublicGame(created.nextState))).not.toMatch(
      /RCR-|rofagha|Apothecary|source-reference|guide/iu,
    );
  });
});
