---
name: design
description: Robocoins UI design conventions, component composition, microcopy, card actions, and overlay lifecycle. Use when building or redesigning pages, cards, lists, drawers, dialogs, empty states, headers, or interactive controls.
---

# Robocoins UI Design

Unwritten UI conventions for this app. For CSS Modules class naming, tokens, and `data-*` syntax, follow the `css-modules` skill.

## Before Building

1. Inspect `src/components/ui/index.ts` and `src/routes/-components/` for existing primitives (`Page`, `Card`, `Button`, `IconButton`, `ChipGroup`, `SectionHeader`, `Drawer`, `AlertDialog`, `Field`).
2. Read one or two sibling screens in the same role branch to match their visual hierarchy, spacing, and action placement before writing markup.

## Primitives & Controls

- **Compose from the UI kit**: Build cards with `Card.*`, selectable options with `ChipGroup.Root` + `ChipGroup.Item`, section headings with `SectionHeader.*`, and actions with `Button` or `IconButton`. Keep every sibling group of options (such as standard and custom reasons) on the same primitive so alignment and visual weight match.
- **`Button` variants**: `Button` supports `variant="contain" | "secondary" | "light" | "danger" | "ghost" | "link"`. `contain` is the primary yellow 3D pill (`--brand` + `--button-shadow`), `secondary` is the violet 3D pill (`--violet` + `--violet-dark` ledge), `light` is white with soft `--control-shadow` and violet hover offset, and `danger` uses soft rose surface (`--error-surface`) with high-contrast `--error-foreground`.
- **Tokens & elevation**: Use canonical tokens from `packages/ui/src/assets/styles/global.css` (`--surface`, `--background`, `--card-radius`, `--overlay-radius`, `--elevation-sm`, `--elevation-md`, `--control-shadow`, `--button-shadow`, `--floating-shadow`, `--overlay-shadow`). Avoid raw hex colors, heavy `3px solid` borders, or middot (`·`) separators.
- **Icons**: Use colored `Solar Bold Duotone` (`~icons/solar/*-bold-duotone`) with `data-duotone` and semantic `--icon-primary`/`--icon-secondary` tokens; for **all arrows, chevrons, and directional controls** (back, forward, down, sort, undo, refresh, transfer), always use `Solar Linear` (`~icons/solar/*-linear`), never fill or duotone.
- **Pixel accents**: Use `[data-pixelify]` on `Typography`/`SectionHeader.Title` together with `t.rich(...)` and `{#span}...{/span}` markup in locale strings (1–2 accented letters per title, never full words or digits, and never split strings in JS).
- **Control transitions**: Interactive controls (`Button`, `IconButton`) transition hover/active background, shadow, and press transform smoothly so they respond to the app's motion settings.

## Headers, Typography & Microcopy

- **Sentence case only**: Render section labels with `SectionHeader.Title` in normal sentence case; skip uppercase micro-labels and wide letter-spacing.
- **Icon-only create actions**: Place primary create actions in `Page.Header` → `Page.Actions` as a single `<IconButton>` with `<PlusBoldIcon />` plus `title` and `aria-label`, rather than a full-width text button.
- **Cut boilerplate copy**: Omit explanatory subtitles when the header or list makes the purpose obvious. In an entity-scoped drawer (such as changing a specific student's balance), use the entity name directly as `Drawer.Title` instead of a generic action title above a subtitle.
- **Clean option labels**: Keep chip labels focused on the name; omit numeric suffixes (like `+1`, `+2`) when the total is already shown on the primary submit button.

## Cards, Lists & Direct Actions

- **Lightweight actions inside cards**: Inside `Card.Root`, place actions as `<IconButton variant="ghost">` in `Card.Meta` (or `<Button variant="ghost">` in `Card.Actions`) with comfortable gap spacing. Reserve bordered, shadowed `contain` buttons for page-level headers and footers, never nested inside a card.
- **Plain metadata**: Express secondary card metadata (such as an overridden base value) as plain text inside `Card.Description` rather than custom gray pill badges.
- **Minimize clicks with split rows**: When a list item has both a detail view and a frequent quick action (such as viewing a student profile vs. opening the balance drawer), prefer one `Card.Root` with two clean hit zones (left side navigates, right side triggers the drawer) over forcing an extra page transition or hanging a detached button beside every card.

## Empty States & Back Navigation

- **Borderless empty states**: Render empty states as plain muted `<p>` text. Skip dashed borders, framed boxes, or placeholder cards.
- **One-step back navigation**: Header back buttons return one level up the hierarchy (for example, edit → view → list), preserving relevant search params (like `fromGroupId`).

## Overlays (`Drawer` & `AlertDialog`)

- **Preserve content through exit animations**: Base UI portals (`keepMounted={false}` by default) keep children mounted while closing and unmount them after the transition ends.
  - Render overlay body unconditionally inside `Drawer.Content` / `AlertDialog.Content` (never wrap it in `{isOpen && (...)}`).
  - Keep the active target entity in state during close (`onOpenChange(false)`); overwrite it on the next open so titles, descriptions, and forms do not jump or vanish mid-animation.
  - Reset transient form/selection state in `onOpenChangeComplete` when `!isNextOpen`.

## Review Bar

Before finishing a UI change, verify every point applies:

- Every card, chip, button, header, and overlay reuses `#/components/ui` and matches sibling screens.
- No heavy `contain` buttons nested inside cards, no custom pill badges, no dashed empty-state borders, no uppercase section labels, and no redundant subtitles.
- Every `Drawer` and `AlertDialog` keeps its content intact through the close animation and resets transient state only after close completes.
