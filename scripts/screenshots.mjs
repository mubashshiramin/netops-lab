#!/usr/bin/env node
// Regenerates the README screenshots in docs/screenshots/.
// Usage: npm run build && npm run screenshots   (set PW_CHROME_PATH to use a system Chrome)
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';

const PORT = 4174;
const server = spawn(process.execPath, ['scripts/serve.mjs', 'dist', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));

const browser = await chromium.launch(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : {});
const shots = [
  ['dashboard', 'light'],
  ['dashboard', 'dark'],
  ['clients', 'light'],
  ['mrtg', 'light'],
  ['drills', 'light'],
  [
    'terminal',
    'dark',
    async (p) => {
      for (const cmd of ['/ip address print', '/ip route print']) {
        await p.fill('#termIn', cmd);
        await p.press('#termIn', 'Enter');
      }
    },
  ],
  ['winbox', 'light'],
  ['ipv4', 'light'],
  ['learn', 'light'],
];

try {
  for (const [view, scheme, setup] of shots) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      colorScheme: scheme,
      deviceScaleFactor: 1,
    });
    await page.goto(`http://localhost:${PORT}/#${view}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    if (setup) await setup(page);
    await page.waitForTimeout(400);
    const name = `${view}${scheme === 'dark' && view === 'dashboard' ? '-dark' : ''}.png`;
    await page.screenshot({ path: `docs/screenshots/${name}` });
    console.log('saved', name);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
