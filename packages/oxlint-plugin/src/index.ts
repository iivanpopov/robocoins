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

export default definePlugin({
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
