// Place search for Japan. Japanese addresses → GSI (国土地理院) address search; other text → OpenStreetMap Nominatim.
const { rateLimit, fetchWithTimeout, send, clip } = require("./_lib");

module.exports = async (req, res) => {
  const q = clip(req.query?.q, 80).trim();
  if (q.length < 2) return send(res, 400, { error: "missing_q" });
  if (!rateLimit(req, "geocode", 30, 10 * 60 * 1000)) return send(res, 429, { error: "rate_limited" });
  const out = [];
  const hasJa = /[぀-ヿ一-鿿]/.test(q);
  try {
    if (hasJa) {
      const r = await fetchWithTimeout(`https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(q)}`, {}, 8000);
      if (r.ok) for (const f of (await r.json()).slice(0, 40)) {
        const [lon, lat] = f.geometry?.coordinates || [];
        if (lat) out.push({ label: f.properties?.title || q, lat, lon, source: "GSI" });
      }
    }
    if (!out.length) {
      const r = await fetchWithTimeout(`https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=jp&limit=6&accept-language=en&q=${encodeURIComponent(q)}`, {
        headers: { "User-Agent": "Wakeru/2.0 (student project; https://wakeru-japan.netlify.app)" }
      }, 8000);
      if (r.ok) for (const p of await r.json()) out.push({ label: p.display_name.split(",").slice(0, 3).join(","), lat: Number(p.lat), lon: Number(p.lon), source: "OpenStreetMap" });
    }
  } catch { /* fall through */ }
  if (!out.length) return send(res, 404, { error: "not_found" });
  // Rank: nearest to the user's area if given, otherwise Tokyo first (GSI returns every same-named town in Japan).
  const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(String(req.query?.near || ""));
  const near = m ? [Number(m[1]), Number(m[2])] : null;
  const d2 = r => near ? (r.lat - near[0]) ** 2 + (r.lon - near[1]) ** 2 : (/東京都|Tokyo/.test(r.label) ? 0 : 1);
  out.sort((a, b) => d2(a) - d2(b));
  res.setHeader("Netlify-CDN-Cache-Control", "public, s-maxage=86400, durable");
  return send(res, 200, { results: out.slice(0, 6) });
};
