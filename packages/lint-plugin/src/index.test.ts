import { execFileSync } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"

import { afterAll, beforeAll, expect, it } from "vite-plus/test"

import projectConfig from "../../../vite.config"
import plugin, { robocoinsArchitectureConfig, robocoinsConfig, robocoinsStyleConfig } from "./index"

interface OxlintDiagnostic {
  code?: string
  message: string
  filename: string
}

interface OxlintJsonOutput {
  diagnostics: OxlintDiagnostic[]
}

const PLUGIN_ENTRY_PATH = path.resolve(import.meta.dirname, "../dist/index.js")
const rootRequire = createRequire(path.resolve(import.meta.dirname, "../../../package.json"))
const vpRequire = createRequire(rootRequire.resolve("vite-plus/package.json"))
const OXLINT_BIN_PATH = path.resolve(
  path.dirname(vpRequire.resolve("oxlint/package.json")),
  "bin/oxlint",
)

let tempRoot = ""
let diagnosticsByFile = new Map<string, OxlintDiagnostic[]>()

const writeFixture = (relPath: string, content: string) => {
  const fullPath = path.join(tempRoot, relPath)
  fs.mkdirSync(path.dirname(fullPath), { recursive: true })
  fs.writeFileSync(fullPath, content, "utf8")
}

const getRuleCodes = (relPath: string): string[] => {
  const normalized = relPath.replaceAll("\\", "/")
  return (diagnosticsByFile.get(normalized) ?? [])
    .map((diagnostic) => diagnostic.code ?? "")
    .filter(Boolean)
}

