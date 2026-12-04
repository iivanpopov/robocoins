import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

import { isKebabCase } from '../lib/naming'
import { getSrcRelativePath } from '../lib/path'

const FORBIDDEN_SLICES = new Set(['utils', 'types', 'actions', '-utils', '-types', '-actions'])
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

const isValidSegmentName = (segment: string, isFile: boolean): boolean => {
  if (segment === '__root.tsx') {
    return true
  }
  const baseName = isFile ? segment.split('.')[0] : segment
  if (!baseName) {
    return false
  }
  if (baseName.startsWith('$')) {
    const stripped = baseName.slice(1)
    return /^[a-z][a-zA-Z0-9-]*_?$/.test(stripped)
  }
  if (baseName.startsWith('_') || baseName.startsWith('-')) {
    const stripped = baseName.slice(1)
    return !!stripped.length && isKebabCase(stripped)
  }
  return isKebabCase(baseName)
}

const isTypeOnlyStatement = (stmt: ESTree.Statement): boolean => {
  if (stmt.type === 'TSTypeAliasDeclaration' || stmt.type === 'TSInterfaceDeclaration') {
    return true
  }
  if (stmt.type === 'ImportDeclaration') {
    return stmt.importKind === 'type'
  }
  if (stmt.type === 'ExportNamedDeclaration') {
    if (stmt.exportKind === 'type') {
      return true
    }
    if (
      stmt.declaration &&
      (stmt.declaration.type === 'TSTypeAliasDeclaration' ||
        stmt.declaration.type === 'TSInterfaceDeclaration')
    ) {
      return true
    }
    if (!stmt.declaration && stmt.specifiers.every((spec) => spec.exportKind === 'type')) {
      return true
    }
  }
  return false
}

const resolveSrcImportPath = (currentSrcRel: string, source: string): string | null => {
  if (source.startsWith('#/')) {
    return source.slice(2)
  }
  if (!source.startsWith('./') && !source.startsWith('../')) {
    return null
  }
  const dirParts = currentSrcRel.split('/').slice(0, -1)
  const relParts = source.split('/')
  for (const part of relParts) {
    if (part === '.' || part === '') {
      continue
    }
    if (part === '..') {
      if (!dirParts.length) {
        return null
      }
      dirParts.pop()
      continue
    }
    dirParts.push(part)
  }
  return dirParts.join('/')
}

const getModuleOwnerPrefix = (srcRelPath: string): string | null => {
  const parts = srcRelPath.split('/')
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i]
    if (part !== undefined && SLICE_DIRS.has(part)) {
      return parts.slice(0, i).join('/')
    }
  }
  return null
}

const ROUTE_LEAF_NAMES = new Set(['index', 'route', '__root'])

const getRouteOwnerPrefix = (srcRelPath: string, isFilePath: boolean): string | null => {
  if (!srcRelPath.startsWith('routes/')) {
    return null
  }
  const parts = srcRelPath.split('/')
  const limit = isFilePath ? parts.length - 1 : parts.length
  const routeParts: string[] = []
  for (let i = 0; i < limit; i += 1) {
    const part = parts[i]
    if (part === undefined || part.startsWith('-')) {
      break
    }
    if (!isFilePath && i === parts.length - 1) {
      const baseName = part.split('.')[0] ?? ''
      if (part.includes('.') || ROUTE_LEAF_NAMES.has(baseName)) {
        break
      }
    }
    routeParts.push(part)
  }
  return routeParts.join('/')
}

export const fractalStructureRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Enforce kebab-case paths, allowed fractal slices, no *.test.* files, type-only src/types, and slice isolation',
    },
    schema: [],
  },
  createOnce: (context) => ({
    Program: (program) => {
      const rel = getSrcRelativePath(context.filename, context.cwd)
      if (!rel) {
        return
      }

      const segments = rel.split('/')
      const fileName = segments.at(-1) ?? ''

      if (/\.test\./.test(fileName)) {
        context.report({
          node: program,
          message: 'Test files (`*.test.*`) are not allowed in this repository.',
        })
      }

      for (let i = 0; i < segments.length; i += 1) {
        const segment = segments[i]
        if (segment === undefined) {
          continue
        }
        const isFile = i === segments.length - 1
        if (!isValidSegmentName(segment, isFile)) {
          context.report({
            node: program,
            message: `Path segment "${segment}" must use kebab-case (preserving TanStack Router segments).`,
          })
          break
        }
        if (!isFile && FORBIDDEN_SLICES.has(segment)) {
          const isRootTypes = i === 0 && segment === 'types'
          if (!isRootTypes) {
            context.report({
              node: program,
              message: `Slice directory "${segment}" is forbidden. Use only components, hooks, lib, constants, or schemas.`,
            })
            break
          }
        }
      }

      if (rel.startsWith('types/') && !rel.endsWith('.d.ts')) {
        for (const stmt of program.body) {
          if (!isTypeOnlyStatement(stmt)) {
            context.report({
              node: stmt,
              message: 'Files in `src/types/` must contain only type declarations.',
            })
            break
          }
        }
      }
    },

    ImportDeclaration: (node) => {
      const rel = getSrcRelativePath(context.filename, context.cwd)
      if (!rel) {
        return
      }
      const source = node.source.value
      const isDomainAgnosticFile = !rel.startsWith('routes/') && rel !== 'main.tsx'
      if (
        isDomainAgnosticFile &&
        (source === '#/api' || source.startsWith('#/api/') || source.includes('generated/api'))
      ) {
        context.report({
          node: node.source,
          message: 'Domain-agnostic `src/*` files must not import from `#/api/*`.',
        })
        return
      }

      const targetPath = resolveSrcImportPath(rel, source)
      if (!targetPath || rel === 'main.tsx') {
        return
      }

      if (
        isDomainAgnosticFile &&
        (targetPath === 'routes' ||
          targetPath.startsWith('routes/') ||
          targetPath === 'api' ||
          targetPath.startsWith('api/'))
      ) {
        context.report({
          node: node.source,
          message: 'Domain-agnostic `src/*` files must not import from `#/routes/*` or `#/api/*`.',
        })
        return
      }

      const currentRouteOwner = getRouteOwnerPrefix(rel, true)
      const targetRouteOwner = getRouteOwnerPrefix(targetPath, false)
      if (currentRouteOwner && targetRouteOwner) {
        const isSameOrAncestorRoute =
          currentRouteOwner === targetRouteOwner ||
          currentRouteOwner.startsWith(`${targetRouteOwner}/`)
        if (!isSameOrAncestorRoute) {
          context.report({
            node: node.source,
            message: `Route "${currentRouteOwner}" must not import from sibling or child route "${targetRouteOwner}". Lift shared code to a common ancestor.`,
          })
          return
        }
      }

      const targetParts = targetPath.split('/')
      const sliceIndex = targetParts.findIndex((part) => SLICE_DIRS.has(part))
      if (sliceIndex <= 0) {
        return
      }

      const targetModuleOwner = getModuleOwnerPrefix(targetPath)
      if (
        !targetModuleOwner ||
        targetModuleOwner === 'api' ||
        targetModuleOwner.startsWith('api/')
      ) {
        return
      }

      const currentDir = rel.split('/').slice(0, -1).join('/')
      const isSameOrDescendant =
        currentDir === targetModuleOwner || currentDir.startsWith(`${targetModuleOwner}/`)

      if (!isSameOrDescendant) {
        context.report({
          node: node.source,
          message: `Do not import directly into "${targetModuleOwner}/${targetParts[sliceIndex]}". Import from "${targetModuleOwner}" barrel or lift shared code to a common ancestor.`,
        })
      }
    },
  }),
})
