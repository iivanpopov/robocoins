import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

import {
  getHookCallName,
  getPageComponentBody,
  isPageModelHookName,
  isRouteIndexFile,
} from "../lib/route-page"

const collectTopLevelHookCalls = (
  body: ESTree.BlockStatement,
): Array<{ name: string; node: ESTree.CallExpression }> => {
  const calls: Array<{ name: string; node: ESTree.CallExpression }> = []

  for (const stmt of body.body) {
    if (stmt.type === "ExpressionStatement") {
      const hookName = getHookCallName(stmt.expression)
      if (hookName && stmt.expression.type === "CallExpression") {
        calls.push({ name: hookName, node: stmt.expression })
      }
      continue
    }
    if (stmt.type === "VariableDeclaration") {
      for (const decl of stmt.declarations) {
        const hookName = getHookCallName(decl.init)
        if (hookName && decl.init?.type === "CallExpression") {
          calls.push({ name: hookName, node: decl.init })
        }
      }
    }
  }

  return calls
}

export const pageHookOrderRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce use*Page() first and useTranslate() second in route page components",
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
          message: "Call `use*Page()` as the first hook in a route page component.",
        })
      }

      const translateIndex = hookCalls.findIndex((call) => call.name === "useTranslate")
      const expectedTranslateIndex = pageHookIndex === -1 ? 0 : 1
      const translateCall =
        translateIndex !== -1 && translateIndex !== expectedTranslateIndex
          ? hookCalls[translateIndex]
          : undefined
      if (translateCall) {
        context.report({
          node: translateCall.node,
          message:
            pageHookIndex === -1
              ? "Call `useTranslate()` as the first hook when no page model hook is used."
              : "Call `useTranslate()` immediately after `use*Page()`.",
        })
      }
    }

    const checkPageComponent = (node: ESTree.Node) => {
      if (!isRouteIndexFile(context.filename, context.cwd)) return

      const body = getPageComponentBody(node)
      if (body) checkComponentBody(body)
    }

    return {
      VariableDeclarator: checkPageComponent,
      FunctionDeclaration: checkPageComponent,
    }
  },
})