beforeAll(() => {
  tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "robocoins-lint-test-"))

  const config = {
    jsPlugins: [PLUGIN_ENTRY_PATH],
    categories: {
      correctness: "off",
      suspicious: "off",
      pedantic: "off",
      perf: "off",
      style: "off",
      restriction: "off",
      nursery: "off",
    },
    rules: robocoinsConfig.rules,
    overrides: robocoinsConfig.overrides,
  }
  fs.writeFileSync(path.join(tempRoot, "lint.json"), JSON.stringify(config, null, 2), "utf8")

  writeFixture(
    "src/components/valid-props/valid-props.tsx",
    `interface ValidProps {
  label: string
}
export const ValidProps = (props: ValidProps) => <div>{props.label}</div>
`,
  )
  writeFixture(
    "src/components/invalid-props/invalid-props.tsx",
    `export const InvalidProps = (props: { label: string }) => <div>{props.label}</div>
`,
  )

  writeFixture("src/utils/bad-slice.ts", `export const value = 1\n`)
  writeFixture("src/types/bad-runtime.ts", `export const value = 1\n`)
  writeFixture("src/types/good-types.ts", `export type UserId = string\n`)
  writeFixture(
    "src/lib/bad-api-import.ts",
    `import { foo } from '#/api/client'\nexport const x = foo\n`,
  )
  writeFixture(
    "src/routes/alpha/index.tsx",
    `import { betaHelper } from '../beta/-lib/helper'\nexport const AlphaPage = () => <div>{betaHelper()}</div>\n`,
  )
  writeFixture("src/routes/beta/-lib/helper.ts", `export const betaHelper = () => 'ok'\n`)
  writeFixture(
    "src/routes/gamma/index.tsx",
    `import { deep } from '#/components/widget/lib/deep'\nexport const GammaPage = () => <div>{deep}</div>\n`,
  )
  writeFixture("src/components/widget/lib/deep.ts", `export const deep = 'x'\n`)
  writeFixture(
    "src/routes/-features/rewards/index.ts",
    `export { rewardBadge } from './lib/badge'\n`,
  )
  writeFixture("src/routes/-features/rewards/lib/badge.ts", `export const rewardBadge = 'star'\n`)
  writeFixture(
    "src/routes/-features/bad-route-import/lib/leak.ts",
    `import { AlphaPage } from '#/routes/alpha/index'\nexport const leak = AlphaPage\n`,
  )
  writeFixture(
    "src/routes/-features/cycle-a/index.ts",
    `import { fromB } from '#/routes/-features/cycle-b'\nexport const fromA = fromB\n`,
  )
  writeFixture(
    "src/routes/-features/cycle-b/index.ts",
    `import { fromA } from '#/routes/-features/cycle-a'\nexport const fromB = fromA\n`,
  )
  writeFixture(
    "src/routes/-features/consumer/index.ts",
    `import { rewardBadge } from '#/routes/-features/rewards'\nexport const label = rewardBadge\n`,
  )
  writeFixture("src/routes/-features/index.ts", `export const bad = 1\n`)
  writeFixture("src/routes/-features/leak/index.ts", `export * from '#/routes/alpha/index'`)
  writeFixture(
    "src/routes/-features/lazy/index.ts",
    `export const load = () => import('#/routes/alpha/index')`,
  )
  writeFixture("src/routes/-features/cycle-c/index.ts", `export * from '../cycle-d'`)
  writeFixture("src/routes/-features/cycle-d/index.ts", `export * from '../cycle-e'`)
  writeFixture("src/routes/-features/cycle-e/index.ts", `export * from '../cycle-c'`)
  writeFixture("src/routes/deep/index.tsx", `import '#/routes/-features/rewards/lib/badge'`)

  writeFixture(
    "src/components/naming-bad/naming-bad.tsx",
    `interface NamingBadProps {
  active: boolean
  click: () => void
}
export const NamingBad = (props: NamingBadProps) => {
  const ready = false
  const submit = () => props.click()
  return <button onClick={submit}>{String(ready && props.active)}</button>
}
`,
  )
  writeFixture(
    "src/components/naming-good/naming-good.tsx",
    `interface NamingGoodProps {
  isActive: boolean
  onClick: () => void
}
export const NamingGood = (props: NamingGoodProps) => {
  const isReady = false
  const handleSubmit = () => props.onClick()
  return <button onClick={handleSubmit}>{String(isReady && props.isActive)}</button>
}
`,
  )

  writeFixture(
    "src/components/class-mod-bad/class-mod-bad.tsx",
    `declare const cn: (...args: unknown[]) => string
declare const styles: Record<string, string>
export const ClassModBad = () => {
  const isActive = true
  return <div className={cn(styles.root, isActive && styles.active, styles['lg'])} />
}
`,
  )
  writeFixture(
    "src/components/class-mod-good/class-mod-good.tsx",
    `declare const cn: (...args: unknown[]) => string
declare const styles: Record<string, string>
export const ClassModGood = () => {
  const isActive = true
  return <div className={cn(styles.root)} data-active={isActive || undefined} />
}
`,
  )

  writeFixture("src/lib/legacy-directive.ts", `// @unocss-include\nexport const value = 1`)
  writeFixture(
    "src/lib/file-disable-bad.ts",
    `/* oxlint-disable no-console */
// oxlint-disable no-alert
// eslint-disable no-debugger
/* oxlint-enable no-console */
export const badDisable = 1 // oxlint-disable-line no-console
export const badEslintLine = 2 // eslint-disable-line no-console
`,
  )
  writeFixture(
    "src/lib/file-disable-good.ts",
    `// oxlint-disable-next-line no-console
export const goodOxlint = 1
// eslint-disable-next-line no-console
export const goodEslint = 2
`,
  )
  writeFixture(
    "src/lib/comments-valid.ts",
    `export const validCommented = () => {
  // WHY: Safari skips resize observer on zero-sized nodes.
  return 'star'
}
`,
  )
  writeFixture(
    "src/lib/comments.test.ts",
    `/** Test helper. */
export const testHelper = () => 'star'`,
  )
  writeFixture(
    "test/browser/comments.browser.ts",
    `/** Browser helper. */
export const browserHelper = () => 'star'`,
  )
  writeFixture(
    "src/lib/comments-jsdoc.ts",
    `/** Public helper contract. */
export const publicHelper = () => 'star'
/**
 * @returns A label.
 */
export const getLabel = () => 'label'
`,
  )
  writeFixture(
    "src/components/comments-invalid/comments-invalid.tsx",
    `// regular noise comment
export const CommentsInvalid = () => (
  <div>
    {/* jsx comment */}
    {/** jsx jsdoc comment */}
  </div>
)
`,
  )

  writeFixture(
    "src/components/ternary-bad/ternary-bad.tsx",
    `export const TernaryBad = () => {
  const isReady = true
  return <div>{isReady ? <span /> : <p />}</div>
}
`,
  )
  writeFixture(
    "src/components/ternary-good/ternary-good.tsx",
    `export const TernaryGood = () => {
  const isReady = true
  return (
    <div title={isReady ? 'yes' : 'no'}>
      {isReady && <span />}
      {!isReady && <p />}
    </div>
  )
}
`,
  )

  writeFixture(
    "src/components/destruct-bad/destruct-bad.tsx",
    `declare const useQuery: () => { data: string }
export const DestructBad = () => {
  const { data } = useQuery()
  return <div>{data}</div>
}
`,
  )
  writeFixture(
    "src/components/destruct-good/destruct-good.tsx",
    `declare const useSamplePage: () => { state: { title: string } }
declare const useQuery: () => { data: string }
export const DestructGood = () => {
  const { state } = useSamplePage()
  const query = useQuery()
  return <div>{state.title}{query.data}</div>
}
`,
  )

  writeFixture("src/components/index.ts", `export const x = 1\n`)
  writeFixture("src/components/valid-card/index.ts", `export const ValidCard = () => null\n`)

  writeFixture(
    "src/components/concat-bad/concat-bad.tsx",
    `export const ConcatBad = () => {
  const extra = 'x'
  return (
    <div className={\`base \${extra}\`}>
      <span className={'a ' + extra} />
    </div>
  )
}
`,
  )
  writeFixture(
    "src/components/concat-good/concat-good.tsx",
    `declare const cn: (...args: unknown[]) => string
export const ConcatGood = () => <div className={cn('base', 'extra')} />
`,
  )

  writeFixture(
    "test/browser/bad.browser.ts",
    `export const run = async (page: { waitForTimeout: (n: number) => Promise<void> }) => {
  await page.waitForTimeout(100)
}
`,
  )
  writeFixture(
    "src/lib/bad-each.test.ts",
    `declare const it: { each: (rows: number[]) => (name: string, fn: () => void) => void }
it.each([1, 2])('case', () => {})
`,
  )
  writeFixture("test/browser/good.browser.ts", `await page.getByRole('button').click()`)

  writeFixture(
    "src/lib/tuple-bad.ts",
    `export const getPair = (): [string, number] => ['a', 1]
export const getConstTuple = () => ['a', 1] as const
`,
  )
  writeFixture(
    "src/lib/tuple-good.ts",
    `export const getPair = () => ({ label: 'a', count: 1 })
`,
  )

  writeFixture(
    "src/components/multi-export/multi-export.tsx",
    `export const First = () => <div />
export const Second = () => <div />
export const helper = () => 1
`,
  )
  writeFixture(
    "src/components/compound/compound.tsx",
    `const Root = () => <div />
const Trigger = () => <button />
export const Compound = { Root, Trigger }
`,
  )

  writeFixture(
    "src/routes/order-bad/index.tsx",
    `declare const useTranslate: () => () => string
declare const useOrderPage: () => { state: { title: string } }
const OrderBadPage = () => {
  const t = useTranslate()
  const { state } = useOrderPage()
  return <div>{t()}{state.title}</div>
}
export const Route = OrderBadPage
`,
  )
  writeFixture(
    "src/routes/order-good/index.tsx",
    `declare const useTranslate: () => () => string
declare const useOrderPage: () => { state: { title: string } }
const OrderGoodPage = () => {
  const { state } = useOrderPage()

  const t = useTranslate()

  return <div>{t()}{state.title}</div>
}
export const Route = OrderGoodPage
`,
  )

  writeFixture(
    "src/routes/model/-hooks/use-bad-page.ts",
    `export const useBadPage = () => ({
  functions: { submit: () => {} },
  state: { count: 1 },
  extra: {},
})
`,
  )
  writeFixture(
    "src/routes/model/-hooks/use-good-page.ts",
    `export const useGoodPage = () => ({
  state: { count: 1 },
  functions: { handleSubmit: () => {} },
})
`,
  )

  writeFixture(
    "src/lib/double-not-bad.ts",
    `export const toBool = (value: string) => Boolean(value)\n`,
  )
  writeFixture("src/lib/double-not-good.ts", `export const toBool = (value: string) => !!value\n`)

  writeFixture(
    "src/lib/mutate-bad.ts",
    `declare const useMutation: (options: Record<string, unknown>) => {
  mutate: (arg: number) => void
  mutateAsync: (arg: number, options?: Record<string, unknown>) => Promise<void>
}
export const runBad = () => {
  const mutation = useMutation({ onSuccess: () => {} })
  mutation.mutate(1)
  return mutation.mutateAsync(1, { onError: () => {} })
}
`,
  )
  writeFixture(
    "src/lib/mutate-good.ts",
    `declare const useMutation: (options: Record<string, unknown>) => {
  mutateAsync: (arg: number) => Promise<void>
}
export const runGood = async () => {
  const mutation = useMutation({ onMutate: () => {}, onError: () => {} })
  await mutation.mutateAsync(1)
}
`,
  )

  writeFixture(
    "src/lib/length-bad.ts",
    `export const hasItems = (items: number[]) => items.length > 0
export const isEmpty = (items: number[]) => items.length === 0
`,
  )
  writeFixture(
    "src/lib/length-good.ts",
    `export const hasItems = (items: number[]) => !!items.length
export const isEmpty = (items: number[]) => !items.length
`,
  )

  writeFixture("src/hooks/bad-hook.ts", `export const helper = () => 1\n`)
  writeFixture("src/hooks/use-good-hook.ts", `export const useGoodHook = () => ({ ok: true })\n`)
  writeFixture(
    "src/hooks/use-refs.ts",
    `import { useRef, type RefObject } from 'react'
export const useRefs = () => {
    const gridRef = useRef(null)
    const timerRef: RefObject<null> = useRef(null)
    const gridReference = useRef(null)
    const timer = useRef(null)
    return { gridRef, timerRef, gridReference, timer }
  }`,
  )
  writeFixture(
    "src/lib/react-imports.ts",
    `import ReactDefault from 'react'
import * as R from 'react'
import type * as Types from 'react'`,
  )
  writeFixture(
    "src/components/namespace/namespace.tsx",
    `export const Namespace = () => {
  const gridRef: React.RefObject<null> = React.useRef(null)
  return <React.Fragment><div ref={gridRef} /></React.Fragment>
}`,
  )
  writeFixture("src/constants/index.ts", `export const badConst = 1\n`)
  writeFixture("src/constants/status.ts", `export const Status = { badKey: 'badValue' } as const\n`)
  writeFixture("src/schemas/index.ts", `export const badSchema = v.string()`)
  writeFixture(
    "src/routes/-constants/index.ts",
    `export const LIMIT = 1
export const Mode = { Draft: 'Draft' } as const
export type Mode = (typeof Mode)[keyof typeof Mode]`,
  )
  writeFixture("src/routes/-schemas/index.ts", `export * from './teacher'`)
  writeFixture(
    "src/routes/-schemas/teacher.ts",
    `import './name'\nexport const TeacherSchema = v.string()`,
  )
  writeFixture("src/routes/-schemas/name.ts", `export const NameSchema = v.string()`)
  writeFixture(
    "src/routes/-schemas/cycle.ts",
    `import '.'\nimport './index.ts'\nimport '#/routes/-schemas'`,
  )
  writeFixture("src/routes/-lib/valid.ts", `import '../-constants'\nimport '#/routes/-schemas'`)
  writeFixture(
    "src/routes/-lib/invalid.ts",
    `import '../-schemas/teacher'
export * from '#/routes/-constants/index'
export { TeacherSchema } from '../-schemas/teacher'
export const load = () => import('#/routes/-schemas/name')`,
  )
  writeFixture("src/lib/leak.ts", `import '../constants/status'`)
  writeFixture("src/components/widget/constants/index.ts", `export const SIZE = 8`)
  writeFixture("src/lib/widget.ts", `import '#/components/widget/constants'`)
  writeFixture("src/routes/alpha/-constants/avatars.ts", `export const AVATARS = []`)
  for (const file of [
    "constants/constants",
    "constants/enums",
    "constants/enum",
    "schemas/schemas",
  ]) {
    writeFixture(`src/${file}.ts`, `export {}`)
  }
  writeFixture(
    "src/schemas/bad-schema.ts",
    `declare const v: { string: () => unknown }
export const user = v.string()
`,
  )
  writeFixture(
    "src/schemas/factory-schema.ts",
    `import * as v from 'valibot'
export const createAmountSchema = (msg: string) => v.pipe(v.string(), v.minLength(1, msg))
`,
  )
  writeFixture(
    "src/hooks/use-dynamic-schema.ts",
    `import * as v from 'valibot'
declare const useForm: (opts: { schema: unknown }) => unknown
declare const createSchema: () => unknown
declare const t: (key: string) => string
export const useDynamicSchema = () => {
  const inlineSchema = v.object({ name: v.pipe(v.string(), v.minLength(1, t('name.required'))) })
  return useForm({ schema: createSchema() }) ?? inlineSchema
}
`,
  )
  writeFixture(
    "src/lib/static-schema-good.ts",
    `import * as v from 'valibot'
declare const useForm: (opts: { schema: unknown }) => unknown
export const StaticFormSchema = v.object({
  amount: v.pipe(v.string(), v.minLength(1, 'amount.required')),
})
export const parseStatic = (value: unknown) => v.safeParse(StaticFormSchema, value)
export const runForm = () => useForm({ schema: StaticFormSchema })
`,
  )

  writeFixture(
    "src/schemas/type-placement-bad.ts",
    `import * as v from 'valibot'
export const FirstSchema = v.object({ name: v.string() })
export const SecondSchema = v.object({ count: v.number() })
export type First = v.InferOutput<typeof FirstSchema>
export type FirstInput = v.InferInput<typeof FirstSchema>
export type Second = v.InferOutput<typeof SecondSchema>
`,
  )
  writeFixture(
    "src/schemas/type-placement-good.ts",
    `import * as v from 'valibot'
export const FirstSchema = v.object({ name: v.string() })
export type First = v.InferOutput<typeof FirstSchema>
export type FirstInput = v.InferInput<typeof FirstSchema>

export const SecondSchema = v.object({ count: v.number() })
export type Second = v.InferOutput<typeof SecondSchema>
`,
  )

  let rawOutput: string
  try {
    rawOutput = execFileSync(
      OXLINT_BIN_PATH,
      ["--config", path.join(tempRoot, "lint.json"), "--format", "json", "src", "test"],
      {
        cwd: tempRoot,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      },
    )
  } catch (error) {
    const execError = error as { stdout?: string }
    if (!execError.stdout?.trimStart().startsWith("{")) throw error
    rawOutput = execError.stdout
  }

  const parsed = JSON.parse(rawOutput) as OxlintJsonOutput
  diagnosticsByFile = new Map()
  for (const diagnostic of parsed.diagnostics) {
    const rel = diagnostic.filename.replaceAll("\\", "/")
    const list = diagnosticsByFile.get(rel) ?? []
    list.push(diagnostic)
    diagnosticsByFile.set(rel, list)
  }
}, 30_000)

