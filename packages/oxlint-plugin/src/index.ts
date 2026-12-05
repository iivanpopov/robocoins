import type { OxlintConfig } from 'vite-plus/lint'
import { definePlugin } from 'vite-plus/lint/plugins'

import { componentPropsInterfaceRule } from './rules/component-props-interface'
import { fractalStructureRule } from './rules/fractal-structure'
import { namingConventionsRule } from './rules/naming-conventions'
import { noCommentsRule } from './rules/no-comments'
import { noJsxTernaryRule } from './rules/no-jsx-ternary'
import { noObjectDestructuringRule } from './rules/no-object-destructuring'
import { noStringClassConcatRule } from './rules/no-string-class-concat'
import { noTupleReturnRule } from './rules/no-tuple-return'
import { oneComponentPerFileRule } from './rules/one-component-per-file'
import { pageHookOrderRule } from './rules/page-hook-order'
import { pageModelContractRule } from './rules/page-model-contract'
import { pageSectionSpacingRule } from './rules/page-section-spacing'
import { preferDoubleNotRule } from './rules/prefer-double-not'
import { preferTruthyLengthCheckRule } from './rules/prefer-truthy-length-check'
import { sliceExportsRule } from './rules/slice-exports'

const plugin = definePlugin({
  meta: {
    name: 'robocoins',
  },
  rules: {
    'component-props-interface': componentPropsInterfaceRule,
    'fractal-structure': fractalStructureRule,
    'naming-conventions': namingConventionsRule,
    'no-comments': noCommentsRule,
    'no-jsx-ternary': noJsxTernaryRule,
    'no-object-destructuring': noObjectDestructuringRule,
    'no-string-class-concat': noStringClassConcatRule,
    'no-tuple-return': noTupleReturnRule,
    'one-component-per-file': oneComponentPerFileRule,
    'page-hook-order': pageHookOrderRule,
    'page-model-contract': pageModelContractRule,
    'page-section-spacing': pageSectionSpacingRule,
    'prefer-double-not': preferDoubleNotRule,
    'prefer-truthy-length-check': preferTruthyLengthCheckRule,
    'slice-exports': sliceExportsRule,
  },
})

export const robocoinsConfig: OxlintConfig = {
  jsPlugins: ['@robocoins/oxlint-plugin'],
  rules: {
    'func-style': ['error', 'expression', { overrides: { namedExports: 'expression' } }],
    'prefer-arrow-callback': 'error',
    'robocoins/component-props-interface': 'error',
    'robocoins/fractal-structure': 'error',
    'robocoins/naming-conventions': 'error',
    'robocoins/no-comments': 'error',
    'robocoins/no-jsx-ternary': 'error',
    'robocoins/no-object-destructuring': 'error',
    'robocoins/no-string-class-concat': 'error',
    'robocoins/no-tuple-return': 'error',
    'robocoins/one-component-per-file': 'error',
    'robocoins/page-hook-order': 'error',
    'robocoins/page-model-contract': 'error',
    'robocoins/page-section-spacing': 'error',
    'robocoins/prefer-double-not': 'error',
    'robocoins/prefer-truthy-length-check': 'error',
    'robocoins/slice-exports': 'error',
  },
  overrides: [
    {
      files: ['src/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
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
      files: ['src/routes/**/*.{ts,tsx}', 'src/main.tsx'],
      rules: {
        'no-restricted-imports': 'off',
      },
    },
  ],
}

export default plugin
