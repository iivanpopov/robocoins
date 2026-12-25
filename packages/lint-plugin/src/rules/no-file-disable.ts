import { defineRule } from "@oxlint/plugins"

const DISALLOWED_DISABLE_PATTERN = /^(?:oxlint|eslint)-(?:disable(?!-next-line\b)|enable)\b/

export const noFileDisableRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow file-level, block, and same-line oxlint/eslint disable/enable directives; allow only disable-next-line",
    },
    schema: [],
  },
  createOnce: (context) => ({
    Program: () => {
      const comments = context.sourceCode.getAllComments()

      for (const comment of comments) {
        const trimmed = comment.value.trim()
        if (!DISALLOWED_DISABLE_PATTERN.test(trimmed)) continue

        context.report({
          loc: comment.loc,
          message:
            "Only oxlint-disable-next-line / eslint-disable-next-line directives are allowed. Use a next-line directive or a config override instead.",
        })
      }
    },
  }),
})
