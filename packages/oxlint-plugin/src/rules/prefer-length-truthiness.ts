import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

const isZeroLiteral = (node: ESTree.Node): boolean => node.type === 'Literal' && node.value === 0

const isLengthMember = (node: ESTree.Node): node is ESTree.MemberExpression =>
  node.type === 'MemberExpression' &&
  !node.computed &&
  node.property.type === 'Identifier' &&
  node.property.name === 'length'

const isConditionalContext = (node: ESTree.Node): boolean => {
  const parent = node.parent
  if (!parent) {
    return false
  }
  if (
    (parent.type === 'IfStatement' ||
      parent.type === 'WhileStatement' ||
      parent.type === 'DoWhileStatement' ||
      parent.type === 'ForStatement' ||
      parent.type === 'ConditionalExpression') &&
    parent.test === node
  ) {
    return true
  }
  if (parent.type === 'UnaryExpression' && parent.operator === '!') {
    return true
  }
  if (
    parent.type === 'LogicalExpression' &&
    (parent.operator === '&&' || parent.operator === '||')
  ) {
    return true
  }
  return false
}

const LENGTH_ZERO_OPERATORS = new Set(['===', '!==', '==', '!=', '>', '<', '>=', '<='])

export const preferLengthTruthinessRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Use !items.length or items.length instead of comparing .length to 0',
    },
    fixable: 'code',
    schema: [],
  },
  createOnce: (context) => ({
    BinaryExpression: (node) => {
      if (!LENGTH_ZERO_OPERATORS.has(node.operator)) {
        return
      }
      if (!isConditionalContext(node)) {
        return
      }

      const isLeftLength = isLengthMember(node.left) && isZeroLiteral(node.right)
      const isRightLength = isZeroLiteral(node.left) && isLengthMember(node.right)

      if (!isLeftLength && !isRightLength) {
        return
      }

      const lengthNode = isLeftLength ? node.left : node.right
      const lengthText = context.sourceCode.getText(lengthNode)

      const getFixText = (): string | null => {
        if (node.operator === '===' || node.operator === '==') {
          return `!${lengthText}`
        }
        if (node.operator === '!==' || node.operator === '!=') {
          return lengthText
        }
        if (isLeftLength && node.operator === '>') {
          return lengthText
        }
        if (isRightLength && node.operator === '<') {
          return lengthText
        }
        return null
      }

      const fixText = getFixText()

      context.report({
        node,
        message: 'Use `!items.length` or `items.length` instead of comparing `.length` to 0.',
        fix: fixText ? (fixer) => fixer.replaceText(node, fixText) : undefined,
      })
    },
  }),
})
