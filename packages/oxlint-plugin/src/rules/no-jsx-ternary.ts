import { defineRule } from 'vite-plus/lint/plugins'

export const noJsxTernaryRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow ternary expressions in JSX children',
    },
    schema: [],
  },
  createOnce: (context) => ({
    'JSXExpressionContainer > ConditionalExpression': (node) => {
      if (node.parent?.parent?.type === 'JSXAttribute') return

      context.report({
        node,
        message:
          'Avoid ternary expressions in JSX children. Use `condition && ...` with `!condition && ...`.',
      })
    },
  }),
})
