---
name: ui-design
description: Mooru's UI/UX design system — premium, modern, calm aesthetic with the design tokens, layout rules, component specs, motion, dark mode, and accessibility standards to follow. Use when designing, building, redesigning, or reviewing any Mooru UI (popup, options page, paywall, empty states) so the result looks high-end and feels effortless.
---

# Mooru UI/UX design system

The product is sold on **trust + honesty** ("never lose a tab"). The UI must *feel* that: calm, precise, fast, never flashy. Premium = restraint, not decoration. Every screen should look like it was designed by someone who respects the user's attention.

## Non-negotiable constraints (from CLAUDE.md — read first)
- **Vanilla CSS + ES modules. NO frameworks, NO build step, NO deps, NO web fonts** (CDN fetch is fragile + slow + privacy noise). Use the system font stack.
- Popup is **~380px wide, ≤560px tall**. Design for a narrow, dense, scroll-inside-one-region surface — not a webpage.
- Must stay **snappy with thousands of saved tabs** — see Performance. Aesthetics never cost responsiveness.
- All CSS lives in the relevant stylesheet (e.g. `src/popup/popup.css`); keep tokens in `:root`.

## Design principles
1. **Calm over busy.** One accent color, lots of neutral, generous whitespace. The tab list is the hero — chrome recedes.
2. **Depth through subtlety.** Soft shadows + 1px hairline borders + layered surfaces, never heavy borders or bright fills everywhere.
3. **Motion is feedback, not entertainment.** 120–200ms, ease-out, only on user-initiated change. Always honor `prefers-reduced-motion`.
4. **Every state is designed** — loading, empty, error, success, large-library. Empty/error states are where trust is won or lost.
5. **Honest & reversible.** Destructive actions need confirmation + undo. Never a sudden modal that blocks. This *is* the brand.
6. **Accessible by default** — keyboard-first, visible focus, AA contrast, real semantics. A tab manager is a power-user tool; power users live on the keyboard.

## Design tokens (drop into `:root`; support dark mode)
Refine the current ad-hoc values toward this scale. Keep names stable so JS/markup don't churn.

```css
:root {
  /* Surfaces — layered, not flat */
  --bg:        #fbfbfd;   /* app background, slightly off-white (warmer than pure #fff) */
  --surface:   #ffffff;   /* cards sit above bg */
  --surface-2: #f4f4f7;   /* hover / nested */
  /* Text */
  --fg:        #18181b;   /* near-black, never pure #000 */
  --muted:     #71717a;   /* secondary text, meta */
  --faint:     #a1a1aa;   /* timestamps, counts */
  /* One accent only */
  --accent:        #4f46e5;  /* indigo — calmer/more premium than generic blue */
  --accent-hover:  #4338ca;
  --accent-soft:   #eef2ff;  /* tinted background for selected/active */
  --danger:        #e11d48;
  --danger-soft:   #fff1f2;
  /* Lines & depth */
  --border:    #ececf1;            /* hairline */
  --ring:      #4f46e5;            /* focus ring */
  --shadow-sm: 0 1px 2px rgba(16,17,26,.06);
  --shadow-md: 0 4px 16px rgba(16,17,26,.10);
  /* Shape & rhythm — 4px base scale */
  --r-sm: 6px;  --r-md: 10px;  --r-lg: 14px;
  --sp-1: 4px; --sp-2: 8px; --sp-3: 12px; --sp-4: 16px; --sp-5: 24px;
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", system-ui, sans-serif;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0f0f12; --surface: #18181b; --surface-2: #232329;
    --fg: #f4f4f5; --muted: #a1a1aa; --faint: #71717a;
    --accent: #818cf8; --accent-hover: #a5b4fc; --accent-soft: #1e1b4b;
    --danger: #fb7185; --danger-soft: #2a1015;
    --border: #2a2a31;
    --shadow-sm: 0 1px 2px rgba(0,0,0,.4);
    --shadow-md: 0 4px 16px rgba(0,0,0,.5);
  }
}
```

Rules: **one accent color** total. Use `--accent-soft` for selected states, not full-saturation fills. Type scale stays tight: 11px (meta) · 13px (body) · 15px (titles) · 600 weight max for emphasis (avoid 700+ in a small popup).

