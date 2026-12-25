import { oxfmt } from "@iivanpopov/oxfmt"
import { oxlint } from "@iivanpopov/oxlint"
import kanjou from "@kanjou/plugin/vite"
import { sentryVitePlugin } from "@sentry/bundler-plugins/vite"
import { redact } from "@tanstack/redact/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react"
import { visualizer } from "rollup-plugin-visualizer"
import icons from "unplugin-icons/vite"
import { defineConfig, loadEnv } from "vite-plus"

const IGNORE_PATTERNS = [
  "generated/**",
  ".agents/**",
  ".playwright-libs/**",
  "playwright-report/**",
  "test-results/**",
  "dist/**",
]

export default defineConfig((configEnv) => {
  const env = loadEnv(configEnv.mode, process.cwd(), "")
  const isSentryBuild = configEnv.command === "build" && configEnv.mode !== "analyze"

  return {
    resolve: {
      tsconfigPaths: true,
      dedupe: ["react", "react-dom"],
    },
    fmt: oxfmt({
      ignorePatterns: IGNORE_PATTERNS,
    }),
    lint: oxlint(
      {
        vitePlus: true,
        react: true,
        tanstackRouter: true,
        vitest: true,
        ignorePatterns: IGNORE_PATTERNS,
      },
      {
        jsPlugins: [{ name: "robocoins", specifier: "@robocoins/lint-plugin" }],
        rules: {
          "no-empty": ["error", { allowEmptyCatch: true }],
          "typescript/no-explicit-any": "off",
          "unicorn/explicit-length-check": "off",
          "robocoins/component-props-interface": "error",
          "robocoins/fractal-structure": "error",
          "robocoins/naming-conventions": "error",
          "robocoins/no-class-modifiers": "error",
          "robocoins/no-comments": "error",
          "robocoins/no-dynamic-valibot-schema": "error",
          "robocoins/no-file-disable": "error",
          "robocoins/no-jsx-ternary": "error",
          "robocoins/no-object-destructuring": "error",
          "robocoins/no-react-namespace": "error",
          "robocoins/no-slice-barrel": "error",
          "robocoins/no-string-class-concat": "error",
          "robocoins/no-test-anti-patterns": "error",
          "robocoins/no-tuple-return": "error",
          "robocoins/one-component-per-file": "error",
          "robocoins/page-hook-order": "error",
          "robocoins/page-model-contract": "error",
          "robocoins/page-section-spacing": "error",
          "robocoins/prefer-double-not": "error",
          "robocoins/prefer-mutate-async": "error",
          "robocoins/prefer-truthy-length-check": "error",
          "robocoins/schema-type-placement": "error",
          "robocoins/slice-exports": "error",
        },
        overrides: [
          {
            files: ["src/**/*.{ts,tsx}"],
            rules: {
              "no-restricted-imports": [
                "error",
                {
                  patterns: [
                    {
                      group: ["#/routes/**", "#/api/**"],
                      message:
                        "Domain-agnostic code in src/* must not import from #/routes/* or #/api/*.",
                    },
                    {
                      group: ["#/test", "#/test/**"],
                      message: "Application code must not import from #/test/*.",
                    },
                  ],
                },
              ],
            },
          },
          {
            files: ["src/routes/**/*.{ts,tsx}", "src/main.tsx"],
            rules: {
              "no-restricted-imports": [
                "error",
                {
                  patterns: [
                    {
                      group: ["#/test", "#/test/**"],
                      message: "Application code must not import from #/test/*.",
                    },
                  ],
                },
              ],
            },
          },
          {
            files: ["src/assets/locales/**/*.ts", "packages/lint-plugin/src/index.ts"],
            rules: {
              "import/no-default-export": "off",
              "import/no-anonymous-default-export": "off",
            },
          },
          {
            files: ["**/*.{test,browser}.{ts,tsx}", "test/**/*.{ts,tsx}"],
            rules: {
              "no-await-in-loop": "off",
              "no-restricted-imports": "off",
              "robocoins/component-props-interface": "off",
              "robocoins/fractal-structure": "off",
              "robocoins/naming-conventions": "off",
              "robocoins/no-class-modifiers": "off",
              "robocoins/no-comments": "off",
              "robocoins/no-dynamic-valibot-schema": "off",
              "robocoins/no-jsx-ternary": "off",
              "robocoins/no-object-destructuring": "off",
              "robocoins/no-slice-barrel": "off",
              "robocoins/no-string-class-concat": "off",
              "robocoins/no-tuple-return": "off",
              "robocoins/one-component-per-file": "off",
              "robocoins/page-hook-order": "off",
              "robocoins/page-model-contract": "off",
              "robocoins/page-section-spacing": "off",
              "robocoins/prefer-double-not": "off",
              "robocoins/prefer-mutate-async": "off",
              "robocoins/prefer-truthy-length-check": "off",
              "robocoins/schema-type-placement": "off",
              "robocoins/slice-exports": "off",
            },
          },
        ],
      },
    ),
    test: {
      environment: "happy-dom",
      setupFiles: ["./test/unit/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}", "packages/lint-plugin/src/**/*.test.ts"],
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
      icons({
        compiler: "jsx",
        jsx: "react",
        scale: 1,
        iconCustomizer: (collection, _icon, props) => {
          props["data-icon"] = collection
          props["aria-hidden"] = "true"
        },
      }),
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
