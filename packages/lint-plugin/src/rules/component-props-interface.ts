import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

import { isComponentFunction } from "../lib/component"

export const componentPropsInterfaceRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Declare custom component props in a separate interface",
    },
    schema: [],
  },
  createOnce: (context) => {
    const checkComponent = (node: ESTree.ArrowFunctionExpression | ESTree.Function): void => {
      if (
        !/\.[jt]sx$/.test(context.filename) ||
        /\.(?:test|browser)\.[jt]sx$/.test(context.filename) ||
        !isComponentFunction(node)
      ) {
        return
      }

      const firstParam = node.params[0]
      const parameter = firstParam?.type === "AssignmentPattern" ? firstParam.left : firstParam
      if (!parameter || !("typeAnnotation" in parameter)) return

      const propsType = parameter.typeAnnotation?.typeAnnotation
      if (!propsType) return

      const aliasName =
        propsType.type === "TSTypeReference" && propsType.typeName.type === "Identifier"
          ? propsType.typeName.name
          : undefined
      const isObjectAlias =
        aliasName &&
        context.sourceCode.ast.body.some((statement) => {
          const declaration =
            statement.type === "ExportNamedDeclaration" ? statement.declaration : statement
          return (
            declaration?.type === "TSTypeAliasDeclaration" &&
            declaration.id.name === aliasName &&
            declaration.typeAnnotation.type === "TSTypeLiteral"
          )
        })
      if (propsType.type !== "TSTypeLiteral" && !isObjectAlias) return

      context.report({
        node: propsType,
        message: "Declare component props in a separate interface.",
      })
    }

    return {
      ArrowFunctionExpression: checkComponent,
      FunctionDeclaration: checkComponent,
      FunctionExpression: checkComponent,
    }
  },
})
