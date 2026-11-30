import { expect, test, type Page } from '@playwright/test';

// Round 9 on the website: English / हिन्दी, notifications, Home squares,
// avatar picker, pad shopping links, words instead of numbers, harder games.
const SEED: Record<string, string> = {
  'shesync.app': JSON.stringify({ state: { isAuthenticated: true, isOfflineAccount: true, isGuest: true }, version: 3 }),
  'shesync.settings': JSON.stringify({ state: { nightMode: 'off', welcomeSeen: true }, version: 2 }),
};
const NOW = new Date('2026-11-29T18:30:00+05:30');

async function open(page: Page, path: string, width: number, height = 900, seed = SEED) {
  await page.setViewportSize({ width, height });
  await page.clock.install({ time: NOW });
  await page.addInitScript((s) => {
    // Seed once per test, so a reload keeps what the test changed.
    for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  }, seed);
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.clock.runFor(1500);
}

test('language: the top-bar switch turns the whole website into Hindi and back', async ({ page }) => {
  await open(page, '/', 1440);
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Switch to Hindi/ }).click();
  // Everything is Hindi now — even the landmark names read by screen readers.
  const navHi = page.getByRole('navigation', { name: 'मुख्य' });
  await expect(navHi.getByRole('link', { name: 'होम', exact: true })).toBeVisible();
  await expect(navHi.getByRole('button', { name: /^सूचनाएँ/ })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('शुभ संध्या');
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  // Saved: still Hindi after a reload.
  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('navigation', { name: 'मुख्य' }).getByRole('link', { name: 'होम', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Switch to English/ }).click();
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Home', exact: true })).toBeVisible();
});

