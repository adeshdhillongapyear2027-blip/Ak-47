# Deployment (Netlify)

Live: https://wakeru-japan.netlify.app · repo auto-deploys on every push to `main`.

- Config: `netlify.toml` (publish `.`, functions in `netlify/functions`, `/api/*` → functions).
- `netlify/functions/*.js` wrap the unchanged `api/*.js` handlers via `_adapter.js`.
- Secret: `GEMINI_API_KEY` set in Netlify → Project → Keys and secrets (marked secret). Never in git.
- Optional: `GEMINI_MODEL` to override the model.
- Check: `/api/health` must show `"ai_configured": true`.
- **Credits:** Netlify Free = 300 credits/month, a production deploy ≈ 15. Batch changes; don't push tiny fixes one by one. If credits run out the site pauses until the next month.
- `vercel.json` is kept so the same repo can still deploy on Vercel.
