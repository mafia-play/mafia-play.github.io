import { describe, expect, it } from 'vitest';
import { matchesSearch, normalizeSearch } from '../../src/ui/search';
import {
  matchesSearch as catalogMatches,
  normalizeSearch as catalogNormalize,
} from '../../src/features/catalog/research';

describe('shared display-text search', () => {
  it('keeps catalog callers on the same lightweight normalization', () => {
    expect(catalogMatches).toBe(matchesSearch);
    expect(catalogNormalize).toBe(normalizeSearch);
  });

  it('handles Arabic letter variants, direction marks, word spacing and English case', () => {
    expect(normalizeSearch(' \u200fعلي\u200c و  كيان\u200e ')).toBe('علی و کیان');
    expect(matchesSearch('علي و كيان', 'علی و کیان')).toBe(true);
    expect(matchesSearch('MAFIA   NIGHT', 'Mafia', 'night')).toBe(true);
    expect(matchesSearch('غیرموجود', 'Mafia night')).toBe(false);
    expect(matchesSearch('', 'Mafia night')).toBe(true);
  });
});
