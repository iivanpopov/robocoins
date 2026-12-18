import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

const VALIBOT_INFER_TYPES = new Set(['InferOutput', 'InferInput'])

type ProgramStatement = ESTree.Program['body'][number]

const unwrapExport = (stmt: ProgramStatement): ESTree.Node => {
  if (stmt.type === 'ExportNamedDeclaration' && stmt.declaration) {
    return stmt.declaration
  }
  return stmt
}

const getDerivedSchemaTarget = (
  stmt: ProgramStatement,
  valibotNamespaces: ReadonlySet<string>,
  valibotInferTypeNames: ReadonlySet<string>,
): { node: ESTree.TSTypeAliasDeclaration; typeName: string; schemaName: string } | null => {
  const declaration = unwrapExport(stmt)
  if (declaration.type !== 'TSTypeAliasDeclaration') {
    return null
  }

  const annotation = declaration.typeAnnotation
  if (annotation.type !== 'TSTypeReference') {
    return null
  }

  let isValibotInfer = false
  if (
    annotation.typeName.type === 'TSQualifiedName' &&
    annotation.typeName.left.type === 'Identifier' &&
    valibotNamespaces.has(annotation.typeName.left.name) &&
    VALIBOT_INFER_TYPES.has(annotation.typeName.right.name)
  ) {
    isValibotInfer = true
  } else if (
    annotation.typeName.type === 'Identifier' &&
    valibotInferTypeNames.has(annotation.typeName.name)
  ) {
    isValibotInfer = true
  }

  if (!isValibotInfer) {
    return null
  }

  const firstTypeArg = annotation.typeArguments?.params[0]
  if (firstTypeArg?.type !== 'TSTypeQuery' || firstTypeArg.exprName.type !== 'Identifier') {
    return null
  }

  return {
    node: declaration,
    typeName: declaration.id.name,
    schemaName: firstTypeArg.exprName.name,
  }
}

export const schemaTypePlacementRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require Valibot derived types (InferOutput/InferInput) to be declared immediately after their schema',
    },
    schema: [],
  },
  createOnce: (context) => {
    return {
      Program: (program) => {
        const valibotNamespaces = new Set<string>()
        const valibotInferTypeNames = new Set<string>()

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
              if (VALIBOT_INFER_TYPES.has(importedName)) {
                valibotInferTypeNames.add(spec.local.name)
              }
            }
          }
        }

        if (!valibotNamespaces.size && !valibotInferTypeNames.size) {
          return
        }

        const declarationIndexByName = new Map<string, number>()
        const derivedByIndex = new Map<
          number,
          { node: ESTree.TSTypeAliasDeclaration; typeName: string; schemaName: string }
        >()

        program.body.forEach((stmt, index) => {
          const declaration = unwrapExport(stmt)
          if (declaration.type === 'VariableDeclaration') {
            for (const declarator of declaration.declarations) {
              if (declarator.id.type === 'Identifier') {
                declarationIndexByName.set(declarator.id.name, index)
              }
            }
            return
          }

          const derived = getDerivedSchemaTarget(stmt, valibotNamespaces, valibotInferTypeNames)
          if (derived) {
            derivedByIndex.set(index, derived)
          }
        })

        for (const [typeIndex, derived] of derivedByIndex.entries()) {
          const schemaIndex = declarationIndexByName.get(derived.schemaName)
          if (schemaIndex === undefined) {
            continue
          }

          if (typeIndex < schemaIndex) {
            context.report({
              node: derived.node,
              message: `Declare derived type \`${derived.typeName}\` immediately after \`${derived.schemaName}\`, not before it.`,
            })
            continue
          }

          let isImmediatelyAfterSchema = true
          for (let index = schemaIndex + 1; index < typeIndex; index++) {
            const between = derivedByIndex.get(index)
            if (!between || between.schemaName !== derived.schemaName) {
              isImmediatelyAfterSchema = false
              break
            }
          }

          if (!isImmediatelyAfterSchema) {
            context.report({
              node: derived.node,
              message: `Declare derived type \`${derived.typeName}\` immediately after \`${derived.schemaName}\`, not grouped separately.`,
            })
          }
        }
      },
    }
  },
})
