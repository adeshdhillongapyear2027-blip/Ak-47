# Architecture (v2)

```
Phone browser ──► index.html + app.js + styles.css (static, Netlify CDN)
  │   data/rules.js  (official sorting rules, source ids)    data/areas.js (Bunkyo collection days by area)
  │   vendor/maplibre (map renderer) ── tiles ──► OpenFreeMap (vector tiles, no key)
  ├─► /api/scan      Gemini (key server-side) → item + parts only (never rules/dates/places)
  ├─► /api/locate    GSI reverse geocoder → municipality code + town (町丁目)
  ├─► /api/geocode   GSI address search (Japanese) / OSM Nominatim (English) → coordinates
  ├─► /api/places    OSM Overpass (3 mirrors) → bins & recycling points, cached per ~2 km tile in Netlify Blobs
  ├─► /api/property  building profiles in Netlify Blobs (random id; edit needs secret key, stored hashed)
  └─► /api/health
Netlify: netlify/functions/* wrap api/*.js (adapter connects Blobs). Business page: /business.html, setup: /manager.html
```
Separation: renderer (MapLibre) ≠ location (browser GPS + GSI) ≠ disposal data (OSM, cached) ≠ filters (tags) ≠ navigation (Google Maps walking link).
Resident data lives in localStorage (`wakeru.v4`); nothing personal is stored server-side.
