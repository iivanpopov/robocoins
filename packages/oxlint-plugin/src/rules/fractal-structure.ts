import fs from 'node:fs'
import path from 'node:path'

import { parseSync, Visitor } from 'oxc-parser'
import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

import { isKebabCase } from '../lib/naming'
import { getSrcRelativePath } from '../lib/path'

const FORBIDDEN_SLICES = new Set([
  'utils',
  'types',
  'actions',
  'helpers',
  '-utils',
  '-types',
  '-actions',
  '-helpers',
])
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
    return path.posix.normalize(source.slice(2)).replace(/\/$/, '')
  }
  if (!/^\.\.?(?:\/|$)/.test(source)) {
    return null
  }
  const target = path.posix.join(path.posix.dirname(currentSrcRel), source).replace(/\/$/, '')
  return target === '..' || target.startsWith('../') ? null : target
}

const getModuleOwnerPrefix = (srcRelPath: string): string | null => {
  const parts = srcRelPath.split('/')
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    const part = parts[i]
    if (part !== undefined && SLICE_DIRS.has(part)) {
      return parts.slice(0, i).join('/')
    }
  }
  return null
}

const ROUTE_LEAF_NAMES = new Set(['index', 'route', '__root'])

const getFeatureName = (srcRelPath: string): string | null => {
  const match = /^routes\/-features\/([^/]+)(?:\/|$)/.exec(srcRelPath)
  return match?.[1] ?? null
}

const isRouteBranchPath = (srcRelPath: string): boolean => {
  if (!srcRelPath.startsWith('routes/')) {
    return false
  }
  const rest = srcRelPath.slice('routes/'.length)
  const firstSegment = rest.split('/')[0] ?? ''
  return !!firstSegment.length && !firstSegment.startsWith('-')
}

const getModuleSources = (filePath: string) => {
  const sources = new Set<string>()
  const visitor = new Visitor({
    ImportDeclaration: (node) => sources.add(node.source.value),
    ExportAllDeclaration: (node) => sources.add(node.source.value),
    ExportNamedDeclaration: (node) => {
      if (node.source) sources.add(node.source.value)
    },
    ImportExpression: (node) => {
      if (node.source.type === 'Literal' && typeof node.source.value === 'string') {
        sources.add(node.source.value)
      }
    },
  })
  visitor.visit(parseSync(filePath, fs.readFileSync(filePath, 'utf8')).program)
  return sources
}

