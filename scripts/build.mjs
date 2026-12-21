#!/usr/bin/env node
// Builds the static site into dist/ for GitHub Pages.
// NetOps Lab is a single self-contained HTML file, so the build copies it,
// adds a 404 fallback and .nojekyll, and writes a small build-info file.
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';

const SRC = 'src';
const OUT = 'dist';

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(SRC, OUT, { recursive: true });

const html = readFileSync(`${OUT}/index.html`);
// Hash-routed SPA: serve the app for unknown paths too.
writeFileSync(`${OUT}/404.html`, html);
writeFileSync(`${OUT}/.nojekyll`, '');

let commit = process.env.GITHUB_SHA || '';
if (!commit && existsSync('.git')) {
  try {
    commit = execSync('git rev-parse HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    /* not a git checkout */
  }
}
const info = {
  name: 'netops-lab',
  version: JSON.parse(readFileSync('package.json', 'utf8')).version,
  commit: commit || 'local',
  builtAt: new Date().toISOString(),
  sha256: createHash('sha256').update(html).digest('hex'),
};
writeFileSync(`${OUT}/build-info.json`, JSON.stringify(info, null, 2) + '\n');
console.log(`Built ${OUT}/ (${(html.length / 1024).toFixed(1)} KiB) @ ${info.commit.slice(0, 7)}`);
