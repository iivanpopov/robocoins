import { defineConfig, devices } from '@playwright/test'

const BASE_URL = 'http://127.0.0.1:4173'
const PREVIEW = 'bun --bun vite preview --host 127.0.0.1 --port 4173 --strictPort'

export default defineConfig({
  testDir: './test',
  testMatch: /.*\.browser\.ts$/,
  testIgnore: ['**/node_modules/**', '**/dist/**', '**/generated/**'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['list']] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'mobile-chromium',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 420, height: 844 },
      },
    },
  ],
  webServer: {
    command: PREVIEW,
    url: BASE_URL,
    timeout: 120_000,
  },
})
