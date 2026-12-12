import { describe, expect, it } from 'vitest';
import { parseScenarioSetupIntent, scenarioSetupPath } from '../../src/features/setup/scenarioSetupIntent';

describe('scenario setup links', () => {
  it('round-trips the exact version without private player data or extra parameters', () => {
    const path = scenarioSetupPath('mafia-play-jester6-night@1.0.0');
    expect(path).toBe('/new?scenario=mafia-play-jester6-night%401.0.0');
    const parameters = new URLSearchParams(path.split('?')[1]);
    expect(parameters.size).toBe(1);
    expect(parseScenarioSetupIntent(parameters)).toBe('mafia-play-jester6-night@1.0.0');
  });

  it.each(['copy', 'favorite', 'group', 'task'])('keeps the existing %s destination authoritative', (key) => {
    expect(
      parseScenarioSetupIntent(new URLSearchParams({ scenario: 'other@1.0.0', [key]: 'existing' })),
    ).toBeUndefined();
  });

  it.each(['scenario=', 'scenario=a&scenario=b', `scenario=${'a'.repeat(257)}`, 'scenario=a%00b'])(
    'rejects malformed request %s',
    (query) => {
      expect(parseScenarioSetupIntent(new URLSearchParams(query))).toBeNull();
    },
  );

  it('leaves normal setup and Builder returns unchanged', () => {
    expect(parseScenarioSetupIntent(new URLSearchParams())).toBeUndefined();
    expect(parseScenarioSetupIntent(new URLSearchParams('step=roles'))).toBeUndefined();
    expect(() => scenarioSetupPath('')).toThrow('INVALID_SCENARIO_KEY');
  });
});
