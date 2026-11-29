import { defineConfig } from '@playwright/test';

/**
 * Desktop website checks (Chromium). Needs a web build first:
 *   npm run export:web -- --output-dir dist-web
 *   npm run test:web
 * Screenshots are kept per platform (fonts render differently on macOS and
 * Linux); create yours once with `npm run test:web -- --update-snapshots`.
 */
export default defineConfig({
  testDir: '.',
  testMatch: /.*\.spec\.ts$/,
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}-{platform}{ext}',
  timeout: 60_000,
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' } },
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    browserName: 'chromium',
    deviceScaleFactor: 1,
    timezoneId: 'Asia/Kolkata',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'node serve.mjs ../../dist-web 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
