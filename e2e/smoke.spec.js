// @ts-check
import { test, expect } from '@playwright/test';

const SECTIONS = [
  ['dashboard', null],
  ['clients', null],
  ['mrtg', null],
  ['drills', null],
  ['terminal', 'Terminal'],
  ['winbox', null],
  ['ipv4', null],
  ['learn', null],
];

/** Collect uncaught page errors so any runtime exception fails the test. */
function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on(
    'console',
    (m) => m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && errors.push(m.text()),
  );
  return errors;
}

test('dashboard loads with topology, KPIs and alarms', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./');
  await expect(page).toHaveTitle(/NetOps Lab/);
  await expect(page.locator('#v-dashboard')).toBeVisible();
  await expect(page.locator('#topo .stn').first()).toBeVisible();
  await expect(page.locator('#kpis')).not.toBeEmpty();
  expect(errors).toEqual([]);
});

for (const [view, heading] of SECTIONS) {
  test(`section "${view}" renders without errors`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`./#${view}`);
    const section = page.locator(`#v-${view}`);
    await expect(section).toBeVisible();
    await expect(section.locator('h1').first()).toBeVisible();
    if (heading) await expect(section.locator('h1').first()).toContainText(heading);
    expect(errors).toEqual([]);
  });
}

test('terminal runs a RouterOS command', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./#terminal');
  const input = page.locator('#termIn');
  await expect(input).toBeVisible();
  await input.fill('/ip route print');
  await input.press('Enter');
  await expect(page.locator('#termOut')).toContainText(/0\.0\.0\.0\/0|DST-ADDRESS/i);
  expect(errors).toEqual([]);
});

test('subnet calculator computes a /26', async ({ page }) => {
  await page.goto('./#ipv4');
  await page.locator('#calcIn').fill('192.168.10.77/26');
  await page.locator('[data-act="calc"]').click();
  await expect(page.locator('#calcOut')).toContainText('192.168.10.64');
  await expect(page.locator('#calcOut')).toContainText('192.168.10.127');
});

test('unknown paths fall back to the app (404.html)', async ({ page }) => {
  const res = await page.goto('./does-not-exist');
  // GitHub Pages serves 404.html with a 404 status; the local server returns plain 404.
  if (process.env.BASE_URL) {
    expect(res?.status()).toBe(404);
    await expect(page).toHaveTitle(/NetOps Lab/);
  }
});
