import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

const PAGE_MODEL_GROUPS = new Set([
  'refs',
  'state',
  'queries',
  'mutations',
  'functions',
  'features',
])

const isPageModelCall = (init: ESTree.Expression | null): boolean => {
  if (!init || init.type !== 'CallExpression') {
    return false
  }
  return init.callee.type === 'Identifier' && /^use[A-Z].*Page$/.test(init.callee.name)
}

const isAllowedPageModelPattern = (pattern: ESTree.ObjectPattern): boolean => {
  const parent = pattern.parent
  if (!parent || parent.type !== 'VariableDeclarator' || parent.id !== pattern) {
    return false
  }
  if (!isPageModelCall(parent.init)) {
    return false
  }
  for (const prop of pattern.properties) {
    if (prop.type !== 'Property') {
      return false
    }
    if (prop.key.type !== 'Identifier' || !PAGE_MODEL_GROUPS.has(prop.key.name)) {
      return false
    }
    if (prop.value.type !== 'Identifier') {
      return false
    }
  }
  return true
}

export const noObjectDestructuringRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow object destructuring except top-level groups of use*Page() results',
    },
    schema: [],
  },
  createOnce: (context) => ({
    ObjectPattern: (node) => {
      if (isAllowedPageModelPattern(node)) {
        return
      }
      context.report({
        node,
        message:
          'Avoid object destructuring. Access properties directly; only top-level groups of `use*Page()` may be destructured.',
      })
    },
  }),
})
