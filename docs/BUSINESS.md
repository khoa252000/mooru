# Business & Monetization — Mooru

## Model: freemium (Chrome extension)
- **Free:** save/restore tabs, search, local JSON export/import backup.
- **Pro (~$5/month):** cloud sync across devices, unlimited sessions, scheduled auto-backup.
- Billing handled by **ExtensionPay** (no payment backend to build).

### Launch sequencing — free-only first, Pro later
- **At launch:** ship **free-only** (`FREE_ONLY_MODE = true` in `license.js`). The 50-session
  free cap is lifted, there is no checkout, and the paywall shows an honest "Pro is coming
  soon". No buy-now dead-end while ExtensionPay is unwired.
- **Why:** a new listing is invisible until reviews accumulate, and a non-functional
  checkout frustrates the exact OneTab/Toby refugees we want as advocates. Free-only
  removes friction, grows the user base, and feeds the review → ranking flywheel.
- **When Pro turns on:** once there is a user base + reviews, flip `FREE_ONLY_MODE = false`
  and wire ExtensionPay. The cap and paywall return unchanged. This is a **timing** change,
  not a model change — revenue still comes only from Pro subscriptions (see below).

## How the money is actually made
1. User installs the free extension (found via Chrome Web Store search).
2. They rely on it daily (save/restore tabs) → habit + trust.
3. Heavy users hit free limits or want sync across devices → upgrade to **Pro $5/mo** (recurring).
4. Revenue = monthly Pro subscriptions. Chrome Web Store / ExtensionPay handle payment + payout.

→ **You sell software (a subscription), not ads, not data.** Income is recurring and platform-collected.

## Target math (goal = 5M VND/mo ≈ $200)
- At $5/mo Pro → need **~30–40 Pro users**.
- Freemium conversion 2–5% → need **~600–1,400 free active users**.
- Chrome Web Store organic search supplies free users once the listing ranks.

## Potential (scenarios)
| Free installs | Pro (2–5%) | Revenue/mo |
|---|---|---|
| 2,000 | 40–100 | $200–500 (≈ goal) |
| 10,000 | 200–500 | $1,000–2,500 |
| 50,000 | 1,000–2,500 | $5,000–12,500 |
Category supports million-user tools (Session Buddy ~3M+), so the goal is the floor, not the ceiling.

## Realistic revenue expectations (harsh — read this)
Base rate: ~70% of extensions/micro-SaaS earn <$1k/mo; most first products make pocket money or fail. A brand-new listing is nearly invisible until reviews accumulate. With the founder's hard constraint (one-time seed, no ongoing marketing), the upside is capped.

First 3–6 months, realistic bands:
| Scenario | Likelihood | Pro users | Revenue/mo |
|---|---|---|---|
| Flop (weak seed, few installs) | ~45–55% | 0–10 | $0–50 |
| Modest | ~30% | 10–30 | $50–150 |
| Goal hit (everything clicks) | ~15–20% | 30–60 | $150–300 (≈5M VND+) |
| Upside (catches the wave) | <5% | 100+ | $300–1k+ |

**Hitting 5M VND/mo on the first product is ~1-in-5.** Most-likely single outcome is pocket money for months. The biggest lever to move from "modest" to "goal" is doing MORE than one seed (repeat distribution / build-in-public) — which conflicts with the no-marketing constraint. Honest framing: treat this first extension as a learning + asset bet; reliable 5M VND usually comes from relaxing marketing OR a 2nd–3rd product (portfolio).

## Distribution
- **Primary (free):** Chrome Web Store SEO — keyword-rich listing title/description.
- **One-time seed:** OneTab/Toby refugee threads (Reddit, Product Hunt) → first ~50–100 users + reviews → store ranking flywheel. See `/seed-launch`.
- Not ad-dependent, not policy-fragile (unlike YouTube/AdSense models).

## Cost structure
- MVP: ~$0 (no server, no AI; local-only). Just dev time.
- Pro phase: small VPS for sync (already owned) + ExtensionPay fee.
- Margin: very high (typical extension/micro-SaaS 70%+).

## Free-tier monetization — considered & REJECTED
Do NOT monetize free users via ads / third parties:
- In-popup ads = pennies (tiny surface) + Chrome ad-policy risk.
- Injecting ads into pages / search-default or new-tab hijacking = policy violation → removal, and user-hostile.
- Selling browsing data = privacy/policy violation, destroys trust. Hard no.
- Affiliate = poor fit (no purchase intent in a tab manager).

Reason: it contradicts the "reliable + honest pricing" brand (our users are fleeing user-hostile monetization), risks store removal, earns almost nothing, and kills the Pro funnel. **The free tier is the distribution funnel, not a revenue source:** free users → reviews → ranking → more installs → Pro conversions. One Pro user is worth far more than ad pennies from thousands of free users. Revenue comes ONLY from Pro subscriptions.

## Competitive wedge
Incumbents lose tabs + use bait-and-switch pricing. Mooru wins on **reliability + honest pricing**, timed to the OneTab v2 / Toby pricing-backlash migration wave.

## Risks
- Crowded category (mitigate: sharp positioning, reviews, timing).
- Free incumbents (mitigate: make Pro/cloud-sync genuinely worth $5).
- Chrome native Tab Groups (doesn't solve "save & never lose").
```
