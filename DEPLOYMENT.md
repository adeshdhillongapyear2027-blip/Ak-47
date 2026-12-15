# Deployment

- Hosting: Vercel (Hobby, free), project imported from GitHub `adeshdhillongapyear2027-blip/Ak-47`, framework preset **Other**, no build command.
- Environment variables (Vercel → Project → Settings → Environment Variables):
  - `GEMINI_API_KEY` (required)
  - `GEMINI_MODEL` (optional)
- Every push to `main` redeploys automatically.
- Check after deploy: `https://<site>/api/health` → `{"ok":true,"ai_configured":true}`.
- Building QR codes are made at `https://<site>/manager.html`.
- Free tier is for the student demo only. Commercial use needs a paid Vercel plan and a paid Gemini tier (which also stops Google using requests for training).
