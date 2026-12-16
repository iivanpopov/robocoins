import type { ESTree } from 'vite-plus/lint/plugins'

export const isKebabCase = (value: string): boolean => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)

export const isScreamingSnakeCase = (value: string): boolean => /^[A-Z][A-Z0-9_]*$/.test(value)

export const getCalleeName = (callee: ESTree.Expression | ESTree.Super): string | null => {
  if (callee.type === 'Identifier') {
    return callee.name
  }
  if (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.property.type === 'Identifier'
  ) {
    return callee.property.name
  }
  return null
}
