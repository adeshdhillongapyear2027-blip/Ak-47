# Wakeru — business model (v2, 16 Dec 2026)

**Primary model: Wakeru for Properties.** Residents use Wakeru free; property operators pay for the building tools.

## Why a property would pay (evidence, not assumptions)
- Rule-breaking bags are left behind at collection points; in Ichikawa, 72.5% of the worst points (5+ bags) served only apartment buildings (S2). Someone at the building clears them.
- Collection points are maintained by residents or building managers (nippon.com).
- Kyoto legally requires every apartment owner/manager to inform residents of sorting rules (S4).
- Foreign residents name garbage rules as the top rule they didn't know (S3); 4.28M foreign residents (S1).
- **Not claimed:** fines for landlords. Selling point = less staff time, fewer left-behind bags and complaints, better resident onboarding.

## Product (built, working)
Register building → official days auto-filled (Bunkyo) or entered → notices EN/JA → unique QR (random id) → printable bilingual A4 sign → residents scan, building loads → manager edits centrally with a private key; QR never changes.

## Pricing hypotheses (to validate in pilots)
| Plan | Price | For |
|---|---|---|
| Residents | Free | Everyone |
| Pilot | ¥0 for 3 months | First buildings |
| Building | ¥1,980 / building / month | Apartments, share houses, dorms |
| Portfolio | Custom (≈ per-unit for 10+ buildings) | Management companies |
Per-building beats per-unit for small operators (simple); portfolio pricing for management companies.
**Break-even for a building:** ≈ 60 min of staff time saved per month at ¥2,000/h. Gemini cost ≈ ¥0.15/scan → 40 residents × 10 scans ≈ ¥60/month, so gross margin is high.

## Alternatives compared
| Model | Payer | Verdict |
|---|---|---|
| Property subscription | Operator | **Primary** — recurring problem, clear buyer |
| Municipal licensing | Ward | Later — long procurement; use Bunkyo verification as proof |
| White label for management companies | Large operator | Portfolio tier |
| Sponsored listings (disposal services) | Businesses | Risky for trust; only clearly labelled, later |
| Partner-funded rewards | Cafés/retailers | Future; needs verification of real disposal + fraud control; not in MVP |
| Resale / recycling referrals | Marketplaces | Small; links exist today without affiliation |
| Airbnb / hotels | Hosts | Guest instructions only — their waste is business waste |

## B2C: consumer models challenged (v3)
Prices below are **proposals**, not validated demand. No payments are live.
| Model | Customer problem | Willingness to pay | Frequency | Free alternatives | Price idea | Verdict |
|---|---|---|---|---|---|---|
| Tourist pass | Where to throw a bottle | Very low | Few days | Konbini, hotel bin | ¥300 | **Rejected** — tiny problem, short use, free alternatives |
| Premium subscription (reminders, history) | Forgetting days | Low | Weekly | Ward app, paper calendar | ¥300/mo | **Rejected** — essential guidance must stay free; reminders are free in ward apps |
| Family accounts | Shared household | Low | — | Share the phone | — | Rejected |
| Rewards / points | Motivation | Users want rewards, nobody pays for them | — | Real 7-Eleven PET machines already give nanaco points (N4) | — | **Removed**; we point users to real incentives instead |
| Referrals to resale / donation | Leftover furniture | Paid by platform | At move-out | Jimoty, Mercari direct | Commission | Later — no affiliation exists today |
| **Move-out & big-item helper** | Clearing a room: oversized booking in Japanese, stickers, appliance-law items, PCs, unlicensed collectors (>2,000 complaints FY2021, N5) | **Highest**: one-off, stressful, deadline, money already being spent | Once per move (students and expats move often) | Ward phone line in Japanese; risky "free pickup" trucks | **¥1,480 one-time concierge** (proposed) | **Chosen.** Free plan in-app now; paid concierge measured by waitlist sign-ups before any build |

**Validation plan:** waitlist form in the app (`moveout-waitlist`, no payment). Success signal: ≥10% of users who open a plan join the list. Future revenue: concierge fee + referral fees from *licensed* collectors (none signed).

## Sanpo-yoshi
Resident: right first time, no rejected bags. Building: less staff time and complaints. Society: cleaner collection points, more recycling and reuse.
