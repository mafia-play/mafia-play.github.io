import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error Node-only tests use builtins without adding @types/node to the browser project.
import { createHash } from 'node:crypto';
// @ts-expect-error Node builtin declarations are not installed in this browser project.
import * as filesystem from 'node:fs/promises';
// @ts-expect-error Node builtin declarations are not installed in this browser project.
import { basename, dirname, join, resolve } from 'node:path';
// @ts-expect-error Node builtin declarations are not installed in this browser project.
import { tmpdir } from 'node:os';
// @ts-expect-error Node builtin declarations are not installed in this browser project.
import { spawnSync } from 'node:child_process';
// @ts-expect-error Node builtin declarations are not installed in this browser project.
import { fileURLToPath } from 'node:url';
// @ts-expect-error Node builtin declarations are not installed in this browser project.
import { Buffer } from 'node:buffer';
// @ts-expect-error Node builtin declarations are not installed in this browser project.
import process from 'node:process';
// @ts-expect-error This standalone Node verifier deliberately has no generated declaration dependency.
import * as artifactVerifier from '../../scripts/verify-pages-artifact.mjs';

const { link, lstat, mkdir, mkdtemp, readFile, realpath, rename, rm, symlink, truncate, unlink, writeFile } =
  filesystem;
const { PAGES_ARTIFACT_LIMITS, validatePagesManifest, validateVerifierRuntime, verifyPagesArtifact } =
  artifactVerifier;

const roots = new Map<string, string>();
const links: { root: string; path: string }[] = [];
const digest = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex');
const workerSource =
  '/* TEST_ONLY static worker */\nconst MANIFEST = __BUILD_MANIFEST__;\nself.addEventListener("fetch", () => {});\n';
const script = fileURLToPath(new URL('../../scripts/verify-pages-artifact.mjs', import.meta.url));
const normalized = (path: string) =>
  process.platform === 'win32' ? resolve(path).toLowerCase() : resolve(path);

type Receipt = {
  schemaVersion: number;
  channel: string;
  ownerApproved: boolean;
  sourceCommit: string;
  offlineBuildId: string;
  siteDirectory: string;
  files: { path: string; size: number; sha256: string }[];
  localVerification: {
    testsPassed: number;
    testsTotal: number;
    failed: number;
    pending: number;
    nodeVersion: string;
    verifiedAt: string;
  };
};
type Fixture = { root: string; site: string; receipt: Receipt; buffers: Map<string, Uint8Array> };

function contained(root: string, file: string) {
  const resolved = normalized(file);
  if (!resolved.startsWith(normalized(root) + (process.platform === 'win32' ? '\\' : '/')))
    throw new Error('TEST_ONLY path escaped its fixture');
}

