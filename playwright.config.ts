import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';
import { STANDARD_USER_STATE } from './src/config/paths';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI, // fail the pipeline if someone commits test.only
  retries: process.env.CI ? 2 : 0, // retries only in CI, to capture a trace on failure
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: process.env.JENKINS_URL
    ? // Jenkins: JUnit for test trends + HTML report published by the pipeline
      [['junit', { outputFile: 'results/junit.xml' }], ['html', { open: 'never' }], ['list']]
    : process.env.CI
      ? // GitHub Actions: blob reports are merged across shards; annotations on the PR
        [['blob'], ['github'], ['list']]
      : [['html', { open: 'never' }], ['list']],

  use: {
    testIdAttribute: 'data-test', // the app under test exposes data-test attributes
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: { baseURL: env.uiBaseUrl },
    },
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: env.uiBaseUrl, storageState: STANDARD_USER_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'ui-firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'], baseURL: env.uiBaseUrl, storageState: STANDARD_USER_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: env.apiBaseUrl,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
