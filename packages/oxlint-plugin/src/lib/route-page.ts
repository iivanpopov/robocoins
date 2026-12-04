import type { ESTree } from 'vite-plus/lint/plugins'

import { getSrcRelativePath } from './path'

export const isRouteIndexFile = (filename: string, cwd?: string): boolean => {
  const rel = getSrcRelativePath(filename, cwd)
  if (!rel) {
    return false
  }
  return rel.startsWith('routes/') && rel.endsWith('/index.tsx')
}

export const getHookCallName = (expr: ESTree.Expression | null | undefined): string | null => {
  if (!expr || expr.type !== 'CallExpression') {
    return null
  }
  if (expr.callee.type === 'Identifier' && /^use[A-Z]/.test(expr.callee.name)) {
    return expr.callee.name
  }
  return null
}

export const isPageModelHookName = (name: string): boolean => /^use[A-Z].*Page$/.test(name)

export const getPageComponentBody = (node: ESTree.Node): ESTree.BlockStatement | undefined => {
  if (node.type === 'FunctionDeclaration') {
    if (node.id && /^[A-Z]/.test(node.id.name)) return node.body ?? undefined
    return
  }
  if (
    node.type !== 'VariableDeclarator' ||
    node.id.type !== 'Identifier' ||
    !/^[A-Z]/.test(node.id.name)
  )
    return

  const component = node.init
  if (
    (component?.type === 'ArrowFunctionExpression' || component?.type === 'FunctionExpression') &&
    component.body?.type === 'BlockStatement'
  ) {
    return component.body
  }
}
