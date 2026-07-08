---
name: mooru_persona_archetypes
description: Core user archetypes for Mooru extension — personas that consistently surface UX/reliability patterns
metadata:
  type: project
---

## Persona Archetypes for Mooru

Over time, these archetypes have emerged as most revealing for tab-manager UX evaluation:

### 1. **Power User / Tab Hoarder** (e.g., Marcus)
- 100–300+ open tabs, fears context loss, high technical literacy, impatient with slow UX.
- **Key friction:** Scaling (DOM, search speed), Free-tier limit surprises them mid-use, keyboard shortcuts matter.
- **Reveals:** Performance at scale, onboarding gaps for limits, power-user workflows (fast keyboard nav, bulk actions).

### 2. **Skeptic / Burned-by-Competitor** (e.g., Priya)
- Has lost tabs in OneTab/similar, paranoid about reliability, will aggressively test export/import/merge behavior.
- **Key friction:** Unclear merge semantics, no explicit "data recovery" messaging, lack of manual verification affordances.
- **Reveals:** Trust-building via transparency (readable JSON, merge clarity), edge cases in import (malformed data, duplicates).

### 3. **Casual / Non-Technical User** (e.g., Jamie)
- 15–30 tabs, low technical literacy, prefers visual guidance, confused by jargon ("session", "import").
- **Key friction:** Terminology, onboarding, affordance discovery, undo.
- **Reveals:** UX clarity, terminology alignment with mental models, empty-state messaging.

### 4. **Accessibility-Focused User** (e.g., Chen)
- Screen-reader + keyboard-only, high technical literacy, hypersensitive to a11y gaps, will report ruthlessly.
- **Key friction:** Missing aria-labels, state-change announcements, keyboard-shortcut documentation.
- **Reveals:** Small a11y gaps that compound, keyboard affordance clarity, ARIA patterns.

### 5. **Privacy-Conscious User** (e.g., Yuki)
- Reads every permission, paranoid about data collection, wants explicit privacy/permission docs.
- **Key friction:** Missing PRIVACY.md, unexplained permissions (`alarms`), Pro cloud-storage mystery.
- **Reveals:** Documentation gaps, permission justification in store listing, Pro architecture transparency.

### 6. **Price-Sensitive Evaluator** (e.g., Alex)
- Limited budget, evaluates ROI, distrusts bait-and-switch, will switch to free competitor if value is unclear.
- **Key friction:** Free-tier limit rationale, paywall value proposition, "No checkout yet" confusion, competitor comparison.
- **Reveals:** Pricing messaging clarity, Free vs. Pro boundary, competitor positioning, payment completion.

### 7. **Power User / Keyboard Enthusiast** (e.g., Sofia)
- Uses keyboard shortcuts in every app, wants seamless workflow integration, explores advanced features.
- **Key friction:** Limited keyboard navigation (arrow keys, Enter-to-restore in popup), search-to-restore workflow, theme toggle not in popup.
- **Reveals:** Advanced keyboard UX, command-palette-like features, power-user workflows.

### 8. **Occasional / Student User** (e.g., Dana)
- Low-frequency saves (2–3/mo), project-based tabs, moderate tech literacy, wants simple "backup" tool.
- **Key friction:** Readable session names, session discovery after long breaks, favorites/pinning.
- **Reveals:** Session naming UX, time-format readability, organization features for low-frequency users.

## Recurring UX Patterns

### **High-Trust Signals**
- Fast, snappy restore at scale (150+).
- Export JSON is human-readable and inspectable.
- Delete-with-undo pattern is forgiving.
- Keyboard shortcut (`Ctrl+Shift+S`) works without any setup.
- Inline rename with Enter/Escape follows standard text-edit conventions.

### **High-Friction Signals**
1. **Paywall messaging undermines trust:** "No checkout yet" feels unfinished, discourages early adopters.
2. **Free-tier limit (50) is surprising:** No onboarding, no in-UI warning until paywall, feels arbitrary.
3. **Jargon & terminology:** "Session" is not intuitive for non-technical users; search scope is ambiguous.
4. **A11y gaps compound:** Missing aria-labels, state announcements, keyboard-shortcut documentation.
5. **Privacy/permission docs are missing:** No PRIVACY.md, `alarms` permission unexplained in store listing.
6. **Session names are not human-readable:** "2026-05-29 14:32" in 24-hour time is hard to parse after a long break.

### **Data-Loss Risk (None Found)**
- All personas successfully saved/restored without data loss.
- Undo on delete works reliably.
- Export/import merge behavior is correct (never overwrites).
- No corruption observed even with malformed backup files.

---

## Evaluation Heuristics for Future Sessions

When running a new persona evaluation on Mooru:

1. **Always test these flows:**
   - Save with 50+, 100+, 200+ tabs to check scaling.
   - Export, inspect JSON, import again (merge test).
   - Rename, delete, undo.
   - Search with ambiguous queries.
   - Hit the Free-tier limit.
   - Check accessibility (screen reader, keyboard-only).

2. **For each persona, ask:**
   - What surprised/delighted them?
   - What confused them or felt jargonny?
   - Would they pay for Pro? Why or why not?
   - Did they trust the extension after their session?

3. **Summarize findings in three buckets:**
   - **Data safety:** Any risk of losing tabs? Did undo/export/import work?
   - **UX clarity:** Did terminology, affordances, and error messages make sense?
   - **Trust:** Do they feel the product is finished, reliable, and fairly priced?

---

## Known Gaps (As of 2026-06-29)

- No cloud sync yet (Pro is vaporware until ExtensionPay is wired).
- Free-tier limit (50) has no onboarding or in-UI early warning.
- Accessibility review needed (a11y gaps found).
- Privacy documentation (PRIVACY.md) is missing.
- Auto-generated session names use 24-hour timestamps (not human-readable).
- Advanced keyboard navigation (arrow keys, Enter-to-restore) not yet implemented.

These are noted in `feedback.md` at the P1/P2 level.
