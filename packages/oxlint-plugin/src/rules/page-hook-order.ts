import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

import { getSrcRelativePath } from '../lib/path'

const isRouteIndexFile = (filename: string, cwd?: string): boolean => {
  const rel = getSrcRelativePath(filename, cwd)
  if (!rel) {
    return false
  }
  return rel.startsWith('routes/') && rel.endsWith('/index.tsx')
}

const isHookCall = (expr: ESTree.Expression | null | undefined): string | null => {
  if (!expr || expr.type !== 'CallExpression') {
    return null
  }
  if (expr.callee.type === 'Identifier' && /^use[A-Z]/.test(expr.callee.name)) {
    return expr.callee.name
  }
  return null
}

const collectTopLevelHookCalls = (
  body: ESTree.BlockStatement,
): Array<{ name: string; node: ESTree.CallExpression }> => {
  const calls: Array<{ name: string; node: ESTree.CallExpression }> = []

  for (const stmt of body.body) {
    if (stmt.type === 'ExpressionStatement') {
      const hookName = isHookCall(stmt.expression)
      if (hookName && stmt.expression.type === 'CallExpression') {
        calls.push({ name: hookName, node: stmt.expression })
      }
      continue
    }
    if (stmt.type === 'VariableDeclaration') {
      for (const decl of stmt.declarations) {
        const hookName = isHookCall(decl.init)
        if (hookName && decl.init && decl.init.type === 'CallExpression') {
          calls.push({ name: hookName, node: decl.init })
        }
      }
    }
  }

  return calls
}

const isPageModelHookName = (name: string): boolean => /^use[A-Z].*Page$/.test(name)

export const pageHookOrderRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Enforce use*Page() first and useTranslate() second in route page components',
    },
    schema: [],
  },
  createOnce: (context) => {
    const checkComponentBody = (body: ESTree.BlockStatement): void => {
      const hookCalls = collectTopLevelHookCalls(body)
      if (!hookCalls.length) {
        return
      }

      const pageHookIndex = hookCalls.findIndex((call) => isPageModelHookName(call.name))
      const pageHookCall = pageHookIndex > 0 ? hookCalls[pageHookIndex] : undefined
      if (pageHookCall) {
        context.report({
          node: pageHookCall.node,
          message: 'Call `use*Page()` as the first hook in a route page component.',
        })
      }

      const translateIndex = hookCalls.findIndex((call) => call.name === 'useTranslate')
      const expectedTranslateIndex = pageHookIndex !== -1 ? 1 : 0
      const translateCall =
        translateIndex !== -1 && translateIndex !== expectedTranslateIndex
          ? hookCalls[translateIndex]
          : undefined
      if (translateCall) {
        context.report({
          node: translateCall.node,
          message:
            pageHookIndex !== -1
              ? 'Call `useTranslate()` immediately after `use*Page()`.'
              : 'Call `useTranslate()` as the first hook when no page model hook is used.',
        })
      }
    }

    return {
      VariableDeclarator: (node) => {
        if (!isRouteIndexFile(context.filename, context.cwd)) {
          return
        }
        if (node.id.type !== 'Identifier' || !/^[A-Z]/.test(node.id.name) || !node.init) {
          return
        }
        if (
          (node.init.type === 'ArrowFunctionExpression' ||
            node.init.type === 'FunctionExpression') &&
          node.init.body?.type === 'BlockStatement'
        ) {
          checkComponentBody(node.init.body)
        }
      },
      FunctionDeclaration: (node) => {
        if (!isRouteIndexFile(context.filename, context.cwd)) {
          return
        }
        if (!node.id || !/^[A-Z]/.test(node.id.name) || !node.body) {
          return
        }
        checkComponentBody(node.body)
      },
    }
  },
})
