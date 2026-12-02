import { constants } from 'node:fs';
import { lstat, open, opendir, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { auditPagesPaths } from './check-pages-paths.mjs';

export const PAGES_ARTIFACT_LIMITS = Object.freeze({
  files: 2000,
  bytes: 64 * 1024 * 1024,
  jsonBytes: 2 * 1024 * 1024,
  entries: 4000,
  depth: 32,
  nodes: 100000,
});
const controls = new Set(['sw.js', 'offline-manifest.json', '.nojekyll']);
const required = ['index.html', 'manifest.webmanifest', ...controls];
const digestPattern = /^[a-f0-9]{64}$/;
const buildPattern = /^[a-f0-9]{20}$/;

export class PagesArtifactError extends Error {
  constructor(code, detail = '') {
    super(`${code}${detail ? `: ${detail}` : ''}`);
    this.name = 'PagesArtifactError';
    this.code = code;
  }
}
const fail = (code, detail) => {
  throw new PagesArtifactError(code, detail);
};
const integer = (value) => Number.isSafeInteger(value) && value >= 0;
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const stable = (value) =>
  value && typeof value === 'object'
    ? Array.isArray(value)
      ? `[${value.map(stable).join(',')}]`
      : `{${Object.keys(value)
          .sort()
          .map((key) => `${JSON.stringify(key)}:${stable(value[key])}`)
          .join(',')}}`
    : JSON.stringify(value);

function dataOnly(value) {
  let nodes = 0;
  const ancestors = new Set();
  const walk = (entry, depth) => {
    if (++nodes > PAGES_ARTIFACT_LIMITS.nodes || depth > PAGES_ARTIFACT_LIMITS.depth)
      fail('MANIFEST_DATA_LIMIT');
    if (entry === null || typeof entry === 'boolean' || typeof entry === 'string') return;
    if (typeof entry === 'number' && Number.isFinite(entry)) return;
    if (!entry || typeof entry !== 'object' || ancestors.has(entry)) fail('UNSAFE_MANIFEST_DATA');
    const array = Array.isArray(entry);
    const prototype = Object.getPrototypeOf(entry);
    if (array ? prototype !== Array.prototype : prototype !== Object.prototype && prototype !== null)
      fail('UNSAFE_MANIFEST_DATA');
    if (Object.getOwnPropertySymbols(entry).length) fail('UNSAFE_MANIFEST_DATA');
    ancestors.add(entry);
    const descriptors = Object.getOwnPropertyDescriptors(entry);
    if (array && Object.keys(descriptors).length !== entry.length + 1) fail('UNSAFE_MANIFEST_DATA');
    for (const [key, descriptor] of Object.entries(descriptors)) {
      if (array && key === 'length') continue;
      if (
        ['__proto__', 'prototype', 'constructor'].includes(key) ||
        !('value' in descriptor) ||
        !descriptor.enumerable
      )
        fail('UNSAFE_MANIFEST_DATA');
      if (array && (!/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= entry.length))
        fail('UNSAFE_MANIFEST_DATA');
      walk(descriptor.value, depth + 1);
    }
    ancestors.delete(entry);
  };
  walk(value, 0);
}

function object(value, keys, code) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).length !== keys.length ||
    keys.some((key) => !Object.hasOwn(value, key))
  )
    fail(code);
}

function safePath(value) {
  if (typeof value !== 'string' || !value || value.length > 1024) fail('UNSAFE_ARTIFACT_PATH');
  const parts = value.split('/');
  if (
    parts.some(
      (part) =>
        !/^[A-Za-z0-9_.-]+$/.test(part) ||
        part === '.' ||
        part === '..' ||
        part.endsWith('.') ||
        /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part),
    )
  )
    fail('UNSAFE_ARTIFACT_PATH', value);
  return value;
}

function nodeVersion(value) {
  const match = typeof value === 'string' && /^v(\d+)\.\d+\.\d+$/.exec(value);
  if (!match || (Number(match[1]) !== 24 && Number(match[1]) < 26)) fail('INVALID_VERIFICATION_NODE');
}

export function validateVerifierRuntime(value) {
  const match = typeof value === 'string' && /^v(\d+)\.\d+\.\d+$/.exec(value);
  if (!match || Number(match[1]) < 20) fail('UNSUPPORTED_VERIFIER_NODE');
}

