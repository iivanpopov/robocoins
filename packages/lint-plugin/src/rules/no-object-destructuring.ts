import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

const MODEL_GROUPS = new Set(["refs", "state", "queries", "mutations", "functions", "features"])
const HOOK_NAME_RE = /^use[A-Z]/

const isHookCall = (init: ESTree.Expression | null): boolean => {
  if (init?.type !== "CallExpression") {
    return false
  }
  if (init.callee.type === "Identifier") {
    return HOOK_NAME_RE.test(init.callee.name)
  }
  if (
    init.callee.type === "MemberExpression" &&
    !init.callee.computed &&
    init.callee.property.type === "Identifier"
  ) {
    return HOOK_NAME_RE.test(init.callee.property.name)
  }
  return false
}

const isAllowedModelHookPattern = (pattern: ESTree.ObjectPattern): boolean => {
  for (const prop of pattern.properties) {
    if (prop.type !== "Property") {
      return false
    }
    if (prop.key.type !== "Identifier" || !MODEL_GROUPS.has(prop.key.name)) {
      return false
    }
    if (prop.value.type !== "Identifier") {
      return false
    }
  }
  return true
}

export const noObjectDestructuringRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow destructuring object-valued hook results except top-level model hook groups",
    },
    schema: [],
  },
  createOnce: (context) => ({
    ObjectPattern: (node) => {
      const parent = node.parent
      if (parent?.type !== "VariableDeclarator" || parent.id !== node) {
        return
      }
      if (!isHookCall(parent.init)) {
        return
      }
      if (isAllowedModelHookPattern(node)) {
        return
      }
      context.report({
        node,
        message:
          "Do not destructure object-valued hook results; access properties directly (e.g. `query.data`, `mutation.isPending`). Destructuring is allowed only for top-level model hook groups (`refs`, `state`, `queries`, `mutations`, `functions`, `features`).",
      })
    },
  }),
})
