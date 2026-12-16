import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

import { getCalleeName, isScreamingSnakeCase } from '../lib/naming'
import { isUiPrimitiveFile } from '../lib/path'

const BOOLEAN_PREFIX_RE = /^(is|has|can|should)[A-Z]/
const CALLBACK_PROP_RE = /^on[A-Z]/
const HANDLER_NAME_RE = /^handle[A-Z]/

const isBooleanTypedNode = (typeAnnotation: ESTree.TSTypeAnnotation | null | undefined): boolean =>
  typeAnnotation?.typeAnnotation.type === 'TSBooleanKeyword'

const isBooleanInit = (init: ESTree.Expression | null | undefined): boolean => {
  if (!init) {
    return false
  }
  if (init.type === 'Literal' && typeof init.value === 'boolean') {
    return true
  }
  if (
    init.type === 'CallExpression' &&
    init.callee.type === 'Identifier' &&
    init.callee.name === 'useState' &&
    init.arguments.length
  ) {
    const firstArg = init.arguments[0]
    return (
      firstArg !== undefined && firstArg.type === 'Literal' && typeof firstArg.value === 'boolean'
    )
  }
  return false
}

const isPropsOrOptionsType = (node: ESTree.Node): boolean => {
  let current: ESTree.Node | null = node.parent
  while (current) {
    if (
      (current.type === 'TSInterfaceDeclaration' || current.type === 'TSTypeAliasDeclaration') &&
      current.id.type === 'Identifier'
    ) {
      return /(?:Props|Options)$/.test(current.id.name)
    }
    current = current.parent
  }
  return false
}

const checkFunctionParams = (
  params: ESTree.ParamPattern[],
  isUiFile: boolean,
  report: (node: ESTree.Node, message: string) => void,
): void => {
  if (isUiFile) {
    return
  }
  for (const param of params) {
    if (param.type === 'Identifier' && isBooleanTypedNode(param.typeAnnotation)) {
      if (!BOOLEAN_PREFIX_RE.test(param.name)) {
        report(param, `Boolean parameter "${param.name}" should use an is/has/can/should prefix.`)
      }
    }
  }
}

export const namingConventionsRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Enforce on* callbacks, handle* JSX handlers, *Ref variables for useRef, and is/has/can/should boolean names',
    },
    schema: [],
  },
  createOnce: (context) => ({
    TSPropertySignature: (node) => {
      if (node.key.type !== 'Identifier') {
        return
      }
      const propName = node.key.name
      const typeNode = node.typeAnnotation?.typeAnnotation

      if (typeNode?.type === 'TSFunctionType' && isPropsOrOptionsType(node)) {
        if (!CALLBACK_PROP_RE.test(propName)) {
          context.report({
            node: node.key,
            message: `Callback property "${propName}" in Props/Options must start with "on".`,
          })
        }
        return
      }

      if (
        isBooleanTypedNode(node.typeAnnotation) &&
        !isUiPrimitiveFile(context.filename, context.cwd) &&
        !BOOLEAN_PREFIX_RE.test(propName)
      ) {
        context.report({
          node: node.key,
          message: `Boolean property "${propName}" should use an is/has/can/should prefix.`,
        })
      }
    },

    JSXAttribute: (node) => {
      if (node.name.type !== 'JSXIdentifier' || !CALLBACK_PROP_RE.test(node.name.name)) {
        return
      }
      if (!node.value || node.value.type !== 'JSXExpressionContainer') {
        return
      }
      const expr = node.value.expression
      if (expr.type !== 'Identifier') {
        return
      }
      if (!HANDLER_NAME_RE.test(expr.name) && !CALLBACK_PROP_RE.test(expr.name)) {
        context.report({
          node: expr,
          message: `Event handler "${expr.name}" passed to "${node.name.name}" should start with "handle".`,
        })
      }
    },

    VariableDeclarator: (node) => {
      if (node.id.type !== 'Identifier') {
        return
      }
      if (
        node.init?.type === 'CallExpression' &&
        getCalleeName(node.init.callee) === 'useRef' &&
        !node.id.name.endsWith('Ref')
      ) {
        context.report({
          node: node.id,
          message: `Variable "${node.id.name}" initialized by useRef() must end with "Ref".`,
        })
      }
      const declaration = node.parent
      const statement = declaration?.parent
      if (
        declaration?.type === 'VariableDeclaration' &&
        declaration.kind === 'const' &&
        (statement?.type === 'Program' ||
          (statement?.type === 'ExportNamedDeclaration' && statement.parent?.type === 'Program')) &&
        isScreamingSnakeCase(node.id.name)
      ) {
        return
      }
      if (isBooleanTypedNode(node.id.typeAnnotation) || isBooleanInit(node.init)) {
        if (!BOOLEAN_PREFIX_RE.test(node.id.name)) {
          context.report({
            node: node.id,
            message: `Boolean variable "${node.id.name}" should use an is/has/can/should prefix.`,
          })
        }
      }
    },

    ArrowFunctionExpression: (node) => {
      checkFunctionParams(
        node.params,
        isUiPrimitiveFile(context.filename, context.cwd),
        (target, message) => {
          context.report({ node: target, message })
        },
      )
    },

    FunctionDeclaration: (node) => {
      checkFunctionParams(
        node.params,
        isUiPrimitiveFile(context.filename, context.cwd),
        (target, message) => {
          context.report({ node: target, message })
        },
      )
    },
  }),
})
