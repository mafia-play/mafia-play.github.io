import { describe, expect, it } from 'vitest';
import { APP_RECORD_LIMITS, validateDocument } from '../../src/app/validation';
import { MAX_GROUP_NAMES_TEXT, parseGroupPlayerNames } from '../../src/features/groups/playerNames';

describe('bulk group player names', () => {
  it.each(['\n', '\r', '\r\n'])(
    'reads one person per %j line without merging or deduplicating names',
    (ending) => {
      expect(parseGroupPlayerNames([' Ali ', '', 'Ali', ' مریم ', '  '].join(ending), 2)).toEqual({
        ok: true,
        names: ['Ali', 'Ali', 'مریم'],
      });
    },
  );

  it('supports mixed line endings and trims only outer whitespace', () => {
    expect(parseGroupPlayerNames('\t  امیر\u200cرضا  \r\n  Sara علی  \rJean  Paul\n\t\n  ', 0)).toEqual({
      ok: true,
      names: ['امیر\u200cرضا', 'Sara علی', 'Jean  Paul'],
    });
  });

  it('preserves ZWNJ, combining characters and mixed-script names without normalization', () => {
    const decomposed = 'Jose\u0301';
    const names = ['محمد\u200cرضا', decomposed, 'آوا Ava', '李 小明', 'TEST_ONLY \u{20000}'];
    expect(parseGroupPlayerNames(names.join('\n'), 0)).toEqual({ ok: true, names });
    expect(decomposed).not.toBe('José');
  });

  it.each(['', ' \t \r\n\r\n  '])(
    'reports empty input without a partial or empty successful addition',
    (text) => {
      const result = parseGroupPlayerNames(text, 10);
      expect(result).toEqual({ ok: false, error: { code: 'EMPTY_INPUT' } });
      expect(result).not.toHaveProperty('names');
    },
  );

  it.each(['\u0000', '\u0001', '\t', '\u000b', '\u000c', '\u001b', '\u007f'])(
    'rejects internal control %j with its original physical line',
    (control) => {
      const result = parseGroupPlayerNames(`\r\nAli\r  \nنام${control}دیگر\nSara`, 5);
      expect(result).toEqual({ ok: false, error: { code: 'NAME_CONTROL_CHARACTER', line: 4 } });
      expect(result).not.toHaveProperty('names');
    },
  );

  it('applies the saved Group control policy without stripping invalid bytes into a different name', () => {
    expect(parseGroupPlayerNames('Ali\u0000Reza', 0)).toEqual({
      ok: false,
      error: { code: 'NAME_CONTROL_CHARACTER', line: 1 },
    });
    expect(() =>
      validateDocument(
        'groups',
        {
          id: 'TEST_ONLY_group',
          name: 'TEST_ONLY group',
          players: [{ id: 'p1', name: 'Ali\u0000Reza' }],
        },
        'TEST_ONLY_group',
      ),
    ).toThrow('INVALID_GROUP');
  });

  it('accepts exactly 100 code points including astral characters and rejects 101 without truncation', () => {
    expect(APP_RECORD_LIMITS.playerName).toBe(100);
    const full = '\u{20000}'.repeat(100);
    expect(full.length).toBe(200);
    expect(parseGroupPlayerNames(` ${full} `, 0)).toEqual({ ok: true, names: [full] });
    const result = parseGroupPlayerNames(`Ali\n${full}\u{20000}\nSara`, 0);
    expect(result).toEqual({ ok: false, error: { code: 'NAME_TOO_LONG', line: 2, limit: 100 } });
    expect(result).not.toHaveProperty('names');
  });

  it('counts combining marks as code points using the same limit as saved names', () => {
    const exact = 'e\u0301'.repeat(50);
    expect(parseGroupPlayerNames(exact, 0)).toEqual({ ok: true, names: [exact] });
    expect(parseGroupPlayerNames(`${exact}x`, 0)).toEqual({
      ok: false,
      error: { code: 'NAME_TOO_LONG', line: 1, limit: 100 },
    });
  });

  it('accepts an exact final group size of 1000 while keeping duplicate people separate', () => {
    expect(APP_RECORD_LIMITS.players).toBe(1000);
    expect(parseGroupPlayerNames('Same name\nSame name', 998)).toEqual({
      ok: true,
      names: ['Same name', 'Same name'],
    });
    expect(parseGroupPlayerNames('Same name', 999)).toEqual({ ok: true, names: ['Same name'] });
  });

  it('reports the first overflowing row and total, without returning a valid prefix', () => {
    const result = parseGroupPlayerNames('\nAlice\r\n \rBob\n\nCharlie', 998);
    expect(result).toEqual({
      ok: false,
      error: { code: 'TOO_MANY_PLAYERS', line: 6, count: 1001, limit: 1000 },
    });
    expect(result).not.toHaveProperty('names');
  });

  it('refuses a nonblank addition to a full group', () => {
    expect(parseGroupPlayerNames('\r\nAli\r\nSara', 1000)).toEqual({
      ok: false,
      error: { code: 'TOO_MANY_PLAYERS', line: 2, count: 1001, limit: 1000 },
    });
    expect(parseGroupPlayerNames('  \n ', 1000)).toEqual({ ok: false, error: { code: 'EMPTY_INPUT' } });
  });

  it.each([-1, 0.5, 1001, Number.NaN, Number.POSITIVE_INFINITY])(
    'refuses invalid existing count %s before parsing rows',
    (count) => {
      expect(parseGroupPlayerNames('Ali\nSara', count)).toEqual({
        ok: false,
        error: { code: 'INVALID_EXISTING_COUNT' },
      });
    },
  );

  it.each(['x', '\u{20000}'])(
    'accepts 1000 full names with CRLF at the exact 102000-code-point text budget (%s)',
    (character) => {
      const name = character.repeat(100);
      const text = `${name}\r\n`.repeat(1000);
      expect(MAX_GROUP_NAMES_TEXT).toBe(102000);
      expect([...text]).toHaveLength(MAX_GROUP_NAMES_TEXT);
      const result = parseGroupPlayerNames(text, 0);
      expect(result.ok).toBe(true);
      if (!result.ok) throw new Error(JSON.stringify(result));
      expect(result.names).toHaveLength(1000);
      expect(result.names.every((value) => value === name)).toBe(true);
      expect(() =>
        validateDocument(
          'groups',
          {
            id: 'TEST_ONLY_limit_group',
            name: 'TEST_ONLY limit group',
            players: result.names.map((value, index) => ({ id: `TEST_ONLY_player_${index}`, name: value })),
          },
          'TEST_ONLY_limit_group',
        ),
      ).not.toThrow();
    },
  );

  it.each(['\n', '\u{20000}'])(
    'rejects an oversized %j string before expanding or accepting rows',
    (character) => {
      const result = parseGroupPlayerNames(character.repeat(MAX_GROUP_NAMES_TEXT + 1), 0);
      expect(result).toEqual({ ok: false, error: { code: 'INPUT_TOO_LARGE', limit: MAX_GROUP_NAMES_TEXT } });
      expect(result).not.toHaveProperty('names');
    },
  );

  it('does not reuse output arrays or return IDs or successful fragments after errors', () => {
    const first = parseGroupPlayerNames('Ali', 0);
    if (!first.ok) throw new Error(JSON.stringify(first));
    (first.names as string[]).push('TEST_ONLY caller changed the returned array');
    expect(parseGroupPlayerNames('Ali', 0)).toEqual({ ok: true, names: ['Ali'] });
    expect(Object.keys(parseGroupPlayerNames('Ali', 0))).toEqual(['ok', 'names']);
    expect(parseGroupPlayerNames('Ali\nBad\u007fname', 0)).toEqual({
      ok: false,
      error: { code: 'NAME_CONTROL_CHARACTER', line: 2 },
    });
  });
});
