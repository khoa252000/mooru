---
name: cws-publish
description: Chrome Web Store publishing checklist for the Mooru extension. Use before submitting or updating the extension on the Chrome Web Store, or when preparing the store listing, screenshots, privacy policy, or a new version bump.
---

# Chrome Web Store publish checklist (Mooru)

Run through this before every submission. Goal: pass review first try + rank for search.

## 1. Pre-flight (code)
- [ ] `manifest.json` version bumped.
- [ ] Permissions are minimal (`tabs`, `storage`, `alarms`). Remove anything unused — extra permissions slow review and scare users. `alarms` is justified: it schedules clearing the action badge reliably after a save, surviving MV3 service-worker eviction; it collects no data.
- [ ] No remote code / external scripts (MV3 forbids it). All JS is local.
- [ ] Test load-unpacked clean: no console errors in popup or service worker.
- [ ] Verify the core promise: save → reload extension → sessions still there; export → import merges, never deletes.

## 2. Assets
- [ ] Icons: 16, 32, 48, 128 px PNG in `mooru/assets/icons/`, referenced in manifest.
- [ ] Screenshots: 1280×800 (or 640×400), 3–5 showing save, restore, search, export.
- [ ] Small promo tile 440×280 (optional but helps).
- [ ] Short demo video (optional; lifts conversion).

## 3. Listing (SEO matters — this is the free distribution)
- [ ] Title with keywords (≤45 chars so the store grid doesn't truncate it): `Mooru: Tab & Session Manager — OneTab Alt`.
- [ ] Description: lead with the pain (losing tabs), then features; include search terms users type ("save tabs", "session manager", "OneTab alternative", "restore tabs").
- [ ] Category: Productivity.
- [ ] Single purpose statement (required): "Save and restore browser tab sessions."

## 4. Privacy & compliance
- [ ] Privacy policy URL (required if you handle user data). For MVP (local only) state clearly that data stays on-device.
- [ ] Data usage disclosures filled honestly.
- [ ] If/when Pro cloud sync + Google OAuth is added: complete OAuth consent screen + possibly Google verification.

## 5. Pricing / Pro
- [ ] ExtensionPay configured; free vs Pro gating tested.

## 6. After publish
- [ ] Ask first users for reviews (reviews drive ranking).
- [ ] Run `/seed-launch`.
- [ ] Monitor reviews for the recurring complaint pattern → next features.
