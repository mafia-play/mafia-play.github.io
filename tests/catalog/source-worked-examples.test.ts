import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SourceWorkedExamples } from '../../src/features/catalog/SourceWorkedExamples';
import { selectSourceWorkedExamples } from '../../src/features/catalog/sourceExamples';
import { downloadResearchReview } from '../../src/features/catalog/QuestionsPanel';
import { PreferencesProvider } from '../../src/ui/preferences';
import * as utilities from '../../src/app/utilities';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('source-scoped worked examples', () => {
  it('keeps each worked result and its derivation limit with the actual source edition', () => {
    const hannibal = selectSourceWorkedExamples('fa_hannibal');
    const elClasico = selectSourceWorkedExamples('fa_elclasico');
    expect(hannibal).toHaveLength(4);
    expect(elClasico).toHaveLength(2);
    expect(selectSourceWorkedExamples('fa_negotiation')).toEqual([]);
    expect(selectSourceWorkedExamples()).toHaveLength(10);
    expect(hannibal.find((entry) => entry.id === 'hannibal-avenger-powered-town')?.limits.en).toContain(
      'general condition',
    );
    for (const entry of [...hannibal, ...elClasico]) {
      expect(entry.source.url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=/);
      expect(entry.source.locator).not.toBe('');
      expect(entry.result.fa.trim()).not.toBe('');
      expect(entry.result.en.trim()).not.toBe('');
      expect(entry.limits.fa.trim()).not.toBe('');
      expect(entry.limits.en.trim()).not.toBe('');
    }
  });

  it.each(['fa', 'en'] as const)('renders bounded outcomes in the selected language (%s)', (language) => {
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ language, digits: language }) });
    const html = renderToStaticMarkup(
      createElement(PreferencesProvider, {
        children: createElement(SourceWorkedExamples, { scenarioId: 'fa_hannibal' }),
      }),
    );
    const example = selectSourceWorkedExamples('fa_hannibal')[0];
    expect(html).toContain(example.title[language]);
    expect(html).toContain(example.limits[language]);
    expect(html).toContain('noopener noreferrer');
    expect(html).not.toContain(selectSourceWorkedExamples('fa_elclasico')[0].title[language]);
  });

  it('exports only examples belonging to the selected scenario', async () => {
    const download = vi.spyOn(utilities, 'downloadBlob').mockImplementation(() => {});
    downloadResearchReview('fa_elclasico');
    const [blob] = download.mock.calls[0];
    const output = JSON.parse(await blob.text());
    expect(output.sourceWorkedExamples).toEqual(selectSourceWorkedExamples('fa_elclasico'));
    expect(
      output.sourceWorkedExamples.every(
        (entry: { scenarioId: string }) => entry.scenarioId === 'fa_elclasico',
      ),
    ).toBe(true);
    expect(output.format).toBe('mafia-research-review');
  });
});