afterAll(() => {
  if (tempRoot) {
    fs.rmSync(tempRoot, { recursive: true, force: true })
  }
})

it("exports architecture, style, and combined presets covering all 23 rules without overlap", () => {
  const allPluginRules = Object.keys(plugin.rules).map((rule) => `robocoins/${rule}`)
  const archRules = Object.keys(robocoinsArchitectureConfig.rules ?? {}).filter((rule) =>
    rule.startsWith("robocoins/"),
  )
  const styleRules = Object.keys(robocoinsStyleConfig.rules ?? {}).filter((rule) =>
    rule.startsWith("robocoins/"),
  )
  const combinedRules = Object.keys(robocoinsConfig.rules ?? {}).filter((rule) =>
    rule.startsWith("robocoins/"),
  )

  expect(allPluginRules).toHaveLength(23)
  expect(archRules.filter((rule) => styleRules.includes(rule))).toEqual([])
  expect([...archRules, ...styleRules].toSorted()).toEqual(allPluginRules.toSorted())
  expect(combinedRules.toSorted()).toEqual(allPluginRules.toSorted())
})

it("enforces component-props-interface on inline props and allows separate interfaces", () => {
  expect(getRuleCodes("src/components/invalid-props/invalid-props.tsx")).toContain(
    "robocoins(component-props-interface)",
  )
  expect(getRuleCodes("src/components/valid-props/valid-props.tsx")).toEqual([])
})