async function saveReceipt(fixture: Fixture) {
  await writeFile(join(fixture.root, 'deployment/pages-manifest.json'), JSON.stringify(fixture.receipt));
}
async function writeArtifact(fixture: Fixture, file: string, data: string | Uint8Array) {
  contained(fixture.root, join(fixture.site, file));
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
  await mkdir(dirname(join(fixture.site, file)), { recursive: true });
  await writeFile(join(fixture.site, file), buffer);
  fixture.buffers.set(file, buffer);
  const entry = { path: file, size: buffer.length, sha256: digest(buffer) };
  const index = fixture.receipt.files.findIndex((candidate) => candidate.path === file);
  if (index < 0) fixture.receipt.files.push(entry);
  else fixture.receipt.files[index] = entry;
  await saveReceipt(fixture);
}
async function rebuildOffline(value: Fixture) {
  const assets = [...value.buffers]
    .filter(([path]) => !['.nojekyll', 'sw.js', 'offline-manifest.json'].includes(path))
    .map(([path, data]) => ({ url: './' + path, sha256: digest(data), size: data.length }));
  const buildId = digest(JSON.stringify({ assets, workerSource })).slice(0, 20);
  const offline = {
    version: 1,
    buildId,
    assets,
    totalBytes: assets.reduce((sum, asset) => sum + asset.size, 0),
  };
  value.receipt.offlineBuildId = buildId;
  await writeArtifact(value, 'offline-manifest.json', JSON.stringify(offline));
  await writeArtifact(value, 'sw.js', workerSource.replace('__BUILD_MANIFEST__', JSON.stringify(offline)));
}
async function fixture(): Promise<Fixture> {
  const temporaryParent = await realpath(tmpdir());
  const root = await mkdtemp(join(temporaryParent, 'mafia-pages-artifact-'));
  roots.set(root, temporaryParent);
  const site = join(root, 'deployment/site');
  await mkdir(site, { recursive: true });
  const buffers = new Map<string, Uint8Array>([
    [
      'index.html',
      Buffer.from(
        '<!doctype html><link rel="manifest" href="./manifest.webmanifest"><script type="module" src="./assets/app.js"></script><a href="">Reload</a>',
      ),
    ],
    [
      'manifest.webmanifest',
      Buffer.from(JSON.stringify({ id: './', start_url: './', scope: './', icons: [{ src: './icon.svg' }] })),
    ],
    ['assets/app.js', Buffer.from('/* TEST_ONLY local entry */')],
    ['icon.svg', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')],
  ]);
  const assets = [...buffers].map(([path, data]) => ({
    url: './' + path,
    sha256: digest(data),
    size: data.length,
  }));
  const buildId = digest(JSON.stringify({ assets, workerSource })).slice(0, 20);
  const offline = {
    version: 1,
    buildId,
    assets,
    totalBytes: assets.reduce((sum, asset) => sum + asset.size, 0),
  };
  buffers.set('offline-manifest.json', Buffer.from(JSON.stringify(offline)));
  buffers.set('sw.js', Buffer.from(workerSource.replace('__BUILD_MANIFEST__', JSON.stringify(offline))));
  buffers.set('.nojekyll', Buffer.alloc(0));
  for (const [path, data] of buffers) {
    await mkdir(dirname(join(site, path)), { recursive: true });
    await writeFile(join(site, path), data);
  }
  const receipt: Receipt = {
    schemaVersion: 1,
    channel: 'public-test',
    ownerApproved: true,
    sourceCommit: '1'.repeat(40),
    offlineBuildId: buildId,
    siteDirectory: 'deployment/site',
    files: [...buffers].map(([path, data]) => ({ path, size: data.length, sha256: digest(data) })),
    localVerification: {
      testsPassed: 12,
      testsTotal: 12,
      failed: 0,
      pending: 0,
      nodeVersion: process.version,
      verifiedAt: '2026-12-01T12:00:00.000Z',
    },
  };
  const value = { root, site, receipt, buffers };
  await saveReceipt(value);
  return value;
}

afterEach(async () => {
  for (const entry of links.splice(0)) {
    if (!roots.has(entry.root)) throw new Error('TEST_ONLY unregistered link cleanup');
    contained(entry.root, entry.path);
    if ((await lstat(entry.path)).isSymbolicLink()) await unlink(entry.path);
  }
  for (const [root, parent] of roots) {
    const final = await realpath(root);
    if (
      normalized(dirname(final)) !== normalized(parent) ||
      normalized(final) !== normalized(root) ||
      !basename(final).startsWith('mafia-pages-artifact-') ||
      (await lstat(root)).isSymbolicLink()
    )
      throw new Error('TEST_ONLY refused recursive cleanup outside its created temp root');
    await rm(final, { recursive: true, force: false });
  }
  roots.clear();
});

describe('approved public-test artifact receipt', () => {
  it('separates a Node20+ checksum runner from the supported local build/test version', async () => {
    expect(() => validateVerifierRuntime('v20.19.0')).not.toThrow();
    expect(() => validateVerifierRuntime('v25.0.0')).not.toThrow();
    expect(() => validateVerifierRuntime('v18.20.0')).toThrow('UNSUPPORTED_VERIFIER_NODE');
    const value = await fixture();
    expect(() =>
      validatePagesManifest({
        ...value.receipt,
        localVerification: { ...value.receipt.localVerification, nodeVersion: 'v20.19.0' },
      }),
    ).toThrow('INVALID_VERIFICATION_NODE');
  });
  it('verifies the exact regular file set and remains read-only', async () => {
    const value = await fixture();
    const before = JSON.stringify(value.receipt);
    expect(validatePagesManifest(value.receipt)).toBe(value.receipt);
    const result = await verifyPagesArtifact(value.root);
    expect(result).toEqual({
      channel: 'public-test',
      sourceCommit: '1'.repeat(40),
      buildId: value.receipt.offlineBuildId,
      files: 7,
      totalBytes: value.receipt.files.reduce((sum, file) => sum + file.size, 0),
      localVerification: value.receipt.localVerification,
    });
    expect(JSON.stringify(value.receipt)).toBe(before);
    expect(await readFile(join(value.site, 'assets/app.js'))).toEqual(value.buffers.get('assets/app.js'));
  });

  it.each([
    ['channel', 'release'],
    ['channel', 'internal'],
    ['ownerApproved', false],
    ['ownerApproved', 'true'],
    ['schemaVersion', 2],
  ])('refuses unapproved %s=%s', async (field, replacement) => {
    const value = await fixture();
    (value.receipt as any)[field] = replacement;
    await saveReceipt(value);
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({ code: 'PUBLIC_TEST_NOT_APPROVED' });
  });

  it.each([
    ['testsPassed', 11],
    ['testsTotal', 0],
    ['failed', 1],
    ['pending', 1],
    ['testsPassed', 12.5],
    ['nodeVersion', 'v25.0.0'],
    ['nodeVersion', 'run node'],
    ['verifiedAt', 'yesterday'],
    ['verifiedAt', '2026-02-30T12:00:00Z'],
  ])('refuses incomplete or malformed local verification %s', async (field, replacement) => {
    const value = await fixture();
    (value.receipt.localVerification as any)[field] = replacement;
    await saveReceipt(value);
    await expect(verifyPagesArtifact(value.root)).rejects.toBeInstanceOf(Error);
  });

  it.each([
    '../outside.js',
    '/index.html',
    'C:/index.html',
    'assets\\app.js',
    'assets/../app.js',
    'assets//app.js',
    'assets/%2e%2e/file',
    'assets/app.js?x=1',
    'assets/app.js#x',
    'assets/app.js:stream',
    'assets/NUL.txt',
    'assets/trailing.',
    'assets/app js',
  ])('refuses unsafe receipt path %s', async (path) => {
    const value = await fixture();
    value.receipt.files[2].path = path;
    expect(() => validatePagesManifest(value.receipt)).toThrow('UNSAFE_ARTIFACT_PATH');
  });

  it('refuses duplicate/case-aliased files, source arguments and unknown manifest fields', async () => {
    const value = await fixture();
    const duplicate = structuredClone(value.receipt);
    duplicate.files.push({ ...duplicate.files[0], path: 'INDEX.HTML' });
    expect(() => validatePagesManifest(duplicate)).toThrow('DUPLICATE_ARTIFACT_PATH');
    expect(() =>
      validatePagesManifest({ ...value.receipt, sourceCommit: '--upload-pack=TEST_ONLY' }),
    ).toThrow('INVALID_SOURCE_COMMIT');
    expect(() => validatePagesManifest({ ...value.receipt, offlineBuildId: 'not-a-build' })).toThrow(
      'INVALID_OFFLINE_BUILD_ID',
    );
    expect(() => validatePagesManifest({ ...value.receipt, siteDirectory: 'dist' })).toThrow(
      'INVALID_SITE_DIRECTORY',
    );
    expect(() => validatePagesManifest({ ...value.receipt, execute: 'TEST_ONLY' })).toThrow(
      'INVALID_PAGES_MANIFEST',
    );
  });

  it('rejects getters, unsafe keys and excessive data without executing input', async () => {
    const value = await fixture();
    let reads = 0;
    const getter = { ...value.receipt };
    Object.defineProperty(getter, 'ownerApproved', {
      enumerable: true,
      get: () => {
        reads++;
        return true;
      },
    });
    expect(() => validatePagesManifest(getter)).toThrow('UNSAFE_MANIFEST_DATA');
    expect(reads).toBe(0);
    const unsafe = JSON.parse(JSON.stringify(value.receipt));
    Object.defineProperty(unsafe, '__proto__', { enumerable: true, value: {} });
    expect(() => validatePagesManifest(unsafe)).toThrow('UNSAFE_MANIFEST_DATA');
    const deep: any = { ...value.receipt };
    let current = deep;
    for (let i = 0; i < 40; i++) {
      current.extra = {};
      current = current.extra;
    }
    expect(() => validatePagesManifest(deep)).toThrow('MANIFEST_DATA_LIMIT');
  });

  it('bounds declared counts/bytes and oversized actual files before reading their contents', async () => {
    const value = await fixture();
    const tooMany = structuredClone(value.receipt);
    tooMany.files = Array.from({ length: 2001 }, (_, index) => ({
      path: `file-${index}.js`,
      size: 0,
      sha256: '0'.repeat(64),
    }));
    expect(() => validatePagesManifest(tooMany)).toThrow('ARTIFACT_FILE_LIMIT');
    const tooLarge = structuredClone(value.receipt);
    tooLarge.files[2].size = PAGES_ARTIFACT_LIMITS.bytes;
    expect(() => validatePagesManifest(tooLarge)).toThrow('ARTIFACT_BYTE_LIMIT');
    await truncate(join(value.site, 'assets/app.js'), PAGES_ARTIFACT_LIMITS.bytes + 1);
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({ code: 'ARTIFACT_BYTE_LIMIT' });
  });
});

describe('artifact filesystem and offline agreement', () => {
  it.each(['index.html', 'manifest.webmanifest', 'sw.js', 'offline-manifest.json', '.nojekyll'])(
    'requires the actual deployment control/entry file %s',
    async (file) => {
      const value = await fixture();
      await unlink(join(value.site, file));
      await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({
        code: 'ARTIFACT_FILE_SET_MISMATCH',
      });
    },
  );

  it('refuses an extra regular file and same-size tampering', async () => {
    const value = await fixture();
    await writeFile(join(value.site, 'extra.txt'), 'TEST_ONLY');
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({
      code: 'ARTIFACT_FILE_SET_MISMATCH',
    });
    await unlink(join(value.site, 'extra.txt'));
    const old = value.buffers.get('assets/app.js')!;
    await writeFile(join(value.site, 'assets/app.js'), Buffer.alloc(old.length, 'x'));
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({ code: 'ARTIFACT_FILE_MISMATCH' });
  });

  it('rejects an actual file symlink or Windows junction without skipping the probe', async () => {
    const value = await fixture();
    const outside = join(value.root, 'outside');
    await mkdir(outside);
    await writeFile(join(outside, 'keep.txt'), 'TEST_ONLY retained target');
    let symbolic = join(value.site, 'linked.html');
    try {
      await symlink(join(value.site, 'index.html'), symbolic, 'file');
    } catch (error) {
      if (
        process.platform !== 'win32' ||
        !['EPERM', 'EACCES'].includes((error as { code?: string }).code ?? '')
      )
        throw error;
      symbolic = join(value.site, 'linked-directory');
      await symlink(outside, symbolic, 'junction');
    }
    links.push({ root: value.root, path: symbolic });
    expect((await lstat(symbolic)).isSymbolicLink()).toBe(true);
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({
      code: 'ARTIFACT_FILE_LINK_OR_TYPE',
    });
    expect(await readFile(join(outside, 'keep.txt'), 'utf8')).toBe('TEST_ONLY retained target');
  });

  it('rejects a hard-linked artifact even when the other link is outside the uploaded directory', async () => {
    const value = await fixture();
    await link(join(value.site, 'index.html'), join(value.root, 'same-index.html'));
    expect((await lstat(join(value.site, 'index.html'))).nlink).toBe(2);
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({
      code: 'ARTIFACT_FILE_LINK_OR_TYPE',
    });
  });

  it('rejects a junction/symlink for the site directory itself', async () => {
    const value = await fixture();
    const wrapper = await fixture();
    const savedSite = join(wrapper.root, 'deployment/original-site');
    contained(wrapper.root, wrapper.site);
    contained(wrapper.root, savedSite);
    await rename(wrapper.site, savedSite);
    await symlink(value.site, wrapper.site, process.platform === 'win32' ? 'junction' : 'dir');
    links.push({ root: wrapper.root, path: wrapper.site });
    await expect(verifyPagesArtifact(wrapper.root)).rejects.toMatchObject({
      code: 'ARTIFACT_DIRECTORY_LINK_OR_TYPE',
    });
  });

  it.each(['id', 'start_url', 'scope'])(
    'rejects a root-only installation %s after all file hashes are refreshed',
    async (field) => {
      const value = await fixture();
      const manifest = JSON.parse(value.buffers.get('manifest.webmanifest')!.toString());
      manifest[field] = '/';
      await writeArtifact(value, 'manifest.webmanifest', JSON.stringify(manifest));
      await rebuildOffline(value);
      await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({ code: 'PAGES_PATH_MISMATCH' });
    },
  );

  it('refuses offline build ID and essential file-set substitutions', async () => {
    const value = await fixture();
    value.receipt.offlineBuildId = 'f'.repeat(20);
    await saveReceipt(value);
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({
      code: 'OFFLINE_MANIFEST_MISMATCH',
    });
    value.receipt.offlineBuildId = JSON.parse(value.buffers.get('offline-manifest.json')!.toString()).buildId;
    const offline = JSON.parse(value.buffers.get('offline-manifest.json')!.toString());
    offline.assets.pop();
    await writeArtifact(value, 'offline-manifest.json', JSON.stringify(offline));
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({ code: 'OFFLINE_ASSET_MISMATCH' });
  });

  it('checks the worker embedded manifest and recomputes its build ID without executing worker code', async () => {
    const value = await fixture();
    const old = value.buffers.get('sw.js')!.toString();
    await writeArtifact(value, 'sw.js', old.replace('"version":1', '"version":2'));
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({ code: 'WORKER_MANIFEST_MISMATCH' });
    await writeArtifact(value, 'sw.js', old + '\nthrow new Error("TEST_ONLY must not execute");\n');
    await expect(verifyPagesArtifact(value.root)).rejects.toMatchObject({ code: 'WORKER_BUILD_ID_MISMATCH' });
  });

  it('exposes a standalone successful/failing CLI without invoking npm or Git', async () => {
    const value = await fixture();
    const accepted = spawnSync(process.execPath, [script, value.root], {
      encoding: 'utf8',
      windowsHide: true,
    });
    expect(accepted.status).toBe(0);
    expect(accepted.stdout).toContain('Verified approved public-test artifact');
    value.receipt.ownerApproved = false;
    await saveReceipt(value);
    const refused = spawnSync(process.execPath, [script, value.root], {
      encoding: 'utf8',
      windowsHide: true,
    });
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain('PUBLIC_TEST_NOT_APPROVED');
  });
});
