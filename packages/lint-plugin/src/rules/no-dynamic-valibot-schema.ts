import { defineRule, type ESTree } from '@oxlint/plugins'

const VALIBOT_RUNTIME_HELPERS = new Set([
  'assert',
  'config',
  'deleteGlobalConfig',
  'deleteGlobalMessage',
  'deleteSchemaMessage',
  'deleteSpecificMessage',
  'flatten',
  'getDefault',
  'getDefaults',
  'getDescription',
  'getDotPath',
  'getFallback',
  'getFallbacks',
  'getGlobalConfig',
  'getGlobalMessage',
  'getMetadata',
  'getSchemaMessage',
  'getSpecificMessage',
  'getTitle',
  'is',
  'parse',
  'parseAsync',
  'parser',
  'safeParse',
  'safeParseAsync',
  'safeParser',
  'setGlobalConfig',
  'setGlobalMessage',
  'setSchemaMessage',
  'setSpecificMessage',
  'summarize',
])

const isFunctionNode = (node: ESTree.Node): boolean => {
  return (
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression' ||
    node.type === 'ArrowFunctionExpression'
  )
}

const isTranslateCall = (node: ESTree.CallExpression): boolean => {
  if (node.callee.type === 'Identifier' && node.callee.name === 't') {
    return true
  }
  return (
    node.callee.type === 'MemberExpression' &&
    !node.callee.computed &&
    node.callee.object.type === 'Identifier' &&
    node.callee.object.name === 't' &&
    node.callee.property.type === 'Identifier' &&
    node.callee.property.name === 'unsafe'
  )
}

const findProperty = (
  obj: ESTree.ObjectExpression,
  name: string,
): ESTree.ObjectProperty | ESTree.ObjectMethodProperty | null => {
  for (const prop of obj.properties) {
    if (prop.type === 'Property' && !prop.computed && prop.key.type === 'Identifier') {
      if (prop.key.name === name) {
        return prop
      }
    }
  }
  return null
}

export const noDynamicValibotSchemaRule = defineRule({
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow Valibot schema factories, schemas inside functions/hooks, and translated t() error messages inside schemas',
    },
    schema: [],
  },
  createOnce: (context) => {
    let valibotNamespaces = new Set<string>()
    let valibotNamedBuilders = new Set<string>()

    const isValibotBuilderCall = (node: ESTree.CallExpression): boolean => {
      if (
        node.callee.type === 'MemberExpression' &&
        !node.callee.computed &&
        node.callee.object.type === 'Identifier' &&
        node.callee.property.type === 'Identifier'
      ) {
        return (
          valibotNamespaces.has(node.callee.object.name) &&
          !VALIBOT_RUNTIME_HELPERS.has(node.callee.property.name)
        )
      }
      if (node.callee.type === 'Identifier') {
        return valibotNamedBuilders.has(node.callee.name)
      }
      return false
    }

    const hasAncestorFunction = (node: ESTree.Node): boolean => {
      let current = node.parent
      while (current) {
        if (isFunctionNode(current)) {
          return true
        }
        current = current.parent
      }
      return false
    }

    const hasAncestorValibotBuilder = (node: ESTree.Node): boolean => {
      let current = node.parent
      while (current) {
        if (current.type === 'CallExpression' && isValibotBuilderCall(current)) {
          return true
        }
        current = current.parent
      }
      return false
    }

    return {
      Program: (program) => {
        valibotNamespaces = new Set<string>()
        valibotNamedBuilders = new Set<string>()

        for (const stmt of program.body) {
          if (stmt.type !== 'ImportDeclaration' || stmt.source.value !== 'valibot') {
            continue
          }
          for (const spec of stmt.specifiers) {
            if (spec.type === 'ImportNamespaceSpecifier') {
              valibotNamespaces.add(spec.local.name)
            } else if (spec.type === 'ImportSpecifier') {
              const importedName =
                spec.imported.type === 'Identifier' ? spec.imported.name : spec.imported.value
              if (!VALIBOT_RUNTIME_HELPERS.has(importedName)) {
                valibotNamedBuilders.add(spec.local.name)
              }
            }
          }
        }
      },
      CallExpression: (node) => {
        if (node.callee.type === 'Identifier' && node.callee.name === 'useForm') {
          const firstArg = node.arguments[0]
          if (firstArg && firstArg.type === 'ObjectExpression') {
            const schemaProp = findProperty(firstArg, 'schema')
            if (schemaProp && schemaProp.value.type === 'CallExpression') {
              context.report({
                node: schemaProp.value,
                message:
                  'Pass a static module-level Valibot schema to `useForm`, never a schema factory call or inline schema.',
              })
            }
          }
          return
        }

        if (!valibotNamespaces.size && !valibotNamedBuilders.size) {
          return
        }

        if (isTranslateCall(node) && hasAncestorValibotBuilder(node)) {
          context.report({
            node,
            message:
              'Use a translation key string in Valibot error messages instead of calling `t(...)`.',
          })
          return
        }

        if (
          isValibotBuilderCall(node) &&
          hasAncestorFunction(node) &&
          !hasAncestorValibotBuilder(node)
        ) {
          context.report({
            node,
            message:
              'Define Valibot schemas as static top-level module declarations, never inside functions, hooks, or schema factories.',
          })
        }
      },
    }
  },
})
