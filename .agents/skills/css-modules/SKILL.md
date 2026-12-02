---
name: css-modules
description: CSS Modules styling, class naming, and data-attribute state standard for `*.module.css` and JSX consumers. Use when creating, editing, or reviewing `*.module.css` files, styling React components or icons, adding state/variant selectors, or migrating legacy CSS modules.
---

# CSS Modules Standard

## Styling Boundaries

- **CSS Modules only**: Write all component and page styles in `*.module.css` using `var(--*)` tokens from `src/assets/styles/global.css`. Reuse existing tokens for colors, spacing, radii, and sizing instead of raw values.
- **Global files**: Keep `src/assets/styles/` (`global.css`, `transitions.css`, `motion.css`, `normalize.css`, `fonts.css`) strictly for tokens, resets, global transition settings, and reusable animations.
- **Icons**: Use UnoCSS (`i-*`) exclusively for icons, and size or color them through a local module class: `cn('i-ph:coin-bold', styles.icon)`.
- **Accessibility utilities**: Use `<VisuallyHidden>` from `src/components/ui/visually-hidden` for screen-reader-only content so JSX stays limited to `styles.*` and `i-*` icon classes.
- **Scoping**: Keep all selectors local to the module; use `:global()` only when integrating a third-party library that exposes neither slots nor `className`.

## Class Naming & Structure

Write class names in `camelCase`, named after the element's **feature, meaning, or role** — never its color, size, or layout implementation. Apply the **redesign test**: if the block moves to mobile, flips axis, or changes palette tomorrow, the class name must still be true.

- **Root wrapper**: Always name the top-level wrapper of a component or page `.root` (replacing `.page`, `.button`, `.chip`, `.field`, `.navbar`, `.carousel`, `.toast`).
- **One-word preference**: Aim for single-word role names.
- **Empty wrappers** (when grouping elements without a separate business entity):
  1. Look for a semantic group first (`.author` for avatar + name + date, `.pricing` for price + discount).
  2. If none exists, use a neutral structural word: `.group`, `.wrapper`, `.inner`, `.content`, `.body`.
  3. Layout-named classes (`.horizontal`, `.vertical`, `.centered`) are valid only inside generic layout primitives (such as `Stack` or `Grid`) where layout itself is the feature.

### Collision Resolution & Nesting

When two sub-blocks in one module need the same role (for example, a page title and a card title), resolve in this order:

1. **Extract a component**: When a section, card, or preview develops its own `.header`, `.title`, `.description`, or `.actions`, extract it into `components/` (or `-components/`) with its own `*.module.css` and `.root`.
2. **Scope locally**: For small sub-blocks within one module, wrap in a semantic container and nest (`.section > .title`, `.card > .header`), keeping CSS nesting at **3 levels max** (for pseudo-classes, pseudo-elements, `data-*` states, and local scoping).
3. **Two-word `camelCase` (last resort)**: Use a two-word name such as `.sectionTitle` only when the element renders in a portal or nesting harms readability.

## States, Variants & `data-*` Attributes

Express all states, visual variants, tones, sizes, orientations, and slot sides through `data-*` attributes (or standard `aria-*` attributes such as `aria-pressed` and `aria-selected` when provided by Base UI) instead of modifier classes.

- Use `kebab-case` for attribute names.
- Unify sizing on `data-size` (replacing `data-ui-size`).
- Pass boolean states as **presence attributes** without `="true"` (for example, `data-disabled`, `data-invalid`, `data-active`, `data-selected`, `data-current`).

| Concern | Attribute example | Replaces legacy patterns |
| --- | --- | --- |
| Size | `data-size="md"` | `.sm`, `.md`, `.lg`, `.compact`, `data-ui-size` |
| Variant | `data-variant="light"` | `.contain`, `.ghost`, `.link`, `.primary-action`, `.secondary-action` |
| Semantic tone | `data-tone="error"` | `.brand`, `.danger`, `.success`, `.warning`, `.error`, `.status-error` |
| Orientation / alignment | `data-orientation="horizontal"`, `data-align="end"` | `.horizontal`, `.vertical`, `.centered`, `.bottom-space` |
| Side / slot position | `data-side="start"` | `.top`, `.bottom`, `.inline-start`, `.inline-end`, `.star-top` |
| Boolean state | `data-disabled`, `data-invalid`, `data-active` | `.disabled`, `.selected`, `.loading`, `data-reward="true"` |

## Canonical Dictionary & Derivation Rules

Use the compact canonical core for recurring UI roles:

| Role | Canonical class | Notes & replaced synonyms |
| --- | --- | --- |
| Root container | `.root` | Replaces `.page`, `.button`, `.chip`, `.field`, `.navbar`, `.carousel`, `.toast` |
| Text & labels | `.title`, `.subtitle`, `.description`, `.label`, `.caption`, `.value`, `.empty` | `.caption` replaces `.hint`, `.note`, `.password-hint`, `.greeting-caption`; `.empty` replaces `.empty-text` |
| Structure & wrappers | `.header`, `.heading`, `.body`, `.content`, `.footer`, `.group`, `.wrapper`, `.inner` | `.heading` wraps `.title` + `.description` |
| Collections & choice | `.list`, `.item`, `.grid`, `.option` | `.item` replaces `.row`, `.entry`, `.tile`, `.group-entry`; `.option` is for selectable choices |
| Actions & navigation | `.actions`, `.action`, `.tab`, `.link`, `.handle` | `.actions` replaces `.buttons`, `.controls`; `.handle` replaces `.swipe-handle` |
| Notices & statuses | `.notice`, `.error`, `.badge`, `.indicator` | `.notice` + `data-tone` replaces `.feedback`, `.dialog-note`, `.status-error`, error banners; `.error` is strictly for field validation text |
| Media | `.icon`, `.avatar`, `.artwork`, `.media` | Replaces `.action-icon`, `.option-icon`, `.tab-icon`, `.preview-media` |

For elements outside the core dictionary, derive names with three rules:

1. **Base UI compound primitives** (`Select`, `Popover`, `Drawer`, `AlertDialog`): match the component API part in `camelCase` (`.trigger`, `.popup`, `.overlay`, `.portal`, `.viewport`, `.positioner`).
2. **Nested containers & domain entities**: pick one role word for containers inside `.root` (`.section`, `.card`, `.panel`, `.form`, `.summary`, `.preview`, `.filters`, `.toolbar`) and one entity word for domain elements (`.name`, `.meta`, `.date`, `.amount`, `.count`, `.balance`, `.price`, `.streak`, `.star`, `.stage`).
3. **Dedicated single action slots**: use `.actions` + `.action` (`data-variant`) for button groups; for a single positioned layout slot (such as a dialog close or header back button), role names like `.close`, `.back`, or `.submit` are valid.

## Verification Checklist

Before finishing any styling change, verify every item:

- Root wrapper is `.root`; every class name is `camelCase`, semantic, and passes the redesign test.
- Zero modifier classes in `*.module.css`; every state, variant, tone, size, orientation, and side uses `data-*` (presence-only for booleans) or Base UI `aria-*`.
- CSS nesting depth is at most 3 levels; no `:global()` outside forced third-party integration.
- JSX uses only `styles.*`, `i-*` icon classes, and `<VisuallyHidden>` for screen-reader-only text.
- `pnpm lint:css` and `pnpm check` pass cleanly.
