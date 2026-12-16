import { defineRule } from 'vite-plus/lint/plugins'

export const noCommentsRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow noise and JSX comments; allow // WHY: explanations, JSDoc blocks, and lint directives',
    },
    schema: [],
  },
  createOnce: (context) => ({
    Program: () => {
      const comments = context.sourceCode.getAllComments()
      const sourceText = context.sourceCode.text
      const isTsx = context.filename.endsWith('.tsx')

      for (const comment of comments) {
        const trimmed = comment.value.trim()
        const isInsideJsxContainer =
          isTsx &&
          comment.type === 'Block' &&
          sourceText.slice(0, comment.range[0]).trimEnd().endsWith('{') &&
          sourceText.slice(comment.range[1]).trimStart().startsWith('}')
        const isAllowedLintIgnore =
          !isInsideJsxContainer && /^(?:eslint|oxlint)-disable(?:-next-line|-line)?\b/.test(trimmed)
        const isAllowedWhy =
          !isInsideJsxContainer && comment.type === 'Line' && /^WHY:\s+\S/.test(trimmed)
        const isAllowedJsdoc =
          !isInsideJsxContainer &&
          comment.type === 'Block' &&
          comment.value.startsWith('*') &&
          !comment.value.startsWith('**') &&
          !!comment.value.slice(1).trim().length

        if (!isAllowedLintIgnore && !isAllowedWhy && !isAllowedJsdoc) {
          context.report({
            loc: comment.loc,
            message:
              'Comments are restricted. Use // WHY: <reason> for non-obvious workarounds or JSDoc (/** ... */) for public APIs.',
          })
        }
      }
    },
  }),
})
