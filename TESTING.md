# Testing

**Automated** (local server with fixtures for Gemini and GSI):
```
node tests/server.js &
node tests/api.test.js     # API validation, limits, rules engine
python3 tests/ui.test.py   # full journeys at 390x844 and 360x740, screenshots in tests/output/
```

**Results**

| Date | Suite | Result |
|---|---|---|
| 2026-12-15 | API + rules | 20/20 |
| 2026-12-15 | UI | 45/45 |

**Not yet tested:**
- real Gemini responses (needs the deployed key);
- live Overpass and OpenStreetMap tiles (blocked in the build sandbox);
- physical phones;
- real users.

See the user-test kit (to be added in `docs/`).

## Live AI test · 16 Dec 2026 (wakeru-japan.netlify.app, real Gemini)
| Item | Result |
|---|---|
| PET bottle with cap + label | ✓ 3 parts: bottle / cap / label |
| Plastic snack packaging | ✓ plastic packaging |
| Aluminium can | ✓ drink can |
| Glass jam jar | ✓ jar + metal lid (2nd run, after 503 retry) |
| Newspaper | ✗ Google 503/timeout twice → retry-on-timeout added |
| Cardboard box | ✓ cardboard, >30 cm |
| AA batteries | ✓ dry battery |
| Broken umbrella | ✓ metal, broken, >30 cm |
| Smartphone | ✓ mobile phone |
| Greasy pizza box | ✓ dirty paper (2nd run) |
Failures were Google free-tier overload (503), not wrong answers. Typical successful scan: 1–4 s.

## v2 automated tests (16 Dec)
`node tests/server.js &` then `node tests/api.test.js` (23 checks) and `python3 tests/ui.test.py` (73 checks: 390 & 360 px journeys, location allowed / denied / absent, search, map filters & detail, cached scans, Saved, property create → edit → resident QR, business page).
Map tiles are stubbed locally (the sandbox can't reach OpenFreeMap); the real tile look must be checked on the live site.

## Live checks · 16 Dec 2026 (wakeru-japan.netlify.app, real services)
- Real photo (CC BY 4.0 photo of a PET bottle, uploaded through "Upload a photo"): recognised "PET bottle" 98%; body → Bottles·cans·PET (official Bunkyo rule, next: today by 8:00), cap → Plastic (Sat). First attempt failed while Google's free tier was overloaded (clear "AI is busy" message shown).
- Address search 本郷3丁目 → Bunkyo first; official Hongo 3-chome days applied; home preview shows real nearby recycling points from OSM tiles.
- Map: real OpenFreeMap tiles with English + Japanese labels; Overpass down → tile fallback lists 70 points (55 bins, 15 recycling) around Todaimae.
- Not yet checked on a physical phone: GPS permission prompt (iPhone Safari / Android Chrome), camera capture.
