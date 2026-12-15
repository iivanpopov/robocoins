import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import { defineConfig, devices } from '@playwright/test'

const HOST = process.env.WSL_DISTRO_NAME ? '[::1]' : '127.0.0.1'
const DEV_HOST = process.env.WSL_DISTRO_NAME ? '::1' : '127.0.0.1'
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? `http://${HOST}:4173`
const PREVIEW = `pnpm exec vp preview --host ${DEV_HOST} --port 4173 --strictPort`
const LOCAL_BROWSER_LIBS_DIR = resolve(process.cwd(), '.playwright-libs')

const getLaunchOptions = () => {
  if (!existsSync(resolve(LOCAL_BROWSER_LIBS_DIR, 'libasound.so.2'))) {
    return undefined
  }
  const existing = process.env.LD_LIBRARY_PATH
  const ldLibraryPath = existing ? `${LOCAL_BROWSER_LIBS_DIR}:${existing}` : LOCAL_BROWSER_LIBS_DIR
  return {
    env: {
      ...process.env,
      LD_LIBRARY_PATH: ldLibraryPath,
    },
  }
}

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
    launchOptions: getLaunchOptions(),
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
    command: process.env.PLAYWRIGHT_PREBUILT === '1' ? PREVIEW : `pnpm build && ${PREVIEW}`,
    env: { VITE_API_URL: '/api', VITE_SENTRY_DSN: '', SENTRY_AUTH_TOKEN: '' },
    url: BASE_URL,
    reuseExistingServer: !!process.env.PLAYWRIGHT_BASE_URL,
    timeout: 120_000,
  },
})
