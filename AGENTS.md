## Code style

- Write new functions, components, hooks, and handlers as `const` arrow functions (`export const` for named exports).
- Use descriptive names; `char`, `i`, and `j` are allowed. Name hook event handlers `handleX`, callback props `onX`, and schemas in PascalCase with a `Schema` suffix.
- Access objects through properties, including props, events, and object-valued hook results. Destructure tuple hook results as needed. For page model results, destructure only the top-level groups.
- Write code without comments. Exception: start non-`.tsx` files containing UnoCSS icons with `// @unocss-include`.

## JSX and UI

- For conditional rendering, use `condition && …` and a separate `!condition && …` branch when needed. For props that need one of two values, select the value before JSX.
- Merge classes with `cn()`, e.g. `cn('base', isActive && ACTIVE, !isActive && INACTIVE)`.
- In conditions, use `!items.length` for empty arrays and `items.length` for non-empty arrays.
- Prefer compound components for selects, dropdowns, comboboxes, and similar controls. Expose parts under one namespace (e.g. `Select.Root`, `Select.Trigger`, `Select.Content`, `Select.Item`) and compose them at the call site.
- Use mixed- or lowercase UI text and at most three cards per page.

## Components and hooks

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

- Use directories with an `index.ts` barrel for these slices: `constants`, `utils`, `types`, `actions`, `components`, `hooks`, `schemas`, and `lib`. Slices can nest. Prefix a slice with `-` only if TanStack Router would otherwise discover it as a route.
- Use `lib/` for third-party integration (setup, clients, adapters, API wrappers) and `utils/` for library-independent helpers.
- When sibling branches share a utility, component, or constant, put it in the appropriate slice at their nearest common parent or higher. Update all consumers to import from that location.
- Keep local technical and render-only constants in the file that uses them. Split the `constants/` slice by purpose; create only the files you need:
  - `enum.ts`: only `as const` enum objects and their derived union types. For project-defined enums, use PascalCase for the object name, member keys, and member values (e.g. `CourseCategory.GameDev` is `'GameDev'`). For compatibility with an external contract, re-export the existing enum under a PascalCase name without changing its values.
  - `constants.ts`: static values, arrays, and catalogs, together with types derived from them (e.g. `AVATARS` and `Avatar`, or `AVATAR_RING_CATALOGUE`). Put helpers and type guards in `utils/`.
  - `config.ts`: values supplied by the environment or deployment (e.g. `const API_URL = import.meta.env.VITE_API_URL`).
  - `index.ts`: public exports of the slice.

## Pages and models

- Define the page component in its route’s `index.tsx` and route schemas in the route file. Keep the page focused on rendering; extract smaller UI components into the `components` slice when needed.
- Put handlers and non-rendering logic in `use<Feature>Page`, in the page’s `hooks/use-<feature>-page.ts` (see the routing prefix rule).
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

- Use the local `useField` for standalone controlled fields. For forms, use `useAppForm` from `src/lib/form`, infer types from typed `defaultValues`, and pass Valibot schemas to `validators`.
- Use `form.AppField` with `FormBase`-backed controls and a regular UI `Button` with `type="submit"`. Connect feature-specific pickers to the field’s `value` and `handleChange`.
- Define `const handleSubmit = …` in the model hook: call `event.preventDefault()`, stop propagation if needed, then call `form.handleSubmit()`. Pass handlers by reference for multi-step clicks and submits.
- In `onSubmit`, start requests with `mutation.mutate(...)`. Put lifecycle work in TanStack Query callbacks and read pending state from `mutation.isPending`.

## Verification

- Run `pnpm check` after each change.
- For CSS changes, also run `pnpm lint:css`. If it reports warnings, try `pnpm lint:css --fix`, review the diff, then rerun both checks.
- Do not create `.test` files in the repository.
