import { APP_RECORD_LIMITS } from '../../app/validation';

/** Unicode code points, allowing 1,000 full-length names and CRLF endings. */
export const MAX_GROUP_NAMES_TEXT = APP_RECORD_LIMITS.players * (APP_RECORD_LIMITS.playerName + 2);

export type GroupPlayerNamesError =
  | { readonly code: 'INVALID_EXISTING_COUNT' }
  | { readonly code: 'INPUT_TOO_LARGE'; readonly limit: number }
  | { readonly code: 'EMPTY_INPUT' }
  | { readonly code: 'NAME_CONTROL_CHARACTER'; readonly line: number }
  | { readonly code: 'NAME_TOO_LONG'; readonly line: number; readonly limit: number }
  | {
      readonly code: 'TOO_MANY_PLAYERS';
      readonly line: number;
      /** Total at the first row that exceeds the group limit. */
      readonly count: number;
      readonly limit: number;
    };

export type GroupPlayerNamesResult =
  | { readonly ok: true; readonly names: readonly string[] }
  | { readonly ok: false; readonly error: GroupPlayerNamesError };

const controlCharacters = /[\u0000-\u001f\u007f]/u;

/** One name per CRLF/CR/LF line. No normalization, deduplication or ID creation. */
export function parseGroupPlayerNames(text: string, existingCount: number): GroupPlayerNamesResult {
  if (!Number.isSafeInteger(existingCount) || existingCount < 0 || existingCount > APP_RECORD_LIMITS.players)
    return { ok: false, error: { code: 'INVALID_EXISTING_COUNT' } };

  // Every code point has at most two UTF-16 units. Reject larger strings
  // before walking or allocating any rows, while preserving astral names.
  const tooLarge = (): GroupPlayerNamesResult => ({
    ok: false,
    error: { code: 'INPUT_TOO_LARGE', limit: MAX_GROUP_NAMES_TEXT },
  });
  if (text.length > MAX_GROUP_NAMES_TEXT * 2) return tooLarge();
  let textLength = 0;
  for (const _character of text) {
    if (++textLength > MAX_GROUP_NAMES_TEXT) return tooLarge();
  }

  const names: string[] = [];
  let start = 0;
  let line = 1;
  for (let index = 0; index <= text.length; index++) {
    const code = text.charCodeAt(index);
    if (index !== text.length && code !== 10 && code !== 13) continue;
    const name = text.slice(start, index).trim();
    if (name) {
      // Match saved Group validation after removing only outer whitespace.
      if (controlCharacters.test(name)) return { ok: false, error: { code: 'NAME_CONTROL_CHARACTER', line } };
      let length = 0;
      for (const _character of name) {
        if (++length > APP_RECORD_LIMITS.playerName)
          return {
            ok: false,
            error: { code: 'NAME_TOO_LONG', line, limit: APP_RECORD_LIMITS.playerName },
          };
      }
      const count = existingCount + names.length + 1;
      if (count > APP_RECORD_LIMITS.players)
        return {
          ok: false,
          error: { code: 'TOO_MANY_PLAYERS', line, count, limit: APP_RECORD_LIMITS.players },
        };
      names.push(name);
    }
    if (code === 13 && text.charCodeAt(index + 1) === 10) index++;
    start = index + 1;
    line++;
  }
  return names.length ? { ok: true, names } : { ok: false, error: { code: 'EMPTY_INPUT' } };
}
