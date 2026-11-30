import { expect, test, type Page } from '@playwright/test';

// Round 10 on the website: gentle myths, Indian food, “why this date?” and
// affordable care nearby.
const CYCLES = [
  { id: 'c1', cycleNumber: 1, daysAgo: 13, lengthDays: 28, periodDurationDays: 5, startDate: '2026-11-16' },
  { id: 'c2', cycleNumber: 2, daysAgo: 43, lengthDays: 30, periodDurationDays: 5, startDate: '2026-10-17' },
  { id: 'c3', cycleNumber: 3, daysAgo: 72, lengthDays: 29, periodDurationDays: 5, startDate: '2026-09-18' },
];
const SEED: Record<string, string> = {
  'shesync.app': JSON.stringify({
    state: { isAuthenticated: true, isOfflineAccount: true, isGuest: true, pastCycles: CYCLES, rememberedCyclesCount: 3, syncCompletedAt: '2026-11-20T10:00:00.000Z' },
    version: 3,
  }),
  'shesync.settings': JSON.stringify({ state: { nightMode: 'off', welcomeSeen: true }, version: 2 }),
};
const HINDI = { ...SEED, 'shesync.settings': JSON.stringify({ state: { nightMode: 'off', welcomeSeen: true, appLanguage: 'hi' }, version: 2 }) };
const NOW = new Date('2026-11-29T18:30:00+05:30');

async function open(page: Page, path: string, width: number, height = 900, seed = SEED) {
  await page.setViewportSize({ width, height });
  await page.clock.install({ time: NOW });
  await page.addInitScript((s) => {
    for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  }, seed);
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.clock.runFor(1500);
}

test('myths: answered gently — what doctors know, where it may come from, and her choice', async ({ page }) => {
  await open(page, '/myths', 390, 844);
  await expect(page.getByText(/We never laugh at a belief/)).toBeVisible();
  await page.getByRole('button', { name: /^Home & customs/ }).click();
  await expect(page.getByText(/Food you cook on your period/)).toHaveCount(0);
  const pickle = page.getByRole('button', { name: /pickle jar/ });
  if ((await pickle.getAttribute('aria-expanded')) !== 'true') await pickle.click();
  await expect(pickle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('A period cannot spoil pickle.', { exact: true })).toBeVisible();
  await expect(page.getByText(/Before fridges and running water/)).toBeVisible();
  await expect(page.getByText(/is your choice, and your family’s/).first()).toBeVisible();
});

test('home: the myth card says “what doctors know” and links to every belief', async ({ page }) => {
  await open(page, '/', 390, 844);
  await page.getByRole('button', { name: 'What doctors know' }).click();
  await expect(page.getByText('WHAT DOCTORS KNOW', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: /All \d+ beliefs/ }).click();
  await expect(page).toHaveURL(/\/myths$/);
});

test('food: dal, ragi, jaggery and greens, with a plate for each phase', async ({ page }) => {
  await open(page, '/food', 390, 844);
  await expect(page.getByText('Indian food for your cycle', { exact: true }).first()).toBeVisible();
  for (const t of ['Dal, rajma & chana', 'Ragi', 'Jaggery', 'Green leafy vegetables']) await expect(page.getByText(t, { exact: true })).toBeAttached();
  await expect(page.getByText(/It is still sugar/)).toBeAttached();
  await page.getByRole('button', { name: /^Before your period \(PMS days\)/ }).click();
  await expect(page.getByText('Ragi dosa + sambar + a small til-gur chikki', { exact: true })).toBeVisible();
});

test('prediction: the calendar explains “we expect your period on … because …”', async ({ page }) => {
  await open(page, '/log-cycle', 390, 844);
  const why = page.getByLabel('How we worked out your dates');
  await why.scrollIntoViewIfNeeded();
  await expect(why.getByText('We expect your next period on Tuesday, 15 December', { exact: true })).toBeVisible();
  await expect(why.getByText(/Your last 3 cycles were 28, 30 and 29 days long/)).toBeVisible();
  await expect(why.getByText('16 Nov + 29 days = 15 Dec, which is Tuesday, 15 December.', { exact: true })).toBeVisible();
  await expect(why.getByText(/Ovulation usually happens about 14 days before/)).toBeVisible();
});

test('prediction: Home says why in one line, in Hindi too', async ({ page }) => {
  await open(page, '/', 390, 844);
  await expect(page.getByText('Because your last period began on 16 Nov and your cycle is about 29 days long.', { exact: true })).toBeVisible();
  await page.evaluate((v) => localStorage.setItem('shesync.settings', v), HINDI['shesync.settings']);
  await page.goto('/log-cycle');
  await page.waitForLoadState('networkidle');
  await expect(page.getByText('हमें अगला पीरियड मंगलवार, 15 दिसंबर को आने की उम्मीद है', { exact: true })).toBeAttached();
});

test('affordable care: Jan Aushadhi, ₹1 pads and map links by PIN code', async ({ page }) => {
  await open(page, '/affordable-care', 390, 844);
  await expect(page.getByText(/₹1 per pad/).first()).toBeVisible();
  const jak = page.getByRole('link', { name: /^Jan Aushadhi Kendra\s*Cheaper generic medicines/ });
  await expect(jak).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=Jan%20Aushadhi%20Kendra%20near%20me');
  await page.getByLabel('Your PIN code (optional)').fill('201009');
  await expect(page.getByText('Searching near 201009.', { exact: true })).toBeVisible();
  await expect(jak).toHaveAttribute('href', /near%20201009$/);
  await expect(jak).toHaveAttribute('target', '_blank');
  // Reached from Care Connect and Pad Care too.
  await open(page, '/care', 390, 844);
  await page.getByRole('button', { name: /Affordable care nearby/ }).click();
  await expect(page).toHaveURL(/\/affordable-care$/);
});
