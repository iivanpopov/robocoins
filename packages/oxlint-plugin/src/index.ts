import type { OxlintConfig } from 'vite-plus/lint'
import { definePlugin } from 'vite-plus/lint/plugins'

import { fractalStructureRule } from './rules/fractal-structure'
import { namingConventionsRule } from './rules/naming-conventions'
import { noCommentsRule } from './rules/no-comments'
import { noJsxTernaryRule } from './rules/no-jsx-ternary'
import { noObjectDestructuringRule } from './rules/no-object-destructuring'
import { noStringClassConcatRule } from './rules/no-string-class-concat'
import { oneComponentPerFileRule } from './rules/one-component-per-file'
import { pageHookOrderRule } from './rules/page-hook-order'
import { pageModelContractRule } from './rules/page-model-contract'
import { preferLengthTruthinessRule } from './rules/prefer-length-truthiness'
import { sliceExportsRule } from './rules/slice-exports'

const plugin = definePlugin({
  meta: {
    name: 'robocoins',
  },
  rules: {
    'fractal-structure': fractalStructureRule,
    'naming-conventions': namingConventionsRule,
    'no-comments': noCommentsRule,
    'no-jsx-ternary': noJsxTernaryRule,
    'no-object-destructuring': noObjectDestructuringRule,
    'no-string-class-concat': noStringClassConcatRule,
    'one-component-per-file': oneComponentPerFileRule,
    'page-hook-order': pageHookOrderRule,
    'page-model-contract': pageModelContractRule,
    'prefer-length-truthiness': preferLengthTruthinessRule,
    'slice-exports': sliceExportsRule,
  },
})

export const robocoinsConfig: OxlintConfig = {
  jsPlugins: ['@robocoins/oxlint-plugin'],
  rules: {
    'func-style': ['error', 'expression', { overrides: { namedExports: 'expression' } }],
    'prefer-arrow-callback': 'error',
    'robocoins/fractal-structure': 'error',
    'robocoins/naming-conventions': 'error',
    'robocoins/no-comments': 'error',
    'robocoins/no-jsx-ternary': 'error',
    'robocoins/no-object-destructuring': 'error',
    'robocoins/no-string-class-concat': 'error',
    'robocoins/one-component-per-file': 'error',
    'robocoins/page-hook-order': 'error',
    'robocoins/page-model-contract': 'error',
    'robocoins/prefer-length-truthiness': 'error',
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