it("enforces fractal-structure slices, types, route isolation, and -features boundaries", () => {
  expect(getRuleCodes("src/utils/bad-slice.ts")).toContain("robocoins(fractal-structure)")
  expect(getRuleCodes("src/types/bad-runtime.ts")).toContain("robocoins(fractal-structure)")
  expect(getRuleCodes("src/types/good-types.ts")).toEqual([])
  expect(getRuleCodes("src/lib/bad-api-import.ts")).toContain("robocoins(fractal-structure)")
  expect(getRuleCodes("src/routes/alpha/index.tsx")).toContain("robocoins(fractal-structure)")
  expect(getRuleCodes("src/routes/gamma/index.tsx")).toContain("robocoins(fractal-structure)")
  expect(getRuleCodes("src/routes/-features/bad-route-import/lib/leak.ts")).toContain(
    "robocoins(fractal-structure)",
  )
  expect(getRuleCodes("src/routes/-features/cycle-a/index.ts")).toContain(
    "robocoins(fractal-structure)",
  )
  expect(getRuleCodes("src/routes/-features/cycle-b/index.ts")).toContain(
    "robocoins(fractal-structure)",
  )
  expect(getRuleCodes("src/routes/-features/consumer/index.ts")).toEqual([])
  expect(getRuleCodes("src/routes/-features/rewards/index.ts")).toEqual([])
  for (const feature of ["leak", "lazy", "cycle-c", "cycle-d", "cycle-e"]) {
    expect(getRuleCodes(`src/routes/-features/${feature}/index.ts`)).toContain(
      "robocoins(fractal-structure)",
    )
  }
  expect(getRuleCodes("src/routes/deep/index.tsx")).toContain("robocoins(fractal-structure)")
})

