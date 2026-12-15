```yaml
project: Wakeru
current_phase: BUILD → DEPLOY
last_verified_checkpoint: "2026-12-15 22:30 JST · API 20/20, UI 45/45 (local, fixtures)"
architecture: "Vanilla static app + Vercel functions (/api/scan Gemini, /api/locate GSI) + rules engine data/rules.js"
deployment_url: https://wakeru-japan.netlify.app  # Netlify; Vercel needed phone verification
repository: https://github.com/adeshdhillongapyear2027-blip/Ak-47
verified_features: [onboarding, GPS→municipality (mocked), manual ward, schedule editor + limits, home today/week, demo samples through rules engine, verified badges + sources, consent sheet, AI result rendering (mocked), clarification, unsupported-ward labelling, points dedupe + ledger, building QR create→resident flow, no overflow 360/390]
untested_features: [real Gemini, live Overpass/tiles, calendar photo with real image, .ics in real calendars, physical phones]
known_bugs: []
research_completed: [Bunkyo official rules (B1–B5), Gemini pricing/free tier, GSI geocoder]
academic_alignment: "5 judging criteria; real user tests pending (Wed)"
manual_actions_required: [Gemini API key → Vercel env, Vercel import of repo, 5 real user tests]
remaining_p0: [deploy + verify live, 10-item real AI test, user tests, deck, video, demo script, Q&A, checklist]
remaining_p1: [research for pitch (market, legal, competitors), more municipalities]
cost_to_date: "$0"
estimated_remaining_cost: "$0 (Gemini free tier, Vercel Hobby)"
risks: [free-tier rate limits during the pitch, OSM coverage thin, only Bunkyo verified]
next_action: "Verify the deployed URL with /api/health, then run the 10-item AI test"
```
