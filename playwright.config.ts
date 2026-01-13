import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // Global setup/teardown for test database
  globalSetup: './tests/global-setup.ts',
  globalTeardown: './tests/global-teardown.ts',

  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results.json' }],
  ],

  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },

  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 100,
      threshold: 0.2,
      animations: 'disabled',
    },
  },

  projects: [
    // Public pages (no auth needed)
    {
      name: 'public',
      testMatch: /.*\/(auth|visual)\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    // Authenticated tests (Chrome)
    {
      name: 'chromium',
      testIgnore: /.*\/(auth|visual)\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
    },
    // Authenticated tests (Firefox)
    {
      name: 'firefox',
      testIgnore: /.*\/(auth|visual)\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Firefox'],
        storageState: 'playwright/.auth/user.json',
      },
    },
  ],

  // Don't use webServer - global-setup handles this
})
