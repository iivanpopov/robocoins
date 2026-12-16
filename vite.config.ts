import kanjou from '@kanjou/plugin/vite'
import { robocoinsConfig } from '@robocoins/oxlint-plugin'
import { sentryVitePlugin } from '@sentry/bundler-plugins/vite'
import { redact } from '@tanstack/redact/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import icons from 'unplugin-icons/vite'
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
        customGroups: [
          {
            groupName: 'icons',
            elementNamePattern: ['~icons/**', 'virtual:icons/**'],
          },
        ],
        groups: [
          'type-builtin',
          'builtin',
          'type-external',
          'external',
          'icons',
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
        'react/exhaustive-deps': 'error',
        'react/refs': 'error',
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
          hydration: false,
        },
      }),
      icons({
        compiler: 'jsx',
        jsx: 'react',
        scale: 1,
        iconCustomizer: (collection, _icon, props) => {
          props['data-icon'] = collection
          props['aria-hidden'] = 'true'
        },
      }),
      ...(configEnv.mode === 'analyze'
        ? [
            visualizer({
              filename: './dist/bundle-analysis.html',
              open: false,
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
      include: ['src/**/*.test.{ts,tsx}', 'packages/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
      setupFiles: ['./test/unit/setup.ts'],
      clearMocks: true,
      restoreMocks: true,
      alias: {
        '@testing-library/react': '@testing-library/react/dist/@testing-library/react.esm.js',
      },
      server: {
        deps: {
          inline: true,
        },
      },
    },
    preview: { proxy: {} },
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
