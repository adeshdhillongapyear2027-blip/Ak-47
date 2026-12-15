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
