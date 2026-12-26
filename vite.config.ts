import { oxfmt } from "@iivanpopov/oxfmt"
import { oxlint } from "@iivanpopov/oxlint"
import { defineConfig } from "vite-plus"

const IGNORE_PATTERNS = [
  "apps/app/generated/**",
  "apps/landing/.astro/**",
  ".agents/**",
  ".playwright-libs/**",
  "**/playwright-report/**",
  "**/test-results/**",
  "**/dist/**",
]

const DOMAIN_AGNOSTIC_RESTRICTED_IMPORTS = [
  {
    group: ["#/routes/**", "#/api/**"],
    message: "Domain-agnostic code in src/* must not import from #/routes/* or #/api/*.",
  },
  {
    group: ["#/test", "#/test/**"],
    message: "Application code must not import from #/test/*.",
  },
]

export default defineConfig({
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
          files: ["apps/app/src/**/*.{ts,tsx}", "packages/ui/src/**/*.{ts,tsx}"],
          rules: {
            "no-restricted-imports": ["error", { patterns: DOMAIN_AGNOSTIC_RESTRICTED_IMPORTS }],
          },
        },
        {
          files: ["packages/ui/src/components/atoms/**/*.{ts,tsx}"],
          rules: {
            "no-restricted-imports": [
              "error",
              {
                patterns: [
                  ...DOMAIN_AGNOSTIC_RESTRICTED_IMPORTS,
                  {
                    group: [
                      "../molecules",
                      "../molecules/**",
                      "../../molecules",
                      "../../molecules/**",
                      "../organisms",
                      "../organisms/**",
                      "../../organisms",
                      "../../organisms/**",
                    ],
                    message: "Atoms must not import from molecules or organisms.",
                  },
                  {
                    group: ["../*"],
                    message: "Atoms must not import other UI components.",
                  },
                ],
              },
            ],
          },
        },
        {
          files: ["packages/ui/src/components/molecules/**/*.{ts,tsx}"],
          rules: {
            "no-restricted-imports": [
              "error",
              {
                patterns: [
                  ...DOMAIN_AGNOSTIC_RESTRICTED_IMPORTS,
                  {
                    group: [
                      "../organisms",
                      "../organisms/**",
                      "../../organisms",
                      "../../organisms/**",
                    ],
                    message: "Molecules must not import from organisms.",
                  },
                ],
              },
            ],
          },
        },
        {
          files: ["apps/app/src/routes/**/*.{ts,tsx}", "apps/app/src/main.tsx"],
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
          files: ["apps/app/src/assets/locales/**/*.ts", "packages/lint-plugin/src/index.ts"],
          rules: {
            "import/no-default-export": "off",
            "import/no-anonymous-default-export": "off",
          },
        },
        {
          files: ["**/*.{test,browser}.{ts,tsx}", "apps/app/test/**/*.{ts,tsx}"],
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
})
