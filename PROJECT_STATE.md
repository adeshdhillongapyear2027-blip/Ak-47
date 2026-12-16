```yaml
project: Wakeru
version: v3.0 (nearby tiers, community reports, move-out helper, brand refresh)
current_phase: V3 → DEPLOY → EXTERNAL USER TESTS
last_verified_checkpoint: "2026-12-16 JST · local API 26/26, UI 93/93 (390 + 360 px)"
deployment_url: https://wakeru-japan.netlify.app
hosting: "Netlify Free (300 credits/month, ~15 per deploy) + Netlify Functions + Netlify Blobs (map tile cache, property profiles)"
repository: https://github.com/adeshdhillongapyear2027-blip/Ak-47
ai_model: "gemini-flash-lite-latest (only model with free quota on our key)"
map_stack: "MapLibre GL 5 (vendored) + OpenFreeMap tiles (free, no key) + OSM data via Overpass, cached per tile in Blobs"
navigation: [Home, Map, Scan, Saved, Profile]
removed_in_v2: [points, levels, achievements, check-ins, Rewards tab, dark theme]
verified_features_local: [onboarding 4 steps, GPS + confirm, denied-location help + search, official Bunkyo days by area, home collection/scan/map/recent, full calendar, MapLibre map + filters + detail + save, typed scan + cached repeat, Saved tabs, property create/edit/QR/sign, resident QR flow]
verified_live_16_dec: [v2 deployed, real map tiles (bilingual), Blobs tile cache (Overpass data cached), tile fallback when Overpass down, address search ranked, official Hongo days, home preview, real photo scan (PET 98%)]
not_yet_verified_live: [GPS prompt + camera on a physical iPhone/Android, Netlify Forms submission, property create on live Blobs]
known_limits: ["Official days: Bunkyo only", "Accounts/sync not built (guest only, disclosed)", "Japanese UI language not built (bilingual labels only)", "Bin data = OSM community, sparse in Japan"]
manual_actions_required: ["5 external user tests (Wed 16 Dec)", "Phone check of location + camera (2 min)"]
next_action: "5 external user tests; then Deck v3 with results"
deck: "https://claude.ai/artifact/BjNj7rc9hhMVFPHrsbVigU (v2.0 published 16 Dec)"
rollback_commit: b094e24 (v2.1 live before v3)
```
