import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import releaseCatalog from '../../research/release-catalog.json';
import ownerPacket from '../../research/decisions/negotiation10-table-2026-12-29.json';
import authorityPacket from '../../research/decisions/negotiation10-authority-2026-12-29.json';
import completion from '../../research/verification/negotiation-owner-rule-completion-2026-12-29.json';
import { projectScenarios } from '../../src/features/catalog/builtins';
import {
  mafiaPlayNegotiation10Once,
  mafiaPlayNegotiation10Unlimited,
  mafiaPlayNegotiation10Sources,
} from '../../src/data/scenarios/mafia-play-negotiation10';

const digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const variants = [
  {
    mode: 'once',
    id: 'mafia-play-negotiation10-once',
    candidateId: 'mafia-play-negotiation10-once-owner-table-2026-12-29',
    scenario: mafiaPlayNegotiation10Once,
  },
  {
    mode: 'unlimited',
    id: 'mafia-play-negotiation10-unlimited',
    candidateId: 'mafia-play-negotiation10-unlimited-owner-table-2026-12-29',
    scenario: mafiaPlayNegotiation10Unlimited,
  },
];

describe('release catalog synchronization with implemented profiles', () => {
  it('preserves all fourteen prior candidates and every unrelated catalog field', () => {
    const { candidates, ...unchanged } = releaseCatalog;
    expect(digest(candidates.slice(0, 14))).toBe(
      '32c09a73d7bdce20c15797fc262e50f02d3c18ff65b583c9c6da63d6c8fddff0',
    );
    expect(digest(unchanged)).toBe('f20f5aa0445bf273e1b1ada26bc4f5885d35dcfc2d5011cefac6001cfc3822ea');
    expect(candidates).toHaveLength(17);
    expect(candidates.slice(14, 16).map((candidate) => candidate.candidateId)).toEqual(
      variants.map((variant) => variant.candidateId),
    );
    expect(digest(candidates.slice(0, 16))).toBe(
      '9323c4f5787a40843c37dcbbacae46222c0323f3f03ca50e3e1a94949d18401d',
    );
    expect(new Set(candidates.map((candidate) => candidate.candidateId)).size).toBe(17);
  });

  it('does not finalize release scope, promote source editions or promise automatic support', () => {
    expect(releaseCatalog.finalized).toBe(false);
    expect(releaseCatalog.publicScenarioCountCommitment).toBeNull();
    expect(releaseCatalog.runtimeSupportCountCommitment).toBeNull();
    expect(releaseCatalog).not.toHaveProperty('commitments');
    expect(releaseCatalog.researchQueues).toHaveLength(2);
    for (const candidate of releaseCatalog.candidates) {
      expect(candidate.releaseApproved).toBe(false);
      expect(candidate.conditionalTarget.approved).toBe(false);
      expect(candidate.current.independentGoldenTests).toBe(false);
    }
  });

  it('resolves every executable claim to an exact current bundled profile and existing source file', () => {
    const claims = releaseCatalog.candidates.flatMap((candidate) => {
      if (!candidate.current.executableDefinition) return [];
      const current = candidate.current;
      if (!('definitionId' in current) || !('definition' in current))
        throw new Error('TEST_ONLY executable catalog claim lacks a definition');
      const scenario = projectScenarios.find(
        (value) => `${value.id}@${value.version}` === current.definitionId,
      );
      expect(scenario, current.definitionId).toBeDefined();
      expect(scenario.execution).toBe(current.execution);
      expect(current.definition).toMatch(/^src\/data\/.+\.ts$/u);
      expect(existsSync(resolve(process.cwd(), current.definition))).toBe(true);
      return [current.definitionId];
    });
    expect(claims).toHaveLength(10);
    expect(claims.sort()).toEqual(projectScenarios.map((value) => `${value.id}@${value.version}`).sort());
  });

  it('adds only the exact fifteen-player third-Wolf source adaptation', () => {
    const candidate = releaseCatalog.candidates.at(-1);
    expect(candidate).toMatchObject({
      candidateId: 'looney-three-wolves-fifteen-2026-12-31',
      baselineResearchIds: ['ayaw_looney'],
      current: {
        executableDefinition: true,
        execution: 'manual',
        support: 'manual-app-profile',
        definitionId: 'looney-werewolf-three-wolves@1.0.0',
        humanModeratorReview: false,
        independentGoldenTests: false,
      },
      blockerQuestionIds: ['Q30', 'Q34'],
      releaseApproved: false,
    });
    expect(candidate.current.researchLevel).toMatch(/^L1 /u);
    expect(candidate.sourceRefs[0]).toMatchObject({
      sha256: '8bcdfcfd56f84b05ede81b21625a9350682c55f75128b8187083f61d6e4e6d26',
      sizeBytes: 1468491,
      pageCount: 2,
    });
    for (const file of [
      candidate.current.definition,
      candidate.current.guide,
      candidate.current.sourceReview,
    ])
      expect(existsSync(resolve(process.cwd(), file)), file).toBe(true);
  });

  it.each(variants)(
    'records only the implemented $mode ten-player manual version',
    ({ candidateId, id, scenario }) => {
      const candidate = releaseCatalog.candidates.find((value) => value.candidateId === candidateId);
      expect(candidate).toMatchObject({
        baselineResearchIds: ['fa_negotiation'],
        rulesEditionEstablished: 'owner-selected-table-version',
        ownerDecisionRecord: 'docs/negotiation10-table-decisions.md',
        current: {
          researchLevel: 'L2',
          executableDefinition: true,
          execution: 'manual',
          support: 'manual-app-profile',
          independentRuleReview: true,
          independentGoldenTests: false,
          definition: 'src/data/scenarios/mafia-play-negotiation10.ts',
          definitionId: `${id}@1.0.0`,
          sourceReview: 'docs/negotiation10-table-decisions.md',
        },
        blockerQuestionIds: [],
        releaseApproved: false,
      });
      expect(scenario.id).toBe(id);
      expect(scenario.version).toBe('1.0.0');
      expect(scenario.execution).toBe('manual');
      expect(scenario.guide?.sections).toHaveLength(24);
      expect(scenario.presets).toHaveLength(1);
      expect(scenario.presets[0].playerCount).toBe(10);
      expect(scenario.roles).toHaveLength(9);
      expect(scenario.roles.every((role) => role.abilities.length === 0)).toBe(true);
      expect(scenario.winRules).toEqual([]);
      expect(scenario.phases.every((phase) => phase.resolution === 'manual' && !phase.voting)).toBe(true);
    },
  );

  it.each(variants)('keeps owner decisions and source evidence distinct for $mode', ({ candidateId }) => {
    const candidate = releaseCatalog.candidates.find((value) => value.candidateId === candidateId);
    if (!candidate || !('ownerDecisionEvidence' in candidate) || !('implementationEvidence' in candidate))
      throw new Error('TEST_ONLY owner-table evidence is missing');
    expect(candidate.ownerDecisionEvidence).toEqual([
      'research/decisions/negotiation10-table-2026-12-29.json',
      'research/decisions/negotiation10-authority-2026-12-29.json',
      'research/verification/negotiation-owner-rule-completion-2026-12-29.json',
    ]);
    expect(candidate.implementationEvidence).toContain('quality/negotiation-activation-2026-12-29.md');
    expect(candidate.implementationEvidence).toContain('quality/negotiation-launch-local-2026-12-29.md');
    expect(candidate.sourceEvidenceRecord).toBe('research/verification/negotiation-readings-2026-12-29.json');
    for (const file of [
      candidate.ownerDecisionRecord,
      ...candidate.ownerDecisionEvidence,
      ...candidate.implementationEvidence,
      candidate.sourceEvidenceRecord,
    ])
      expect(existsSync(resolve(process.cwd(), file)), file).toBe(true);
    expect(completion.coveredQuestionIds).toHaveLength(33);
    expect(ownerPacket.decisions.map((decision) => decision.id)).toEqual([
      'NEG10-20261229-ARMOR',
      'NEG10-20261229-NIGHT',
      'NEG10-20261229-PROCEDURE',
    ]);
    expect(ownerPacket.decisions.every((decision) => decision.accepted)).toBe(true);
    expect(authorityPacket.priorDecisionPacket).toBe(candidate.ownerDecisionEvidence[0]);
    expect(completion.authorityDecision.file).toBe(candidate.ownerDecisionEvidence[1]);
    expect(authorityPacket.decisions[0].clauses).toEqual({
      recruitmentTargetAuthorityAfterBossExit: 'negotiator-final-choice',
      survivingMafiaAgreementRequiredForRecruitmentTarget: false,
    });
    for (const source of candidate.sourceRefs) {
      const actual = mafiaPlayNegotiation10Sources.find((value) => value.id === source.id);
      expect(actual, source.id).toBeDefined();
      expect(source.url).toBe(actual.url);
      expect(source.accessedAt).toBe('2026-12-29');
      expect(new URL(source.url).protocol).toBe('https:');
    }
    expect(candidate.sourceRefs.length).toBeGreaterThan(0);
    expect(candidate.permissionReview).toMatchObject({
      publisherTextRedistributionPermission: false,
      publisherArtRedistributionPermission: false,
    });
  });
});
