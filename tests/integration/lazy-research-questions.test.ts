import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createElement, type Component, type ReactElement, type ReactNode } from 'react';
import { renderToReadableStream, renderToStaticMarkup, renderToString } from 'react-dom/server';
import { Button } from '../../src/ui/components';

const bridge = vi.hoisted(() => ({ heavyImports: 0, language: 'en' as 'en' | 'fa' }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({ t: (fa: string, en: string) => (bridge.language === 'fa' ? fa : en) }),
}));
vi.mock('../../src/features/catalog/QuestionsPanel', async () => {
  bridge.heavyImports++;
  const { createElement } = await import('react');
  return {
    ResearchQuestionsPanel: (props: { scenarioId: string; roleId?: string; defaultOpen?: boolean }) =>
      createElement(
        'section',
        {
          'data-scenario': props.scenarioId,
          'data-role': props.roleId,
          'data-open': String(props.defaultOpen),
        },
        'TEST_ONLY question panel',
      ),
    ResearchQuestionsOverview: () => createElement('section', null, 'TEST_ONLY overview'),
  };
});

let views: typeof import('../../src/features/catalog/LazyResearchQuestions');
beforeAll(async () => {
  views = await import('../../src/features/catalog/LazyResearchQuestions');
});
afterEach(() => {
  bridge.language = 'en';
  vi.unstubAllGlobals();
});

async function completeMarkup(value: ReactNode): Promise<string> {
  const stream = await renderToReadableStream(value);
  await stream.allReady;
  return new Response(stream).text();
}

describe('optional research-question loading', () => {
  it('does not request the research module when the wrapper module is imported', () => {
    expect(bridge.heavyImports).toBe(0);
  });

  it('shows a local loading status while the first question panel is pending', () => {
    const markup = renderToString(
      createElement(views.ResearchQuestionsPanel, { scenarioId: 'TEST_ONLY_source' }),
    );
    expect(markup).toContain('Opening rule questions');
    expect(markup).toContain('role="status"');
  });

  it('loads the requested panel with the same scenario, role and expansion props', async () => {
    const markup = await completeMarkup(
      createElement(views.ResearchQuestionsPanel, {
        scenarioId: 'TEST_ONLY_source',
        roleId: 'TEST_ONLY_role',
        defaultOpen: true,
      }),
    );
    expect(markup).toContain('data-scenario="TEST_ONLY_source"');
    expect(markup).toContain('data-role="TEST_ONLY_role"');
    expect(markup).toContain('data-open="true"');
    expect(markup).toContain('TEST_ONLY question panel');
    expect(bridge.heavyImports).toBe(1);
    const second = await completeMarkup(
      createElement(views.ResearchQuestionsPanel, {
        scenarioId: 'TEST_ONLY_other_source',
      }),
    );
    expect(second).toContain('data-scenario="TEST_ONLY_other_source"');
    expect(second).not.toContain('data-role=');
    expect(second).toContain('data-open="undefined"');
  });

  it('loads the overview through the same deferred module', async () => {
    const markup = await completeMarkup(createElement(views.ResearchQuestionsOverview));
    expect(markup).toContain('TEST_ONLY overview');
    expect(bridge.heavyImports).toBe(1);
  });

  it.each(['en', 'fa'] as const)(
    'contains a bounded, translated recovery view in %s when loading fails',
    (language) => {
      bridge.language = language;
      const element = views.ResearchQuestionsPanel({ scenarioId: 'TEST_ONLY_source' }) as ReactElement<{
        children: ReactNode;
      }>;
      const Boundary = element.type as unknown as {
        new (props: { children: ReactNode }): Component<{ children: ReactNode }, { failed: boolean }>;
        getDerivedStateFromError(error: Error): { failed: boolean };
      };
      const boundary = new Boundary(element.props);
      boundary.state = Boundary.getDerivedStateFromError(new Error('TEST_ONLY private load details'));
      const fallback = boundary.render() as ReactElement<Record<string, unknown>>;
      const markup = renderToStaticMarkup(fallback);
      expect(markup).toContain('role="alert"');
      expect(markup).toContain(language === 'en' ? 'Rule questions could not open' : 'بخش پرسش‌ها باز نشد');
      expect(markup).not.toContain('TEST_ONLY private load details');
      const recovery = (
        fallback.type as (props: unknown) => ReactElement<{ children: ReactElement<Record<string, any>>[] }>
      )(fallback.props);
      const reload = recovery.props.children.find((child) => child.type === Button)!;
      const reloadPage = vi.fn();
      vi.stubGlobal('window', { location: { reload: reloadPage } });
      reload.props.onClick();
      expect(reloadPage).toHaveBeenCalledExactlyOnceWith();
    },
  );
});