## Layout (popup)
- **Sticky top bar:** logo/wordmark left, primary action right. Stays put while the list scrolls.
- **Search** directly under the bar — also sticky; this is a power-user's main entry point. Instant filter (debounce ~80ms), with a clear (✕) affordance and result count.
- **Session list** is the single scroll region (`overflow-y:auto`, custom thin scrollbar). Cards: `--surface`, `--r-md`, `--shadow-sm`, hairline border, `--sp-3` padding, `--sp-2` gap.
- **Footer** for secondary/low-frequency actions (export/import) — quieter, separated by a hairline.
- Generous internal spacing; let it breathe even when narrow. Density comes from hierarchy, not cramming.

## Component standards
- **Buttons:** one *primary* (filled `--accent`) per view max; rest are *ghost/secondary* (transparent, hairline border, fill `--surface-2` on hover). Destructive = `--danger` text, soft-danger bg on hover only. Min hit target 28px tall. `:active` nudges 1px / slight scale(.98).
- **Session card:** name (15px/600) + meta line (`--faint`: tab count · relative time). Row actions (Restore / ⋯) reveal on hover/focus on desktop, but **always visible on keyboard focus**. Tab favicons as 16px leading icons; lazy-load; fallback to a neutral globe glyph.
- **Inputs:** hairline border, `--r-sm`, focus = 2px `--ring` outline (use `outline`, not box-shadow swap that shifts layout).
- **Confirmation (delete):** inline two-step (button morphs to "Confirm? · Cancel") rather than a blocking modal — faster, less jarring, reversible feel. Pair destructive actions with a brief **Undo** toast.
- **Toasts:** bottom, `--shadow-md`, auto-dismiss ~4s, single line. Used for save/restore/delete confirmations + undo.

## States (design all of them)
- **Empty (first run):** friendly headline + one-line value prop + the primary "Save all tabs" CTA centered. This is onboarding — make it inviting, not a blank box.
- **Empty (no search results):** "No sessions match '<q>'" + clear-search link.
- **Loading:** skeleton rows (shimmer respecting reduced-motion), never a spinner-on-blank.
- **Error:** plain-language, never raw error codes; offer the safe action (e.g. "Export backup"). Errors must reinforce trust, not break it.
- **Large library:** see Performance.

## Motion
- Transitions only on `transform`/`opacity` (compositor-friendly). 120ms hover, 180ms enter/exit, ease-out.
- New session card: subtle fade+rise on add; collapse on delete. Search filtering: instant, no animation (latency would feel slow).
- Wrap every transition in `@media (prefers-reduced-motion: no-preference) { … }`.

## Accessibility (hard requirements)
- Full keyboard flow: Tab order logical; `/` focuses search; Enter restores focused session; Esc clears search. Document shortcuts.
- Visible `:focus-visible` ring on every interactive element (never `outline:none` without a replacement).
- Contrast ≥ 4.5:1 for text (verify `--muted`/`--faint` on their backgrounds in both themes).
- Semantic HTML: real `<button>`, `<ul>/<li>`, labelled `<input>`. ARIA only to fill gaps (e.g. `aria-live` for toasts, `aria-label` on icon-only buttons).
- Respect `prefers-color-scheme` and `prefers-reduced-motion`.

## Performance (aesthetics must not break the core promise)
- With 1000s of tabs, **do not render every tab DOM node.** Show top N (e.g. 5) per collapsed card + "+N more"; expand on demand. Consider virtualized/windowed rendering for the session list if counts get large.
- Favicons: `loading="lazy"`, fixed size to avoid layout shift, cheap fallback glyph.
- Avoid layout-thrashing animations; batch DOM writes. Search filter must feel instant at scale (debounce + cheap matching).

## When implementing UI for Mooru — checklist
- [ ] Loaded this skill's tokens into `:root`; only one accent color used.
- [ ] Light **and** dark mode both look intentional (test both).
- [ ] All five states designed (empty-first-run, empty-search, loading, error, populated).
- [ ] Keyboard: search focus, restore, delete-with-undo, esc — all work; focus ring visible.
- [ ] `prefers-reduced-motion` and `prefers-color-scheme` respected.
- [ ] Tested with a synthetic large library (1000s of tabs) — still snappy.
- [ ] No new dependency, no web font, no build step introduced.
- [ ] Docs updated per CLAUDE.md (ARCHITECTURE/CHANGELOG/WBS) if the UI change is a feature.
```
