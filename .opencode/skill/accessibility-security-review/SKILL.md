---
name: accessibility-security-review
description: Use before marking any milestone or feature complete for the Ares Coach App project — runs a WCAG 2.1 AA accessibility pass and an OWASP-aligned security pass over the code just written. Use explicitly at the end of a task, not during initial implementation.
license: MIT
compatibility: opencode
---

# Accessibility & Security Review

This is a checklist pass, run once a feature's implementation looks functionally complete — not a substitute for building accessibly/securely from the start (see `component-generator` and `AGENTS.md` §2 for that). Treat this as the final gate before calling a task done.

## Accessibility Checklist (WCAG 2.1 AA)

- **Semantic HTML first** — is every interactive element a real `<button>`, `<a>`, `<input>`, etc.? Flag any `<div onClick>` pattern standing in for a real interactive element.
- **Keyboard navigation** — can every interactive element be reached and activated with Tab/Enter/Space alone, with no mouse? Check modals trap focus correctly and return focus on close.
- **Focus visibility** — does every focusable element show the `focus-visible` ring defined in the `tailwind-design-system` skill? Flag any place focus outline was removed without a replacement.
- **Color contrast** — re-check every text/background and icon/background pairing introduced in this task against WCAG AA (4.5:1 normal text, 3:1 large text/UI elements), in both light and dark mode.
- **Images** — does every `<img>` (especially progress photos) have meaningful `alt` text? Decorative images only should have `alt=""`.
- **Form labels** — does every input have an associated, visible label (not just a placeholder standing in for one)?
- **ARIA used sparingly and correctly** — only where semantic HTML genuinely can't express the pattern (e.g., a custom combobox); flag any ARIA attribute that duplicates what semantic HTML would already provide for free.
- **Screen-reader announcements** — do toasts and dynamic content changes (e.g., a compliance rate updating after a check-in) use appropriate live-region behavior so a screen-reader user isn't left unaware of the change?

## Security Checklist (OWASP-aligned)

- **Input validation** — does every form and every data-access function boundary validate input with Zod before it's used, per `AGENTS.md` §2? Flag any path where user-entered data (client intake notes, check-in notes, coach bio) reaches storage or render without validation.
- **XSS / sanitization** — is any user-entered text ever rendered via `dangerouslySetInnerHTML`? If so, confirm it passes through DOMPurify first — if it doesn't, that's a blocking issue, not a note.
- **Secrets** — does the code reference any Supabase key, API token, or credential directly in source rather than via an environment variable? Flag immediately if found.
- **No dynamic code execution** — confirm no `eval`, `new Function(...)`, or similar construct exists anywhere touched by this task.
- **Auth boundaries respected** — for anything touching Supabase Auth, confirm the code doesn't assume a session exists without checking — no route or data call should silently proceed for an unauthenticated state.
- **Dependency check** — does this task introduce any new library? Confirm it was chosen deliberately (matches `SPEC.md` §1's stack) and isn't an ad hoc addition that bypasses the project's bundle-size/tree-shaking requirement.

## Output

For each checklist item, report a clear pass/fail/not-applicable — don't silently skip an item because it seems unlikely to be a problem. If anything fails, fix it before considering the task done; do not present a feature as complete with a known accessibility or security gap "to address later."

## If a checklist item reveals a design or spec gap

If the review surfaces something `SPEC.md` doesn't address (e.g., no defined behavior for an empty `alt` text case, or a data field that should arguably be validated but isn't specified), stop and ask the user rather than deciding unilaterally how to resolve it.
