# Kaizen log (改善)

Each entry is one change, made because of something actually observed. Team feedback and tester feedback are marked separately.

| Ver | Date | What we saw | What we changed | Evidence |
|---|---|---|---|---|
| v1 | 14 Dec | — | First artifact prototype (photo → bins) | artifact history |
| v2 | 14 Dec | Team: umbrella answer hedged ("some wards treat >30 cm as oversized") | Ward-verified rules (Bunkyo) | artifact history |
| v5 | 14 Dec | Team: competitor recording (Trash Lens) | Calendar-photo reader, fix-item, resale links | artifact history |
| v8 | 14 Dec | Team: could select every day or no day | Day limits and required days | artifact history |
| v11 | 15 Dec | Audit: artifact link not openable by judges; AI only inside Claude | Public web app + server AI; rules engine separated from AI | this repo |
| v11 | 15 Dec | Audit: Bunkyo collects dry batteries at drop-off boxes, not as "hazardous" | Rules rebuilt from official item list (B3/B4) | SOURCES.md |
| v11 | 15 Dec | Design review: "Fix" box competed with the result | Collapsed to "Wrong item? Fix it" link | tests/output/05 |

| v2.0 | 16 Dec | **Founder acceptance test** (Adesh, live site): location not requested properly / didn't work | Diagnosis: no permission explainer, low-accuracy single attempt, map silently fell back to a Tokyo default. Now: explicit permission step, high-accuracy then fallback, accuracy shown, confirm-or-correct, browser-specific help when denied, address/station search (GSI + OSM Nominatim). Map never substitutes a default place. | tests/output/03–04, 14 |
| v2.0 | 16 Dec | Founder: collection days must be on the home screen | Collection card is the first block: today/next, category pills, 7-day strip, full 2-month calendar, source line. Bunkyo days now filled **from the official area calendar** (32 areas, 15 calendars, cross-checked). New-Year no-collection days excluded. | 06, 07 |
| v2.0 | 16 Dec | Founder: map visually unacceptable and unreliable | Leaflet raster → MapLibre GL vector map (OpenFreeMap, bilingual labels), clustering, filters that only show categories present in the data, bottom sheet list, place detail with source/access/directions, save place. Data cached per tile in Netlify Blobs so Overpass outages serve the last good copy. | 08, 09 |
| v2.0 | 16 Dec | Founder: home needs a map preview | Live mini-map with nearest real point, distance, walk time; tap opens full map. Asks for location instead of guessing. | 06 |
| v2.0 | 16 Dec | Founder: points have no purpose | **Removed** points, levels, achievements, check-ins, "+10/+15/+20". Rewards tab → **Saved**: scan history (reopen without AI; repeat typed scans reuse the saved answer), saved places, reuse notes (labelled self-reported). | 11 |
| v2.0 | 16 Dec | Founder: features exist to look comprehensive (Hikizan) | Removed: points, rewards tab, check-in buttons, "I sorted it correctly", dark theme, separate mode toggle (now in the location chip). | — |
| v2.0 | 16 Dec | Founder: monetisation not compelling | Wakeru for Properties: business page with sourced problem evidence, ROI calculator, plans marked as hypotheses; property profiles stored server-side with random id + secret edit key, so the printed QR never changes; printable bilingual A4 sign. | 15–18 |

| v2.1 | 16 Dec | Live check: every public Overpass server down (de: no reply; kumi/coffee: missing database) → empty map | Fallback reads OSM bins & recycling points from the vector map tiles already on screen (110 bins / 68 recycling points around Hongo); filters limited to what that data supports | live check |
| v2.1 | 16 Dec | Live check: “本郷3丁目” search listed Hokkaido first | Results ranked by distance to the user's area, Tokyo first otherwise | live check |
| v2.1 | 16 Dec | Live check: grey bin markers hard to see; map credit covered preview caption | Larger, darker markers; credit moved to top corner | live check |

**External user tests (T01–T05): not done yet. The founder test above is internal and is not counted as user testing.**
| v3.0 | 16 Dec | Founder: "the nearest bin is too far away" | Map shows three tiers: **Confirmed**, **Community-mapped**, **Ask first** (konbini, supermarkets, stations, drink vending boxes; dashed pins, explicit "not a confirmed bin" note with the real rule). Ranked by distance + confidence; est. walking minutes | UI tests |
| v3.0 | 16 Dec | Founder: scan result and map felt separate | Result → "Nearest place for this" opens the map filtered for that item | UI tests |
| v3.0 | 16 Dec | Founder: sparse OSM data | Community reports: "Still here? Yes / It's gone", "Report a bin" with accepted items; shown as community, unverified | API + UI tests |
| v3.0 | 16 Dec | Founder: consumer side has no business model | Free move-out helper from official contacts; proposed ¥1,480 concierge with waitlist (no payment) | UI tests |
| v3.0 | 16 Dec | Founder: design too plain | v3 brand: vermilion/matcha/sky accents, vivid category colours, welcome illustration, scan animations, custom map pins (docs/BRAND.md) | screenshots |
| v3.0 | 16 Dec | Founder: home too busy without location | One "Set your area" card; denied location jumps straight to search; New Year notice is one line | UI tests |
| v3.1 | 17 Dec | Review feedback: scanner didn't clearly say which bin each part goes in | Result is now part → bin (icon, bin picture, EN/JP), prep step, next day; the reasoning sits in a "Why?" that is closed by default; reuse ideas moved below the answer | UI tests |
| v3.1 | 17 Dec | Review feedback: calendar hard to find; Home order | Home is now Scanner → Map → My collection calendar, with a "Next collection" preview, full month inline, reminders | UI tests |
| v3.1 | 17 Dec | Review feedback: konbini on the map | Konbini filter, chain names (7-Eleven, Lawson, FamilyMart, Ministop, Daily Yamazaki…), hours, restrictions; kept separate from public bins and marked "Ask first" | UI tests |
