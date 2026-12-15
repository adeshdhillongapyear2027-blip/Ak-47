```yaml
project: Wakeru
current_phase: DEPLOYED → USER TESTING
last_verified_checkpoint: "2026-12-16 00:20 JST · live site + real Gemini verified; local API 23/23, UI 45/45"
architecture: "Vanilla static app on Netlify + Netlify Functions (netlify/functions/* wrap api/*.js): /api/scan (Gemini), /api/locate (GSI), /api/places (OSM Overpass, CDN-cached), /api/health; rules engine data/rules.js"
deployment_url: https://wakeru-japan.netlify.app
hosting: "Netlify Free (300 credits/month; ~15 per production deploy). Vercel abandoned: phone verification."
repository: https://github.com/adeshdhillongapyear2027-blip/Ak-47
ai_model: "gemini-flash-lite-latest (only model with free-tier quota on our key; flash-latest = 429, 2.5-flash/2.5-flash-lite = 404)"
verified_features: [live site public, /api/health ai_configured true, /api/locate Bunkyo, real Gemini text scans, live end-to-end UI scan (jam jar, 4 s), onboarding, rules engine, building QR, points]
live_ai_test_2026_12_16: "10 items: first run 7/10 OK (PET, snack packaging, can, box, AA batteries, umbrella, smartphone); 3 failed on Google 503 overload → added retries; retest: jam jar + pizza box OK, newspaper timed out once → retry-on-timeout added"
untested_features: [photo scans from a real phone camera, calendar photo, map with live OSM data (public Overpass servers down 16 Dec 00:00 JST), .ics in real calendars]
known_bugs: ["Map: shows 'try again' while public Overpass servers are down"]
manual_actions_required: [5 real user tests (Wed 16 Dec)]
remaining_p0: [user tests, map data snapshot fallback, deck v2/v3, 1-min video, rehearsals]
cost_to_date: "$0"
risks: [Netlify credits run out if we deploy too often (site pauses), Gemini free-tier 503s at peak, Overpass outages, only Bunkyo verified]
next_action: "Retry map when Overpass recovers; bake an OSM snapshot of demo areas as fallback"
```
