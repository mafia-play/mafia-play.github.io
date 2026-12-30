import { describe, expect, it } from 'vitest';
import { assertJson, byteLength, canonicalJson } from '../../src/storage/json';

describe('exact UTF-8 sizing', () => {
  it('counts every ASCII code unit, including controls and the final newline', () => {
    const ascii = String.fromCharCode(...Array.from({ length: 128 }, (_, index) => index));
    expect(byteLength(ascii)).toBe(128);
    expect(byteLength('')).toBe(0);
    expect(byteLength('TEST_ONLY\n')).toBe(10);
    for (let index = 0; index < 128; index++) expect(byteLength(String.fromCharCode(index))).toBe(1);
  });

  it('preserves explicit multibyte, line-separator and malformed-surrogate counts', () => {
    const examples: [string, number][] = [
      ['فارسی', 10],
      ['é', 2],
      ['中', 3],
      ['a\u0301', 3],
      ['\u{1f600}', 4],
      ['\u{1f469}\u200d\u{1f4bb}', 11],
      ['\ud800', 3],
      ['\udfff', 3],
      ['\ud800\ud800', 6],
      ['\udc00\ud800', 6],
      ['ASCII\u2028', 8],
      ['ASCII\u2029', 8],
      ['\ud83d\ude00', 4],
    ];
    for (const [text, expected] of examples) expect(byteLength(text)).toBe(expected);
  });

  it('matches the native TextEncoder for a deterministic mixed UTF-16 corpus', () => {
    const oracle = new TextEncoder();
    let seed = 0x512a780b;
    const next = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed;
    };
    for (let index = 0; index < 20_000; index++) {
      const text = String.fromCharCode(...Array.from({ length: next() % 65 }, () => next() & 0xffff));
      expect(byteLength(text)).toBe(oracle.encode(text).length);
    }
  });

  it.each([
    ['ASCII', 'x', 1_048_576, 1_048_576],
    ['Persian', 'ک', 524_288, 1_048_576],
    ['CJK', '中', 349_525, 1_048_575],
    ['astral pair', '\u{1f600}', 262_144, 1_048_576],
    ['unpaired surrogate', '\ud800', 349_525, 1_048_575],
  ] as const)('preserves the one-MiB string refusal for %s', (_label, unit, copies, expectedBytes) => {
    const accepted = unit.repeat(copies);
    expect(byteLength(accepted)).toBe(expectedBytes);
    expect(() => assertJson({ text: accepted })).not.toThrow();
    expect(() => assertJson({ text: accepted + unit })).toThrowError(
      expect.objectContaining({ code: 'LIMIT_EXCEEDED', details: { limit: 'stringBytes' } }),
    );
  });

  it.each(['\u2028', '\u2029'])('rejects an over-byte-limit final line separator %s', (separator) => {
    const text = 'x'.repeat(1_048_575) + separator;
    expect(text.length).toBe(1_048_576);
    expect(byteLength(text)).toBe(1_048_578);
    expect(() => assertJson({ text })).toThrowError(
      expect.objectContaining({ code: 'LIMIT_EXCEEDED', details: { limit: 'stringBytes' } }),
    );
  });

  it('keeps property names in the aggregate byte budget', () => {
    expect(() => assertJson({ kk: 'xxxx' }, { maxBytes: 6 })).not.toThrow();
    expect(() => assertJson({ kk: 'xxxx' }, { maxBytes: 5 })).toThrowError(
      expect.objectContaining({ code: 'LIMIT_EXCEEDED', details: { limit: 'fileBytes' } }),
    );
    expect(() => assertJson({ ک: 'é' }, { maxBytes: 4 })).not.toThrow();
    expect(() => assertJson({ ک: 'é' }, { maxBytes: 3 })).toThrowError(
      expect.objectContaining({ code: 'LIMIT_EXCEEDED', details: { limit: 'fileBytes' } }),
    );
  });

  it('preserves exact serialized JSON byte ceilings', () => {
    for (const text of ['TEST_ONLY', 'فارسی', '\u{1f600}', 'ASCII\u2028', '\ud800']) {
      const document = { text };
      const encoded = JSON.stringify(document);
      const expectedBytes = new TextEncoder().encode(encoded).length;
      expect(canonicalJson(document, { maxBytes: expectedBytes })).toBe(encoded);
      expect(() => canonicalJson(document, { maxBytes: expectedBytes - 1 })).toThrowError(
        expect.objectContaining({ code: 'LIMIT_EXCEEDED', details: { limit: 'fileBytes' } }),
      );
    }
  });
});