it("enforces naming-conventions for booleans, callbacks, and handlers", () => {
  const badCodes = getRuleCodes("src/components/naming-bad/naming-bad.tsx")
  expect(badCodes.filter((code) => code === "robocoins(naming-conventions)")).toHaveLength(4)
  expect(getRuleCodes("src/components/naming-good/naming-good.tsx")).toEqual([])
})

it("enforces no-class-modifiers in cn() calls", () => {
  const badCodes = getRuleCodes("src/components/class-mod-bad/class-mod-bad.tsx")
  expect(badCodes.filter((code) => code === "robocoins(no-class-modifiers)")).toHaveLength(2)
  expect(getRuleCodes("src/components/class-mod-good/class-mod-good.tsx")).toEqual([])
})

it("Should require the Ref suffix for useRef calls", () => {
  expect(getRuleCodes("src/hooks/use-refs.ts")).toEqual([
    "robocoins(naming-conventions)",
    "robocoins(naming-conventions)",
  ])
})

it("Should require named React imports for values, JSX and types", () => {
  const rule = "robocoins(no-react-namespace)"
  expect(getRuleCodes("src/lib/react-imports.ts")).toEqual([rule, rule, rule])
  expect(getRuleCodes("src/components/namespace/namespace.tsx")).toEqual([rule, rule, rule])
  expect(getRuleCodes("src/hooks/use-refs.ts")).not.toContain(rule)
})

