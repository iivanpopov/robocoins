import type { ESTree } from 'vite-plus/lint/plugins'

const COMPONENT_WRAPPERS = new Set(['memo', 'forwardRef'])

const isPascalCaseComponentName = (name: string): boolean => /^_?[A-Z][A-Za-z0-9]*$/.test(name)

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

export const isComponentFunction = (
  fn: ESTree.ArrowFunctionExpression | ESTree.Function,
): boolean => {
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