function timestamp(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 19) !== value.slice(0, 19)
  )
    fail('INVALID_VERIFICATION_TIME');
}

export function validatePagesManifest(value) {
  dataOnly(value);
  object(
    value,
    [
      'schemaVersion',
      'channel',
      'ownerApproved',
      'sourceCommit',
      'offlineBuildId',
      'siteDirectory',
      'files',
      'localVerification',
    ],
    'INVALID_PAGES_MANIFEST',
  );
  if (value.schemaVersion !== 1 || value.channel !== 'public-test' || value.ownerApproved !== true)
    fail('PUBLIC_TEST_NOT_APPROVED');
  if (typeof value.sourceCommit !== 'string' || !/^[a-f0-9]{40}$/i.test(value.sourceCommit))
    fail('INVALID_SOURCE_COMMIT');
  if (typeof value.offlineBuildId !== 'string' || !buildPattern.test(value.offlineBuildId))
    fail('INVALID_OFFLINE_BUILD_ID');
  if (value.siteDirectory !== 'deployment/site') fail('INVALID_SITE_DIRECTORY');
  if (
    !Array.isArray(value.files) ||
    value.files.length < required.length ||
    value.files.length > PAGES_ARTIFACT_LIMITS.files
  )
    fail('ARTIFACT_FILE_LIMIT');
  const paths = new Set();
  let bytes = 0;
  for (const file of value.files) {
    object(file, ['path', 'size', 'sha256'], 'INVALID_ARTIFACT_FILE');
    safePath(file.path);
    const folded = file.path.toLowerCase();
    if (paths.has(folded)) fail('DUPLICATE_ARTIFACT_PATH', file.path);
    paths.add(folded);
    if (
      !integer(file.size) ||
      file.size > PAGES_ARTIFACT_LIMITS.bytes ||
      typeof file.sha256 !== 'string' ||
      !digestPattern.test(file.sha256)
    )
      fail('INVALID_ARTIFACT_FILE', file.path);
    bytes += file.size;
    if (bytes > PAGES_ARTIFACT_LIMITS.bytes) fail('ARTIFACT_BYTE_LIMIT');
  }
  const exactPaths = new Set(value.files.map((file) => file.path));
  for (const file of required) if (!exactPaths.has(file)) fail('REQUIRED_ARTIFACT_FILE', file);
  const verification = value.localVerification;
  object(
    verification,
    ['testsPassed', 'testsTotal', 'failed', 'pending', 'nodeVersion', 'verifiedAt'],
    'INVALID_LOCAL_VERIFICATION',
  );
  if (
    !integer(verification.testsPassed) ||
    !integer(verification.testsTotal) ||
    verification.testsTotal < 1 ||
    verification.testsPassed !== verification.testsTotal ||
    verification.failed !== 0 ||
    verification.pending !== 0
  )
    fail('INCOMPLETE_LOCAL_VERIFICATION');
  nodeVersion(verification.nodeVersion);
  timestamp(verification.verifiedAt);
  return value;
}

function decode(buffer, name) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return fail('INVALID_UTF8', name);
  }
}

function json(buffer, name) {
  if (buffer.length > PAGES_ARTIFACT_LIMITS.jsonBytes) fail('MANIFEST_BYTE_LIMIT', name);
  let value;
  try {
    value = JSON.parse(decode(buffer, name));
  } catch (error) {
    if (error instanceof PagesArtifactError) throw error;
    return fail('INVALID_JSON', name);
  }
  dataOnly(value);
  return value;
}

function sameFile(a, b) {
  return (
    a.dev === b.dev &&
    a.ino === b.ino &&
    a.size === b.size &&
    a.mtimeNs === b.mtimeNs &&
    a.ctimeNs === b.ctimeNs
  );
}

async function directory(path) {
  const info = await lstat(path, { bigint: true });
  if (info.isSymbolicLink() || !info.isDirectory()) fail('ARTIFACT_DIRECTORY_LINK_OR_TYPE');
}