it("Should reject JSDoc on exports and allow WHY comments and lint directives", () => {
  const rule = "robocoins(no-comments)"
  expect(getRuleCodes("src/lib/comments-jsdoc.ts")).toEqual([rule, rule])
  expect(getRuleCodes("src/lib/comments-valid.ts")).toEqual([])
  expect(getRuleCodes("src/lib/file-disable-good.ts")).not.toContain(rule)
  expect(getRuleCodes("src/lib/legacy-directive.ts")).toContain(rule)
  const badCodes = getRuleCodes("src/components/comments-invalid/comments-invalid.tsx")
  expect(badCodes.filter((code) => code === rule)).toHaveLength(3)
})

it("Should reject JSDoc in unit and browser tests with the plugin overrides applied", () => {
  const rule = "robocoins(no-comments)"
  expect(getRuleCodes("src/lib/comments.test.ts")).toContain(rule)
  expect(getRuleCodes("test/browser/comments.browser.ts")).toContain(rule)
})

it("Should keep the comment restriction enabled across project overrides", () => {
  const rule = "robocoins/no-comments"
  const defaultRule = projectConfig.lint?.rules?.[rule]
  expect(defaultRule).toBe("error")
  for (const override of projectConfig.lint?.overrides ?? []) {
    expect(override.rules?.[rule] ?? defaultRule).toBe("error")
  }
})

