---
name: tailwind-design-system
description: Use whenever writing, editing, or reviewing Tailwind classes, CSS, or visual styling for any Ares Coach App component — colors, typography, spacing, dark mode, glassmorphism, or interaction states. Ensures styling stays consistent with the design tokens in SPEC.md §6 instead of being reinvented per component.
license: MIT
compatibility: opencode
---

# Tailwind & Design System Styling

Read `SPEC.md` §6 (Design System) before styling anything. This skill operationalizes those tokens into concrete rules for day-to-day styling decisions.

## Step 1 — Never invent a color, size, or font

- All colors come from the CSS root variables (`--background`, `--foreground`, `--surface`, `--border`, `--muted`, `--accent`, `--accent-foreground`) defined in `globals.css`, consumed via their Tailwind token names (e.g. `bg-background`, `text-foreground`, `border-border`).
- **No arbitrary values** — never `bg-[#f3a123]`, `h-[432px]`, `text-[15px]`. If a value genuinely isn't covered by an existing token, stop and ask the user whether to add a new token to `globals.css` — do not invent a one-off value inline.
- Typography: `font-heading` (Montserrat) for headings/titles only, `font-body` (Cabin) for everything else — body text, labels, table content, form fields. Never mix these roles.
- Spacing: only the 4px-based scale (`1`–`16` per `SPEC.md` §6). Don't hand-pick a pixel value that falls between scale steps.

## Step 2 — Dark mode is not a separate design

- Dark mode values live under the same variable names inside a `.dark` class scope — never write a separate hardcoded dark-mode color inline (`dark:bg-[#121218]` is wrong; the variable itself already resolves differently under `.dark`).
- Before shipping any new color pairing, mentally (or actually) check contrast in **both** modes — a pairing that passes WCAG AA in light mode can silently fail in dark mode with the same class names if the underlying variable values weren't set with that in mind. If unsure, ask the user to confirm the dark-mode variable value rather than guessing one.

## Step 3 — Contrast is a gate, not a suggestion

- Every text/background pairing must hit **WCAG AA**: 4.5:1 for normal text, 3:1 for large text (≥18pt or 14pt bold) and non-text UI elements (icons, borders, focus rings).
- `--muted` (secondary/placeholder text) is the easiest place to silently fail this — never assume it passes, verify it against whatever background it's actually placed on.
- If a design request would produce a pairing that fails AA, say so and propose a compliant alternative rather than implementing it as asked.

## Step 4 — Glassmorphism is scoped, not default

Glass effect (`backdrop-blur` + semi-transparent background + subtle border) is used **only** on:

- Modals
- The toast host
- The sidebar (when content scrolls beneath it)

Never apply glass styling to ordinary cards, tables, or list items — this was an explicit decision (visual noise + real render-performance cost from repeated `backdrop-blur` layers). If a task seems to call for glass on something outside this list, ask before adding it.

## Step 5 — Interaction states, concretely

Every interactive element needs all of these (see `AGENTS.md` §4 for the source rule):

| State            | Implementation                                                                                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hover            | 8–10% color shift (darken/lighten the element's own token) + shadow bump (`shadow-sm` → still flat by default, add on hover) + `transition-all duration-150 ease-out` |
| Active/pressed   | Deeper color shift + `active:scale-[0.98]` + `duration-100`                                                                                                           |
| Focus (keyboard) | `focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2` — never remove the default focus outline without replacing it with this                  |
| Disabled         | `disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none`                                                                                        |

Use Framer Motion (`LazyMotion` + `domAnimation`) only for enter/exit and orchestrated sequences (toasts, modals) — simple hover/active states should stay plain Tailwind transitions, not Framer Motion, to keep bundle weight down.

## Step 6 — Class string hygiene

- If a `className` string would exceed ~12 utilities or wrap across lines, extract it via `clsx` (or `cva` for variant-based components) into a named, reusable definition — don't leave a long inline string.
- Don't manually order classes — `prettier-plugin-tailwindcss` enforces the logical order (Layout → Box Model → Typography → Background/Border → Interactivity → Responsive) automatically on save/format. Writing them out of order is fine as long as the formatter runs before the code is considered done.

## Step 7 — Icons and elevation

- lucide-react only, 1.5px stroke weight, 20px default size — don't mix in a different icon set or inconsistent stroke widths.
- Only three elevation levels exist: flat (default), `shadow-sm` (hover), `shadow-md` (active modals/dropdowns). Don't introduce a fourth level for one-off emphasis — reuse one of these three.

## If a request conflicts with the design system

If a user or task asks for a color, effect, or pattern that isn't in `SPEC.md` §6 (a new accent color, glass on a card, a font outside Montserrat/Cabin), don't implement it silently — flag that it deviates from the established design system and ask whether to proceed as a one-off or update the tokens first.
