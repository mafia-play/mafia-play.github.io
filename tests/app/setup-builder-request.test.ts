import { describe, expect, it } from 'vitest';
import { validateScenario } from '../../src/domain';
import { syntheticScenario } from '../domain/fixtures';
import {
  createSetupBuilderRequest,
  SetupBuilderError,
  validSetupBuilderRequest,
} from '../../src/features/setup/setupBuilderRequest';

const source = () => ({
  ...syntheticScenario(),
  guide: {
    version: 1 as const,
    title: { fa: 'راهنمای آزمون', en: 'TEST_ONLY original guide' },
    sections: [
      {
        id: 'TEST_ONLY_instruction',
        title: { fa: '', en: 'TEST_ONLY instruction' },
        body: { fa: 'متن آزمون', en: 'TEST_ONLY exact original instruction' },
        ruleRefs: [],
      },
    ],
  },
});

describe('pinned setup Builder requests', () => {
  it('captures an exact detached source and caller-supplied stable copy identity', () => {
    const selected = source();
    const before = structuredClone(selected);
    const request = createSetupBuilderRequest(selected, 'TEST_ONLY_edit', 'TEST_ONLY_personal');
    expect(request).toEqual({
      version: 1,
      id: 'TEST_ONLY_edit',
      sourceScenarioKey: 'fixture@1.0.0',
      sourceScenario: before,
      copyScenarioId: 'TEST_ONLY_personal',
    });
    expect(validSetupBuilderRequest(request)).toBe(true);
    expect(request.sourceScenario).not.toBe(selected);
    selected.guide.sections[0].body.en = 'TEST_ONLY later catalog edit';
    expect(request.sourceScenario.guide!.sections[0].body.en).toBe('TEST_ONLY exact original instruction');
  });

  it('keeps unsupported manual source mechanics readable without inventing automation', () => {
    const selected = { ...source(), requiredCapabilities: ['TEST_ONLY_future-rule.v1'] };
    expect(validateScenario(selected)).toMatchObject({ valid: true, executable: false });
    const request = createSetupBuilderRequest(selected, 'TEST_ONLY_edit', 'TEST_ONLY_personal');
    expect(validSetupBuilderRequest(request)).toBe(true);
    expect(request.sourceScenario.requiredCapabilities).toEqual(['TEST_ONLY_future-rule.v1']);
    expect(request.sourceScenario.guide).toEqual(selected.guide);
  });

  it('accepts exactly 64 request characters and 128 copy-ID characters', () => {
    const request = createSetupBuilderRequest(source(), 'r'.repeat(64), 'c'.repeat(128));
    expect(validSetupBuilderRequest(request)).toBe(true);
  });

  it.each(['', ' ', '/builder', 'https://example.test', 'r'.repeat(65)])(
    'refuses unsafe or oversized request ID %j',
    (id) => {
      expect(() => createSetupBuilderRequest(source(), id, 'TEST_ONLY_personal')).toThrow(SetupBuilderError);
      expect(() => createSetupBuilderRequest(source(), id, 'TEST_ONLY_personal')).toThrow('INVALID_REQUEST');
    },
  );

  it.each(['', 'copy/id', 'c'.repeat(129), 'fixture'])(
    'refuses invalid or source-reusing copy ID %j',
    (id) => {
      expect(() => createSetupBuilderRequest(source(), 'TEST_ONLY_edit', id)).toThrow('INVALID_REQUEST');
    },
  );

  it.each([
    { version: 2 },
    { sourceScenarioKey: 'fixture@2.0.0' },
    { copyScenarioId: 'fixture' },
    { extra: 'TEST_ONLY unrecognized data' },
    { sourceScenario: { id: 'fixture' } },
  ])('refuses unknown versions, mismatched pins and malformed source data: %j', (change) => {
    const request = createSetupBuilderRequest(source(), 'TEST_ONLY_edit', 'TEST_ONLY_personal');
    expect(validSetupBuilderRequest({ ...request, ...change })).toBe(false);
  });

  it('requires every explicit request field', () => {
    const request = createSetupBuilderRequest(source(), 'TEST_ONLY_edit', 'TEST_ONLY_personal');
    for (const key of Object.keys(request)) {
      const missing = { ...request } as Record<string, unknown>;
      delete missing[key];
      expect(validSetupBuilderRequest(missing)).toBe(false);
    }
  });

  it('rejects accessor and prototype input without running it or changing another object', () => {
    const request = createSetupBuilderRequest(source(), 'TEST_ONLY_edit', 'TEST_ONLY_personal');
    let calls = 0;
    const active = { ...request };
    Object.defineProperty(active, 'sourceScenario', {
      enumerable: true,
      get: () => {
        calls++;
        throw new Error('TEST_ONLY accessor executed');
      },
    });
    expect(validSetupBuilderRequest(active)).toBe(false);
    expect(calls).toBe(0);
    const polluted = JSON.parse('{"__proto__":{"TEST_ONLY_pollution":true}}');
    expect(validSetupBuilderRequest({ ...request, ...polluted })).toBe(false);
    expect({}).not.toHaveProperty('TEST_ONLY_pollution');
    expect(validSetupBuilderRequest(Object.create(request))).toBe(false);
  });
});