it("enforces no-file-disable allowing only disable-next-line directives", () => {
  const badCodes = getRuleCodes("src/lib/file-disable-bad.ts")
  expect(badCodes.filter((code) => code === "robocoins(no-file-disable)")).toHaveLength(6)
  expect(getRuleCodes("src/lib/file-disable-good.ts")).toEqual([])
})

it("enforces no-jsx-ternary in JSX children while allowing prop ternaries", () => {
  expect(getRuleCodes("src/components/ternary-bad/ternary-bad.tsx")).toContain(
    "robocoins(no-jsx-ternary)",
  )
  expect(getRuleCodes("src/components/ternary-good/ternary-good.tsx")).toEqual([])
})

it("enforces no-object-destructuring except top-level model hook groups", () => {
  expect(getRuleCodes("src/components/destruct-bad/destruct-bad.tsx")).toContain(
    "robocoins(no-object-destructuring)",
  )
  expect(getRuleCodes("src/components/destruct-good/destruct-good.tsx")).toEqual([])
})

it("enforces no-slice-barrel on slice directories including -features", () => {
  expect(getRuleCodes("src/components/index.ts")).toContain("robocoins(no-slice-barrel)")
  expect(getRuleCodes("src/routes/-features/index.ts")).toContain("robocoins(no-slice-barrel)")
  expect(getRuleCodes("src/components/valid-card/index.ts")).toEqual([])
})

it("Should require index.ts and domain-specific filenames in constants and schemas", () => {
  for (const file of [
    "constants/constants",
    "constants/enums",
    "constants/enum",
    "schemas/schemas",
    "routes/alpha/-constants/avatars",
  ]) {
    expect(getRuleCodes(`src/${file}.ts`)).toContain("robocoins(no-slice-barrel)")
  }
  for (const file of ["-constants/index", "-schemas/index", "-schemas/teacher", "-lib/valid"]) {
    expect(getRuleCodes(`src/routes/${file}.ts`)).toEqual([])
  }
})

it("Should reject deep imports, re-exports and imports of the slice’s own entry point", () => {
  const rule = "robocoins(fractal-structure)"
  expect(getRuleCodes("src/routes/-lib/invalid.ts")).toEqual([rule, rule, rule, rule])
  expect(getRuleCodes("src/routes/-schemas/cycle.ts")).toEqual([rule, rule, rule])
  expect(getRuleCodes("src/lib/leak.ts")).toContain(rule)
  expect(getRuleCodes("src/lib/widget.ts")).toContain(rule)
})

it("enforces no-string-class-concat in className attributes", () => {
  const badCodes = getRuleCodes("src/components/concat-bad/concat-bad.tsx")
  expect(badCodes.filter((code) => code === "robocoins(no-string-class-concat)")).toHaveLength(2)
  expect(getRuleCodes("src/components/concat-good/concat-good.tsx")).toEqual([])
})

it("enforces no-test-anti-patterns for Playwright and unit test anti-patterns", () => {
  const browserCodes = getRuleCodes("test/browser/bad.browser.ts")
  expect(browserCodes.filter((code) => code === "robocoins(no-test-anti-patterns)")).toHaveLength(1)
  expect(getRuleCodes("src/lib/bad-each.test.ts")).toContain("robocoins(no-test-anti-patterns)")
  expect(getRuleCodes("test/browser/good.browser.ts")).toEqual([])
})

