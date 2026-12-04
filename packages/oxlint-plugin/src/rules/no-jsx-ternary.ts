import { defineRule } from 'vite-plus/lint/plugins'

export const noJsxTernaryRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow ternary expressions inside JSX expression containers',
    },
    schema: [],
  },
  createOnce: (context) => ({
    'JSXExpressionContainer > ConditionalExpression': (node) => {
      context.report({
        node,
        message:
          'Avoid ternary expressions in JSX. Use `condition && ...` with `!condition && ...`, or select the value before JSX.',
      })
    },
  }),
})
