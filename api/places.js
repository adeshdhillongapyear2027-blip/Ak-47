// Mapped public bins and recycling points from OpenStreetMap (ODbL), via Overpass.
// Reliability: results are stored per ~2 km tile in Netlify Blobs. Fresh tiles (<3 days) are served
// without calling Overpass; if Overpass is down we serve the last stored copy and say how old it is.
const { rateLimit, fetchWithTimeout, send } = require("./_lib");
const { store } = require("./_store");

const MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter"
];
const KEEP = ["amenity", "shop", "railway", "public_transport", "brand", "brand:en", "name", "name:en", "operator", "access", "recycling_type", "opening_hours", "vending", "level", "description"];
const TY = 0.02, TX = 0.025, PAD = 0.008, FRESH_MS = 3 * 864e5, VER = "v3_";

function tileOf(lat, lon) { return [Math.floor(lat / TY), Math.floor(lon / TX)]; }
function bboxOf([ty, tx]) { return [ty * TY - PAD, tx * TX - PAD, (ty + 1) * TY + PAD, (tx + 1) * TX + PAD].map(n => n.toFixed(4)); }

async function fromOverpass(bbox, deadline) {
  const b = bbox.join(",");
  // Bins and recycling points, plus places that MAY offer disposal (shown as "potential", never as bins):
  // convenience stores, supermarkets, stations and drink vending machines (their recycling boxes take empty drink containers only).
  const q = `[out:json][timeout:25];(node["amenity"="waste_basket"](${b});node["amenity"="recycling"](${b});way["amenity"="recycling"](${b}););out center 2000;(node["shop"~"^(convenience|supermarket)$"](${b});way["shop"="supermarket"](${b});node["railway"="station"](${b}););out center 800;node["amenity"="vending_machine"]["vending"~"drinks"](${b});out 600;`;
  for (let round = 0; round < 2; round++) {
    for (const url of MIRRORS) {
      const left = deadline - Date.now();
      if (left < 2500) return null;
      try {
        const r = await fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "Wakeru/2.0 (student project; https://wakeru-japan.netlify.app)" },
          body: "data=" + encodeURIComponent(q)
        }, Math.min(14000, left));
        if (!r.ok) continue;
        const j = JSON.parse(await r.text());
        return (j.elements || []).map(e => {
          const tags = {};
          for (const [k, v] of Object.entries(e.tags || {})) if (KEEP.includes(k) || k.startsWith("recycling:")) tags[k] = String(v).slice(0, 120);
          return { id: e.type[0] + e.id, lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, tags };
        }).filter(p => p.lat);
      } catch { /* next mirror */ }
    }
  }
  return null;
}

module.exports = async (req, res) => {
  const lat = Number(req.query?.lat), lon = Number(req.query?.lon);
  if (!(lat > 20 && lat < 46 && lon > 122 && lon < 154)) return send(res, 400, { error: "outside_japan" });
  if (!rateLimit(req, "places", 40, 10 * 60 * 1000)) return send(res, 429, { error: "rate_limited" });

  const tile = tileOf(lat, lon), key = `${VER}t_${tile[0]}_${tile[1]}`, db = store("osm-tiles");
  let cached = null;
  try { cached = await db.get(key); } catch { cached = null; }
  const ok = (body, cdnSeconds) => {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=600");
    res.setHeader("Netlify-CDN-Cache-Control", `public, s-maxage=${cdnSeconds}, stale-while-revalidate=86400, durable`);
    res.end(JSON.stringify(body));
  };
  let reports = []; try { reports = (await store("reports").get(`t_${tile[0]}_${tile[1]}`)) || []; } catch {}
  const meta = { source: "OpenStreetMap contributors (ODbL), via Overpass", tile: key, bbox: bboxOf(tile), reports };

  if (cached && Date.now() - Date.parse(cached.fetched_at) < FRESH_MS) return ok({ ...meta, points: cached.points, fetched_at: cached.fetched_at, cache: "fresh" }, 300);

  // Circuit breaker: after Overpass fails, skip it for 10 minutes so users get the fallback instantly.
  let downUntil = 0; try { downUntil = (await db.get("_overpass_down"))?.until || 0; } catch {}
  const points = Date.now() < downUntil ? null : await fromOverpass(bboxOf(tile), Date.now() + 15000);
  if (!points && Date.now() >= downUntil) { try { await db.set("_overpass_down", { until: Date.now() + 3 * 60 * 1000 }); } catch {} }
  if (points) {
    const rec = { points, fetched_at: new Date().toISOString() };
    try { await db.set(key, rec); } catch { /* serving still works */ }
    return ok({ ...meta, ...rec, cache: "live" }, 300);
  }
  if (cached) return ok({ ...meta, points: cached.points, fetched_at: cached.fetched_at, cache: "stale" }, 600);
  return send(res, 503, { error: "map_unavailable" });
};
module.exports._tileOf = tileOf;