it("enforces no-tuple-return for explicit tuples and as-const arrays", () => {
  const badCodes = getRuleCodes("src/lib/tuple-bad.ts")
  expect(badCodes.filter((code) => code === "robocoins(no-tuple-return)")).toHaveLength(2)
  expect(getRuleCodes("src/lib/tuple-good.ts")).toEqual([])
})

it("enforces one-component-per-file while allowing compound namespace objects", () => {
  const badCodes = getRuleCodes("src/components/multi-export/multi-export.tsx")
  expect(badCodes.filter((code) => code === "robocoins(one-component-per-file)")).toHaveLength(2)
  expect(getRuleCodes("src/components/compound/compound.tsx")).toEqual([])
})

it("enforces page-hook-order and page-section-spacing in route pages", () => {
  const badCodes = getRuleCodes("src/routes/order-bad/index.tsx")
  expect(badCodes).toContain("robocoins(page-hook-order)")
  expect(badCodes).toContain("robocoins(page-section-spacing)")
  expect(getRuleCodes("src/routes/order-good/index.tsx")).toEqual([])
})

it("enforces page-model-contract group order, names, and handle* functions", () => {
  const badCodes = getRuleCodes("src/routes/model/-hooks/use-bad-page.ts")
  expect(badCodes.filter((code) => code === "robocoins(page-model-contract)")).toHaveLength(3)
  expect(getRuleCodes("src/routes/model/-hooks/use-good-page.ts")).toEqual([])
})

it("enforces prefer-double-not over Boolean()", () => {
  expect(getRuleCodes("src/lib/double-not-bad.ts")).toContain("robocoins(prefer-double-not)")
  expect(getRuleCodes("src/lib/double-not-good.ts")).toEqual([])
})

it("enforces prefer-mutate-async and disallows mutation callbacks unless onMutate is present", () => {
  const badCodes = getRuleCodes("src/lib/mutate-bad.ts")
  expect(badCodes.filter((code) => code === "robocoins(prefer-mutate-async)")).toHaveLength(3)
  expect(getRuleCodes("src/lib/mutate-good.ts")).toEqual([])
})

it("enforces prefer-truthy-length-check instead of explicit length comparisons", () => {
  const badCodes = getRuleCodes("src/lib/length-bad.ts")
  expect(badCodes.filter((code) => code === "robocoins(prefer-truthy-length-check)")).toHaveLength(
    2,
  )
  expect(getRuleCodes("src/lib/length-good.ts")).toEqual([])
})

it("enforces slice-exports for hooks, constants, enums, and schemas", () => {
  expect(getRuleCodes("src/hooks/bad-hook.ts")).toContain("robocoins(slice-exports)")
  expect(getRuleCodes("src/hooks/use-good-hook.ts")).toEqual([])
  expect(getRuleCodes("src/constants/index.ts")).toContain("robocoins(slice-exports)")
  expect(getRuleCodes("src/constants/status.ts")).toContain("robocoins(slice-exports)")
  expect(getRuleCodes("src/schemas/index.ts")).toContain("robocoins(slice-exports)")
  expect(getRuleCodes("src/schemas/bad-schema.ts")).toContain("robocoins(slice-exports)")
  expect(getRuleCodes("src/schemas/factory-schema.ts")).toContain("robocoins(slice-exports)")
})

it("enforces no-dynamic-valibot-schema on factories, hook schemas, t() messages, and useForm calls", () => {
  expect(getRuleCodes("src/schemas/factory-schema.ts")).toContain(
    "robocoins(no-dynamic-valibot-schema)",
  )
  const hookCodes = getRuleCodes("src/hooks/use-dynamic-schema.ts")
  expect(hookCodes.filter((code) => code === "robocoins(no-dynamic-valibot-schema)")).toHaveLength(
    3,
  )
  expect(getRuleCodes("src/lib/static-schema-good.ts")).toEqual([])
})

it("enforces schema-type-placement immediately after each schema", () => {
  const badCodes = getRuleCodes("src/schemas/type-placement-bad.ts")
  expect(badCodes.filter((code) => code === "robocoins(schema-type-placement)")).toHaveLength(3)
  expect(getRuleCodes("src/schemas/type-placement-good.ts")).toEqual([])
})
