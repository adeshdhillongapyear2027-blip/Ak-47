// Property (building) profiles for the "Wakeru for Properties" QR flow.
// A manager creates a profile once; the printed QR points to /?p=<id> and keeps working after edits.
// ids are random (not guessable); editing needs a separate secret key, stored only as a SHA-256 hash.
const crypto = require("crypto");
const { rateLimit, send, clip } = require("./_lib");
const { store } = require("./_store");

const days = a => [...new Set((Array.isArray(a) ? a : []).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort();
function clean(b) {
  const s = b.schedule || {};
  const p = {
    name: clip(b.name, 80).trim(),
    kind: ["apartment", "share_house", "dorm", "hostel", "hotel", "other"].includes(b.kind) ? b.kind : "apartment",
    muniCd: /^\d{5}$/.test(String(b.muniCd || "")) ? String(b.muniCd) : "",
    area: clip(b.area, 80), where: clip(b.where, 240),
    notice_en: clip(b.notice_en, 400), notice_ja: clip(b.notice_ja, 400),
    contact: clip(b.contact, 120),
    schedule: { burnable: days(s.burnable).slice(0, 3), nonburnable: days(s.nonburnable).slice(0, 2), nonburnable_weeks: ["all", "13", "24"].includes(s.nonburnable_weeks) ? s.nonburnable_weeks : "all", plastic: days(s.plastic).slice(0, 2), resource: days(s.resource).slice(0, 2) },
    demo: !!b.demo
  };
  return p.name ? p : null;
}
const hash = k => crypto.createHash("sha256").update(String(k)).digest("hex");
const pub = r => ({ id: r.id, ...r.profile, updated_at: r.updated_at });

module.exports = async (req, res) => {
  const db = store("properties");
  const id = String(req.query?.id || "");
  const body = () => { try { return typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {}); } catch { return null; } };

  if (req.method === "GET") {
    if (!/^[A-Za-z0-9_-]{12,32}$/.test(id)) return send(res, 400, { error: "bad_id" });
    const r = await db.get(id).catch(() => null);
    if (!r) return send(res, 404, { error: "not_found" });
    return send(res, 200, pub(r));
  }
  if (req.method === "POST") {
    if (!rateLimit(req, "prop-create", 10, 60 * 60 * 1000)) return send(res, 429, { error: "rate_limited" });
    const b = body(); const profile = b && clean(b);
    if (!profile) return send(res, 400, { error: "name_required" });
    const newId = crypto.randomBytes(12).toString("base64url"), key = crypto.randomBytes(24).toString("base64url");
    const rec = { id: newId, keyHash: hash(key), profile, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    try { await db.set(newId, rec); } catch (e) { return send(res, 503, { error: "storage_unavailable", detail: String(e && e.message || e).slice(0, 200) }); }
    return send(res, 201, { ...pub(rec), edit_key: key });
  }
  if (req.method === "PUT") {
    if (!rateLimit(req, "prop-edit", 60, 60 * 60 * 1000)) return send(res, 429, { error: "rate_limited" });
    const key = String(req.headers["x-edit-key"] || "");
    const r = await db.get(id).catch(() => null);
    if (!r) return send(res, 404, { error: "not_found" });
    const a = Buffer.from(r.keyHash), c = Buffer.from(hash(key));
    if (!key || a.length !== c.length || !crypto.timingSafeEqual(a, c)) return send(res, 403, { error: "bad_key" });
    const b = body(); const profile = b && clean(b);
    if (!profile) return send(res, 400, { error: "name_required" });
    r.profile = profile; r.updated_at = new Date().toISOString();
    try { await db.set(id, r); } catch { return send(res, 503, { error: "storage_unavailable" }); }
    return send(res, 200, pub(r));
  }
  res.setHeader("Allow", "GET, POST, PUT");
  return send(res, 405, { error: "method" });
};
