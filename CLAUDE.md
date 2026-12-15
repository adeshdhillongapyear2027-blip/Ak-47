# Rules for anyone (human or Claude) changing Wakeru

**Architecture**
- Vanilla HTML/CSS/JS, no build step: `index.html`, `styles.css`, `app.js`.
- Data: `data/rules.js` (rules engine), `data/samples.js` (demo identifications).
- Server functions: `api/*.js` (Node handlers; on Netlify via `netlify/functions/*`).
- Libraries are bundled in `vendor/`. No CDN for app logic.

**The AI identifies items only.**
- Disposal categories come from `data/rules.js` with a source id.
- Never let model output decide rules, dates, places, URLs or prices.

**Accuracy**
- Every verified rule needs a `src` that exists in `SOURCES`.
- Unverified municipalities must show "AI guidance" plus a link to the official guide.

**Fabrication**
- Never invent collection dates, bin locations, statistics, testimonials or partner rewards.
- Demo data must be labelled.

**Secrets**
- `GEMINI_API_KEY` lives only in Netlify environment variables (Keys and secrets).
- Never commit `.env`.

**Workflow**
- Before every push (each push = one Netlify deploy, ~15 credits; batch changes): `node tests/server.js &` then `node tests/api.test.js` and `python3 tests/ui.test.py`. All must pass.
- Make targeted changes; keep the washi & indigo design tokens in `styles.css`.
- Update `PROJECT_STATE.md` after milestones.
