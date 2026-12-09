import { defineRule } from 'vite-plus/lint/plugins'

import { normalizePath } from '../lib/path'

const TEST_FILE_RE = /\.(?:test|component|browser)\.[jt]sx?$/
const COMPONENT_TEST_RE = /\.component\.[jt]sx?$/
const UNIT_TEST_RE = /\.test\.[jt]sx?$/

export const noTestAntiPatternsRule = defineRule({
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow waitForTimeout, page.goto or @playwright/test in component tests, and test.each/it.each in unit tests',
    },
    schema: [],
  },
  createOnce: (context) => ({
    ImportDeclaration: (node) => {
      const filename = normalizePath(context.filename)
      if (!COMPONENT_TEST_RE.test(filename)) {
        return
      }
      if (node.source.value === '@playwright/test') {
        context.report({
          node: node.source,
          message:
            'Import from `@playwright/experimental-ct-react` instead of `@playwright/test` in `*.component.tsx`.',
        })
      }
    },

    CallExpression: (node) => {
      const filename = normalizePath(context.filename)
      if (!TEST_FILE_RE.test(filename)) {
        return
      }

      if (
        node.callee.type !== 'MemberExpression' ||
        node.callee.computed ||
        node.callee.property.type !== 'Identifier'
      ) {
        return
      }

      const methodName = node.callee.property.name

      if (methodName === 'waitForTimeout') {
        context.report({
          node,
          message:
            'Avoid `waitForTimeout()`; synchronize with `Promise.all` and web-first assertions instead.',
        })
        return
      }

      if (
        COMPONENT_TEST_RE.test(filename) &&
        methodName === 'goto' &&
        node.callee.object.type === 'Identifier' &&
        node.callee.object.name === 'page'
      ) {
        context.report({
          node,
          message:
            'Do not call `page.goto()` in `*.component.tsx`; use `mount()` or write a `*.browser.ts` test.',
        })
        return
      }

      if (
        UNIT_TEST_RE.test(filename) &&
        methodName === 'each' &&
        node.callee.object.type === 'Identifier' &&
        (node.callee.object.name === 'test' || node.callee.object.name === 'it')
      ) {
        context.report({
          node,
          message: 'Use `forEach` over an array of cases instead of `test.each` / `it.each`.',
        })
      }
    },
  }),
})
