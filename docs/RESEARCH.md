# Research and business model (verified 15 Dec 2026)

## Verified facts (for the pitch)

| # | Claim | Source | Confidence |
|---|---|---|---|
| F1 | **4,281,026** foreign residents in Japan at end-June 2026, a record. Tokyo: **824,486**. | Immigration Services Agency press release, 令和8年6月末 — https://www.moj.go.jp/isa/publications/press/13_00070.html | High |
| F2 | Among residents who received a life orientation, the most useful topic was **garbage disposal (ごみ出し), 76.0%**. | ISA, 令和4年度 在留外国人に対する基礎調査 summary — https://www.moj.go.jp/isa/content/001415875.pdf | High (FY2022 data) |
| F3 | Tourists' **#1 trouble while travelling = too few trash bins (17.2%)** for the second survey running. FY2025 survey, 4,110 respondents at 5 airports. | Japan Tourism Agency, 28 Apr 2026 — https://www.mlit.go.jp/kankocho/news08_00039.html | High |
| F4 | Bunkyo requires PET bottles with cap and label removed, rinsed and crushed; caps and labels go out on plastic day. | B5 in SOURCES.md | High |
| F5 | **Minpaku (Airbnb-type) waste is business waste.** Hosts must use a licensed collector and cannot use household collection points. Putting it out at household points can count as illegal dumping (Kobe and Kawasaki cite up to 5 years / ¥10M). | Shinjuku-ku — https://www.city.shinjuku.lg.jp/kankyo/seiso01_002057.html ; Kobe flyer — https://www.city.kobe.lg.jp/documents/10007/minpaku_flyer.pdf ; Kawasaki — https://www.city.kawasaki.jp/280/cmsfiles/contents/0000094/94113/tadasiigominodasikata(R7.9).pdf | High |
| F6 | Rules differ by municipality. Multilingual leaflets, apps and AI guidance are spreading where many foreigners live. | nippon.com explainer — https://www.nippon.com/ja/articles/print/362 | Medium |

**Not yet found:** an official statistic on how many bags are left behind with warning stickers, or a cost to landlords. Do not claim one.

## What this changes in the business model

1. **Airbnb / minpaku hosts are not a fit for household-rule guidance.** Their guests' waste is business waste with different rules and a contracted collector. Wakeru must not tell those guests to use household points.
   - Future option: a host-configured "guest sorting card" that follows the host's collector categories.
   - Not in the MVP. Not claimed.
2. **Primary paying segment: operators of long-term housing for foreign residents.** Share-houses, student and company dormitories, rental management companies.
   - Their residents' waste is household waste, so municipal rules apply.
   - The operator's pain, to be validated: resident onboarding, complaints from neighbours and cleaners, staff time answering sorting questions.
3. **No fines claim.** We found no verified basis that ordinary landlords are fined for tenants' sorting. Pitch it as operational friction, not legal risk.

## Pricing hypothesis (unvalidated)

| Item | Value | Basis |
|---|---|---|
| Model | Per building per month, free for residents | Simplest to sell. One QR per building. |
| Hypothesis | **¥3,000 / building / month** (≈ ¥75/room for a 40-room share-house); first month free | Assumption. Test with ≥3 operators. |
| AI cost per scan (paid tier) | ≈ US$0.001 (≈ ¥0.15) | Gemini Flash paid tier ~$0.30/M input, $2.50/M output (ai.google.dev pricing, Dec 2026); ~1k input + ~300 output tokens per scan |
| Example | 40 residents × 10 scans/month = 400 scans ≈ US$0.40 AI cost vs ¥3,000 revenue | Assumption on usage |
| Gross margin | >90% before hosting and support | Assumption |
| Break-even (illustrative) | ~35 buildings cover ¥100k/month of fixed costs | Assumption |

**Secondary (later):** ward licensing (wards already fund multilingual guidance and apps), sponsored reuse rewards from local shops, referral to licensed pickup and buy-back services. Essential guidance stays free.

## Competitors (re-verify before showing names on a slide)
- **Trash Lens:** AI camera, about 500 municipalities, many languages, calendar from photo.
- **さんあ〜る (3R):** municipal app used by many cities.
- **Ward apps.**

**Defensible combination:**
1. Per-part split with the official source shown.
2. Reuse first.
3. Public bins and recycling map for visitors (the #1 tourist complaint).
4. Building QR onboarding with no download.

Do not claim "first" or "only".
