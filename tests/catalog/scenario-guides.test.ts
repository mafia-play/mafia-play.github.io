import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { manualScenario } from '../../src/data/manual-scenario';
import { createGame, projectPublicGame, validateScenario } from '../../src/domain';
import type { ScenarioDefinition, ScenarioGuideV1 } from '../../src/domain/types';
import {
  classifyImport,
  exportScenarioPackage,
  parseScenarioPackage,
} from '../../src/features/catalog/packages';
import { ScenarioGuideContent } from '../../src/features/ScenarioGuideContent';
import { createInput } from '../domain/fixtures';

const locale = vi.hoisted(() => ({ language: 'en' as 'en' | 'fa' }));
vi.mock('../../src/ui/preferences', () => ({
  usePrefs: () => ({
    prefs: { language: locale.language },
    t: (fa: string, en: string) => (locale.language === 'fa' ? fa : en),
  }),
}));

const guide: ScenarioGuideV1 = {
  version: 1,
  title: { fa: 'راهنمای همین نسخه', en: 'Rules for this version' },
  sections: [
    {
      id: 'preparation',
      title: { fa: 'آماده‌سازی', en: 'Preparation' },
      body: { fa: 'قواعد انتخابی را پیش از شروع مرور کنید.', en: 'Review the chosen rules before starting.' },
      ruleRefs: ['guide-source'],
    },
  ],
};
function definition(): ScenarioDefinition {
  return {
    ...structuredClone(manualScenario),
    guide: structuredClone(guide),
    provenance: {
      ...manualScenario.provenance,
      sources: [
        {
          id: 'guide-source',
          title: 'Local rules reference',
          url: 'https://example.com/rules',
          locator: 'Preparation',
          accessedAt: '2026-12-02T00:00:00.000Z',
        },
      ],
    },
  };
}
beforeEach(() => {
  locale.language = 'en';
});

describe('versioned inert scenario guides', () => {
  it('keeps legacy definitions unchanged and does not promote prose into automation', () => {
    expect(validateScenario(manualScenario).scenario).not.toHaveProperty('guide');
    const result = validateScenario(definition());
    expect(result.valid).toBe(true);
    expect(result.executable).toBe(false);
    expect(result.scenario?.guide).toEqual(guide);
  });

  it('rejects unknown guide versions and executable extensions during package admission', () => {
    for (const value of [
      { ...guide, version: 2 },
      { ...guide, script: 'alert(1)' },
    ]) {
      const input = { ...definition(), guide: value };
      expect(validateScenario(input).valid).toBe(false);
      expect(() => parseScenarioPackage(JSON.stringify(input))).toThrow('INVALID_SCENARIO');
    }
  });

  it('rejects empty or oversized section lists before rendering or importing', () => {
    for (const sections of [
      [],
      Array.from({ length: 25 }, (_, index) => ({ ...guide.sections[0], id: `s${index}` })),
    ])
      expect(validateScenario({ ...definition(), guide: { ...guide, sections } }).valid).toBe(false);
  });

  it('refuses duplicate section identities and missing source references', () => {
    const duplicate = {
      ...definition(),
      guide: { ...guide, sections: [guide.sections[0], guide.sections[0]] },
    };
    expect(validateScenario(duplicate).issues).toContainEqual(
      expect.objectContaining({ code: 'DUPLICATE_ID', path: ['guide', 'sections'] }),
    );
    const missing = { ...definition(), provenance: { ...definition().provenance, sources: [] } };
    expect(validateScenario(missing).issues).toContainEqual(
      expect.objectContaining({ code: 'UNKNOWN_REFERENCE', path: ['guide', 'sections', 0, 'ruleRefs', 0] }),
    );
  });

  it('bounds guide text and source lists with the fixed schema', () => {
    for (const section of [
      { ...guide.sections[0], body: { fa: '', en: 'x'.repeat(20_001) } },
      { ...guide.sections[0], ruleRefs: ['guide-source', 'guide-source'] },
      { ...guide.sections[0], url: 'https://example.com/script.js' },
    ])
      expect(validateScenario({ ...definition(), guide: { ...guide, sections: [section] } }).valid).toBe(
        false,
      );
  });

  it('round trips exact prose and detects a conflicting same-version guide', () => {
    const original = definition();
    const [parsed] = parseScenarioPackage(exportScenarioPackage([original]));
    expect(parsed.guide).toEqual(original.guide);
    const changed = structuredClone(parsed);
    (changed.guide!.sections[0].body as { en: string }).en = 'Changed session instructions';
    expect(classifyImport(changed, [original])).toBe('conflict');
    expect(original.guide!.sections[0].body.en).toBe(guide.sections[0].body.en);
  });

  it('pins an independent guide into a game and omits it from public projection', () => {
    const scenario = definition();
    const result = createGame({ ...createInput(), scenario });
    expect(result.status).toBe('accepted');
    if (result.status !== 'accepted') throw new Error('Expected game creation');
    (scenario.guide!.sections[0].body as { en: string }).en = 'Later library wording';
    expect(result.nextState.scenario.guide).toEqual(guide);
    const publicText = JSON.stringify(projectPublicGame(result.nextState));
    expect(publicText).not.toContain('Review the chosen rules');
    expect(publicText).not.toContain('guide-source');
  });
});

describe('guide rendering', () => {
  it.each(['en', 'fa'] as const)('renders only the selected %s guide text', (language) => {
    locale.language = language;
    const scenario = definition();
    const html = renderToStaticMarkup(
      createElement(ScenarioGuideContent, { guide: scenario.guide!, sources: scenario.provenance.sources }),
    );
    expect(html).toContain(guide.sections[0].body[language]);
    expect(html).not.toContain(guide.sections[0].body[language === 'fa' ? 'en' : 'fa']);
    expect(html).toContain('href="https://example.com/rules"');
  });

  it('escapes imported prose and does not render an unsafe source as a link', () => {
    const scenario = definition();
    const hostileGuide = {
      ...guide,
      sections: [
        {
          ...guide.sections[0],
          body: { fa: '', en: '<img src=x onerror=alert(1)><script>alert(2)</script>' },
        },
      ],
    };
    const html = renderToStaticMarkup(
      createElement(ScenarioGuideContent, {
        guide: hostileGuide,
        sources: [{ ...scenario.provenance.sources[0], url: 'javascript:alert(3)' }],
      }),
    );
    expect(html).toContain('&lt;img');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('href=');
  });
});
