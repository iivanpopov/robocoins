import { defineRule } from 'vite-plus/lint/plugins'

import { getSrcRelativePath } from '../lib/path'

const SLICE_DIRS = new Set([
  'components',
  'hooks',
  'lib',
  'constants',
  'schemas',
  '-components',
  '-hooks',
  '-lib',
  '-constants',
  '-schemas',
])

export const noSliceBarrelRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow slice-level index.ts barrel files; allow index.ts only for specific components or nested modules',
    },
    schema: [],
  },
  createOnce: (context) => ({
    Program: (program) => {
      const rel = getSrcRelativePath(context.filename, context.cwd)
      if (!rel) return

      const parts = rel.split('/')
      const fileName = parts.at(-1)
      const parentDir = parts.at(-2)
      if (
        (fileName === 'index.ts' || fileName === 'index.tsx') &&
        parentDir !== undefined &&
        SLICE_DIRS.has(parentDir)
      ) {
        context.report({
          node: program,
          message: `Slice-level barrel "${parentDir}/${fileName}" is forbidden. Import concrete modules directly instead.`,
        })
      }
    },
  }),
})