const hasFeatureImportPath = (
  cwd: string | undefined,
  fromFeature: string,
  targetFeature: string,
  visited = new Set<string>(),
): boolean => {
  if (!cwd || visited.has(fromFeature)) {
    return false
  }
  visited.add(fromFeature)

  const featureDir = path.join(cwd, 'src', 'routes', '-features', fromFeature)
  if (!fs.existsSync(featureDir)) return false

  for (const file of fs.readdirSync(featureDir, { recursive: true, encoding: 'utf8' })) {
    if (!/\.tsx?$/.test(file) || /\.(?:test|browser)\./.test(file)) continue
    const filePath = path.join(featureDir, file)
    const rel = path.relative(path.join(cwd, 'src'), filePath).replaceAll('\\', '/')
    for (const specifier of getModuleSources(filePath)) {
      const resolved = resolveSrcImportPath(rel, specifier)
      if (!resolved) {
        continue
      }
      const importedFeature = getFeatureName(resolved)
      if (!importedFeature || importedFeature === fromFeature) {
        continue
      }
      if (importedFeature === targetFeature) {
        return true
      }
      if (hasFeatureImportPath(cwd, importedFeature, targetFeature, visited)) {
        return true
      }
    }
  }

  return false
}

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
        'Enforce kebab-case paths, allowed fractal slices, type-only src/types, and slice isolation',
    },
    schema: [],
  },
  createOnce: (context) => {
    const handleProgram = (program: ESTree.Program) => {
      const rel = getSrcRelativePath(context.filename, context.cwd)
      if (!rel) {
        return
      }

      const segments = rel.split('/')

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
    }

    const checkSource = (node: ESTree.StringLiteral) => {
      const rel = getSrcRelativePath(context.filename, context.cwd)
      if (!rel) {
        return
      }
      const source = node.value
      const isDomainAgnosticFile = !rel.startsWith('routes/') && rel !== 'main.tsx'
      if (
        isDomainAgnosticFile &&
        (source === '#/api' || source.startsWith('#/api/') || source.includes('generated/api'))
      ) {
        context.report({
          node,
          message: 'Domain-agnostic `src/*` files must not import from `#/api/*`.',
        })
        return
      }

      const targetPath = resolveSrcImportPath(rel, source)
      if (!targetPath) {
        return
      }

      const entry = /^((?:.*\/)?-?(?:constants|schemas))(?:\/|$)/.exec(targetPath)?.[1]
      if (entry) {
        const isInternal = rel.startsWith(`${entry}/`)
        const isRoot = targetPath === entry
        if (!isInternal && !isRoot) {
          context.report({ node, message: `Import only from the slice root "#/${entry}".` })
          return
        }
        if (
          isInternal &&
          (isRoot || /^index(?:\.[jt]sx?)?$/.test(targetPath.slice(entry.length + 1)))
        ) {
          context.report({
            node,
            message: `Import siblings directly instead of the slice's own index.ts.`,
          })
          return
        }
      }
      if (rel === 'main.tsx') return

      if (
        isDomainAgnosticFile &&
        (targetPath === 'routes' ||
          targetPath.startsWith('routes/') ||
          targetPath === 'api' ||
          targetPath.startsWith('api/'))
      ) {
        context.report({
          node,
          message: 'Domain-agnostic `src/*` files must not import from `#/routes/*` or `#/api/*`.',
        })
        return
      }

      const currentFeature = getFeatureName(rel)
      const targetFeature = getFeatureName(targetPath)
      if (targetFeature && targetFeature !== currentFeature) {
        const entry = `routes/-features/${targetFeature}`
        if (
          targetPath !== entry &&
          targetPath !== `${entry}/index` &&
          targetPath !== `${entry}/index.ts`
        ) {
          context.report({
            node,
            message: `Import feature "${targetFeature}" through its public entry point "#/${entry}".`,
          })
          return
        }
      }
      if (currentFeature) {
        if (isRouteBranchPath(targetPath)) {
          context.report({
            node,
            message: `Feature module "${currentFeature}" must not import from route "${targetPath}". Pass route-specific data via props or hooks.`,
          })
          return
        }

        if (
          targetFeature &&
          targetFeature !== currentFeature &&
          hasFeatureImportPath(context.cwd, targetFeature, currentFeature)
        ) {
          context.report({
            node,
            message: `Cyclic feature import detected between "${currentFeature}" and "${targetFeature}". Extract shared logic to an ancestor slice or compose at the route level.`,
          })
          return
        }
      }

      const currentRouteOwner = getRouteOwnerPrefix(rel, true)
      const targetRouteOwner = getRouteOwnerPrefix(targetPath, false)
      if (currentRouteOwner && targetRouteOwner) {
        const isSameOrAncestorRoute =
          currentRouteOwner === targetRouteOwner ||
          currentRouteOwner.startsWith(`${targetRouteOwner}/`)
        if (!isSameOrAncestorRoute) {
          context.report({
            node,
            message: `Route "${currentRouteOwner}" must not import from sibling or child route "${targetRouteOwner}". Lift shared code to a common ancestor.`,
          })
          return
        }
      }

      const modulePath = targetPath === entry ? `${entry}/index.ts` : targetPath
      const targetParts = modulePath.split('/')
      const sliceIndex = targetParts.slice(0, -1).findLastIndex((part) => SLICE_DIRS.has(part))
      if (sliceIndex <= 0) {
        return
      }

      const targetModuleOwner = getModuleOwnerPrefix(modulePath)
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
          node,
          message: `Do not import directly into "${targetModuleOwner}/${targetParts[sliceIndex]}". Import from "${targetModuleOwner}" barrel or lift shared code to a common ancestor.`,
        })
      }
    }

    return {
      Program: handleProgram,
      ImportDeclaration: (node) => checkSource(node.source),
      ExportAllDeclaration: (node) => checkSource(node.source),
      ExportNamedDeclaration: (node) => {
        if (node.source) checkSource(node.source)
      },
      ImportExpression: (node) => {
        if (node.source.type === 'Literal' && typeof node.source.value === 'string') {
          checkSource(node.source)
        }
      },
    }
  },
})
