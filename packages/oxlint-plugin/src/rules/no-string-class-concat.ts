import { defineRule } from 'vite-plus/lint/plugins'

export const noStringClassConcatRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow template literals with expressions or + concatenation in className',
    },
    schema: [],
  },
  createOnce: (context) => ({
    JSXAttribute: (node) => {
      if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'className') {
        return
      }
      if (!node.value || node.value.type !== 'JSXExpressionContainer') {
        return
      }

      const expression = node.value.expression

      if (expression.type === 'TemplateLiteral' && expression.expressions.length > 0) {
        context.report({
          node: expression,
          message: 'Use `cn(...)` instead of template literal interpolation in `className`.',
        })
        return
      }

      if (expression.type === 'BinaryExpression' && expression.operator === '+') {
        context.report({
          node: expression,
          message: 'Use `cn(...)` instead of string concatenation in `className`.',
        })
      }
    },
  }),
})
