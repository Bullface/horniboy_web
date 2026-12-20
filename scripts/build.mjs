import { cp, mkdir, rm, readFile, readdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
const source = path.join(root, 'public');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
// Explicit extension assets only: never copy Cloudflare files or repository metadata.
const assets = ['manifest.json', 'index.html', 'background.js', 'app.js', 'layout.js', 'native.js', 'shared.js', 'style.css', 'icon.svg'];
for (const name of assets) await cp(path.join(source, name), path.join(out, name));
const manifest = JSON.parse(await readFile(path.join(out, 'manifest.json'), 'utf8'));
if (manifest.manifest_version !== 3 || !manifest.version || !manifest.background?.service_worker) {
  throw new Error('Expected a Manifest V3 extension with a version and service worker');
}
await access(path.join(out, manifest.background.service_worker));
for (const entry of await readdir(out)) {
  if (entry.startsWith('_') || entry.startsWith('.')) throw new Error('Unexpected reserved extension file: ' + entry);
  if (entry.endsWith('.js')) {
    const result = spawnSync(process.execPath, ['--check', path.join(out, entry)], { stdio: 'inherit' });
    if (result.status !== 0) process.exit(1);
  }
}
console.log('Chrome extension build complete: dist/');
