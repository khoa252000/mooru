# Licensing — Mooru

Covers three things people conflate: (1) the product/code IP license, (2) the Pro paid-license model, (3) the legal terms (EULA/ToS). All three matter before charging money.

## 1. Product & code license (IP)
- **Proprietary. All rights reserved.** Mooru is NOT open source.
- Only the **built extension** is distributed (via the Chrome Web Store). Source code is private (this repo).
- No one may copy, resell, redistribute, or reverse-engineer the product.
- Add a short proprietary `LICENSE` notice to the repo before any external sharing.

## 2. Pro license model (how paid access works)
- **Free tier:** core save/restore/search/export — no login required, stored locally.
- **Pro tier (~$5/mo):** cloud sync, unlimited sessions, scheduled auto-backup.
- **Provider:** ExtensionPay (Stripe-backed) or a Merchant of Record (Paddle/LemonSqueezy — handles international tax). Decide before launch (see BUSINESS.md tax note).
- **License state lives server-side** with the payment provider (e.g. `extpay.getUser()` returns paid status). The extension does NOT mint its own keys.
- **Validation flow:** on popup open / feature use → check cached license → refresh from provider in background.

### Reliability rules for licensing (CRITICAL — tie to the core promise)
1. **A license check must NEVER delete, hide, or risk a user's saved sessions.** If the check fails or the user downgrades, Pro *features* lock — saved data stays fully accessible and exportable.
2. **Offline grace:** cache last-known paid status; grant a grace window (e.g. 7 days) so a network blip or provider outage never locks out a paying user.
3. **Downgrade/cancel:** Pro features lock at period end; **never** delete synced or local data on cancellation — user can still export everything.

## 3. Enforcement philosophy (honest)
- Client-side gating **is bypassable**. Do **not** over-invest in DRM/anti-piracy — it hurts UX and wastes time. Most honest users pay; chasing pirates costs more than it saves.
- Compete on **value + reliability**, not lockdown.

## 4. Legal terms — EULA / Terms of Service (REQUIRED before charging)
Draft and publish at a public URL; link from the store listing alongside the privacy policy.
- **"AS IS", no warranty.** Despite the "never lose a tab" product goal, the legal terms must **disclaim warranties and limit liability for data loss** (standard SaaS protection). Marketing promise = build genuinely reliable; legal terms = protect yourself.
- **Acceptable use:** personal/business use of the extension; no reselling, redistributing, or reverse-engineering.
- **Subscription terms:** price, billing cycle, auto-renewal, cancellation, refund policy.
- **Account/data:** how Pro sync data is stored and deleted (cross-ref PRIVACY.md).
- **Governing law / contact.**

## 5. Merchant of Record note
If using Paddle/LemonSqueezy, **they are the seller of record** and handle VAT/sales tax globally; their buyer terms apply on top of your EULA. Recommended for a solo founder selling internationally.

## 6. Third-party licenses
- Currently **none** (no dependencies — vanilla JS). If any library/icon/font is added later, record it here and comply with its license.

## Action items (before enabling Pro)
- [ ] Choose payment provider (ExtensionPay+Stripe vs Merchant of Record).
- [ ] Implement Pro license check with **offline grace** + **data-safe failure** (rules in §2).
- [ ] Draft & publish **EULA/ToS** URL (with warranty disclaimer + liability cap).
- [ ] Add proprietary `LICENSE` notice to the repo.
