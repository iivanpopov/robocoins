import type { ESTree } from "@oxlint/plugins"
import { defineRule } from "@oxlint/plugins"

import { getSrcRelativePath } from "../lib/path"

const isComponentFile = (filename: string, cwd?: string): boolean => {
  const rel = getSrcRelativePath(filename, cwd)
  if (!rel || !rel.endsWith(".tsx")) {
    return false
  }
  const segments = rel.split("/")
  const fileName = segments.at(-1) ?? ""
  if (fileName === "index.tsx" || /\.(?:test|browser)\.tsx$/.test(fileName)) {
    return false
  }
  return segments.some((segment) => segment === "components" || segment === "-components")
}

const isPascalCase = (name: string): boolean => /^[A-Z][A-Za-z0-9]*$/.test(name)

const isComponentOrCompoundInit = (init: ESTree.Expression | null): boolean => {
  if (!init) {
    return false
  }
  if (init.type === "ArrowFunctionExpression" || init.type === "FunctionExpression") {
    return true
  }
  if (init.type === "ObjectExpression") {
    return true
  }
  if (init.type === "CallExpression") {
    return true
  }
  return false
}

export const oneComponentPerFileRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Allow only one exported React component or compound object per component file",
    },
    schema: [],
  },
  createOnce: (context) => ({
    Program: (program) => {
      if (!isComponentFile(context.filename, context.cwd)) {
        return
      }

      let exportedComponents = 0

      for (const stmt of program.body) {
        if (stmt.type === "ExportDefaultDeclaration") {
          exportedComponents += 1
          if (exportedComponents > 1) {
            context.report({
              node: stmt,
              message: "Only one component or compound component may be exported per file.",
            })
          }
          continue
        }

        if (stmt.type !== "ExportNamedDeclaration") {
          continue
        }

        if (stmt.exportKind === "type") {
          continue
        }

        if (!stmt.declaration) {
          for (const specifier of stmt.specifiers) {
            if (specifier.exportKind === "type") {
              continue
            }
            const exportedName =
              specifier.exported.type === "Identifier" ? specifier.exported.name : ""
            if (!isPascalCase(exportedName)) {
              context.report({
                node: specifier,
                message: "Do not export non-component values from component files.",
              })
              continue
            }
            exportedComponents += 1
            if (exportedComponents > 1) {
              context.report({
                node: specifier,
                message: "Only one component or compound component may be exported per file.",
              })
            }
          }
          continue
        }

        if (
          stmt.declaration.type === "TSTypeAliasDeclaration" ||
          stmt.declaration.type === "TSInterfaceDeclaration"
        ) {
          continue
        }

        if (stmt.declaration.type === "FunctionDeclaration") {
          const name = stmt.declaration.id?.name ?? ""
          if (!isPascalCase(name)) {
            context.report({
              node: stmt.declaration,
              message: "Do not export non-component functions from component files.",
            })
            continue
          }
          exportedComponents += 1
          if (exportedComponents > 1) {
            context.report({
              node: stmt.declaration,
              message: "Only one component or compound component may be exported per file.",
            })
          }
          continue
        }

        if (stmt.declaration.type === "VariableDeclaration") {
          for (const decl of stmt.declaration.declarations) {
            if (decl.id.type !== "Identifier") {
              context.report({
                node: decl,
                message: "Do not export non-component values from component files.",
              })
              continue
            }
            if (!isPascalCase(decl.id.name) || !isComponentOrCompoundInit(decl.init)) {
              context.report({
                node: decl,
                message: "Do not export non-component constants or helpers from component files.",
              })
              continue
            }
            exportedComponents += 1
            if (exportedComponents > 1) {
              context.report({
                node: decl,
                message: "Only one component or compound component may be exported per file.",
              })
            }
          }
        }
      }
    },
  }),
})
