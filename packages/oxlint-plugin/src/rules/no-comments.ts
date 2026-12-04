import { defineRule } from 'vite-plus/lint/plugins'

export const noCommentsRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow comments except // @unocss-include at line 1 of non-.tsx files',
    },
    schema: [],
  },
  createOnce: (context) => ({
    Program: () => {
      const comments = context.sourceCode.getAllComments()
      const isTsx = context.filename.endsWith('.tsx')

      for (const comment of comments) {
        const trimmed = comment.value.trim()
        const isAllowedUnocss =
          !isTsx &&
          comment.type === 'Line' &&
          comment.loc.start.line === 1 &&
          trimmed === '@unocss-include'
        const isAllowedLintIgnore = /^(?:eslint|oxlint)-disable(?:-next-line|-line)?\b/.test(
          trimmed,
        )

        if (!isAllowedUnocss && !isAllowedLintIgnore) {
          context.report({
            loc: comment.loc,
            message:
              'Comments are not allowed. Only // @unocss-include on line 1 of non-.tsx files is permitted.',
          })
        }
      }
    },
  }),
})
