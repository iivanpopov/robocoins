import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

import { normalizePath } from "../lib/path"

const PAGE_MODEL_ORDER = ["refs", "state", "queries", "mutations", "functions", "features"]

const isPageModelHookFile = (filename: string): boolean => {
  const normalized = normalizePath(filename)
  return /(?:^|\/)-?hooks\/use-[a-z0-9-]+-page\.tsx?$/.test(normalized)
}

const unwrapExpression = (expr: ESTree.Expression): ESTree.Expression => {
  if (expr.type === "TSAsExpression" || expr.type === "TSSatisfiesExpression") {
    return unwrapExpression(expr.expression)
  }
  return expr
}

const getReturnedObject = (
  fn: ESTree.ArrowFunctionExpression | ESTree.Function,
): ESTree.ObjectExpression | null => {
  if (!fn.body) {
    return null
  }
  if (fn.body.type !== "BlockStatement") {
    const unwrapped = unwrapExpression(fn.body)
    return unwrapped.type === "ObjectExpression" ? unwrapped : null
  }
  for (let i = fn.body.body.length - 1; i >= 0; i -= 1) {
    const stmt = fn.body.body[i]
    if (stmt?.type === "ReturnStatement" && stmt.argument) {
      const unwrapped = unwrapExpression(stmt.argument)
      return unwrapped.type === "ObjectExpression" ? unwrapped : null
    }
  }
  return null
}

const validatePageModelReturn = (
  obj: ESTree.ObjectExpression,
  report: (node: ESTree.Node, message: string) => void,
): void => {
  let lastOrderIndex = -1

  for (const prop of obj.properties) {
    if (prop.type !== "Property" || prop.key.type !== "Identifier") {
      report(prop, "Page model return object may only contain standard group properties.")
      continue
    }

    const groupName = prop.key.name
    const orderIndex = PAGE_MODEL_ORDER.indexOf(groupName)
    if (orderIndex === -1) {
      report(
        prop.key,
        `Invalid page model group "${groupName}". Allowed groups: ${PAGE_MODEL_ORDER.join(", ")}.`,
      )
      continue
    }

    if (orderIndex <= lastOrderIndex) {
      report(
        prop.key,
        `Page model group "${groupName}" is out of order. Expected order: ${PAGE_MODEL_ORDER.join(" -> ")}.`,
      )
    }
    lastOrderIndex = orderIndex

    if (groupName === "functions" && prop.value.type === "ObjectExpression") {
      for (const fnProp of prop.value.properties) {
        if (fnProp.type !== "Property" || fnProp.key.type !== "Identifier") {
          continue
        }
        if (!/^handle[A-Z]/.test(fnProp.key.name)) {
          report(
            fnProp.key,
            `All handlers in page model "functions" must start with "handle" (found "${fnProp.key.name}").`,
          )
        }
      }
    }
  }
}

export const pageModelContractRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce page model return group keys, order, and handle* names in functions",
    },
    schema: [],
  },
  createOnce: (context) => {
    const checkFunction = (
      name: string,
      fn: ESTree.ArrowFunctionExpression | ESTree.Function,
    ): void => {
      if (!/^use[A-Z].*Page$/.test(name)) {
        return
      }
      const returned = getReturnedObject(fn)
      if (!returned) {
        return
      }
      validatePageModelReturn(returned, (node, message) => {
        context.report({ node, message })
      })
    }

    return {
      VariableDeclarator: (node) => {
        if (!isPageModelHookFile(context.filename)) {
          return
        }
        if (node.id.type !== "Identifier" || !node.init) {
          return
        }
        if (
          node.init.type === "ArrowFunctionExpression" ||
          node.init.type === "FunctionExpression"
        ) {
          checkFunction(node.id.name, node.init)
        }
      },
      FunctionDeclaration: (node) => {
        if (!isPageModelHookFile(context.filename)) {
          return
        }
        if (!node.id) {
          return
        }
        checkFunction(node.id.name, node)
      },
    }
  },
})