async function readRegular(path, maximum, retain = true) {
  const before = await lstat(path, { bigint: true });
  if (before.isSymbolicLink() || !before.isFile() || before.nlink !== 1n) fail('ARTIFACT_FILE_LINK_OR_TYPE');
  if (before.size > BigInt(maximum)) fail('ARTIFACT_BYTE_LIMIT');
  const handle = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const opened = await handle.stat({ bigint: true });
    if (!opened.isFile() || opened.nlink !== 1n || !sameFile(before, opened)) fail('ARTIFACT_CHANGED');
    const digest = createHash('sha256');
    const chunks = [];
    let size = 0;
    for await (const chunk of handle.createReadStream({ autoClose: false })) {
      size += chunk.length;
      if (size > maximum) fail('ARTIFACT_BYTE_LIMIT');
      digest.update(chunk);
      if (retain) chunks.push(chunk);
    }
    const after = await handle.stat({ bigint: true });
    if (
      after.nlink !== 1n ||
      !sameFile(before, after) ||
      BigInt(size) !== before.size ||
      !sameFile(before, await lstat(path, { bigint: true }))
    )
      fail('ARTIFACT_CHANGED');
    return { size, sha256: digest.digest('hex'), ...(retain ? { data: Buffer.concat(chunks, size) } : {}) };
  } finally {
    await handle.close();
  }
}

async function listRegular(site) {
  const files = new Map();
  const entries = new Set();
  let bytes = 0;
  const walk = async (folder, prefix, depth) => {
    if (depth > PAGES_ARTIFACT_LIMITS.depth) fail('ARTIFACT_DIRECTORY_LIMIT');
    const stream = await opendir(folder);
    for await (const entry of stream) {
      const relative = safePath(`${prefix}${entry.name}`);
      const folded = relative.toLowerCase();
      if (entries.has(folded)) fail('DUPLICATE_ARTIFACT_PATH', relative);
      entries.add(folded);
      if (entries.size > PAGES_ARTIFACT_LIMITS.entries) fail('ARTIFACT_DIRECTORY_LIMIT');
      const path = join(folder, entry.name);
      const info = await lstat(path, { bigint: true });
      if (info.isSymbolicLink()) fail('ARTIFACT_FILE_LINK_OR_TYPE', relative);
      if (info.isDirectory()) await walk(path, `${relative}/`, depth + 1);
      else {
        if (!info.isFile() || info.nlink !== 1n) fail('ARTIFACT_FILE_LINK_OR_TYPE', relative);
        if (info.size > BigInt(PAGES_ARTIFACT_LIMITS.bytes)) fail('ARTIFACT_BYTE_LIMIT');
        bytes += Number(info.size);
        if (bytes > PAGES_ARTIFACT_LIMITS.bytes) fail('ARTIFACT_BYTE_LIMIT');
        files.set(relative, info);
        if (files.size > PAGES_ARTIFACT_LIMITS.files) fail('ARTIFACT_FILE_LIMIT');
      }
    }
  };
  await walk(site, '', 0);
  return files;
}

function verifyOffline(manifest, offline, worker, files) {
  object(offline, ['version', 'buildId', 'assets', 'totalBytes'], 'INVALID_OFFLINE_MANIFEST');
  if (
    offline.version !== 1 ||
    offline.buildId !== manifest.offlineBuildId ||
    !Array.isArray(offline.assets) ||
    !offline.assets.length ||
    offline.assets.length > PAGES_ARTIFACT_LIMITS.files
  )
    fail('OFFLINE_MANIFEST_MISMATCH');
  const expected = new Map(
    manifest.files.filter((file) => !controls.has(file.path)).map((file) => [file.path, file]),
  );
  const seen = new Set();
  let total = 0;
  for (const asset of offline.assets) {
    object(asset, ['url', 'sha256', 'size'], 'INVALID_OFFLINE_ASSET');
    if (typeof asset.url !== 'string' || !asset.url.startsWith('./')) fail('INVALID_OFFLINE_ASSET');
    const path = safePath(asset.url.slice(2));
    const file = expected.get(path);
    if (seen.has(path) || !file || asset.size !== file.size || asset.sha256 !== file.sha256)
      fail('OFFLINE_ASSET_MISMATCH', path);
    seen.add(path);
    total += file.size;
  }
  if (seen.size !== expected.size || total !== offline.totalBytes || !integer(offline.totalBytes))
    fail('OFFLINE_ASSET_MISMATCH');
  const assignments = [...worker.matchAll(/^const MANIFEST = (\{[^\r\n]*\});\r?$/gm)];
  if (assignments.length !== 1) fail('WORKER_MANIFEST_REQUIRED');
  const match = assignments[0];
  const embedded = json(Buffer.from(match[1]), 'worker manifest');
  if (stable(embedded) !== stable(offline)) fail('WORKER_MANIFEST_MISMATCH');
  const prefix = match[0].indexOf(match[1]);
  const start = match.index + prefix;
  const workerSource = worker.slice(0, start) + '__BUILD_MANIFEST__' + worker.slice(start + match[1].length);
  const buildId = sha256(JSON.stringify({ assets: embedded.assets, workerSource })).slice(0, 20);
  if (buildId !== manifest.offlineBuildId) fail('WORKER_BUILD_ID_MISMATCH');
  return files;
}

