import kanjou from '@kanjou/plugin/vite'
import { robocoinsConfig } from '@robocoins/oxlint-plugin'
import { sentryVitePlugin } from '@sentry/bundler-plugins/vite'
import { redact } from '@tanstack/redact/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import unocss from 'unocss/vite'
import { loadEnv } from 'vite'
import { defineConfig } from 'vite-plus'

export default defineConfig((configEnv) => {
  const env = loadEnv(configEnv.mode, process.cwd(), '')
  const isProduction = configEnv.mode === 'production'

  return {
    fmt: {
      semi: false,
      singleQuote: true,
      sortImports: {
        groups: [
          'type-builtin',
          'builtin',
          'type-external',
          'external',
          'type-internal',
          'internal',
          'type-parent',
          'parent',
          'type-sibling',
          'sibling',
          'type-index',
          'index',
          'style',
          ['side_effect', 'side_effect_style'],
          'unknown',
        ],
      },
      ignorePatterns: [
        'generated/**',
        '.agents/**',
        '.playwright-libs/**',
        'playwright/.cache/**',
        'playwright-report/**',
        'test-results/**',
      ],
    },
    lint: {
      extends: [robocoinsConfig],
      ignorePatterns: [
        'generated/**',
        '.agents/**',
        '.playwright-libs/**',
        'playwright/.cache/**',
        'playwright-report/**',
        'test-results/**',
      ],
      options: {
        typeAware: true,
        typeCheck: true,
      },
      categories: {
        correctness: 'error',
      },
      plugins: ['react'],
      rules: {
        'react/exhaustive-deps': 'off',
        'react/refs': 'off',
        'typescript/no-unnecessary-type-conversion': 'error',
      },
    },
    resolve: {
      tsconfigPaths: true,
      dedupe: ['react', 'react-dom'],
    },
    plugins: [
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
        routesDirectory: './src/routes',
        routeFileIgnorePrefix: '-',
        generatedRouteTree: './generated/routeTree.gen.ts',
        tmpDir: './generated/.tanstack/tmp',
      }),
      kanjou(),
      react(),
      redact({
        features: {
          activity: false,
          fragmentRefs: false,
        },
      }),
      unocss(),
      ...(configEnv.mode === 'analyze'
        ? [
            visualizer({
              filename: './dist/bundle-analysis.html',
              open: true,
              gzipSize: true,
              brotliSize: true,
            }),
          ]
        : []),
      ...(isProduction
        ? [
            sentryVitePlugin({
              authToken: env.SENTRY_AUTH_TOKEN,
              org: env.SENTRY_ORG,
              project: env.SENTRY_PROJECT,
              bundleSizeOptimizations: {
                excludeDebugStatements: true,
                excludeTracing: true,
              },
              sourcemaps: {
                filesToDeleteAfterUpload: './dist/**/*.map',
              },
            }),
          ]
        : []),
    ],
    build: {
      sourcemap: isProduction ? 'hidden' : true,
      rolldownOptions: {
        checks: {
          moduleLevelDirective: false,
        },
      },
    },
    test: {
      environment: 'happy-dom',
      include: ['src/**/*.test.{ts,tsx}', 'packages/**/*.test.{ts,tsx}'],
      setupFiles: ['./test/unit/setup.ts'],
      clearMocks: true,
      restoreMocks: true,
      passWithNoTests: true,
      alias: {
        '@testing-library/react': '@testing-library/react/dist/@testing-library/react.esm.js',
      },
      server: {
        deps: {
          inline: true,
        },
      },
    },
    server: {
      proxy: {
        '^/api(?:/|\\?|$)': {
          target: env.VITE_API_URL,
          changeOrigin: true,
          rewrite: (path) => path.slice('/api'.length),
        },
      },
    },
  }
})
