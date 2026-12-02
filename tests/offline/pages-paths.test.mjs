import { describe, expect, it } from 'vitest';
import { auditPagesPaths } from '../../scripts/check-pages-paths.mjs';

const fixture = () => ({
  html: '<script src="./assets/app.js"></script><link href="./manifest.webmanifest"><a href="">Reload</a>',
  manifest: { id: './', start_url: './', scope: './', icons: [{ src: './icon.svg' }] },
  offline: { assets: [{ url: './assets/app.js' }, { url: './manifest.webmanifest' }, { url: './icon.svg' }] },
  files: [
    'index.html',
    'manifest.webmanifest',
    'offline-manifest.json',
    'sw.js',
    '.nojekyll',
    'assets/app.js',
    'icon.svg',
  ],
});

describe('portable Pages path preflight', () => {
  it('accepts the same relative resources at the target root and nested hosting path', () => {
    expect(auditPagesPaths(fixture())).toEqual([]);
  });
  it.each([
    '/assets/app.js',
    '../app.js',
    './assets/missing.js',
    '//example.com/app.js',
    'https://example.com/app.js',
    './assets\\app.js',
    './assets/app.js?other=1',
  ])('refuses a nonportable or missing resource %s', (reference) => {
    const value = fixture();
    value.offline.assets[0].url = reference;
    expect(auditPagesPaths(value).some((error) => error.startsWith('Invalid resource'))).toBe(true);
  });
  it.each(['id', 'start_url', 'scope'])('refuses a root-only PWA %s at nested hosting', (name) => {
    const value = fixture();
    value.manifest[name] = '/';
    expect(auditPagesPaths(value)).toContain(
      `Manifest ${name} does not resolve to https://example.invalid/mafia/`,
    );
  });
  it('requires the worker, deployment control and every entry resource in the prepared bundle', () => {
    const value = fixture();
    value.files = value.files.filter((name) => name !== 'sw.js' && name !== '.nojekyll');
    value.offline.assets = value.offline.assets.filter((asset) => asset.url !== './icon.svg');
    expect(auditPagesPaths(value)).toEqual(
      expect.arrayContaining([
        'Missing deployment file: sw.js',
        'Missing deployment file: .nojekyll',
        'Entry resource is not in the offline list: ./icon.svg',
      ]),
    );
  });
  it('refuses an empty essential list rather than declaring an empty build portable', () => {
    expect(auditPagesPaths({ ...fixture(), offline: { assets: [] } })).toContain(
      'The essential asset list is empty',
    );
  });
});
