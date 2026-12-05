import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

import { isComponentFunction } from '../lib/component'

const MODEL_GROUPS = new Set(['refs', 'state', 'queries', 'mutations', 'functions', 'features'])
const MAX_DESTRUCTURED_PROPS = 5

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

const countNamedProps = (pattern: ESTree.ObjectPattern): number => {
  let count = 0
  for (const prop of pattern.properties) {
    if (prop.type === 'Property') {
      count += 1
    }
  }
  return count
}

const isAllowedParameterPattern = (
  pattern: ESTree.ObjectPattern,
  filename: string,
): 'allowed' | 'too-many-props' | 'disallowed' => {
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
    return 'disallowed'
  }

  if (fn.params[0] !== paramNode) {
    return 'disallowed'
  }

  if (isRouteLoader(fn)) {
    return 'allowed'
  }

  if (/\.[jt]sx$/.test(filename) && isComponentFunction(fn)) {
    return countNamedProps(pattern) <= MAX_DESTRUCTURED_PROPS ? 'allowed' : 'too-many-props'
  }

  return 'disallowed'
}

export const noObjectDestructuringRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow object destructuring except component props (up to 5), route loader parameters, and top-level model hook groups',
    },
    schema: [],
  },
  createOnce: (context) => ({
    ObjectPattern: (node) => {
      if (isAllowedModelHookPattern(node)) {
        return
      }
      const paramStatus = isAllowedParameterPattern(node, context.filename)
      if (paramStatus === 'allowed') {
        return
      }
      if (paramStatus === 'too-many-props') {
        context.report({
          node,
          message:
            'Destructure at most 5 component props. Group cohesive fields into an entity prop, split into compound components, or take a single `props` parameter.',
        })
        return
      }
      context.report({
        node,
        message:
          'Access object properties directly. Destructuring is allowed for component props (up to 5), route loader parameters, and top-level model hook groups.',
      })
    },
  }),
})
