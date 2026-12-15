# Architecture

```
Phone browser ──► index.html + app.js (static, Netlify CDN)
  │  data/rules.js   rules engine: material → municipal category (+source)
  │  data/samples.js stored demo identifications (offline-safe demo)
  ├─► /api/scan    (Netlify function) → Google Gemini (key server-side)
  │                 returns validated JSON: item, components{material, condition, size}, reuse
  ├─► /api/locate  (Netlify function) → GSI reverse geocoder → municipality code
  └─► Overpass API (OpenStreetMap) → bins & recycling points near the user
```

**Separation of responsibilities**

| Component | Responsibility |
|---|---|
| Vision model (`/api/scan`) | Identifies the item, its components and materials. Never rules. |
| Location service (`/api/locate`) | GPS → municipality (GSI). Manual override. Home vs on-the-go. |
| Rules engine (`classify()` in `data/rules.js`) | Verified rules per municipality. Today: Bunkyo (13105). Unsupported areas → labelled AI guidance. |
| Schedule engine (`collects()` / `nextPickup()` in `app.js`) | Only from user-entered, building-QR or user-confirmed calendar-photo data. Never invented. |
| Disposal locator | OpenStreetMap community data, labelled unverified. |
| Recommendation | Reuse options from AI, filtered to a fixed set of kinds, no prices. |

**State**
- `localStorage` key `wakeru.v3`, guest profile on the device. No accounts, no database.
- Building config travels inside the QR link (`#b=` base64url JSON). Nothing is stored server-side.

**Security**
- Server-side key; input validation (image type and ≤2 MB base64).
- Per-IP rate limit (20 scans / 10 min, best effort); 20 s upstream timeout; schema-validated output.
- Free-tier Gemini means no spend: quota errors return 429 → friendly message.

**Why vanilla and not React?** The existing working app was vanilla. A rewrite adds risk and no user value before the 18 Dec deadline.
