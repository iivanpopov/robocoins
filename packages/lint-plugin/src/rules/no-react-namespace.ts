import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

export const noReactNamespaceRule = defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Require named imports for React values, JSX components, and types" },
    schema: [],
  },
  createOnce: (context) => {
    const report = (node: ESTree.Node) => {
      context.report({
        node,
        message: 'Use named imports from "react" instead of the React namespace.',
      })
    }

    return {
      ImportDeclaration: (node) => {
        if (node.source.value !== "react") return
        for (const specifier of node.specifiers) {
          if (
            specifier.type !== "ImportSpecifier" ||
            (specifier.imported.type === "Identifier" && specifier.imported.name === "default")
          ) {
            report(specifier)
          }
        }
      },
      MemberExpression: (node) => {
        if (node.object.type === "Identifier" && node.object.name === "React") report(node)
      },
      JSXMemberExpression: (node) => {
        if (node.parent.type === "JSXClosingElement") return
        if (node.object.type === "JSXIdentifier" && node.object.name === "React") report(node)
      },
      TSQualifiedName: (node) => {
        if (node.left.type === "Identifier" && node.left.name === "React") report(node)
      },
    }
  },
})
