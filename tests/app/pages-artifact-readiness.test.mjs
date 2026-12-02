import { describe, expect, it, vi } from 'vitest';
import { waitForPagesArtifact } from '../../scripts/wait-pages-artifact.mjs';

const env = {
  GITHUB_REPOSITORY: 'mafia-play/mafia-play.github.io',
  GITHUB_REF: 'refs/heads/main',
  GITHUB_RUN_ID: '54321',
  GITHUB_SHA: 'a'.repeat(40),
  GITHUB_TOKEN: 'TEST_ONLY_ARTIFACT_TOKEN',
  PAGES_ARTIFACT_ID: '12345',
};
const start = Date.parse('2026-12-02T19:00:00.000Z');
const metadata = () => ({
  id: 12345,
  name: 'github-pages',
  expired: false,
  size_in_bytes: 964734,
  expires_at: new Date(start + 86_400_000).toISOString(),
  workflow_run: { id: 54321, head_branch: 'main', head_sha: env.GITHUB_SHA },
});
const response = (status, data = metadata()) => ({
  ok: status === 200,
  status,
  json: async () => data,
});
function clock() {
  let time = start;
  return {
    now: () => time,
    sleep: vi.fn(async (ms) => {
      time += ms;
    }),
  };
}

describe('same-run Pages artifact readiness', () => {
  it('waits through missing metadata, then settles the exact uploader artifact', async () => {
    const timer = clock();
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(response(404))
      .mockResolvedValueOnce(response(503))
      .mockResolvedValue(response(200));
    await expect(waitForPagesArtifact(env, { ...timer, fetchImpl })).resolves.toEqual({
      artifactId: 12345,
      runId: 54321,
    });
    expect(timer.sleep.mock.calls).toEqual([[2000], [2000], [15000]]);
    for (const [url, options] of fetchImpl.mock.calls) {
      expect(url).toBe(
        'https://api.github.com/repos/mafia-play/mafia-play.github.io/actions/artifacts/12345',
      );
      expect(options.method).toBe('GET');
      expect(options.redirect).toBe('error');
      expect(options.signal).toBeInstanceOf(AbortSignal);
    }
  });

  it('bounds missing-artifact polling to sixty seconds without settlement', async () => {
    const timer = clock();
    const fetchImpl = vi.fn().mockResolvedValue(response(404));
    await expect(waitForPagesArtifact(env, { ...timer, fetchImpl })).rejects.toThrow('visibility timed out');
    expect(fetchImpl).toHaveBeenCalledTimes(30);
    expect(timer.now() - start).toBe(60000);
    expect(timer.sleep.mock.calls.every(([ms]) => ms === 2000)).toBe(true);
  });

  it('retries a transport failure without returning its sensitive error', async () => {
    const timer = clock();
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(new Error(env.GITHUB_TOKEN))
      .mockResolvedValue(response(200));
    await expect(waitForPagesArtifact(env, { ...timer, fetchImpl })).resolves.toHaveProperty(
      'artifactId',
      12345,
    );
    expect(timer.sleep.mock.calls).toEqual([[2000], [15000]]);
  });

  it.each([401, 403, 429])('fails without retrying HTTP %i', async (status) => {
    const timer = clock();
    const fetchImpl = vi.fn().mockResolvedValue(response(status));
    await expect(waitForPagesArtifact(env, { ...timer, fetchImpl })).rejects.toThrow(
      `lookup rejected (${status})`,
    );
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(timer.sleep).not.toHaveBeenCalled();
  });

  it.each([
    ['different artifact', { id: 67890 }],
    ['different name', { name: 'other-artifact' }],
    ['expired', { expired: true }],
    ['expires during settlement', { expires_at: new Date(start + 10000).toISOString() }],
    ['invalid expiry', { expires_at: 'unknown' }],
    ['empty upload', { size_in_bytes: 0 }],
    ['oversized upload', { size_in_bytes: 80 * 1024 * 1024 + 1 }],
    ['another run', { workflow_run: { ...metadata().workflow_run, id: 99999 } }],
    ['another branch', { workflow_run: { ...metadata().workflow_run, head_branch: 'other' } }],
    ['another commit', { workflow_run: { ...metadata().workflow_run, head_sha: 'b'.repeat(40) } }],
  ])('rejects %s without settlement or another artifact lookup', async (_name, change) => {
    const timer = clock();
    const fetchImpl = vi.fn().mockResolvedValue(response(200, { ...metadata(), ...change }));
    await expect(waitForPagesArtifact(env, { ...timer, fetchImpl })).rejects.toThrow(
      'does not match this run',
    );
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(timer.sleep).not.toHaveBeenCalled();
  });

  it.each([
    { GITHUB_REPOSITORY: 'other/other' },
    { GITHUB_REF: 'refs/heads/other' },
    { GITHUB_SHA: 'not-a-commit' },
    { GITHUB_RUN_ID: '0' },
    { PAGES_ARTIFACT_ID: '123/other' },
    { PAGES_ARTIFACT_ID: '9999999999999999' },
    { GITHUB_TOKEN: '' },
  ])('rejects invalid context before using credentials: %o', async (change) => {
    const fetchImpl = vi.fn();
    await expect(waitForPagesArtifact({ ...env, ...change }, { fetchImpl })).rejects.toThrow(
      'Invalid Pages artifact context',
    );
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
