import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

import {
  getHookCallName,
  getPageComponentBody,
  isPageModelHookName,
  isRouteIndexFile,
} from "../lib/route-page"

const isPageHookSection = (statement: ESTree.Statement): boolean => {
  const isSectionHook = (expression: ESTree.Expression | null): boolean => {
    const name = getHookCallName(expression)
    return name === "useTranslate" || (name !== null && isPageModelHookName(name))
  }

  if (statement.type === "ExpressionStatement") return isSectionHook(statement.expression)
  return (
    statement.type === "VariableDeclaration" &&
    statement.declarations.some((declaration) => isSectionHook(declaration.init))
  )
}

export const pageSectionSpacingRule = defineRule({
  meta: {
    type: "layout",
    docs: {
      description: "Separate page model and translation hooks and the page return with blank lines",
    },
    fixable: "whitespace",
    schema: [],
  },
  createOnce: (context) => {
    const checkPageComponent = (node: ESTree.Node) => {
      if (!isRouteIndexFile(context.filename, context.cwd)) return

      const body = getPageComponentBody(node)
      if (!body) return

      const source = context.sourceCode.text
      const newline = source.includes("\r\n") ? "\r\n" : "\n"

      for (let i = 1; i < body.body.length; i += 1) {
        const previous = body.body[i - 1]
        const statement = body.body[i]
        if (!previous || !statement) continue
        if (
          statement.type !== "ReturnStatement" &&
          !isPageHookSection(previous) &&
          !isPageHookSection(statement)
        ) {
          continue
        }

        const gap = source.slice(previous.end, statement.start)
        if (!/^\s*$/.test(gap) || /\r?\n[\t ]*\r?\n/.test(gap)) continue

        const indent =
          statement.loc.start.line === previous.loc.end.line
            ? (context.sourceCode.lines[previous.loc.start.line - 1]?.match(/^[\t ]*/)?.[0] ?? "")
            : gap.slice(gap.lastIndexOf("\n") + 1)

        context.report({
          node: statement,
          message: "Add a blank line between page sections.",
          fix: (fixer) =>
            fixer.replaceTextRange([previous.end, statement.start], newline + newline + indent),
        })
      }
    }

    return {
      VariableDeclarator: checkPageComponent,
      FunctionDeclaration: checkPageComponent,
    }
  },
})
