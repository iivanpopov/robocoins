import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import kanjou from '@kanjou/plugin/vite'
import { defineConfig, devices } from '@playwright/experimental-ct-react'
import { redact } from '@tanstack/redact/vite'
import react from '@vitejs/plugin-react'
import unocss from 'unocss/vite'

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
  testMatch: /.*\.component\.tsx$/,
  testIgnore: ['**/node_modules/**', '**/dist/**', '**/generated/**'],
  snapshotDir: './__snapshots__',
  timeout: 10_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['list']] : 'list',
  use: {
    trace: 'on-first-retry',
    launchOptions: getLaunchOptions(),
    ctPort: 3100,
    ctTemplateDir: './playwright',
    ctCacheDir: './playwright/.cache',
    ctViteConfig: {
      resolve: {
        tsconfigPaths: true,
        dedupe: ['react', 'react-dom'],
      },
      plugins: [
        kanjou(),
        react(),
        redact({
          features: {
            activity: false,
            fragmentRefs: false,
          },
        }),
        unocss(),
      ],
    },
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
})
