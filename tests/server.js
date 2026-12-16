// Local test server: serves static files and runs the real /api handlers.
// External calls (Gemini, GSI) are replaced by fixtures so tests are deterministic and offline.
const http = require("http"), fs = require("fs"), path = require("path"), url = require("url");
const ROOT = path.join(__dirname, "..");
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || "test-key";
const FIX = {
  umbrella: { recognized: true, name_en: "Umbrella", name_ja: "傘", confidence: 0.9, components: [{ name_en: "Umbrella", name_ja: "傘", material: "metal_small", condition: "broken", size_over_30cm: true, generic_category: "nonburnable" }], reuse: [], warnings: [] },
  "mobile battery": { recognized: true, name_en: "Mobile battery", name_ja: "モバイルバッテリー", confidence: 0.88, components: [{ name_en: "Power bank", name_ja: "モバイルバッテリー", material: "rechargeable_battery", condition: "not_applicable", size_over_30cm: false, generic_category: "dropoff" }], reuse: [{ kind: "take_back", idea: "Store take-back box", how: "Many electronics stores have a recycling box for rechargeable batteries." }], warnings: ["Lithium battery: fire risk if crushed."] },
  blurry: { recognized: false, name_en: "", name_ja: "", confidence: 0.2, clarification_question: "Is it a bottle or a can?", components: [], reuse: [] },
  sofa: { recognized: true, name_en: "Sofa", name_ja: "ソファー", confidence: 0.9, components: [{ name_en: "Sofa", name_ja: "ソファー", material: "furniture_large", condition: "not_applicable", size_over_30cm: true, generic_category: "oversized" }], reuse: [{ kind: "give_away", idea: "Give it away", how: "Offer it on a local give-away board." }], warnings: [] },
  "evil": { recognized: true, name_en: "x".repeat(500), name_ja: "y", confidence: 7, components: [{ name_en: "a", name_ja: "b", material: "plutonium", condition: "weird", size_over_30cm: "yes", generic_category: "rocket" }], reuse: [{ kind: "steal", idea: "i", how: "h" }], warnings: [] }
};
const realFetch = global.fetch;
global.fetch = async (u, opts) => {
  u = String(u);
  if (u.includes("generativelanguage.googleapis.com")) {
    const body = JSON.parse(opts.body); const txt = body.contents[0].parts.map(p => p.text || "").join(" ").toLowerCase();
    if (txt.includes("calendar")) return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ readable: true, burnable: [2, 5], nonburnable: [1], nonburnable_weeks: "13", plastic: [3], resource: [4], note: "Test calendar" }) }] } }] }));
    if (txt.includes("timeoutcase")) await new Promise(r => setTimeout(r, 25000));
    if (txt.includes("quota")) return new Response("{}", { status: 429 });
    const k = Object.keys(FIX).find(k => txt.includes("user description: " + k) || txt.includes("user description: " + k.split(" ")[0])) || (body.contents[0].parts.some(p => p.inline_data) ? "umbrella" : "sofa");
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(FIX[k]) }] } }] }));
  }
  if (u.includes("mreversegeocoder.gsi.go.jp")) return new Response(JSON.stringify({ results: { muniCd: u.includes("lat=35.70") ? "13105" : "13113", lv01Nm: u.includes("lat=35.70") ? "本郷三丁目" : "道玄坂一丁目" } }));
  if (u.includes("maps.gsi.go.jp/js/muni.js")) return new Response(`GSI.MUNI_ARRAY["13105"] = '13,東京都,13105,文京区';\nGSI.MUNI_ARRAY["13113"] = '13,東京都,13113,渋谷区';`);
  if (u.includes("/api/interpreter")) {
    const b = String(opts?.body || "");
    // Tokyo tiles → fixture points around Hongo; Osaka (135.4…) → every mirror overloaded; test cell near 35.0,135.0 → 2 points.
    if (b.includes("139.7")) return new Response(JSON.stringify({ elements: [
      { type: "node", id: 11, lat: 35.7086, lon: 139.7526, tags: { amenity: "recycling", recycling_type: "container", "recycling:PET_bottles": "yes", "recycling:cans": "yes", name: "Drink recycling box" } },
      { type: "node", id: 12, lat: 35.7079, lon: 139.7531, tags: { amenity: "waste_basket" } },
      { type: "node", id: 13, lat: 35.7095, lon: 139.7510, tags: { amenity: "recycling", "recycling:batteries": "yes", name: "Battery box", operator: "Bunkyo City", access: "yes" } },
      { type: "node", id: 14, lat: 35.7101, lon: 139.7540, tags: { amenity: "recycling", "recycling:glass_bottles": "yes", "recycling:cans": "yes", access: "customers" } },
      { type: "way", id: 15, center: { lat: 35.7030, lon: 139.7600 }, tags: { amenity: "recycling", recycling_type: "centre", name: "Resource centre", "recycling:paper": "yes" } },
      { type: "node", id: 16, lat: 35.7082, lon: 139.7524, tags: { shop: "convenience", brand: "7-Eleven", "brand:en": "7-Eleven", name: "セブン-イレブン 本郷店" } },
      { type: "node", id: 17, lat: 35.7083, lon: 139.7529, tags: { amenity: "vending_machine", vending: "drinks" } }] }));
    if (b.includes("134.9")) return new Response(JSON.stringify({ elements: [
      { type: "node", id: 1, lat: 35.0012, lon: 135.0011, tags: { amenity: "recycling", "recycling:cans": "yes", "recycling:batteries": "yes", secret_tag: "drop me" } },
      { type: "node", id: 2, lat: 35.0009, lon: 135.0013, tags: { amenity: "waste_basket" } }] }));
    return new Response("<html>504</html>", { status: 504 });
  }
  if (u.includes("msearch.gsi.go.jp")) return new Response(JSON.stringify(decodeURIComponent(u).includes("本郷") ? [{ geometry: { coordinates: [139.7600, 35.7075], type: "Point" }, properties: { title: "東京都文京区本郷三丁目" } }] : []));
  if (u.includes("nominatim.openstreetmap.org")) return new Response(JSON.stringify(/shibuya/i.test(u) ? [{ lat: "35.6580", lon: "139.7016", display_name: "Shibuya Station, Shibuya, Tokyo, Japan" }] : []));
  return realFetch(u, opts);
};
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
http.createServer(async (req, res) => {
  const u = url.parse(req.url, true);
  if (u.pathname.startsWith("/api/")) {
    const name = u.pathname.slice(5).replace(/[^a-z]/g, "");
    let body = ""; for await (const c of req) body += c;
    req.query = u.query; req.body = body ? JSON.parse(body) : {};
    delete require.cache[require.resolve(`../api/${name}.js`)];
    try { return require(`../api/${name}.js`)(req, res); } catch (e) { res.statusCode = 500; return res.end(String(e)); }
  }
  let p = path.join(ROOT, decodeURIComponent(u.pathname === "/" ? "/index.html" : u.pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.statusCode = 404; return res.end("not found"); }
  res.setHeader("Content-Type", TYPES[path.extname(p)] || "application/octet-stream");
  fs.createReadStream(p).pipe(res);
}).listen(process.env.PORT || 4173, () => console.log("test server on", process.env.PORT || 4173));
