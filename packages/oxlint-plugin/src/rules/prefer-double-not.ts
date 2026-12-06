import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

const SIMPLE_EXPRESSION_TYPES = new Set([
  'Identifier',
  'MemberExpression',
  'ChainExpression',
  'CallExpression',
  'Literal',
  'UnaryExpression',
  'ArrayExpression',
  'ObjectExpression',
  'TemplateLiteral',
])

export const preferDoubleNotRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Prefer `!!value` over `Boolean(value)` for boolean coercion',
    },
    fixable: 'code',
    schema: [],
  },
  createOnce: (context) => ({
    CallExpression: (node) => {
      if (node.callee.type !== 'Identifier' || node.callee.name !== 'Boolean') return
      if (node.arguments.length !== 1) return
      const argument = node.arguments[0]
      if (!argument || argument.type === 'SpreadElement') return

      const argText = context.sourceCode.getText(argument as ESTree.Expression)
      const replacement = SIMPLE_EXPRESSION_TYPES.has(argument.type)
        ? `!!${argText}`
        : `!!(${argText})`

      context.report({
        node,
        message: 'Use `!!value` instead of `Boolean(value)`.',
        fix: (fixer) => fixer.replaceText(node, replacement),
      })
    },
  }),
})
