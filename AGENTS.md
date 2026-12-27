## Code style

- Write new functions, components, hooks, and handlers as `const` arrow functions (`export const` for named exports).
- Use descriptive names and full entity names in callbacks (e.g. `items.map((item) => ...)`, `boxes.forEach((box) => ...)`); `char`, `i`, and `j` are allowed.
- Use named imports from `react` for hooks, components, and types (`import { useRef, type RefObject } from 'react'`).
- End variables initialized by `useRef()` with `Ref` (`timeoutRef`, `isRunningRef`, `gridRef`). Do not expand `Ref` to `Reference`.
- Prefer domain names over representation suffixes (e.g. name a calendar date `date` regardless of type or grouping use; omit the `Key` suffix on translation-key helpers, types, fields, and variables like `getRewardError`, `label`, `error`).
- Name event handlers `handleX`, callback props and callback options `onX`, and booleans (variables, state, fields, predicates, and domain props) with positive `is`/`has`/`can`/`should` prefixes; module-level boolean constants use `SCREAMING_SNAKE_CASE`. UI primitives in `src/components/ui/` may match HTML/Base UI prop names (e.g. `disabled`, `open`, `selected`).
- Keep object-valued hook results intact and access their properties directly (e.g. `query.data`, `mutation.isPending`, `state.isOpen`) instead of destructuring them. Destructure only the used top-level groups of `use<Feature>Page` model hooks (`refs`, `state`, `queries`, `mutations`, `functions`, `features`). Return objects rather than tuples from custom functions and hooks; use array destructuring only for external or built-in tuple APIs (e.g. `useState`, `Object.entries`).
- Never write JSDoc (`/** ... */`) anywhere in the project, including public APIs, exports, and tests. Do not add JSX comments or comments that restate the code. Reserve `// WHY: <reason>` for non-obvious browser or backend workarounds.

## JSX and UI

- Format and translate data at the last step in the rendering component: hooks return domain data, components (or their pure helpers) prepare display inputs, and `t` is called in JSX or derived display values.
- For conditional rendering in JSX children, use separate `condition && …` and `!condition && …` branches (coerce non-booleans with `!!value` in the truthy branch); ternaries are allowed in JSX prop values. Use `!items.length` for empty arrays and `items.length` for non-empty arrays in ordinary conditions (`!!items.length` in JSX and booleans).
- Merge classes with `cn()` (e.g. `cn(styles.root, className)`); express states and variants with `data-*` attributes instead of modifier classes.
- Import icons as components (`import CoinBoldIcon from '~icons/ph/coin-bold'`). Style them with CSS Modules and store components in icon maps. Icons are decorative by default; give icon-only controls an accessible name.
- Prefer compound components for selects, dropdowns, comboboxes, and similar controls. Expose parts under one namespace (e.g. `Select.Root`, `Select.Trigger`, `Select.Content`, `Select.Item`) and compose them at the call site.

## Components and hooks

- Define one React component per file and export only that component (plus its prop types if needed). A compound component may define several parts in one file and must export a single namespace exposing them as `.Root`, `.Trigger`, and other named parts.

For page components, call and destructure the page model first, then call Kanjou hooks such as `useTranslate()`. Use this order for the rest of the page and for other components and custom hooks:

1. TanStack Router hooks
2. State, reducer, and ref hooks
3. Queries and mutations
4. Form hooks
5. Derived values, including `useMemo` results
6. Handlers and helpers, including `useCallback` callbacks
7. Effects
8. Return

Omit unused sections and separate the rest with blank lines. Move dependencies before their first use.

## Files and ownership

- Split the codebase into two layers:
  - `src/*` (outside `src/routes/` and `src/main.tsx`): domain-agnostic code reusable across apps (UI kit, generic hooks/helpers, domain-agnostic wrappers like `src/lib/motion.ts`). Never import from `#/routes/*` or `#/api/*` here.
  - `src/routes/*`: all application and domain logic, including app-specific library setup and env constants in `src/routes/-lib/` and `src/routes/-constants/`.
