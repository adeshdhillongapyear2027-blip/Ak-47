// API tests against the local server (fixtures replace Gemini and GSI).
const B = "http://localhost:4173";
const results = [];
const t = async (name, fn) => { try { await fn(); results.push(["PASS", name]); } catch (e) { results.push(["FAIL", name, e.message]); } };
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
(async () => {
  await t("health ok, no secrets", async () => { const j = await (await fetch(B + "/api/health")).json(); eq(j.ok, true, "ok"); eq(JSON.stringify(j).includes("test-key"), false, "secret leak"); });
  await t("GET text scan returns validated item", async () => { const r = await fetch(B + "/api/scan?q=umbrella"); eq(r.status, 200, "status"); const j = await r.json(); eq(j.data.components[0].material, "metal_small", "material"); });
  await t("sanitises bad AI output (enums, lengths, confidence)", async () => { const j = await (await fetch(B + "/api/scan?q=evil")).json(); const c = j.data.components[0]; eq(c.material, "other", "material"); eq(c.condition, "not_applicable", "cond"); eq(c.generic_category, "unknown", "gc"); eq(j.data.name_en.length <= 80, true, "clip"); eq(j.data.confidence, 1, "conf"); eq(j.data.reuse.length, 0, "reuse kind"); });
  await t("unrecognised -> clarification", async () => { const j = await (await fetch(B + "/api/scan?q=blurry")).json(); eq(j.data.recognized, false, "recognized"); eq(!!j.data.clarification_question, true, "question"); });
  await t("rejects non-image data URL", async () => { const r = await fetch(B + "/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: "data:text/html;base64,PGh0bWw+" }) }); eq(r.status, 400, "status"); });
  await t("rejects oversized image", async () => { const r = await fetch(B + "/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: "data:image/jpeg;base64," + "A".repeat(2_100_000) }) }); eq(r.status, 413, "status"); });
  await t("rejects empty request", async () => { const r = await fetch(B + "/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); eq(r.status, 400, "status"); });
  await t("quota exceeded -> 429 busy", async () => { const r = await fetch(B + "/api/scan?q=quota"); eq(r.status, 429, "status"); });
  await t("calendar mode returns cleaned days", async () => { const j = await (await fetch(B + "/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "calendar", image: "data:image/jpeg;base64,AAAA" }) })).json(); eq(j.data.nonburnable_weeks, "13", "weeks"); eq(j.data.burnable.join(), "2,5", "days"); });
  await t("locate Bunkyo", async () => { const j = await (await fetch(B + "/api/locate?lat=35.7081&lon=139.7522")).json(); eq(j.muniCd, "13105", "cd"); eq(j.municipality, "文京区", "name"); });
  await t("locate outside Japan rejected", async () => { const r = await fetch(B + "/api/locate?lat=51.5&lon=-0.1"); eq(r.status, 400, "status"); });
  await t("places: returns trimmed OSM points with CDN caching", async () => { const r = await fetch(B + "/api/places?lat=35.0012&lon=135.0008"); eq(r.status, 200, "status"); const j = await r.json(); eq(j.points.length, 2, "points"); eq(j.points[0].tags.secret_tag, undefined, "tags trimmed"); if (!/s-maxage=\d+/.test(r.headers.get("netlify-cdn-cache-control") || "")) throw new Error("no cdn cache header"); });
  await t("report: new bin stored and returned with places (unverified)", async () => { const r = await fetch(B + "/api/report", { method: "POST", headers: { "Content-Type": "application/json", "X-Forwarded-For": "10.7.7.7" }, body: JSON.stringify({ lat: 35.0013, lon: 135.0009, status: "new", kind: "bin", accepts: ["general", "pet", "rocket"], note: "<b>x</b>" }) }); eq(r.status, 201, "status"); const j = await r.json(); eq(j.report.accepts.join(","), "general,pet", "accepts filtered"); const p = await (await fetch(B + "/api/places?lat=35.0012&lon=135.0008&v=1")).json(); if (!p.reports.some(x => x.id === j.report.id)) throw new Error("report not in places"); });
  await t("report: rejects bad status / outside Japan / GET", async () => { const h = { "Content-Type": "application/json", "X-Forwarded-For": "10.7.7.8" }; eq((await fetch(B + "/api/report", { method: "POST", headers: h, body: JSON.stringify({ lat: 35, lon: 135, status: "delete" }) })).status, 400, "status"); eq((await fetch(B + "/api/report", { method: "POST", headers: h, body: JSON.stringify({ lat: 48.8, lon: 2.3, status: "new" }) })).status, 400, "geo"); eq((await fetch(B + "/api/report")).status, 405, "get"); });
  await t("places: potential places returned with type tags", async () => { const j = await (await fetch(B + "/api/places?lat=35.708&lon=139.752")).json(); if (!j.points.some(p => p.tags.shop === "convenience" && p.tags.brand === "7-Eleven")) throw new Error("no konbini"); if (!j.points.some(p => p.tags.amenity === "vending_machine")) throw new Error("no vending"); });
  await t("places: all mirrors down gives 503", async () => { const r = await fetch(B + "/api/places?lat=34.69&lon=135.50"); eq(r.status, 503, "status"); });
  await t("places: outside Japan rejected", async () => { const r = await fetch(B + "/api/places?lat=48.85&lon=2.35"); eq(r.status, 400, "status"); });
  await t("rate limit kicks in after 20 scans", async () => { let last; for (let i = 0; i < 25; i++) last = await fetch(B + "/api/scan?q=umbrella", { headers: { "x-forwarded-for": "10.9.9.9" } }); eq(last.status, 429, "status"); });
  // rules engine (deterministic)
  const R = require("../data/rules.js");
  await t("rules: PET bottle -> resource_pbc (verified)", async () => { const r = R.classify({ material: "pet_bottle", condition: "clean" }, {}, "13105"); eq(r.cat, "resource_pbc", "cat"); eq(r.status, "verified_rule", "status"); });
  await t("rules: umbrella over 30cm stays non-burnable (dictionary)", async () => { const r = R.classify({ name_en: "Umbrella", material: "metal_small", size_over_30cm: true }, {}, "13105"); eq(r.cat, "nonburnable", "cat"); });
  await t("rules: big plastic -> oversized", async () => { const r = R.classify({ name_en: "storage box", material: "plastic_product", size_over_30cm: true }, {}, "13105"); eq(r.cat, "oversized", "cat"); });
  await t("rules: dry battery -> drop-off box (Bunkyo)", async () => { eq(R.classify({ material: "dry_battery" }, {}, "13105").cat, "dropoff", "cat"); });
  await t("rules: dirty plastic -> burnable", async () => { eq(R.classify({ material: "plastic_packaging", condition: "dirty" }, {}, "13105").cat, "burnable", "cat"); });
  await t("rules: unsupported ward -> ai_unverified", async () => { const r = R.classify({ material: "pet_bottle", generic_category: "resource_pbc" }, {}, "13113"); eq(r.status, "ai_unverified", "status"); });
  await t("rules: unknown material -> not covered (never guessed)", async () => { eq(R.classify({ material: "medical" }, {}, "13105").status, "not_covered", "status"); });
  await t("rules: every verified rule has a source", async () => { const m = R.MUNICIPALITIES["13105"]; for (const [k, v] of Object.entries(m.materials)) { if (!R.SOURCES[v.src]) throw new Error("no source " + k); } m.dictionary.forEach(d => { if (!R.SOURCES[d.rule.src]) throw new Error("no source " + d.keys[0]); }); });
  results.forEach(r => console.log(r.join(" · ")));
  console.log(`\n${results.filter(r => r[0] === "PASS").length}/${results.length} passed`);
  process.exit(results.some(r => r[0] === "FAIL") ? 1 : 0);
})();
