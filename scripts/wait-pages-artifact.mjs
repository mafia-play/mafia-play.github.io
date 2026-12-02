import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const repository = 'mafia-play/mafia-play.github.io';
const visibilityMs = 60_000;
const settlementMs = 15_000;

export async function waitForPagesArtifact(
  env = process.env,
  { fetchImpl = fetch, now = Date.now, sleep = delay } = {},
) {
  const artifactId = env.PAGES_ARTIFACT_ID;
  const runId = env.GITHUB_RUN_ID;
  const sha = env.GITHUB_SHA;
  if (
    env.GITHUB_REPOSITORY !== repository ||
    env.GITHUB_REF !== 'refs/heads/main' ||
    !/^[1-9][0-9]{0,15}$/.test(artifactId ?? '') ||
    !/^[1-9][0-9]{0,15}$/.test(runId ?? '') ||
    !Number.isSafeInteger(Number(artifactId)) ||
    !Number.isSafeInteger(Number(runId)) ||
    !/^[a-f0-9]{40}$/.test(sha ?? '') ||
    typeof env.GITHUB_TOKEN !== 'string' ||
    !env.GITHUB_TOKEN.trim()
  )
    throw new Error('Invalid Pages artifact context');

  const endpoint = `https://api.github.com/repos/${repository}/actions/artifacts/${artifactId}`;
  const deadline = now() + visibilityMs;
  while (now() < deadline) {
    let response;
    try {
      response = await fetchImpl(endpoint, {
        method: 'GET',
        redirect: 'error',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          'X-GitHub-Api-Version': '2022-11-28',
        },
        signal: AbortSignal.timeout(Math.min(5_000, deadline - now())),
      });
    } catch {
      // Retry transport failures without printing headers or runtime credentials.
    }
    if (response?.ok) {
      const artifact = await response.json();
      if (
        artifact.id !== Number(artifactId) ||
        artifact.name !== 'github-pages' ||
        artifact.expired !== false ||
        !Number.isSafeInteger(artifact.size_in_bytes) ||
        artifact.size_in_bytes <= 0 ||
        artifact.size_in_bytes > 80 * 1024 * 1024 ||
        !Number.isFinite(Date.parse(artifact.expires_at)) ||
        Date.parse(artifact.expires_at) <= now() + settlementMs ||
        artifact.workflow_run?.id !== Number(runId) ||
        artifact.workflow_run?.head_branch !== 'main' ||
        artifact.workflow_run?.head_sha !== sha
      )
        throw new Error('Pages artifact does not match this run');
      if (now() >= deadline) break;
      // REST and the deploy action use different metadata services. Allow settlement;
      // the unchanged deploy action must still find this run's artifact itself.
      await sleep(settlementMs);
      return { artifactId: artifact.id, runId: artifact.workflow_run.id };
    }
    if (response && response.status !== 404 && response.status < 500)
      throw new Error(`Pages artifact lookup rejected (${response.status})`);
    const remaining = deadline - now();
    if (remaining > 0) await sleep(Math.min(2_000, remaining));
  }
  throw new Error('Pages artifact visibility timed out');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    await waitForPagesArtifact();
    console.log('The exact artifact for this run is visible; settlement wait completed');
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Pages artifact readiness failed');
    process.exitCode = 1;
  }
}
