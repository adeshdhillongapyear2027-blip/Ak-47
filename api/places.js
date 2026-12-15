// Mapped public bins and recycling points from OpenStreetMap (ODbL), via Overpass.
// Server-side so we can retry across mirrors and let the CDN cache each ~100 m cell for a day.
const { rateLimit, fetchWithTimeout, send } = require("./_lib");

const MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter"
];
const KEEP = ["amenity", "name", "name:en", "operator", "access", "recycling_type", "opening_hours"];

module.exports = async (req, res) => {
  const lat = Math.round(Number(req.query?.lat) * 1000) / 1000;
  const lon = Math.round(Number(req.query?.lon) * 1000) / 1000;
  if (!(lat > 20 && lat < 46 && lon > 122 && lon < 154)) return send(res, 400, { error: "outside_japan" });
  if (!rateLimit(req, "places", 30, 10 * 60 * 1000)) return send(res, 429, { error: "rate_limited" });

  const q = `[out:json][timeout:20];(node["amenity"="waste_basket"](around:800,${lat},${lon});node["amenity"="recycling"](around:800,${lat},${lon});way["amenity"="recycling"](around:800,${lat},${lon}););out center 150;`;
  const deadline = Date.now() + 24000;
  for (let round = 0; round < 2; round++) {
    for (const url of MIRRORS) {
      const left = deadline - Date.now();
      if (left < 2000) break;
      try {
        const r = await fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "Wakeru/1.0 (student project; waste sorting)" },
          body: "data=" + encodeURIComponent(q)
        }, Math.min(12000, left));
        if (!r.ok) continue;
        const j = JSON.parse(await r.text());
        const points = (j.elements || []).map(e => {
          const tags = {};
          for (const [k, v] of Object.entries(e.tags || {})) if (KEEP.includes(k) || k.startsWith("recycling:")) tags[k] = String(v).slice(0, 120);
          return { id: e.id, lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, tags };
        }).filter(p => p.lat);
        res.setHeader("Netlify-CDN-Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800, durable");
        res.setHeader("CDN-Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=3600");
        return res.end(JSON.stringify({ center: [lat, lon], points, source: "OpenStreetMap contributors (ODbL) via Overpass", fetched_at: new Date().toISOString() }));
      } catch { /* try next mirror */ }
    }
  }
  return send(res, 503, { error: "map_unavailable" });
};
