import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function auditPagesPaths({ html, manifest, offline, files }) {
  const errors = [];
  const available = new Set(files);
  const required = ['index.html', 'manifest.webmanifest', 'offline-manifest.json', 'sw.js', '.nojekyll'];
  for (const file of required) if (!available.has(file)) errors.push(`Missing deployment file: ${file}`);
  if (!Array.isArray(offline?.assets) || !offline.assets.length)
    return [...errors, 'The essential asset list is empty'];
  const htmlReferences = [...html.matchAll(/\b(?:src|href)=["']([^"']*)["']/g)]
    .map((match) => match[1])
    .filter((value) => value && !value.startsWith('#'));
  const iconReferences = Array.isArray(manifest?.icons) ? manifest.icons.map((icon) => icon.src) : [];
  if (!iconReferences.length) errors.push('The installation icon list is empty');
  const references = [...htmlReferences, ...iconReferences, ...offline.assets.map((asset) => asset.url)];
  const essential = new Set(offline.assets.map((asset) => asset.url));
  for (const reference of [...htmlReferences, ...iconReferences])
    if (!essential.has(reference)) errors.push(`Entry resource is not in the offline list: ${reference}`);
  for (const base of ['https://mafia-play.github.io/', 'https://example.invalid/mafia/']) {
    const root = new URL(base);
    for (const [name, value] of [
      ['id', manifest?.id],
      ['start_url', manifest?.start_url],
      ['scope', manifest?.scope],
    ]) {
      try {
        if (typeof value !== 'string' || new URL(value, root).href !== root.href)
          errors.push(`Manifest ${name} does not resolve to ${base}`);
      } catch {
        errors.push(`Invalid manifest ${name}`);
      }
    }
    for (const reference of references) {
      try {
        if (typeof reference !== 'string' || !reference.startsWith('./') || reference.includes('\\'))
          throw new Error('Relative resource required');
        const url = new URL(reference, root);
        if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname) || url.search || url.hash)
          throw new Error('Resource escaped its path');
        const relative = decodeURIComponent(url.pathname.slice(root.pathname.length));
        if (
          !relative ||
          relative.split('/').some((part) => !part || part === '.' || part === '..') ||
          !available.has(relative)
        )
          throw new Error('Resource is missing');
      } catch {
        errors.push(`Invalid resource at ${base}: ${String(reference)}`);
      }
    }
  }
  return [...new Set(errors)];
}

export async function checkPagesPaths(directory = 'dist') {
  const list = async (folder, prefix = '') =>
    (
      await Promise.all(
        (await readdir(folder, { withFileTypes: true })).map(async (entry) => {
          if (entry.isSymbolicLink()) throw new Error('Deployment files cannot be symbolic links');
          const name = `${prefix}${entry.name}`;
          return entry.isDirectory() ? list(join(folder, entry.name), `${name}/`) : [name];
        }),
      )
    ).flat();
  const [html, manifest, offline, files] = await Promise.all([
    readFile(join(directory, 'index.html'), 'utf8'),
    readFile(join(directory, 'manifest.webmanifest'), 'utf8').then(JSON.parse),
    readFile(join(directory, 'offline-manifest.json'), 'utf8').then(JSON.parse),
    list(directory),
  ]);
  const errors = auditPagesPaths({ html, manifest, offline, files });
  if (errors.length) throw new Error(errors.join('\n'));
  return { buildId: offline.buildId, assets: offline.assets.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = await checkPagesPaths(process.argv[2]);
  console.log(
    `Verified root and subdirectory resource paths for build ${result.buildId} (${result.assets} assets). Browser acceptance remains separate. No deployment was requested.`,
  );
}
