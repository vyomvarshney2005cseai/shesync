// Desktop website: breakpoints, content widths, the desktop colour tokens
// (WCAG AA in light and dark), native stubs for every web-only file and the
// original artwork / font licence that ship with it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BREAKPOINTS, CENTRED_ROUTES, breakpointFor, contentWidthFor, webViewportSize } from '@/hooks/useBreakpoint';
import { tokenValue, type ThemeMode } from '@/constants/theme';

(globalThis as { __DEV__?: boolean }).__DEV__ = false;

const tests: [string, () => void | Promise<void>][] = [];
const test = (name: string, f: () => void | Promise<void>) => tests.push([name, f]);
const root = path.join(__dirname, '..', '..');

// ── useBreakpoint ──
test('breakpoints: mobile < 768, tablet 768–959, desktop ≥ 960 (web)', () => {
  assert.deepEqual(BREAKPOINTS, { tablet: 768, desktop: 960 });
  const cases: [number, string][] = [
    [0, 'mobile'],
    [320, 'mobile'],
    [390, 'mobile'],
    [767, 'mobile'],
    [768, 'tablet'],
    [900, 'tablet'],
    [959, 'tablet'],
    [960, 'desktop'],
    [980, 'desktop'],
    [1024, 'desktop'],
    [1280, 'desktop'],
    [1440, 'desktop'],
    [2560, 'desktop'],
  ];
  for (const [w, bp] of cases) assert.equal(breakpointFor(w, 'web'), bp, `${w}px`);
});

test('breakpoints: the iOS and Android apps never change layout, even on a big tablet', () => {
  for (const os of ['ios', 'android']) {
    for (const w of [390, 768, 1024, 1366]) assert.equal(breakpointFor(w, os), 'mobile', `${os} ${w}px`);
  }
  // The test shim reports Android: the default OS argument is the real platform.
  assert.equal(breakpointFor(1440), 'mobile');
});

test('breakpoints: content column is 520 on phones (as before), 720 on tablets, 760 on desktops', () => {
  assert.equal(contentWidthFor('mobile'), 520);
  assert.equal(contentWidthFor('tablet'), 720);
  assert.equal(contentWidthFor('desktop'), 760);
});

test('breakpoints: sign-in and setup stay a centred column on desktops', () => {
  for (const r of ['/welcome', '/login', '/signup', '/forgot-password', '/assessment', '/sync-result']) assert.ok(CENTRED_ROUTES.includes(r), r);
  assert.ok(!CENTRED_ROUTES.includes('/'), 'Home uses the website layout');
});

test('webViewportSize reads the CSS layout viewport even when visualViewport is zoomed out (Chrome Desktop site)', () => {
  const prevWin = (globalThis as Record<string, unknown>).window;
  const prevDoc = (globalThis as Record<string, unknown>).document;
  try {
    (globalThis as Record<string, unknown>).document = { documentElement: { clientWidth: 980, clientHeight: 2120 } };
    (globalThis as Record<string, unknown>).window = {
      innerWidth: 980,
      innerHeight: 2121,
      // Simulate Chrome "Desktop site" on a 390px phone: visualViewport.width * scale === 390.
      visualViewport: { width: 980, height: 2121, scale: 390 / 980 },
    };
    const size = webViewportSize();
    assert.equal(size.width, 980);
    assert.equal(size.height, 2121);
    assert.equal(breakpointFor(size.width, 'web'), 'desktop');

    (globalThis as Record<string, unknown>).document = { documentElement: { clientWidth: 390, clientHeight: 844 } };
    (globalThis as Record<string, unknown>).window = { innerWidth: 390, innerHeight: 844, visualViewport: { width: 390, height: 844, scale: 1 } };
    assert.equal(breakpointFor(webViewportSize().width, 'web'), 'mobile');
  } finally {
    (globalThis as Record<string, unknown>).window = prevWin;
    (globalThis as Record<string, unknown>).document = prevDoc;
  }
});

