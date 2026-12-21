// Fast static checks on the single-file app (no browser needed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const html = readFileSync('src/index.html', 'utf8');

test('document has doctype, lang, title and viewport', () => {
  assert.match(html, /^<!DOCTYPE html>/i);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>NetOps Lab[^<]*<\/title>/);
  assert.match(html, /<meta name="viewport"/);
});

test('app is self-contained: no external scripts', () => {
  const external = [...html.matchAll(/<script[^>]*\ssrc=["']([^"']+)/gi)].map((m) => m[1]);
  assert.deepEqual(external, []);
});

test('only Google Fonts is loaded from the network', () => {
  const hosts = new Set([...html.matchAll(/(?:href|src)="(https?:\/\/[^"/]+)/g)].map((m) => new URL(m[1]).host));
  for (const h of hosts) assert.ok(['fonts.googleapis.com', 'fonts.gstatic.com'].includes(h), `unexpected host ${h}`);
});

test('every inline script parses', () => {
  const dir = mkdtempSync(join(tmpdir(), 'netops-'));
  const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length > 0, 'expected inline scripts');
  scripts.forEach(([, attrs, body], i) => {
    const file = join(dir, `s${i}.${/type="module"/.test(attrs) ? 'mjs' : 'cjs'}`);
    writeFileSync(file, body);
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  });
});

test('all eight sections exist and are linked from the nav', () => {
  for (const v of ['dashboard', 'clients', 'mrtg', 'drills', 'terminal', 'winbox', 'ipv4', 'learn']) {
    assert.match(html, new RegExp(`<section class="view" id="v-${v}"`), `section ${v}`);
    assert.match(html, new RegExp(`href="#${v}" data-v="${v}"`), `nav link ${v}`);
  }
});
