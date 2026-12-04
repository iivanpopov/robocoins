import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

const MODEL_GROUPS = new Set(['refs', 'state', 'queries', 'mutations', 'functions', 'features'])

const COMPONENT_WRAPPERS = new Set(['memo', 'forwardRef'])

const isPascalCaseComponentName = (name: string): boolean => /^_?[A-Z][A-Za-z0-9]*$/.test(name)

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

const isComponentWrapperCall = (node: ESTree.Node): boolean => {
  if (node.type !== 'CallExpression') {
    return false
  }
  if (node.callee.type === 'Identifier') {
    return COMPONENT_WRAPPERS.has(node.callee.name)
  }
  if (node.callee.type === 'MemberExpression' && node.callee.property.type === 'Identifier') {
    return COMPONENT_WRAPPERS.has(node.callee.property.name)
  }
  return false
}

const isComponentFunction = (fn: ESTree.ArrowFunctionExpression | ESTree.Function): boolean => {
  if (
    (fn.type === 'FunctionDeclaration' || fn.type === 'FunctionExpression') &&
    fn.id &&
    isPascalCaseComponentName(fn.id.name)
  ) {
    return true
  }

  let current: ESTree.Node = fn
  let parent: ESTree.Node | null = current.parent

  while (
    parent &&
    (isComponentWrapperCall(parent) ||
      parent.type === 'TSAsExpression' ||
      parent.type === 'TSSatisfiesExpression')
  ) {
    current = parent
    parent = current.parent
  }

  if (!parent) {
    return false
  }

  if (
    parent.type === 'VariableDeclarator' &&
    parent.init === current &&
    parent.id.type === 'Identifier' &&
    isPascalCaseComponentName(parent.id.name)
  ) {
    return true
  }

  if (
    parent.type === 'Property' &&
    parent.value === current &&
    parent.key.type === 'Identifier' &&
    isPascalCaseComponentName(parent.key.name)
  ) {
    return true
  }

  if (parent.type === 'ExportDefaultDeclaration' && parent.declaration === current) {
    return true
  }

  return false
}

const isAllowedComponentPropsPattern = (
  pattern: ESTree.ObjectPattern,
  filename: string,
): boolean => {
  if (!/\.[jt]sx$/.test(filename)) {
    return false
  }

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

  return isComponentFunction(fn)
}

export const noObjectDestructuringRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow object destructuring except component props, top-level model hook groups, and module factory exports',
    },
    schema: [],
  },
  createOnce: (context) => ({
    ObjectPattern: (node) => {
      if (
        isAllowedComponentPropsPattern(node, context.filename) ||
        isAllowedModelHookPattern(node) ||
        isAllowedFactoryExportPattern(node)
      ) {
        return
      }
      context.report({
        node,
        message:
          'Avoid object destructuring. Access properties directly; only component props and top-level model hook groups may be destructured.',
      })
    },
  }),
})