// ── Desktop colours: WCAG AA ──
function rgb(c: string): [number, number, number] {
  const hex = c.match(/^#([0-9a-f]{6})$/i);
  assert.ok(hex, `not a hex colour: ${c}`);
  return [0, 2, 4].map((i) => parseInt(hex![1].slice(i, i + 2), 16)) as [number, number, number];
}
function luminance(c: string): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb(c);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const MODES: ThemeMode[] = ['light', 'dark'];
type T = Parameters<typeof tokenValue>[0];

// Every text colour the desktop pages put on each background.
const PAIRS: [T, T][] = [
  ['plumInk', 'cream'], // serif headings
  ['plumInk', 'card'],
  ['plumInk', 'blush'],
  ['textPrimary', 'cream'],
  ['textSecondary', 'cream'], // body copy
  ['textSecondary', 'card'],
  ['primary', 'cream'], // eyebrows
  ['primary', 'card'],
  ['primaryDark', 'cream'], // card links
  ['onPrimary', 'primary'], // highlight band, rose cards, buttons
  ['onPlum', 'plum'], // plum band and footer
  ['plumAccent', 'plum'], // plum band titles, footer headings
  ['textPrimary', 'blush'], // hovered nav items
  // Page banners and the privacy strip: text on the arch colours.
  ['primaryDark', 'archPink'],
  ['primaryDark', 'archPeach'],
  ['primaryDark', 'archLilac'],
  ['primaryDark', 'archSage'],
  ['textPrimary', 'archPink'],
  ['textPrimary', 'archPeach'],
  ['textPrimary', 'archLilac'],
  ['textPrimary', 'archSage'],
];

test(`desktop tokens: ${PAIRS.length} text pairs are at least 4.5:1 in light and dark`, () => {
  for (const mode of MODES) {
    for (const [fg, bg] of PAIRS) {
      const r = contrast(tokenValue(fg, mode), tokenValue(bg, mode));
      assert.ok(r >= 4.5, `${mode}: ${fg} on ${bg} is ${r.toFixed(2)}:1`);
    }
  }
});

test('desktop tokens: footer small print (90% opacity) still passes 4.5:1 on plum', () => {
  for (const mode of MODES) {
    const fg = rgb(tokenValue('onPlum', mode));
    const bg = rgb(tokenValue('plum', mode));
    const mixed = fg.map((v, i) => Math.round(v * 0.9 + bg[i] * 0.1));
    const hex = `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    assert.ok(contrast(hex, tokenValue('plum', mode)) >= 4.5, mode);
  }
});

test('desktop tokens: page and band colours differ in dark mode from light (no glare)', () => {
  for (const t of ['cream', 'blush', 'plum', 'archPink', 'archPeach', 'archLilac', 'archSage'] as T[]) {
    assert.notEqual(tokenValue(t, 'dark'), tokenValue(t, 'light'), t);
    assert.ok(luminance(tokenValue(t, 'dark')) < 0.1, `${t} is dark in dark mode`);
  }
});

// ── Phones never load the desktop website ──
test('every web-only desktop file has a native stand-in without images or react-dom', () => {
  const dirs = ['src/components/desktop', 'src/components/desktop/home'];
  let pairs = 0;
  for (const d of dirs) {
    for (const f of fs.readdirSync(path.join(root, d))) {
      if (!f.endsWith('.web.tsx') && !f.endsWith('.web.ts')) continue;
      const stub = f.replace('.web.', '.');
      const p = path.join(root, d, stub);
      assert.ok(fs.existsSync(p), `${d}/${stub} is missing`);
      const src = fs.readFileSync(p, 'utf8');
      assert.ok(!/require\(|from 'react-dom'|\.webp/.test(src), `${d}/${stub} must stay a light stand-in`);
      pairs++;
    }
  }
  assert.ok(pairs >= 7, `found ${pairs} web/native pairs`);
});

test('shared screens import desktop pages only through their stand-ins', () => {
  const shared = ['src/app/settings.tsx', 'src/app/privacy-dashboard.tsx', 'src/app/(tabs)/report.tsx', 'src/app/log-cycle.tsx', 'src/app/(tabs)/index.tsx'];
  for (const f of shared) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(!/components\/desktop\/(DesktopPage|art|home\/Hero)/.test(src), `${f} must not import web-only pieces directly`);
  }
});

// ── Illustrated women on every page ──
test('page art: every page banner uses an illustration that exists, on phones and the website', () => {
  const images = fs.readFileSync(path.join(root, 'src/components/art/images.ts'), 'utf8');
  const pageArt = fs.readFileSync(path.join(root, 'src/components/art/PageArt.tsx'), 'utf8');
  const used = [...pageArt.matchAll(/art: '([a-z]+)'/g)].map((m) => m[1]);
  assert.ok(used.length >= 20, `${used.length} pages have a banner`);
  for (const a of new Set(used)) assert.match(images, new RegExp(`\\b${a}: require\\('@/../assets/images/web/girl-${a}\\.webp'\\)`), a);
  for (const r of ['/', '/move', '/mind', '/report', '/profile', '/settings', '/privacy', '/privacy-dashboard', '/pad-care']) {
    assert.ok(pageArt.includes(`'${r}': {`), `${r} has a banner`);
  }
});

test('page art: motion stops when less motion is asked for (phones and web)', () => {
  const m = fs.readFileSync(path.join(root, 'src/components/art/Motion.tsx'), 'utf8');
  assert.match(m, /useReduceMotion\(\)/);
  const css = fs.readFileSync(path.join(root, 'src/global.css'), 'utf8');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation-iteration-count: 1 !important/);
  for (const a of ['float', 'twinkle', 'sway', 'rise', 'beat']) assert.ok(css.includes(`[data-anim="${a}"]`), a);
});

test('privacy is in the top navigation and on the front page', () => {
  const nav = fs.readFileSync(path.join(root, 'src/components/desktop/DesktopTopNav.web.tsx'), 'utf8');
  assert.match(nav, /href: '\/privacy' as Href, label: 'Privacy'/);
  const home = fs.readFileSync(path.join(root, 'src/components/desktop/home/DesktopHome.web.tsx'), 'utf8');
  assert.ok(home.indexOf('<PrivacyStrip />') > home.indexOf('<Hero'), 'privacy strip right under the hero');
  assert.ok(home.indexOf('<PrivacyStrip />') < home.indexOf('<Welcome'), 'before the rest of the page');
});

// ── Original artwork and the display font ──
test('artwork: the illustrations are our own, small WebP files', () => {
  const readme = fs.readFileSync(path.join(root, 'assets/illustrations/README.md'), 'utf8');
  assert.match(readme, /Original artwork/i);
  assert.match(readme, /not taken from any website/i);
  const web = path.join(root, 'assets/images/web');
  for (const n of ['girl-journal', 'girl-tea', 'girl-phone', 'girl-stretch', 'girl-meditate', 'girl-study', 'girl-shield', 'botanical', 'sparkles', 'tape']) {
    const f = path.join(web, `${n}.webp`);
    assert.ok(fs.existsSync(f), `${n}.webp`);
    assert.ok(fs.statSync(f).size < 60_000, `${n}.webp is ${fs.statSync(f).size} bytes`);
    assert.ok(fs.existsSync(path.join(root, 'assets/illustrations', `${n}.svg`)), `${n}.svg source`);
  }
});

test('fonts: Fraunces ships with its SIL Open Font License', () => {
  const dir = path.join(root, 'assets/fonts');
  assert.ok(fs.existsSync(path.join(dir, 'Fraunces-SemiBold.ttf')));
  assert.ok(fs.existsSync(path.join(dir, 'Fraunces-SemiBoldItalic.ttf')));
  assert.match(fs.readFileSync(path.join(dir, 'OFL.txt'), 'utf8'), /SIL OPEN FONT LICENSE/i);
});

(async () => {
  let passed = 0;
  for (const [n, f] of tests) {
    try {
      await f();
      passed++;
    } catch (e: any) {
      console.log('FAIL', n, '\n ', e.message);
      process.exitCode = 1;
    }
  }
  console.log(`${passed}/${tests.length} desktop tests passed`);
})();
