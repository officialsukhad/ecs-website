import { defineConfig, devices } from '@playwright/test';

/**
 * Runs against the production build. Two copies of the site are started:
 *   3100  GitHub and email answer, through tests/e2e/mock-services.mjs
 *   3101  GitHub is down and the contact form is not configured
 */
const MOCK = 'http://127.0.0.1:4010';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined;
const site = (port: number, env: Record<string, string>) => ({
  command: 'node .next/standalone/server.js',
  url: `http://127.0.0.1:${port}/api/health`,
  env: { PORT: String(port), HOSTNAME: '127.0.0.1', GITHUB_TOKEN: '', ...env },
  reuseExistingServer: false,
});

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://127.0.0.1:3100', trace: 'on-first-retry', launchOptions: { executablePath } },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
      testIgnore: /mobile/,
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /(mobile|pages|accessibility)\.spec/ },
    {
      name: 'tablet',
      use: { ...devices['iPad (gen 7)'], defaultBrowserType: 'chromium' },
      testMatch: /(pages|accessibility)\.spec/,
    },
  ],
  webServer: [
    { command: 'node tests/e2e/mock-services.mjs', url: `${MOCK}/health`, reuseExistingServer: false },
    site(3100, {
      GITHUB_API_URL: MOCK,
      RESEND_API_URL: MOCK,
      RESEND_API_KEY: 'test',
      RESEND_FROM_EMAIL: 'site@example.com',
      CONTACT_TO_EMAIL: 'me@example.com',
      APP_ENV: 'production',
      COMMIT_SHA: 'abcdef1234567890',
      TRUSTED_PROXY_HOPS: '1',
    }),
    site(3101, {
      GITHUB_API_URL: `${MOCK}/down`,
      RESEND_API_KEY: '',
      RESEND_FROM_EMAIL: '',
      CONTACT_TO_EMAIL: '',
      APP_ENV: 'staging',
    }),
  ],
});
