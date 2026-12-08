# Vaelrun site design system

This document records the typography, themes, contrast ratios, and component rules for `vaelrun-site`.

## Typography

- **UI and prose font:** `IBM Plex Sans` (weights `400`, `500`, `600`, `700`), self-hosted via `@fontsource/ibm-plex-sans`.
- **Code and terminal font:** `JetBrains Mono` (weights `400`, `500`, `600`), self-hosted via `@fontsource/jetbrains-mono`.
- **Numeric alignment:** `font-variant-numeric: tabular-nums` is enabled on markdown tables, inline code, Expressive Code blocks, and line gutters.

## Color themes

The site supports 7 themes stored in `localStorage` under `vaelrun-theme-v2`, currently defaulting to `christmas` as the seasonal default (`obsidian-forge` and all other themes remain selectable). Legacy keys stored under `vaelrun-theme-v1` migrate automatically (`ink` -> `emerald-terminal`, `paper` -> `alabaster-press`, `slate` -> `midnight-cobalt`, `dawn` -> `nordic-slate`, `brick` -> `obsidian-forge`).

Every theme sets explicit `color-scheme`, stepped canvas and surface tokens, `1px` hairline borders, high-contrast prose accents, and primary buttons meeting at least 5.0:1 WCAG contrast. Cyan hues are excluded across all palettes.

| Theme ID | Display name | Mode | Canvas | Surface 1 | Surface 2 | Hairline | Button (`bg` / `fg`) | Button contrast | Secondary accent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `obsidian-forge` | Obsidian Forge | Dark | `#090A0D` | `#111318` | `#1A1D25` | `#2B303E` | `#F59E0B` / `#090A0D` | 9.22:1 | `#34D399` |
| `alabaster-press` | Alabaster Press | Light | `#FAF9F6` | `#FFFFFF` | `#F0EEE8` | `#D7D2C7` | `#9A3412` / `#FFFFFF` | 7.31:1 | `#047857` |
| `midnight-cobalt` | Midnight Cobalt | Dark | `#0A0E17` | `#111726` | `#1A2338` | `#2C3957` | `#60A5FA` / `#0A0E17` | 7.59:1 | `#E5B95C` |
| `nordic-slate` | Nordic Slate | Light | `#F5F7FA` | `#FFFFFF` | `#E9EEF5` | `#CDD7E6` | `#1D4ED8` / `#FFFFFF` | 6.70:1 | `#854D0E` |
| `emerald-terminal` | Verdant Terminal | Dark | `#080D0B` | `#101915` | `#182620` | `#284035` | `#4ADE80` / `#080D0B` | 11.23:1 | `#E0B85C` |
| `amethyst-nocturne` | Amethyst Nocturne | Dark | `#0B0912` | `#141020` | `#1E1830` | `#33294D` | `#7C3AED` / `#FFFFFF` | 5.70:1 | `#F472B6` |
| `christmas` | Christmas | Dark | `#07110D` | `#0E1B15` | `#152820` | `#264236` | `#B91C1C` / `#FFFFFF` | 6.47:1 | `#FBBF24` |

## Light and dark pairing

Clicking the mode toggle button in `ThemeSelect.astro` switches paired themes cleanly:

- `obsidian-forge` pairs with `alabaster-press`
- `midnight-cobalt` pairs with `nordic-slate`
- `emerald-terminal`, `amethyst-nocturne`, and `christmas` toggle to `alabaster-press` and restore the most recent dark theme when toggled back

## Visual constraints

- Solid, opaque surfaces separated by `1px` `--vrun-border` hairlines with zero frosted-glass filters.
- Flat elevation with zero card or button hover vertical lifts and zero heavy outer shadows.
- Specific CSS property transitions (`border-color`, `background-color`, `color`) only.
- Pre-paint initialization in `astro.config.mjs` and `ThemeSelect.astro` synchronizes `<html data-vaelrun-theme>`, `data-theme`, `colorScheme`, `<select>` values, and swatch indicators before first paint.
