import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

const isStylesMember = (node: ESTree.Expression | ESTree.SpreadElement): boolean => {
  if (node.type !== "MemberExpression") return false
  return node.object.type === "Identifier" && node.object.name === "styles"
}

const containsStylesMember = (node: ESTree.Node | null | undefined): boolean => {
  if (!node) return false
  if (node.type === "MemberExpression") {
    return node.object.type === "Identifier" && node.object.name === "styles"
  }
  if (node.type === "LogicalExpression") {
    return containsStylesMember(node.left) || containsStylesMember(node.right)
  }
  if (node.type === "ConditionalExpression") {
    return containsStylesMember(node.consequent) || containsStylesMember(node.alternate)
  }
  return false
}

export const noClassModifiersRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow conditional or computed styles.* modifier classes in cn(); use data-* attributes instead",
    },
    schema: [],
  },
  createOnce: (context) => ({
    CallExpression: (node) => {
      if (node.callee.type !== "Identifier" || node.callee.name !== "cn") return

      for (const arg of node.arguments) {
        if (arg.type === "SpreadElement") continue

        if (isStylesMember(arg) && arg.type === "MemberExpression" && arg.computed) {
          context.report({
            node: arg,
            message:
              "Avoid dynamic `styles[...]` modifier classes; express variants with `data-*` attributes.",
          })
          continue
        }

        if (
          (arg.type === "LogicalExpression" || arg.type === "ConditionalExpression") &&
          containsStylesMember(arg)
        ) {
          context.report({
            node: arg,
            message:
              "Avoid conditional `styles.*` modifier classes in `cn()`; express states with `data-*` attributes.",
          })
        }
      }
    },
  }),
})
