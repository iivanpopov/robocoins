import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

const HOOK_NAME_RE = /^use[A-Z]/
const MUTATION_CALLBACKS = new Set(['onSuccess', 'onError', 'onSettled'])

const getCalleeName = (callee: ESTree.Expression | ESTree.Super): string | null => {
  if (callee.type === 'Identifier') {
    return callee.name
  }
  if (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.property.type === 'Identifier'
  ) {
    return callee.property.name
  }
  return null
}

const getPropertyName = (prop: ESTree.ObjectProperty | ESTree.SpreadElement): string | null => {
  if (prop.type !== 'Property' || prop.computed || prop.key.type !== 'Identifier') {
    return null
  }
  return prop.key.name
}

const hasOnMutateProperty = (obj: ESTree.ObjectExpression): boolean =>
  obj.properties.some((prop) => getPropertyName(prop) === 'onMutate')

const findProperty = (obj: ESTree.ObjectExpression, name: string): ESTree.ObjectProperty | null => {
  for (const prop of obj.properties) {
    if (prop.type === 'Property' && !prop.computed && prop.key.type === 'Identifier') {
      if (prop.key.name === name) {
        return prop
      }
    }
  }
  return null
}

const reportForbiddenCallbacks = (
  obj: ESTree.ObjectExpression,
  report: (node: ESTree.Node, name: string) => void,
): void => {
  if (hasOnMutateProperty(obj)) {
    return
  }

  for (const prop of obj.properties) {
    const name = getPropertyName(prop)
    if (name && MUTATION_CALLBACKS.has(name)) {
      report(prop, name)
    }
  }
}

export const preferMutateAsyncRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Enforce mutateAsync with try/catch instead of mutate() and mutation lifecycle callbacks',
    },
    schema: [],
  },
  createOnce: (context) => ({
    CallExpression: (node) => {
      if (
        node.callee.type === 'MemberExpression' &&
        !node.callee.computed &&
        node.callee.property.type === 'Identifier'
      ) {
        if (node.callee.property.name === 'mutate') {
          context.report({
            node,
            message:
              'Use `mutateAsync(...)` inside an async handler with `try/catch` instead of `mutate(...)`.',
          })
          return
        }

        if (node.callee.property.name === 'mutateAsync') {
          const optionsArg = node.arguments[1]
          if (optionsArg && optionsArg.type === 'ObjectExpression') {
            reportForbiddenCallbacks(optionsArg, (propNode, name) => {
              context.report({
                node: propNode,
                message: `Do not pass \`${name}\` to \`mutateAsync\`; handle the result and errors in the async handler with \`try/catch\`.`,
              })
            })
          }
          return
        }
      }

      const calleeName = getCalleeName(node.callee)
      if (!calleeName || !HOOK_NAME_RE.test(calleeName)) {
        return
      }

      const firstArg = node.arguments[0]
      if (!firstArg || firstArg.type !== 'ObjectExpression') {
        return
      }

      const mutationOptions =
        calleeName === 'useMutation'
          ? firstArg
          : (() => {
              const mutationProp = findProperty(firstArg, 'mutation')
              if (mutationProp && mutationProp.value.type === 'ObjectExpression') {
                return mutationProp.value
              }
              return null
            })()

      if (!mutationOptions) {
        return
      }

      reportForbiddenCallbacks(mutationOptions, (propNode, name) => {
        context.report({
          node: propNode,
          message: `Do not use \`${name}\` in mutation hook options; await \`mutateAsync(...)\` in the handler with \`try/catch\` instead (exceptions: centralized caches and optimistic updates with \`onMutate\`).`,
        })
      })
    },
  }),
})
