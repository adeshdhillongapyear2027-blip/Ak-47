// Community reports: "add a bin here", "still here", "gone", "accepts …". Stored per map tile, shown as unverified.
const { rateLimit, send, clip } = require("./_lib");
const { store } = require("./_store");
const { _tileOf } = require("./places");
const ACC = ["general", "pet", "cans", "glass", "batteries", "paper"];

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { error: "method" }); }
  if (!rateLimit(req, "report", 15, 60 * 60 * 1000)) return send(res, 429, { error: "rate_limited" });
  let b; try { b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {}); } catch { return send(res, 400, { error: "bad_json" }); }
  const lat = Number(b.lat), lon = Number(b.lon);
  if (!(lat > 20 && lat < 46 && lon > 122 && lon < 154)) return send(res, 400, { error: "outside_japan" });
  const status = ["new", "exists", "gone"].includes(b.status) ? b.status : null;
  if (!status) return send(res, 400, { error: "bad_status" });
  const rep = { id: Math.random().toString(36).slice(2, 10), t: new Date().toISOString(), status, lat: +lat.toFixed(6), lon: +lon.toFixed(6),
    ref: /^[nwtr][0-9a-z.,_-]{1,40}$/i.test(String(b.ref || "")) ? String(b.ref) : "",
    kind: ["bin", "recycling"].includes(b.kind) ? b.kind : "bin",
    accepts: (Array.isArray(b.accepts) ? b.accepts : []).filter(a => ACC.includes(a)).slice(0, 6),
    note: clip(b.note, 120) };
  const [ty, tx] = _tileOf(lat, lon), key = `t_${ty}_${tx}`, db = store("reports");
  try {
    const list = (await db.get(key)) || [];
    list.push(rep); await db.set(key, list.slice(-200));
  } catch { return send(res, 503, { error: "storage_unavailable" }); }
  return send(res, 201, { ok: true, report: rep });
};