/** Integrity and explicit test-channel admission only; this does not run or certify tests. */
export async function verifyPagesArtifact(
  rootDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
) {
  validateVerifierRuntime(process.version);
  const root = resolve(rootDirectory);
  await directory(root);
  const realRoot = await realpath(root);
  const deployment = join(realRoot, 'deployment');
  const site = join(deployment, 'site');
  await directory(deployment);
  await directory(site);
  const record = await readRegular(join(deployment, 'pages-manifest.json'), PAGES_ARTIFACT_LIMITS.jsonBytes);
  const manifest = validatePagesManifest(json(record.data, 'pages manifest'));
  const files = await listRegular(site);
  if (files.size !== manifest.files.length || manifest.files.some((file) => !files.has(file.path)))
    fail('ARTIFACT_FILE_SET_MISMATCH');
  const retained = new Map();
  let totalBytes = 0;
  for (const file of manifest.files) {
    const keep = ['index.html', 'manifest.webmanifest', 'offline-manifest.json', 'sw.js'].includes(file.path);
    const checked = await readRegular(
      join(site, ...file.path.split('/')),
      keep ? PAGES_ARTIFACT_LIMITS.jsonBytes : PAGES_ARTIFACT_LIMITS.bytes,
      keep,
    );
    if (
      checked.size !== file.size ||
      checked.sha256 !== file.sha256 ||
      !sameFile(files.get(file.path), await lstat(join(site, ...file.path.split('/')), { bigint: true }))
    )
      fail('ARTIFACT_FILE_MISMATCH', file.path);
    totalBytes += checked.size;
    if (keep) retained.set(file.path, checked.data);
  }
  const html = decode(retained.get('index.html'), 'index.html');
  const webManifest = json(retained.get('manifest.webmanifest'), 'manifest.webmanifest');
  const offline = json(retained.get('offline-manifest.json'), 'offline-manifest.json');
  const worker = decode(retained.get('sw.js'), 'sw.js');
  verifyOffline(manifest, offline, worker, files);
  const bareHtml = html.replace(/<!--[\s\S]*?-->/g, '');
  if (
    /<base\b/i.test(bareHtml) ||
    !/<link\b(?=[^>]*\brel\s*=\s*["']manifest["'])(?=[^>]*\bhref\s*=\s*["']\.\/manifest\.webmanifest["'])[^>]*>/i.test(
      bareHtml,
    ) ||
    !/<script\b[^>]*\bsrc\s*=/i.test(bareHtml)
  )
    fail('INVALID_ENTRY_HTML');
  const errors = auditPagesPaths({
    html: bareHtml,
    manifest: webManifest,
    offline,
    files: [...files.keys()],
  });
  if (errors.length) fail('PAGES_PATH_MISMATCH', errors.join('; '));
  // Repeat the bounded directory walk to reject additions or changed entries during hashing.
  const after = await listRegular(site);
  if (
    after.size !== files.size ||
    [...files].some(([path, info]) => !after.has(path) || !sameFile(info, after.get(path)))
  )
    fail('ARTIFACT_CHANGED');
  await directory(deployment);
  await directory(site);
  return {
    channel: manifest.channel,
    sourceCommit: manifest.sourceCommit,
    buildId: manifest.offlineBuildId,
    files: files.size,
    totalBytes,
    localVerification: { ...manifest.localVerification },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv.length > 3) fail('INVALID_ARGUMENTS');
    const result = await verifyPagesArtifact(process.argv[2]);
    console.log(
      `Verified approved public-test artifact ${result.buildId}: ${result.files} files, ${result.totalBytes} bytes. No tests or deployment were run.`,
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'PAGES_ARTIFACT_REJECTED');
    process.exitCode = 1;
  }
}
