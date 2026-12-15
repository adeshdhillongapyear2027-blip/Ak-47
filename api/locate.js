// GET /api/locate?lat=35.7&lon=139.75
// Resolves coordinates to a Japanese municipality using the Geospatial Information Authority of Japan (GSI).
// Coordinates are not stored.
const { rateLimit, fetchWithTimeout, send } = require("./_lib");

let MUNI = null; // muniCd -> {pref, city}

async function loadMuni() {
  if (MUNI) return MUNI;
  const r = await fetchWithTimeout("https://maps.gsi.go.jp/js/muni.js", {}, 8000);
  const txt = await r.text();
  const map = {};
  // lines like: GSI.MUNI_ARRAY["13105"] = '13,東京都,13105,文京区';
  for (const m of txt.matchAll(/MUNI_ARRAY\["(\d+)"\]\s*=\s*'([^']*)'/g)) {
    const p = m[2].split(",");
    map[String(Number(m[1]))] = { pref: p[1] || "", city: (p[3] || "").replace(/　/g, "") };
  }
  MUNI = map;
  return map;
}

module.exports = async (req, res) => {
  if (!rateLimit(req, "locate", 30, 10 * 60 * 1000)) return send(res, 429, { error: "rate_limited" });
  const lat = Number(req.query?.lat), lon = Number(req.query?.lon);
  if (!(lat > 20 && lat < 46 && lon > 122 && lon < 154)) return send(res, 400, { error: "outside_japan" });
  try {
    const r = await fetchWithTimeout(`https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}`, {}, 8000);
    const j = await r.json();
    const code = j?.results?.muniCd;
    if (!code) return send(res, 404, { error: "not_found" });
    const muni = await loadMuni().catch(() => ({}));
    const key = String(Number(code));
    const info = muni[key] || {};
    return send(res, 200, { muniCd: key, prefecture: info.pref || "", municipality: info.city || "", town: j.results.lv01Nm || "", source: "GSI reverse geocoder" });
  } catch (e) {
    return send(res, 502, { error: "geocoder_unavailable" });
  }
};
