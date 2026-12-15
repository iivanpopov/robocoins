import fs from 'node:fs'
import path from 'node:path'

import { defineRule } from 'vite-plus/lint/plugins'

import { getSrcRelativePath } from '../lib/path'

const PRIVATE_SLICES = new Set(['components', 'hooks', 'lib', 'features'])
const LEGACY_NAMES = new Set(['constants.ts', 'enum.ts', 'enums.ts', 'schemas.ts', 'index.tsx'])

export const noSliceBarrelRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require index.ts for constants and schemas and forbid barrels in other slices',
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
      if (!parentDir || !fileName) return

      const slice = parentDir.replace(/^-/, '')
      if (slice === 'constants' || slice === 'schemas') {
        if (LEGACY_NAMES.has(fileName)) {
          context.report({
            node: program,
            message: `Replace "${parentDir}/${fileName}" with index.ts or a domain-specific file.`,
          })
        } else if (
          fileName !== 'index.ts' &&
          !fs.existsSync(path.join(path.dirname(context.filename), 'index.ts'))
        ) {
          context.report({ node: program, message: `Add a public index.ts to "${parentDir}".` })
        }
        return
      }
      if ((fileName === 'index.ts' || fileName === 'index.tsx') && PRIVATE_SLICES.has(slice)) {
        context.report({
          node: program,
          message: `Slice-level barrel "${parentDir}/${fileName}" is forbidden. Import concrete modules directly instead.`,
        })
      }
    },
  }),
})
