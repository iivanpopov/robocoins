import kanjou from '@kanjou/plugin/vite'
import { sentryVitePlugin } from '@sentry/bundler-plugins/vite'
import { redact } from '@tanstack/redact/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import icons from 'unplugin-icons/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig((configEnv) => {
  const env = loadEnv(configEnv.mode, process.cwd(), '')
  const isSentryBuild = configEnv.command === 'build' && configEnv.mode !== 'analyze'

  return {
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
      ...(isSentryBuild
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
                delete: true,
              },
            }),
          ]
        : []),
    ],
    build: {
      sourcemap: isSentryBuild ? 'hidden' : true,
      rolldownOptions: {
        checks: {
          moduleLevelDirective: false,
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
