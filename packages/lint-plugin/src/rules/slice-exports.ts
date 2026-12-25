import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

import { isScreamingSnakeCase } from "../lib/naming"
import { getSrcRelativePath } from "../lib/path"

const PASCAL_CASE_RE = /^[A-Z][A-Za-z0-9]*$/
const HOOK_FILE_RE = /^use-[a-z0-9-]+\.tsx?$/
const HOOK_EXPORT_RE = /^use[A-Z]/

const getSliceContext = (
  filename: string,
  cwd?: string,
): { slice: string; fileName: string } | null => {
  const rel = getSrcRelativePath(filename, cwd)
  if (!rel) {
    return null
  }
  const parts = rel.split("/")
  if (parts.length < 2) {
    return null
  }
  const fileName = parts.at(-1) ?? ""
  const parentDir = parts.at(-2) ?? ""
  const normalizedSlice = parentDir.startsWith("-") ? parentDir.slice(1) : parentDir
  return { slice: normalizedSlice, fileName }
}

const getUnwrappedObjectExpression = (
  init: ESTree.Expression | null,
): ESTree.ObjectExpression | null => {
  if (!init) {
    return null
  }
  if (init.type === "TSAsExpression" && init.expression.type === "ObjectExpression") {
    return init.expression
  }
  return null
}

const isValibotCall = (init: ESTree.Expression | null): boolean => {
  if (init?.type !== "CallExpression") {
    return false
  }
  if (init.callee.type === "MemberExpression" && init.callee.object.type === "Identifier") {
    return init.callee.object.name === "v"
  }
  return false
}

export const sliceExportsRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce export and naming contracts for hooks, constants, enums, and schemas slices",
    },
    schema: [],
  },
  createOnce: (context) => ({
    Program: (program) => {
      const sliceCtx = getSliceContext(context.filename, context.cwd)
      if (!sliceCtx) {
        return
      }
      if (
        (sliceCtx.slice === "hooks" && /^index\.tsx?$/.test(sliceCtx.fileName)) ||
        /\.(?:test|browser)\.tsx?$/.test(sliceCtx.fileName)
      ) {
        return
      }

      if (sliceCtx.slice === "hooks") {
        if (!HOOK_FILE_RE.test(sliceCtx.fileName)) {
          context.report({
            node: program,
            message: `Hook file "${sliceCtx.fileName}" in hooks/ must be named use-*.ts(x).`,
          })
        }

        for (const stmt of program.body) {
          if (stmt.type !== "ExportNamedDeclaration" || stmt.exportKind === "type") {
            continue
          }
          if (stmt.declaration?.type === "FunctionDeclaration" && stmt.declaration.id) {
            if (!HOOK_EXPORT_RE.test(stmt.declaration.id.name)) {
              context.report({
                node: stmt.declaration.id,
                message: "Files in hooks/ may only export use* hook functions.",
              })
            }
          } else if (stmt.declaration?.type === "VariableDeclaration") {
            for (const decl of stmt.declaration.declarations) {
              if (decl.id.type !== "Identifier" || !HOOK_EXPORT_RE.test(decl.id.name)) {
                context.report({
                  node: decl,
                  message: "Files in hooks/ may only export use* hook functions.",
                })
              }
            }
          }
        }
        return
      }

      if (sliceCtx.slice === "constants") {
        for (const stmt of program.body) {
          if (
            stmt.type === "ExportNamedDeclaration" &&
            stmt.exportKind !== "type" &&
            stmt.declaration?.type === "VariableDeclaration"
          ) {
            for (const decl of stmt.declaration.declarations) {
              if (decl.id.type !== "Identifier" || isScreamingSnakeCase(decl.id.name)) {
                continue
              }
              const obj = getUnwrappedObjectExpression(decl.init)
              if (!obj || !PASCAL_CASE_RE.test(decl.id.name)) {
                context.report({
                  node: decl.id,
                  message: `Use SCREAMING_SNAKE_CASE for constants or PascalCase for as const enums instead of "${decl.id.name}".`,
                })
                continue
              }
              for (const prop of obj.properties) {
                if (prop.type !== "Property" || prop.key.type !== "Identifier") {
                  continue
                }
                if (!PASCAL_CASE_RE.test(prop.key.name)) {
                  context.report({
                    node: prop.key,
                    message: `Enum key "${prop.key.name}" must be PascalCase.`,
                  })
                }
                if (
                  prop.value.type === "Literal" &&
                  typeof prop.value.value === "string" &&
                  !PASCAL_CASE_RE.test(prop.value.value)
                ) {
                  context.report({
                    node: prop.value,
                    message: `Enum value "${prop.value.value}" must be PascalCase.`,
                  })
                }
              }
            }
          }
        }
        return
      }

      if (sliceCtx.slice === "schemas") {
        for (const stmt of program.body) {
          if (stmt.type !== "ExportNamedDeclaration" || !stmt.declaration) {
            continue
          }
          if (stmt.declaration.type === "FunctionDeclaration") {
            context.report({
              node: stmt.declaration.id ?? stmt.declaration,
              message:
                "Files in schemas/ must export static Valibot schemas and derived types, never schema factory functions.",
            })
            continue
          }
          if (stmt.declaration.type === "VariableDeclaration") {
            for (const decl of stmt.declaration.declarations) {
              if (decl.id.type !== "Identifier") {
                continue
              }
              if (
                decl.init &&
                (decl.init.type === "ArrowFunctionExpression" ||
                  decl.init.type === "FunctionExpression")
              ) {
                context.report({
                  node: decl.id,
                  message:
                    "Files in schemas/ must export static Valibot schemas and derived types, never schema factory functions.",
                })
                continue
              }
              if (
                isValibotCall(decl.init) &&
                (!PASCAL_CASE_RE.test(decl.id.name) || !decl.id.name.endsWith("Schema"))
              ) {
                context.report({
                  node: decl.id,
                  message: `Valibot schema "${decl.id.name}" must be PascalCase and end with "Schema".`,
                })
              }
            }
            continue
          }
          if (stmt.declaration.type === "TSTypeAliasDeclaration") {
            const typeExpr = stmt.declaration.typeAnnotation
            if (
              typeExpr.type === "TSTypeReference" &&
              typeExpr.typeName.type === "TSQualifiedName" &&
              typeExpr.typeName.left.type === "Identifier" &&
              typeExpr.typeName.left.name === "v" &&
              typeExpr.typeArguments?.params[0]?.type === "TSTypeQuery" &&
              typeExpr.typeArguments.params[0].exprName.type === "Identifier"
            ) {
              const helperName = typeExpr.typeName.right.name
              const schemaName = typeExpr.typeArguments.params[0].exprName.name
              if (schemaName.endsWith("Schema")) {
                const baseName = schemaName.slice(0, -6)
                const typeName = stmt.declaration.id.name
                if (helperName === "InferOutput" && typeName !== baseName) {
                  context.report({
                    node: stmt.declaration.id,
                    message: `Output type for "${schemaName}" must be named "${baseName}".`,
                  })
                }
                if (helperName === "InferInput" && typeName !== `${baseName}Input`) {
                  context.report({
                    node: stmt.declaration.id,
                    message: `Input type for "${schemaName}" must be named "${baseName}Input".`,
                  })
                }
              }
            }
          }
        }
      }
    },
  }),
})
