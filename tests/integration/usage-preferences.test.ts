import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { HookHarness } from './hookHarness';

vi.mock('react', async () => ({
  ...(await vi.importActual<typeof import('react')>('react')),
  ...(await import('./hookHarness')).mockReactHooks,
}));
import { isUsageMode, PreferencesProvider, type Preferences } from '../../src/ui/preferences';

type Value = { prefs: Preferences; setPrefs: (change: Partial<Preferences>) => void };
const mounted: HookHarness<ReturnType<typeof PreferencesProvider>>[] = [];
let values: Map<string, string>;
let storage: { getItem: ReturnType<typeof vi.fn>; setItem: ReturnType<typeof vi.fn> };
function mount() {
  const runner = new HookHarness(() => PreferencesProvider({ children: null }));
  mounted.push(runner);
  runner.render();
  return {
    runner,
    value: () => (runner.value as ReactElement<{ value: Value }>).props.value,
  };
}
beforeEach(() => {
  values = new Map([['mafia-active-workspace', 'TEST_ONLY_workspace']]);
  storage = {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value);
    }),
  };
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('document', { documentElement: { dataset: {}, style: {} }, title: '' });
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => {
  mounted.splice(0).forEach((runner) => runner.unmount());
  vi.unstubAllGlobals();
});

describe('device-local use mode preferences', () => {
  it('keeps Expert behavior for a missing or legacy preference without discarding appearance settings', () => {
    expect(mount().value().prefs.usageMode).toBe('expert');
    values.set(
      'mafia-display-preferences',
      JSON.stringify({ language: 'en', theme: 'dark', style: 'minimal', digits: 'en', volume: 0.7 }),
    );
    const prefs = mount().value().prefs;
    expect(prefs).toMatchObject({
      usageMode: 'expert',
      language: 'en',
      theme: 'dark',
      style: 'minimal',
      digits: 'en',
      volume: 0.7,
    });
  });

  it.each(['quick', 'beginner', 'expert'] as const)(
    'persists %s and reloads it through the same preference key',
    (mode) => {
      const first = mount();
      first.value().setPrefs({ usageMode: mode, language: 'en', theme: 'contrast-dark' });
      first.runner.render();
      expect(JSON.parse(values.get('mafia-display-preferences')!)).toMatchObject({
        usageMode: mode,
        language: 'en',
        theme: 'contrast-dark',
      });
      first.runner.unmount();
      const second = mount();
      expect(second.value().prefs).toMatchObject({ usageMode: mode, language: 'en', theme: 'contrast-dark' });
      expect(values.get('mafia-active-workspace')).toBe('TEST_ONLY_workspace');
      expect([...values.keys()].sort()).toEqual(['mafia-active-workspace', 'mafia-display-preferences']);
    },
  );

  it.each([null, 'public', 'automatic', 1, {}, ['quick']])(
    'rejects an unknown persisted use mode %j',
    (mode) => {
      values.set('mafia-display-preferences', JSON.stringify({ usageMode: mode, language: 'en' }));
      expect(mount().value().prefs).toMatchObject({ usageMode: 'expert', language: 'en' });
      expect(isUsageMode(mode)).toBe(false);
    },
  );

  it('falls back after corrupt or unavailable storage and keeps mode changes usable when saving fails', () => {
    values.set('mafia-display-preferences', '{invalid');
    expect(mount().value().prefs.usageMode).toBe('expert');
    storage.getItem.mockImplementation(() => {
      throw new Error('TEST_ONLY unavailable preference storage');
    });
    storage.setItem.mockImplementation(() => {
      throw new Error('TEST_ONLY full preference storage');
    });
    const current = mount();
    current.value().setPrefs({ usageMode: 'beginner' });
    expect(() => current.runner.render()).not.toThrow();
    expect(current.value().prefs.usageMode).toBe('beginner');
    expect(values.get('mafia-active-workspace')).toBe('TEST_ONLY_workspace');
  });
});
