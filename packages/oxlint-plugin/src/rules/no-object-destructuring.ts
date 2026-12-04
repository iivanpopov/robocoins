import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

import { isComponentFunction } from '../lib/component'

const MODEL_GROUPS = new Set(['refs', 'state', 'queries', 'mutations', 'functions', 'features'])

const ROUTE_FACTORIES = new Set(['createRoute', 'createRootRoute'])
const CURRIED_ROUTE_FACTORIES = new Set(['createFileRoute', 'createRootRouteWithContext'])

const isModelHookCall = (init: ESTree.Expression | null): boolean => {
  if (!init || init.type !== 'CallExpression') {
    return false
  }
  return init.callee.type === 'Identifier' && /^use[A-Z]/.test(init.callee.name)
}

const isAllowedModelHookPattern = (pattern: ESTree.ObjectPattern): boolean => {
  const parent = pattern.parent
  if (!parent || parent.type !== 'VariableDeclarator' || parent.id !== pattern) {
    return false
  }
  if (!isModelHookCall(parent.init)) {
    return false
  }
  for (const prop of pattern.properties) {
    if (prop.type !== 'Property') {
      return false
    }
    if (prop.key.type !== 'Identifier' || !MODEL_GROUPS.has(prop.key.name)) {
      return false
    }
    if (prop.value.type !== 'Identifier') {
      return false
    }
  }
  return true
}

const isAllowedFactoryExportPattern = (pattern: ESTree.ObjectPattern): boolean => {
  const parent = pattern.parent
  if (!parent || parent.type !== 'VariableDeclarator' || parent.id !== pattern) {
    return false
  }
  if (!parent.init || parent.init.type !== 'CallExpression') {
    return false
  }
  const declaration = parent.parent
  if (!declaration || declaration.type !== 'VariableDeclaration') {
    return false
  }
  if (!declaration.parent || declaration.parent.type !== 'ExportNamedDeclaration') {
    return false
  }
  for (const prop of pattern.properties) {
    if (prop.type !== 'Property') {
      return false
    }
    if (prop.key.type !== 'Identifier' || prop.value.type !== 'Identifier') {
      return false
    }
  }
  return true
}

const isRouteLoader = (callback: ESTree.Node): boolean => {
  const property = callback.parent
  if (property?.type !== 'Property' || property.value !== callback || property.computed) {
    return false
  }
  if (property.key.type !== 'Identifier' && property.key.type !== 'Literal') {
    return false
  }
  const name = property.key.type === 'Identifier' ? property.key.name : property.key.value
  if (name !== 'beforeLoad' && name !== 'loader') {
    return false
  }
  const options = property.parent
  const call = options?.parent
  if (
    options?.type !== 'ObjectExpression' ||
    call?.type !== 'CallExpression' ||
    call.arguments[0] !== options
  ) {
    return false
  }
  if (call.callee.type === 'Identifier') {
    return ROUTE_FACTORIES.has(call.callee.name)
  }
  return (
    call.callee.type === 'CallExpression' &&
    call.callee.callee.type === 'Identifier' &&
    CURRIED_ROUTE_FACTORIES.has(call.callee.callee.name)
  )
}

const isAllowedParameterPattern = (pattern: ESTree.ObjectPattern, filename: string): boolean => {
  const paramNode: ESTree.Node =
    pattern.parent?.type === 'AssignmentPattern' && pattern.parent.left === pattern
      ? pattern.parent
      : pattern

  const fn = paramNode.parent
  if (
    !fn ||
    (fn.type !== 'ArrowFunctionExpression' &&
      fn.type !== 'FunctionExpression' &&
      fn.type !== 'FunctionDeclaration')
  ) {
    return false
  }

  if (fn.params[0] !== paramNode) {
    return false
  }

  return isRouteLoader(fn) || (/\.[jt]sx$/.test(filename) && isComponentFunction(fn))
}

export const noObjectDestructuringRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow object destructuring except component props, route loader parameters, top-level model hook groups, and module factory exports',
    },
    schema: [],
  },
  createOnce: (context) => ({
    ObjectPattern: (node) => {
      if (
        isAllowedParameterPattern(node, context.filename) ||
        isAllowedModelHookPattern(node) ||
        isAllowedFactoryExportPattern(node)
      ) {
        return
      }
      context.report({
        node,
        message:
          'Access object properties directly. Destructuring is allowed for component props, route loader parameters, top-level model hook groups, and module factory exports.',
      })
    },
  }),
})
