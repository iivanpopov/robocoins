import kanjou from "@kanjou/plugin/vite"
import { createIconsPlugin } from "@robocoins/ui/vite"
import { sentryVitePlugin } from "@sentry/bundler-plugins/vite"
import { redact } from "@tanstack/redact/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react"
import { visualizer } from "rollup-plugin-visualizer"
import { defineConfig, loadEnv } from "vite-plus"

export default defineConfig((configEnv) => {
  const env = loadEnv(configEnv.mode, process.cwd(), "")
  const isSentryBuild = configEnv.command === "build" && configEnv.mode !== "analyze"

  return {
    resolve: {
      tsconfigPaths: true,
      dedupe: ["react", "react-dom"],
    },
    test: {
      environment: "happy-dom",
      setupFiles: ["./test/unit/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}"],
      clearMocks: true,
      restoreMocks: true,
    },
    plugins: [
      tanstackRouter({
        target: "react",
        autoCodeSplitting: true,
        routesDirectory: "./src/routes",
        routeFileIgnorePrefix: "-",
        generatedRouteTree: "./generated/routeTree.gen.ts",
        tmpDir: "./generated/.tanstack/tmp",
      }),
      kanjou(),
      react(),
      ...(configEnv.mode === "test"
        ? []
        : [
            redact({
              features: {
                activity: false,
                fragmentRefs: false,
                hydration: false,
              },
            }),
          ]),
      createIconsPlugin(),
      ...(configEnv.mode === "analyze"
        ? [
            visualizer({
              filename: "./dist/bundle-analysis.html",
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
      sourcemap: isSentryBuild ? "hidden" : true,
      rolldownOptions: {
        checks: {
          moduleLevelDirective: false,
        },
      },
    },
    preview: { proxy: {} },
    server: {
      proxy: {
        "^/api(?:/|\\?|$)": {
          target: env.VITE_API_URL,
          changeOrigin: true,
          rewrite: (path) => path.slice("/api".length),
        },
      },
    },
  }
})
