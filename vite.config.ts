import kanjou from '@kanjou/plugin/vite'
import { sentryVitePlugin } from '@sentry/bundler-plugins/vite'
import { redact } from '@tanstack/redact/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import unocss from 'unocss/vite'
import { loadEnv } from 'vite'
import { defineConfig } from 'vite-plus'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const isProduction = mode === 'production'

  return {
    fmt: {
      semi: false,
      singleQuote: true,
      sortImports: true,
      ignorePatterns: ['generated/**', '.agents/**'],
    },
    lint: {
      ignorePatterns: ['generated/**', '.agents/**'],
      options: {
        typeAware: true,
        typeCheck: true,
      },
      plugins: ['react'],
      jsPlugins: ['@robocoins/oxlint-plugin'],
      rules: {
        'func-style': ['warn', 'expression', { overrides: { namedExports: 'expression' } }],
        'prefer-arrow-callback': 'warn',
        'react/exhaustive-deps': 'off',
        'react/refs': 'off',
        'robocoins/fractal-structure': 'warn',
        'robocoins/naming-conventions': 'warn',
        'robocoins/no-comments': 'warn',
        'robocoins/no-jsx-ternary': 'warn',
        'robocoins/no-object-destructuring': 'warn',
        'robocoins/no-string-class-concat': 'warn',
        'robocoins/one-component-per-file': 'warn',
        'robocoins/page-hook-order': 'warn',
        'robocoins/page-model-contract': 'warn',
        'robocoins/prefer-length-truthiness': 'warn',
        'robocoins/slice-exports': 'warn',
      },
      overrides: [
        {
          files: ['src/**/*.{ts,tsx}'],
          rules: {
            'no-restricted-imports': [
              'warn',
              {
                patterns: [
                  {
                    group: ['#/routes/**', '#/api/**'],
                    message:
                      'Domain-agnostic code in src/* must not import from #/routes/* or #/api/*.',
                  },
                ],
              },
            ],
          },
        },
        {
          files: ['src/routes/**/*.{ts,tsx}', 'src/client.tsx'],
          rules: {
            'no-restricted-imports': 'off',
          },
        },
      ],
    },
    staged: {
      '*': 'vp check --fix',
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
      ...(mode === 'analyze'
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
