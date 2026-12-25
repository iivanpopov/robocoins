import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

const TUPLE_WRAPPER_TYPES = new Set(["Promise", "Readonly"])

const isConstArrayAssertion = (node: ESTree.Node | null | undefined): boolean => {
  if (node?.type !== "TSAsExpression") {
    return false
  }
  if (node.expression.type !== "ArrayExpression") {
    return false
  }
  return (
    node.typeAnnotation.type === "TSTypeReference" &&
    node.typeAnnotation.typeName.type === "Identifier" &&
    node.typeAnnotation.typeName.name === "const"
  )
}

const isTupleReturnType = (
  typeNode: ESTree.TSTypeAnnotation["typeAnnotation"] | undefined,
): boolean => {
  if (!typeNode) {
    return false
  }
  if (typeNode.type === "TSTupleType") {
    return true
  }
  if (
    typeNode.type === "TSTypeReference" &&
    typeNode.typeName.type === "Identifier" &&
    TUPLE_WRAPPER_TYPES.has(typeNode.typeName.name)
  ) {
    const firstArg = typeNode.typeArguments?.params[0]
    return firstArg?.type === "TSTupleType"
  }
  return false
}

const REPORT_MESSAGE = "Return an object instead of a tuple from functions and hooks."

export const noTupleReturnRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow returning tuples from functions and hooks",
    },
    schema: [],
  },
  createOnce: (context) => {
    const checkFunction = (node: ESTree.ArrowFunctionExpression | ESTree.Function): void => {
      if (node.returnType && isTupleReturnType(node.returnType.typeAnnotation)) {
        context.report({
          node: node.returnType,
          message: REPORT_MESSAGE,
        })
      }
      if (
        node.type === "ArrowFunctionExpression" &&
        node.parent?.type === "VariableDeclarator" &&
        isConstArrayAssertion(node.body)
      ) {
        context.report({
          node: node.body,
          message: REPORT_MESSAGE,
        })
      }
    }

    return {
      ArrowFunctionExpression: checkFunction,
      FunctionDeclaration: checkFunction,
      FunctionExpression: checkFunction,
      ReturnStatement: (node) => {
        if (node.argument && isConstArrayAssertion(node.argument)) {
          context.report({
            node: node.argument,
            message: REPORT_MESSAGE,
          })
        }
      },
    }
  },
})
