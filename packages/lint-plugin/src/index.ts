import { definePlugin } from "@oxlint/plugins"

import { componentPropsInterfaceRule } from "./rules/component-props-interface"
import { fractalStructureRule } from "./rules/fractal-structure"
import { namingConventionsRule } from "./rules/naming-conventions"
import { noClassModifiersRule } from "./rules/no-class-modifiers"
import { noCommentsRule } from "./rules/no-comments"
import { noDynamicValibotSchemaRule } from "./rules/no-dynamic-valibot-schema"
import { noFileDisableRule } from "./rules/no-file-disable"
import { noJsxTernaryRule } from "./rules/no-jsx-ternary"
import { noObjectDestructuringRule } from "./rules/no-object-destructuring"
import { noReactNamespaceRule } from "./rules/no-react-namespace"
import { noSliceBarrelRule } from "./rules/no-slice-barrel"
import { noStringClassConcatRule } from "./rules/no-string-class-concat"
import { noTestAntiPatternsRule } from "./rules/no-test-anti-patterns"
import { noTupleReturnRule } from "./rules/no-tuple-return"
import { oneComponentPerFileRule } from "./rules/one-component-per-file"
import { pageHookOrderRule } from "./rules/page-hook-order"
import { pageModelContractRule } from "./rules/page-model-contract"
import { pageSectionSpacingRule } from "./rules/page-section-spacing"
import { preferDoubleNotRule } from "./rules/prefer-double-not"
import { preferMutateAsyncRule } from "./rules/prefer-mutate-async"
import { preferTruthyLengthCheckRule } from "./rules/prefer-truthy-length-check"
import { schemaTypePlacementRule } from "./rules/schema-type-placement"
import { sliceExportsRule } from "./rules/slice-exports"

export type LintRuleSeverity = "off" | "warn" | "error" | [string, ...unknown[]]

export interface LintOverride {
  files: string[]
  rules: Record<string, LintRuleSeverity>
}

export interface LintConfig {
  jsPlugins?: string[]
  rules?: Record<string, LintRuleSeverity>
  overrides?: LintOverride[]
}

const plugin = definePlugin({
  meta: {
    name: "robocoins",
  },
  rules: {
    "component-props-interface": componentPropsInterfaceRule,
    "fractal-structure": fractalStructureRule,
    "naming-conventions": namingConventionsRule,
    "no-class-modifiers": noClassModifiersRule,
    "no-comments": noCommentsRule,
    "no-dynamic-valibot-schema": noDynamicValibotSchemaRule,
    "no-file-disable": noFileDisableRule,
    "no-jsx-ternary": noJsxTernaryRule,
    "no-object-destructuring": noObjectDestructuringRule,
    "no-react-namespace": noReactNamespaceRule,
    "no-slice-barrel": noSliceBarrelRule,
    "no-string-class-concat": noStringClassConcatRule,
    "no-test-anti-patterns": noTestAntiPatternsRule,
    "no-tuple-return": noTupleReturnRule,
    "one-component-per-file": oneComponentPerFileRule,
    "page-hook-order": pageHookOrderRule,
    "page-model-contract": pageModelContractRule,
    "page-section-spacing": pageSectionSpacingRule,
    "prefer-double-not": preferDoubleNotRule,
    "prefer-mutate-async": preferMutateAsyncRule,
    "prefer-truthy-length-check": preferTruthyLengthCheckRule,
    "schema-type-placement": schemaTypePlacementRule,
    "slice-exports": sliceExportsRule,
  },
})

const ARCHITECTURE_RULES: Record<string, LintRuleSeverity> = {
  "robocoins/fractal-structure": "error",
  "robocoins/no-dynamic-valibot-schema": "error",
  "robocoins/no-slice-barrel": "error",
  "robocoins/no-test-anti-patterns": "error",
  "robocoins/no-tuple-return": "error",
  "robocoins/one-component-per-file": "error",
  "robocoins/prefer-mutate-async": "error",
  "robocoins/slice-exports": "error",
}

const STYLE_RULES: Record<string, LintRuleSeverity> = {
  "func-style": ["error", "expression", { overrides: { namedExports: "expression" } }],
  "prefer-arrow-callback": "error",
  "robocoins/component-props-interface": "error",
  "robocoins/naming-conventions": "error",
  "robocoins/no-class-modifiers": "error",
  "robocoins/no-comments": "error",
  "robocoins/no-file-disable": "error",
  "robocoins/no-jsx-ternary": "error",
  "robocoins/no-object-destructuring": "error",
  "robocoins/no-react-namespace": "error",
  "robocoins/no-string-class-concat": "error",
  "robocoins/page-hook-order": "error",
  "robocoins/page-model-contract": "error",
  "robocoins/page-section-spacing": "error",
  "robocoins/prefer-double-not": "error",
  "robocoins/prefer-truthy-length-check": "error",
  "robocoins/schema-type-placement": "error",
}

const TEST_FILES = ["**/*.{test,browser}.{ts,tsx}", "test/**/*.{ts,tsx}"]

export const robocoinsArchitectureConfig: LintConfig = {
  jsPlugins: ["@robocoins/lint-plugin"],
  rules: ARCHITECTURE_RULES,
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
      files: TEST_FILES,
      rules: {
        "no-restricted-imports": "off",
        "robocoins/fractal-structure": "off",
        "robocoins/no-dynamic-valibot-schema": "off",
        "robocoins/no-slice-barrel": "off",
        "robocoins/no-tuple-return": "off",
        "robocoins/one-component-per-file": "off",
        "robocoins/prefer-mutate-async": "off",
        "robocoins/slice-exports": "off",
      },
    },
  ],
}

export const robocoinsStyleConfig: LintConfig = {
  jsPlugins: ["@robocoins/lint-plugin"],
  rules: STYLE_RULES,
  overrides: [
    {
      files: TEST_FILES,
      rules: {
        "robocoins/component-props-interface": "off",
        "robocoins/naming-conventions": "off",
        "robocoins/no-class-modifiers": "off",
        "robocoins/no-comments": "off",
        "robocoins/no-jsx-ternary": "off",
        "robocoins/no-object-destructuring": "off",
        "robocoins/no-string-class-concat": "off",
        "robocoins/page-hook-order": "off",
        "robocoins/page-model-contract": "off",
        "robocoins/page-section-spacing": "off",
        "robocoins/prefer-double-not": "off",
        "robocoins/prefer-truthy-length-check": "off",
        "robocoins/schema-type-placement": "off",
      },
    },
  ],
}

export const robocoinsConfig: LintConfig = {
  jsPlugins: ["@robocoins/lint-plugin"],
  rules: {
    ...ARCHITECTURE_RULES,
    ...STYLE_RULES,
  },
  overrides: [
    ...(robocoinsArchitectureConfig.overrides ?? []),
    ...(robocoinsStyleConfig.overrides ?? []),
  ],
}

export default plugin