test('language: Settings has English / हिन्दी, and sign-in screens have the switch too', async ({ page }) => {
  await open(page, '/settings', 390, 844);
  const group = page.getByRole('radiogroup', { name: 'App language' });
  await expect(group).toBeVisible();
  await group.getByRole('radio', { name: /हिन्दी/ }).click();
  await expect(page.getByText('सेटिंग्स', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('radio', { name: /हिन्दी/ }).first()).toHaveAttribute('aria-checked', 'true');
  // The choice is kept: the sign-in screen opens in Hindi, with the switch in the corner.
  await open(page, '/login', 390, 844, { 'shesync.settings': SEED['shesync.settings'] });
  await expect(page.getByRole('radiogroup', { name: 'भाषा / Language' })).toBeVisible();
  await expect(page.getByText('फिर से स्वागत है', { exact: true }).first()).toBeVisible();
});

test('home: two square cards for the check-in and Details for Sync', async ({ page }) => {
  await open(page, '/', 390, 844);
  const checkIn = page.getByText('10-second check-in', { exact: true }).first();
  const sync = page.getByText('Details for Sync', { exact: true }).first();
  await expect(checkIn).toBeVisible();
  await expect(sync).toBeVisible();
  const a = await checkIn.locator('xpath=ancestor::*[@role="button"][1]').boundingBox();
  const b = await sync.locator('xpath=ancestor::*[@role="button"][1]').boundingBox();
  expect(Math.abs(a!.width - a!.height)).toBeLessThan(4); // square
  expect(Math.abs(a!.y - b!.y)).toBeLessThan(2); // side by side
});

test('notifications: the bell opens a full page grouped by Today and Coming up', async ({ page }) => {
  await open(page, '/', 1440);
  await page.getByRole('button', { name: /^Notifications/ }).click();
  await expect(page).toHaveURL(/\/notifications$/);
  for (const t of ['Today', 'Coming up', 'What’s new in Unnmegh']) await expect(page.getByText(t, { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('Your 10-second check-in', { exact: true })).toBeVisible();
});

test('profile: choose an illustrated avatar', async ({ page }) => {
  await open(page, '/profile', 390, 844);
  await page.getByRole('button', { name: 'Change your avatar' }).click();
  const dialog = page.getByRole('dialog', { name: 'Choose your avatar' });
  await expect(dialog).toBeVisible();
  // Girls of every colour: 8 skin tones, 8 looks in the chosen tone, plus the painted girls.
  const tones = dialog.getByRole('radiogroup', { name: 'Skin tone' }).getByRole('radio');
  await expect(tones).toHaveCount(8);
  await tones.nth(7).click();
  await expect(tones.nth(7)).toHaveAttribute('aria-checked', 'true');
  await expect(dialog.getByRole('radiogroup', { name: 'Hairstyle' }).getByRole('radio')).toHaveCount(8);
  await dialog.getByRole('radio', { name: 'Headscarf' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Change your avatar' }).click();
  await expect(page.getByRole('dialog', { name: 'Choose your avatar' }).getByRole('radio', { name: 'Headscarf' })).toHaveAttribute('aria-checked', 'true');
});

test('pad care: real links to 12 shops for period and body-care products', async ({ page }) => {
  await open(page, '/pad-care', 390, 844);
  await page.getByRole('radio', { name: 'Tampons' }).click();
  for (const [shop, url] of [
    ['Amazon', 'https://www.amazon.in/s?k=tampons&ref=nb_sb_noss'],
    ['Flipkart', 'https://www.flipkart.com/search?q=tampons'],
    ['Blinkit', 'https://blinkit.com/s/?q=tampons'],
    ['Zepto', 'https://www.zepto.com/search?query=tampons'],
    ['Nykaa', 'https://www.nykaa.com/search/result/?q=tampons'],
  ]) {
    const link = page.getByRole('link', { name: `Search Tampons on ${shop}` });
    await expect(link).toHaveAttribute('href', url);
    await expect(link).toHaveAttribute('target', '_blank');
  }
  await expect(page.getByRole('link', { name: /^Search Tampons on / })).toHaveCount(12);
  // More than period products.
  await page.getByRole('tab', { name: 'Comfort & hygiene' }).click();
  await page.getByRole('radio', { name: 'Hot water bag' }).click();
  await expect(page.getByRole('link', { name: 'Search Hot water bag on Amazon' })).toHaveAttribute('href', 'https://www.amazon.in/s?k=hot+water+bag&ref=nb_sb_noss');
});

test('words, not numbers: pain words in the check-in and word ratings for pads', async ({ page }) => {
  await open(page, '/log-pain', 390, 844);
  for (const w of ['None', 'Mild', 'Moderate', 'Severe', 'Very severe']) await expect(page.getByRole('radio', { name: `Pain: ${w}` })).toBeVisible();
  await expect(page.getByText('/10', { exact: false })).toHaveCount(0);
  await open(page, '/pad-care', 390, 844);
  await expect(page.getByRole('radiogroup', { name: 'How comfy was it?' })).toBeAttached();
  await expect(page.getByRole('radio', { name: 'No leaks' })).toBeAttached();
});

test('mind games: expert levels exist (9×9 sudoku, 5×5 slide, 12 pairs, expert maths)', async ({ page }) => {
  await open(page, '/games/sudoku', 390, 844);
  await page.getByText('Expert · 9×9', { exact: true }).click();
  await expect(page.getByRole('button', { name: /^Row 9 column 9/ })).toBeAttached();
  await expect(page.getByRole('button', { name: 'Place 9' })).toBeVisible();
  await open(page, '/games/slide', 390, 844);
  await page.getByText('Expert · 5×5', { exact: true }).click();
  await expect(page.getByText('24', { exact: true })).toBeAttached();
  await open(page, '/games/memory', 390, 844);
  await page.getByText('Expert · 12 look-alikes', { exact: true }).click();
  await expect(page.getByRole('button', { name: /^Hidden card/ })).toHaveCount(24);
  await open(page, '/games/maths', 390, 844);
  await expect(page.getByText('Expert · %, squares', { exact: true })).toBeVisible();
});
