import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { research, productResearchScenarios } from '../../src/features/catalog/research';
import { ResearchQuestionsOverview } from '../../src/features/catalog/QuestionsPanel';
import { latestQuestionReview } from '../../src/features/catalog/questionReviews';
import { PreferencesProvider } from '../../src/ui/preferences';

afterEach(() => vi.unstubAllGlobals());

describe('owner-selected research visibility', () => {
  it('removes only the unidentified Coolly lead from the product list', () => {
    expect(productResearchScenarios.map((record) => record.id)).toEqual(
      research.scenarios.filter((record) => record.id !== 'unknown_coolly').map((record) => record.id),
    );
    expect(productResearchScenarios).toHaveLength(research.scenarios.length - 1);
    expect(productResearchScenarios.some((record) => record.id === 'fa_dadestan_club_lahijan')).toBe(true);
    expect(productResearchScenarios.some((record) => record.id === 'fa_representative')).toBe(true);
  });

  it('preserves the original identity, unanswered review and research history', () => {
    expect(research.scenarios.find((record) => record.id === 'unknown_coolly')).toMatchObject({
      support: 'research',
    });
    expect(research.roles.filter((record) => record.scenarioId === 'unknown_coolly')).toEqual([]);
    const question = research.questions.find((record) => record.scenarioId === 'unknown_coolly')!;
    expect(latestQuestionReview(question.id, question.scenarioId)).toMatchObject({
      number: 150,
      verificationState: 'unresolved',
    });
    expect(research.scenarioAliases).not.toHaveProperty('unknown_coolly');
  });

  it.each(['en', 'fa'] as const)('omits the retired discovery from the actual %s overview', (language) => {
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language }) });
    const html = renderToStaticMarkup(
      createElement(PreferencesProvider, { children: createElement(ResearchQuestionsOverview) }),
    );
    expect(html).not.toContain('unknown_coolly');
    expect(html).not.toContain('Coolly');
    expect(html).toContain('fa_dadestan_club_lahijan');
    expect(html).toContain('fa_representative');
  });
});