- Structure features and complex units as fractal modules. Each module uses only these five slice directories: `components`, `hooks`, `lib`, `constants`, and `schemas`. Any item inside `components/`, `hooks/`, or `lib/` may itself be a nested module with its own `index.ts` and slices. Prefix a slice with `-` only if TanStack Router would otherwise discover it as a route.
- In `components/`, `hooks/`, and `lib/`, import concrete modules directly (e.g. `./components/user-card`, `./hooks/use-auth`, `./lib/format-date`). Use `index.ts` for individual modules only, never for the whole slice.
- In `constants/` and `schemas/` (including `-constants/` and `-schemas/`), define values and derived types directly in `index.ts`. From outside the slice, import and re-export only through the slice root (`#/routes/-constants`, `../-schemas`).
  - Split out standalone catalogs or domain schemas when useful (roughly 100+ lines) and re-export them from `index.ts` (e.g. `export * from './teacher-name'`). Internal files import siblings directly, never their own slice root or `index.ts`. Avoid `constants.ts`, `enum.ts`, `enums.ts`, and `schemas.ts`.
- Name files and directories in `kebab-case`, preserving TanStack Router segments (`$param`, `_layout`, `__root.tsx`).
- File placement by slice:
  - `components/`: React components, each in its own `kebab-case` module directory (`components/<name>/<name>.tsx`, optional `<name>.module.css`, `index.ts`, and child slices). Place a component used only by its parent in the parent's `components/`. Every directory under `components/` defines its own component (avoid bare component files directly in `components/` and component-less grouping folders).
  - `hooks/`: standalone React hooks (`use*` only).
  - `schemas/`: static top-level Valibot schemas in PascalCase (`FooSchema`) with derived output type `Foo` (and `FooInput` when input differs) declared immediately after their schema (not grouped at the end of the file); route search/param schemas stay in the route file. Never create schema factory functions (`create*Schema`) or build/memoize Valibot schemas inside hooks, components, or other functions. Use translation keys as Valibot error messages, never pre-translated strings from `t(...)`.
  - `lib/`: all non-component, non-hook logic — helpers, type guards, clients, query/cache helpers, React contexts, and library adapters/wrappers. Do not create `helpers/` directories (use `lib/` instead).
  - `constants/`: module-level static values (timings, keys, regexes, env values, catalogs) in `SCREAMING_SNAKE_CASE`. Use PascalCase for `as const` enum objects, keys, and values (e.g. `CourseCategory.GameDev` is `'GameDev'`) with a same-named derived union type. For external contracts, re-export under a PascalCase name preserving original values.
- Co-locate types with their source of truth: derived types in `constants/` and `schemas/`, helper/domain contracts in `lib/`, hook contracts in `hooks/`, and prop types in the component file. Reserve root `src/types/` strictly for ambient `.d.ts` declarations and generic domain-agnostic TypeScript utility types.
- Before adding to a nested slice, check ancestor modules up to `src/routes/` and `src/` for existing equivalents.
- Module and route boundaries:
  - Inside a module, its own slices and nested submodules may import each other freely; external consumers may import only through the module's `index.ts` (no deep imports into another module's slices).
  - Sibling modules inside the same slice container (`components/`, `hooks/`, `lib/`) may import one another unidirectionally through `index.ts` for composition without cycles.
  - Route branches under `src/routes/` are isolated: a route may import only from its own subtree and from ancestor slices up to `src/routes/` and `src/`, never from sibling or child route branches. Lift code shared across route branches to their nearest common ancestor (or `src/` if domain-agnostic) and update all consumers.
  - Domain feature modules (`src/routes/-features/<domain>/`): extract domain functionality shared across independent route branches or roles into an autonomous feature module with its own slices (`components/`, `hooks/`, `lib/`, `constants/`, `schemas/`) and a single public `index.ts` entry point (no `-features/index.ts`). Feature modules must not import from route branches and must not form cyclic imports between features. Share headless hooks and composable primitives rather than adding `role` flags to shared components; assemble role-specific UI via composition at the route level.

