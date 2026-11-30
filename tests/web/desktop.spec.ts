import { expect, test, type Page } from '@playwright/test';

// A guest who finished the welcome screens (no account, data on this device).
const SEED: Record<string, string> = {
  'shesync.app': JSON.stringify({ state: { isAuthenticated: true, isOfflineAccount: true, isGuest: true }, version: 3 }),
  'shesync.settings': JSON.stringify({ state: { nightMode: 'off', welcomeSeen: true }, version: 1 }),
};
// 29 Nov 2026, 6:30 pm in India: the greeting is always "Good evening".
const NOW = new Date('2026-11-29T18:30:00+05:30');

async function open(page: Page, path: string, width: number, height = 900) {
  await page.setViewportSize({ width, height });
  await page.clock.install({ time: NOW });
  await page.addInitScript((seed) => {
    for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
  }, SEED);
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.clock.runFor(2000);
}

test('desktop home at 1440px: top navigation, no tab bar, 1200px content', async ({ page }) => {
  await open(page, '/', 1440);
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav).toBeVisible();
  for (const name of ['Home', 'YourGoGirl', 'Move', 'Mind', 'Report', 'Privacy', 'Profile']) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Log today' })).toBeVisible();
  // A guest can create an account from the top bar (≥ 1280px).
  await expect(page.getByRole('button', { name: 'Sign up' })).toBeVisible();
  // English / हिन्दी switch, notifications and settings sit in the bar too.
  await expect(page.getByRole('button', { name: /Switch to Hindi/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Notifications/ })).toBeVisible();
  // Privacy comes right after the hero.
  await expect(page.getByRole('region', { name: 'Your privacy' })).toBeVisible();
  // The phone tab bar ("GoGirl" tab) is not shown.
  await expect(page.getByText('GoGirl', { exact: true })).toBeHidden();

  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toContainText('Good evening');
  // Content: max 1200 wide and centred, 32px inner padding → starts at 152px.
  const box = await h1.boundingBox();
  expect(Math.round(box!.x)).toBe((1440 - 1200) / 2 + 32);
  // The landing-page sections are there.
  for (const t of ['Track', 'Understand', 'Prepare', 'Feel better', 'Period calendar', 'Pad Care', 'Mind & SOS', 'Doctor report']) {
    await expect(page.getByText(t, { exact: true }).first()).toBeAttached();
  }
  await expect(page.getByText('Not a medical device', { exact: false })).toBeAttached();
  // Nothing scrolls sideways, and the top bar fits inside the 1200px column.
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const logToday = await page.getByRole('button', { name: 'Log today' }).boundingBox();
  expect(logToday!.x + logToday!.width).toBeLessThanOrEqual((1440 + 1200) / 2);

  await expect(page).toHaveScreenshot('desktop-home-1440.png');
});

test('desktop: "Log today" opens the check-in as a centred dialog; Escape closes it', async ({ page }) => {
  await open(page, '/', 1440);
  await page.getByRole('button', { name: 'Log today' }).click();
  const dialog = page.getByRole('dialog', { name: '10-second check-in' });
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(560);
  expect(Math.abs(box!.x + box!.width / 2 - 720)).toBeLessThan(2); // centred
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('tablet (768px) and phone (390px) keep the bottom tab bar and no top navigation', async ({ page }) => {
  for (const width of [768, 390]) {
    await open(page, '/', width, 1024);
    await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
    await expect(page.getByText('GoGirl', { exact: true })).toBeVisible();
  }
});

test('desktop privacy page and the illustrated sign-in half', async ({ page }) => {
  await open(page, '/privacy', 1440);
  await expect(page.getByRole('heading', { level: 1, name: 'Your body, your data.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What Unnmegh never does' })).toBeAttached();
  await expect(page.getByRole('img', { name: /holding a shield/ }).first()).toBeVisible();
  await open(page, '/assessment', 1440);
  await expect(page.getByRole('complementary', { name: 'About Unnmegh' })).toBeVisible();
});

test('phones get an illustrated banner on each page', async ({ page }) => {
  await open(page, '/move', 390, 844);
  await expect(page.getByText('Move with your cycle', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: /stretching/ }).first()).toBeVisible();
});

test('pages built on <Screen> become two-column desktop pages', async ({ page }) => {
  await open(page, '/care', 1440);
  await expect(page.getByRole('heading', { level: 1, name: 'Care Connect' })).toBeVisible();
  await expect(page.getByText('Talk to a gynaecologist', { exact: true })).toBeVisible();
  // The sections flow through two columns (CSS multi-column).
  const twoColumns = await page.evaluate(() => [...document.querySelectorAll('div')].some((d) => getComputedStyle(d).columnCount === '2'));
  expect(twoColumns).toBe(true);
  await open(page, '/games/sudoku', 1440);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('Chrome "Desktop site" on a 390px phone (980px layout viewport zoomed out) renders the desktop website', async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  try {
    const page = await ctx.newPage();
    // Chrome "Desktop site" overrides width=device-width to a 980px layout viewport and zooms out.
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() === 'document') {
        const res = await route.fetch();
        const body = (await res.text()).replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=980">');
        await route.fulfill({ response: res, body });
      } else {
        await route.continue();
      }
    });
    await page.clock.install({ time: NOW });
    await page.addInitScript((seed) => {
      for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    }, SEED);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.clock.runFor(2000);

    const metrics = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      vvScale: window.visualViewport?.scale ?? 1,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    }));
    expect(metrics.clientWidth).toBe(980);
    expect(metrics.vvScale).toBeLessThan(0.5);
    expect(metrics.overflowX).toBeLessThanOrEqual(0);

    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByText('GoGirl', { exact: true })).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Good evening');
  } finally {
    await ctx.close();
  }
});
