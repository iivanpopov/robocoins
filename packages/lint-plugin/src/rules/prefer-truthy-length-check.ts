import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

const isLengthMember = (node: ESTree.Expression): boolean => {
  const target = node.type === "ChainExpression" ? node.expression : node
  if (target.type !== "MemberExpression") return false
  return target.computed
    ? target.property.type === "Literal" && target.property.value === "length"
    : target.property.type === "Identifier" && target.property.name === "length"
}

const unwrapLength = (node: ESTree.Expression): ESTree.Expression | null => {
  if (isLengthMember(node)) return node
  if (
    node.type === "LogicalExpression" &&
    node.operator === "??" &&
    isLengthMember(node.left) &&
    node.right.type === "Literal" &&
    node.right.value === 0
  ) {
    return node.left
  }
  return null
}

const isPlainCondition = (node: ESTree.Node): boolean => {
  let current: ESTree.Node = node
  while (current.parent) {
    const parent = current.parent
    if (
      (parent.type === "IfStatement" ||
        parent.type === "WhileStatement" ||
        parent.type === "DoWhileStatement" ||
        parent.type === "ForStatement" ||
        parent.type === "ConditionalExpression") &&
      parent.test === current
    ) {
      return true
    }
    if (parent.type === "LogicalExpression" && parent.operator !== "??") {
      current = parent
      continue
    }
    return false
  }
  return false
}

const classifyLengthComparison = (
  node: ESTree.BinaryExpression,
): { lengthNode: ESTree.Expression; isEmptyCheck: boolean } | null => {
  const leftLength = unwrapLength(node.left)
  const rightLength = unwrapLength(node.right)

  if (leftLength && node.right.type === "Literal" && typeof node.right.value === "number") {
    const value = node.right.value
    if (
      (value === 0 &&
        (node.operator === "===" || node.operator === "==" || node.operator === "<=")) ||
      (value === 1 && node.operator === "<")
    ) {
      return { lengthNode: leftLength, isEmptyCheck: true }
    }
    if (
      (value === 0 &&
        (node.operator === "!==" || node.operator === "!=" || node.operator === ">")) ||
      (value === 1 && node.operator === ">=")
    ) {
      return { lengthNode: leftLength, isEmptyCheck: false }
    }
  }

  if (rightLength && node.left.type === "Literal" && typeof node.left.value === "number") {
    const value = node.left.value
    if (
      (value === 0 &&
        (node.operator === "===" || node.operator === "==" || node.operator === ">=")) ||
      (value === 1 && node.operator === ">")
    ) {
      return { lengthNode: rightLength, isEmptyCheck: true }
    }
    if (
      (value === 0 &&
        (node.operator === "!==" || node.operator === "!=" || node.operator === "<")) ||
      (value === 1 && node.operator === "<=")
    ) {
      return { lengthNode: rightLength, isEmptyCheck: false }
    }
  }

  return null
}

export const preferTruthyLengthCheckRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Use truthy/falsy length checks (!items.length / items.length / !!items.length)",
    },
    fixable: "code",
    schema: [],
  },
  createOnce: (context) => ({
    BinaryExpression: (node) => {
      const match = classifyLengthComparison(node)
      if (!match) return

      const lengthText = context.sourceCode.getText(match.lengthNode)
      let replacement: string
      if (match.isEmptyCheck) {
        replacement = `!${lengthText}`
      } else if (isPlainCondition(node)) {
        replacement = lengthText
      } else {
        replacement = `!!${lengthText}`
      }

      context.report({
        node,
        message:
          "Use `!items.length` or `items.length` (`!!items.length` in JSX/booleans) instead of explicit length comparison.",
        fix: (fixer) => fixer.replaceText(node, replacement),
      })
    },
  }),
})