## Pages and models

- Define the page component in its route’s `index.tsx` and route schemas in the route file. Keep the page focused on rendering; extract smaller UI components into the `components` slice when needed.
- Put page-level coordination in `use<Feature>Page`, in the page’s `hooks/use-<feature>-page.ts` (see the routing prefix rule).
- Keep `use<Feature>Page` focused on route params, primary page queries, and state shared across multiple page sections. Keep state owned by an individual modal, form, filter, or table inside that component (or its local hook) via component composition. Use React Context only as a last resort when prop drilling exceeds 2–3 levels and `children` composition is not sufficient.
- Return and destructure only the groups in use, in this order. Access their members by property (e.g. `state.isOpen`).

| Group       | Contents                           |
| ----------- | ---------------------------------- |
| `refs`      | DOM refs and other ref-like values |
| `state`     | Reactive state and derived values  |
| `queries`   | TanStack Query results             |
| `mutations` | TanStack mutation results          |
| `functions` | Handlers and helpers               |
| `features`  | Other hook results, such as `form` |

## Forms and mutations

- Use `useForm` from `src/hooks/use-form.ts` for all forms (single-field and multi-field) and validate with a static module-level Valibot schema passed as `schema` (never a schema factory or a schema built/memoized inside a hook or component). Valibot validation error messages must be translation keys, never pre-translated `t(...)` results; translate `form.errors.*` in JSX. Handle dynamic context-dependent checks (such as duplicate checks) in the submit handler via `form.setError(...)`.
- Define `const handleSubmit = form.handleSubmit(onValid)` in the model hook and pass it by reference to `<form noValidate onSubmit={...}>`.
- Wire controls to the form API (`form.values`, `form.handleChange`, `form.handleBlur`, `form.errors`, including feature-specific pickers), wrap fields in `Field.Root`/`Field.Label`/`Field.Error` from `src/components/ui/field`, and submit with a regular UI `Button` with `type="submit"`.
- Start mutations with `await mutation.mutateAsync(...)` inside an async handler wrapped in `try`/`catch`, and handle post-request work (cache invalidation, navigation, toasts, state resets) and error handling inline there rather than in `onSuccess`/`onError`/`onSettled` mutation callbacks. Exceptions: centralized `QueryCache`/`MutationCache` handlers in `src/routes/-lib/query.ts` and optimistic updates using `onMutate`. Read pending state from `mutation.isPending` (or `form.isSubmitting` when the submit handler awaits the request).

## Testing

- Run analysis first (`testcase-analyze`, `unit-test-analyze`, or `integration-test-analyze`) and get an approved plan before writing test code.
- Choose the narrowest boundary that proves the behavior:
  - Unit tests (`*.test.ts`, `*.test.tsx`): pure helpers in `lib/`, complex Valibot schemas in `schemas/`, and standalone hooks in `hooks/`, placed next to the source file in `src/`.
  - Browser integration tests (`*.browser.ts`): multi-route flows, auth bootstrap, redirects, and full-app navigation under `test/browser/`.
  - Server integration tests: public server entry points and service orchestration.
- Test observable behavior and public contracts; write flat top-level `it(...)` tests without `describe` blocks; keep mocks local to each scenario; synchronize async UI and network transitions with `Promise.all` and web-first assertions rather than arbitrary timeouts; add semantic `data-testid` attributes (`CLICKABLE.*`, `CHANGEABLE.*`, `STATIC.*`) only when required by a test scenario.

## Verification

- Run `bun run check` after each change.
- For CSS changes, also run `bun run lint:css`. If it reports warnings, try `bun run lint:css -- --fix`, review the diff, then rerun both checks.
