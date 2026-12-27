import { defineRule } from "@oxlint/plugins"

export const noCommentsRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Allow only // WHY: explanations and lint directives outside JSX",
    },
    schema: [],
  },
  createOnce: (context) => ({
    Program: () => {
      const comments = context.sourceCode.getAllComments()
      const sourceText = context.sourceCode.text
      const isTsx = context.filename.endsWith(".tsx")

      for (const comment of comments) {
        const trimmed = comment.value.trim()
        const isInsideJsxContainer =
          isTsx &&
          comment.type === "Block" &&
          sourceText.slice(0, comment.range[0]).trimEnd().endsWith("{") &&
          sourceText.slice(comment.range[1]).trimStart().startsWith("}")
        const isAllowedLintIgnore =
          !isInsideJsxContainer && /^(?:eslint|oxlint)-disable(?:-next-line|-line)?\b/.test(trimmed)
        const isAllowedWhy =
          !isInsideJsxContainer && comment.type === "Line" && /^WHY:\s+\S/.test(trimmed)

        if (!isAllowedLintIgnore && !isAllowedWhy) {
          context.report({
            loc: comment.loc,
            message:
              "JSDoc and JSX comments are forbidden. Reserve // WHY: <reason> for non-obvious browser or backend workarounds.",
          })
        }
      }
    },
  }),
})
