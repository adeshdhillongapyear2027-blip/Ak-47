/* Wakeru v2 — vanilla JS, no build step.
   Screens: welcome → onboarding (you, uses, location, confirm, collection days) → Home · Map · Scan · Saved · Profile.
   The AI only identifies items; rules, days and places come from official or open data with sources. */
(() => {
"use strict";
const RULES = window.WAKERU_RULES, SAMPLES = window.WAKERU_SAMPLES || [], AREAS = window.WAKERU_AREAS;
const { CATEGORIES, SCHEDULE_KEYS, MUNICIPALITIES, SOURCES: RSRC, classify } = RULES;
const SOURCES = Object.assign({}, RSRC, AREAS.SOURCES);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], WDJ = ["日", "月", "火", "水", "木", "金", "土"];
const MON = d => d.toLocaleString("en", { month: "short" });
const root = $("#root");
const SCOLOR = { burnable: "var(--burnable)", nonburnable: "var(--nonburnable)", plastic: "var(--plastic)", resource: "var(--resource)" };
const HERO_ART = `<svg class="heroArt" viewBox="0 0 320 170" role="img" aria-label="Five colourful sorting bins under a red sun"><circle cx="236" cy="58" r="44" fill="#e8492f"/><path d="M0 128c40-14 80-14 120 0s80 14 120 0 60-10 80-6v48H0z" fill="#dfe6f7"/>${[["#e8603c", "M0 0"], ["#f2b51b"], ["#14a0a8"], ["#7b8290"], ["#2c4aa8"]].map((c, i) => `<g transform="translate(${18 + i * 58} ${62 + (i % 2) * 8})"><rect x="0" y="10" width="46" height="64" rx="10" fill="${c[0]}"/><rect x="-3" y="2" width="52" height="12" rx="6" fill="${c[0]}"/><rect x="-3" y="2" width="52" height="12" rx="6" fill="#000" opacity=".12"/><rect x="17" y="-3" width="12" height="7" rx="3.5" fill="${c[0]}"/><path d="M14 34h18M14 44h18M14 54h12" stroke="#fff" stroke-opacity=".75" stroke-width="3.2" stroke-linecap="round"/></g>`).join("")}<text x="236" y="70" text-anchor="middle" font-size="34" font-weight="700" fill="#fff" font-family="Zen Kaku Gothic New,sans-serif">分</text></svg>`;

/* ---------- icons (one stroke family) ---------- */
const P = {
  home: '<path d="M3.5 10.2 12 3.5l8.5 6.7V20a1 1 0 0 1-1 1H15v-6.2H9V21H4.5a1 1 0 0 1-1-1z"/>',
  map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  scan: '<path d="M4 8.5h2.8L8.4 6h7.2l1.6 2.5H20V19H4z"/><circle cx="12" cy="13.3" r="3.4"/>',
  saved: '<path d="M6.5 3.5h11v17L12 16.6l-5.5 3.9z"/>',
  user: '<circle cx="12" cy="8.3" r="3.8"/><path d="M4.5 20.5c1.4-3.8 4.2-5.6 7.5-5.6s6.1 1.8 7.5 5.6"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  locate: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="7"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 16-5-5-9.5 9"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  bin: '<path d="M5 7h14l-1.2 13H6.2z"/><path d="M9 7V4.5h6V7M3.5 7h17"/>',
  recycle: '<path d="m8 9 2.5-4.3a1.7 1.7 0 0 1 3 0L15 7.5"/><path d="m16.8 11.5 2.5 4.3a1.7 1.7 0 0 1-1.5 2.6H14"/><path d="M10 18.4H6.2a1.7 1.7 0 0 1-1.5-2.6l1.6-2.8"/><path d="m13 5.4 2 2.1-2.8.9M12 16.2l2 2.2-2 2M5.4 11.7l1-2.8 2.7.9"/>',
  battery: '<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21 10.5v3M7 12h6"/>',
  bottle: '<path d="M10 3h4v3.2l1.8 2.4V20a1 1 0 0 1-1 1H9.2a1 1 0 0 1-1-1V8.6L10 6.2z"/><path d="M8.2 12h7.6"/>',
  nav: '<path d="M12 3 20 20l-8-4-8 4z"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.8l-5.3 2.8 1-5.8-4.2-4.1 5.9-.9z"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  building: '<path d="M5 21V4.5h10V21M15 9.5h4V21M3 21h18M8 8h4M8 11.5h4M8 15h4"/>',
  leaf: '<path d="M5 19c0-8.5 5.5-14 15-14 0 9.5-5.5 15-14 15"/><path d="M5 19 13 11"/>',
  type: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
  layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  glass: '<path d="M7 3h10l-1 7.5a4 4 0 0 1-8 0zM12 14.5V20M8.5 20.5h7"/>',
  can: '<rect x="6.5" y="4" width="11" height="16.5" rx="2"/><path d="M6.5 8h11M6.5 16.5h11"/>',
  refresh: '<path d="M19.5 11a7.5 7.5 0 1 0-2.2 5.3M19.5 4.5V11H13"/>',
  store: '<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16v1a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0zM5.5 13v7h13v-7M10 20v-4.5h4V20"/>',
  train: '<rect x="6" y="3.5" width="12" height="13" rx="3"/><path d="M6 10h12M9 20l-1.5 1.5M15 20l1.5 1.5M9.5 13.5h.01M14.5 13.5h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  truck: '<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  sparkle: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2-5.2-1.8 5.2-1.8z"/><path d="M18.5 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'
};
const ic = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;

/* ---------- state (v4, migrates v3) ---------- */
const KEY = "wakeru.v4";
const blankSchedule = () => ({ burnable: [], nonburnable: [], nonburnable_weeks: "all", plastic: [], resource: [] });
let S = null;
try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { S = null; }
if (!S) {
  let old = null; try { old = JSON.parse(localStorage.getItem("wakeru.v3") || "null"); } catch {}
  S = { v: 4, name: old?.name || "", residency: old?.residency || "resident", uses: [], mode: old?.mode || "home", home: old?.home || null, current: old?.current || null,
    building: old?.building || null, schedule: old?.schedule || blankSchedule(), scheduleSource: old?.scheduleSource || null, scheduleArea: "",
    consentAI: !!old?.consentAI, history: [], places: [], reuse: [], onboarded: !!old?.onboarded, mapFilter: "all" };
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
if (/[#&]reset/.test(location.hash)) { localStorage.removeItem(KEY); localStorage.removeItem("wakeru.v3"); location.replace(location.pathname); }

/* legacy building QR (#b=…) */
function readBuildingFromHash() {
  const m = /[#&]b=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return null;
  try {
    const b = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
    if (!b || typeof b.n !== "string") return null;
    const d = a => (Array.isArray(a) ? a : []).map(Number).filter(n => n >= 0 && n <= 6);
    return { name: b.n.slice(0, 80), muniCd: String(b.m || ""), area: String(b.a || "").slice(0, 80), where: String(b.w || "").slice(0, 240), notice_en: String(b.ne || "").slice(0, 400), notice_ja: String(b.nj || "").slice(0, 400), demo: !!b.demo,
      schedule: { burnable: d(b.s?.b), nonburnable: d(b.s?.n), nonburnable_weeks: ["all", "13", "24"].includes(b.s?.nw) ? b.s.nw : "all", plastic: d(b.s?.p), resource: d(b.s?.r) } };
  } catch { return null; }
}
function applyBuilding(b) {
  S.building = b;
  S.home = Object.assign({}, S.home && S.home.muniCd === b.muniCd ? S.home : {}, { muniCd: b.muniCd, label: muniLabel(b.muniCd), town: b.area || S.home?.town || "", source: S.home?.lat ? S.home.source : "building" });
  if (Object.values(b.schedule || {}).some(x => Array.isArray(x) && x.length)) { S.schedule = JSON.parse(JSON.stringify(b.schedule)); S.scheduleSource = "building"; S.scheduleArea = b.name; }
  S.mode = "home"; S.residency = "resident"; save();
}
const hashBuilding = readBuildingFromHash();
if (hashBuilding) { applyBuilding(hashBuilding); history.replaceState(null, "", location.pathname); }
const propId = new URLSearchParams(location.search).get("p");

/* ---------- places / municipality ---------- */
const WARDS = [["13101","Chiyoda","千代田区"],["13102","Chuo","中央区"],["13103","Minato","港区"],["13104","Shinjuku","新宿区"],["13105","Bunkyo","文京区"],["13106","Taito","台東区"],["13107","Sumida","墨田区"],["13108","Koto","江東区"],["13109","Shinagawa","品川区"],["13110","Meguro","目黒区"],["13111","Ota","大田区"],["13112","Setagaya","世田谷区"],["13113","Shibuya","渋谷区"],["13114","Nakano","中野区"],["13115","Suginami","杉並区"],["13116","Toshima","豊島区"],["13117","Kita","北区"],["13118","Arakawa","荒川区"],["13119","Itabashi","板橋区"],["13120","Nerima","練馬区"],["13121","Adachi","足立区"],["13122","Katsushika","葛飾区"],["13123","Edogawa","江戸川区"]];
function muniLabel(cd, fallback) {
  const m = MUNICIPALITIES[cd]; if (m) return `${m.name} · ${m.name_ja}`;
  const w = WARDS.find(x => x[0] === cd); return w ? `${w[1]} City · ${w[2]}` : (fallback || (cd ? "Your area" : ""));
}
const covered = cd => !!MUNICIPALITIES[cd];
const activeLoc = () => (S.mode === "travel" && S.current) ? S.current : (S.home || S.current);
const activeMuni = () => activeLoc()?.muniCd || "";
const shortPlace = loc => { if (!loc) return "Set location"; const t = loc.townEn || loc.town; const w = (loc.label || "").split("·")[0].trim(); return t ? `${t}, ${w.replace(" City", "")}` : w; };

/* ---------- small utils ---------- */
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2000); }
function openSheet(html, onClose) { closeSheet(); const s = document.createElement("div"); s.className = "scrim"; s.id = "scrim"; s.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`; s.onclick = e => { if (e.target === s) { closeSheet(); onClose && onClose(); } }; document.body.append(s); return s; }
function closeSheet() { $("#scrim")?.remove(); }
function distM(a, b) { const R = 6371000, r = x => x * Math.PI / 180, dLat = r(b[0] - a[0]), dLon = r(b[1] - a[1]); const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLon / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(h))); }
const fmtDist = m => m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`;
const walk = m => `${Math.max(1, Math.round(m / 75))} min walk`;
const ago = t => { const s = (Date.now() - t) / 1000; return s < 90 ? "just now" : s < 5400 ? `${Math.round(s / 60)} min ago` : s < 129600 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} days ago`; };
async function getJSON(url, opts = {}, ms = 25000) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(url, Object.assign({ signal: ac.signal }, opts)); const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || "http_" + r.status), { status: r.status }); return j; }
  catch (e) { if (e.name === "AbortError") throw new Error("timeout"); throw e; } finally { clearTimeout(t); }
}

/* ---------- schedule ---------- */
function weekOK(date, weeks) { if (!weeks || weeks === "all") return true; const n = Math.ceil(date.getDate() / 7); return weeks === "13" ? (n === 1 || n === 3) : (n === 2 || n === 4); }
// Tokyo's 23 wards don't collect household garbage over New Year (Dec 31 – Jan 3); nearby days may also change.
const noCollect = d => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() <= 3);
const mayChange = d => (d.getMonth() === 11 && d.getDate() >= 26) || (d.getMonth() === 0 && d.getDate() <= 9);
function collects(key, date, sc = S.schedule) { if (noCollect(date)) return false; return (sc[key] || []).includes(date.getDay()) && (key !== "nonburnable" || weekOK(date, sc.nonburnable_weeks)); }
const hasSchedule = () => Object.keys(SCHEDULE_KEYS).some(k => (S.schedule[k] || []).length);
const dayCats = d => Object.keys(SCHEDULE_KEYS).filter(k => collects(k, d));
function nextPickup(key) {
  if (!(S.schedule[key] || []).length) return null;
  const now = new Date();
  for (let i = 0; i < 45; i++) { const d = new Date(now); d.setDate(now.getDate() + i); if (collects(key, d)) { if (i === 0 && now.getHours() >= 8) continue; return { d, i }; } }
  return null;
}
const dayWord = (d, i) => i === 0 ? "Today" : i === 1 ? "Tomorrow" : `${WD[d.getDay()]} ${d.getDate()} ${MON(d)}`;
const fmtNext = np => np ? `${dayWord(np.d, np.i)} · by 8:00` : "";
const catName = k => SCHEDULE_KEYS[k].en;
function schedSourceText() {
  return S.scheduleSource === "official" ? `Official ${S.home ? muniLabel(S.home.muniCd).split("·")[0].trim() : ""} calendar · ${esc(S.scheduleArea)}`
    : S.scheduleSource === "building" ? `From ${esc(S.scheduleArea || "your building manager")}`
    : S.scheduleSource === "calendar_photo" ? "Read from your calendar photo (you confirmed)" : "Entered by you";
}
function officialFor(loc, block) { return loc ? AREAS.lookup(loc.muniCd, loc.town, block) : { status: "unknown" }; }

/* ---------- location ---------- */
async function permState() { try { return (await navigator.permissions.query({ name: "geolocation" })).state; } catch { return "unknown"; } }
function position(high) {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej({ code: 99 });
    navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: high, timeout: high ? 12000 : 15000, maximumAge: high ? 0 : 60000 });
  });
}
async function getCoords() {
  try { return await position(true); }
  catch (e) { if (e.code === 1 || e.code === 99) throw e; return await position(false); }
}
async function resolvePlace(lat, lon, extra = {}) {
  const j = await getJSON(`/api/locate?lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}`, {}, 15000);
  return Object.assign({ muniCd: j.muniCd, label: muniLabel(j.muniCd, `${j.municipality || "Your area"}${j.prefecture ? " · " + j.prefecture : ""}`), town: j.town || "", townEn: townEn(j.town), lat, lon, ts: Date.now() }, extra);
}
function townEn(t) { const p = AREAS.parseTown(t); const R = { "後楽": "Koraku", "春日": "Kasuga", "小石川": "Koishikawa", "白山": "Hakusan", "千石": "Sengoku", "水道": "Suido", "小日向": "Kohinata", "大塚": "Otsuka", "関口": "Sekiguchi", "目白台": "Mejirodai", "音羽": "Otowa", "本郷": "Hongo", "湯島": "Yushima", "西片": "Nishikata", "向丘": "Mukogaoka", "弥生": "Yayoi", "根津": "Nezu", "千駄木": "Sendagi", "本駒込": "Honkomagome" }; return R[p.town] ? `${R[p.town]}${p.chome ? " " + p.chome : ""}` : ""; }
async function locateMe() {
  const p = await getCoords();
  return resolvePlace(p.coords.latitude, p.coords.longitude, { source: "gps", acc: Math.round(p.coords.accuracy) });
}
function locError(e) {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), inApp = /Line\/|Instagram|FBAN|FBAV/i.test(navigator.userAgent);
  if (e?.message === "outside_japan") return { t: "You seem to be outside Japan", d: "Wakeru covers Japan. Search for a place in Japan instead." };
  if (e?.code === 99) return { t: "Location isn't available here", d: "Search for your area instead." };
  if (e?.code === 1) return { t: "Location is turned off for this site", d: inApp ? "This in-app browser blocks location. Open the link in Safari or Chrome, or search below." : ios ? "On iPhone: Settings → Privacy & Security → Location Services → Safari Websites → While Using. Then try again, or search below." : "Tap the icon left of the web address → Permissions → Location → Allow. Then try again, or search below." };
  if (e?.code === 3 || e?.message === "timeout") return { t: "Finding you took too long", d: "Move near a window or turn on Wi-Fi, then try again — or search below." };
  if (e?.code === 2) return { t: "Your device couldn't find its position", d: "Check that Location Services are on for your device, or search below." };
  return { t: "Couldn't look up your area", d: "Check your connection and try again, or search below." };
}
async function searchPlaces(q) { const b = mapState.me || (activeLoc()?.lat ? [activeLoc().lat, activeLoc().lon] : null); return (await getJSON(`/api/geocode?q=${encodeURIComponent(q)}${b ? `&near=${b[0].toFixed(3)},${b[1].toFixed(3)}` : ""}`, {}, 15000)).results || []; }

/* place search UI used in onboarding, location sheet and profile */
function placeSearch(id, onPick) {
  return { html: `<form class="searchRow" id="${id}F"><div class="searchBox" style="flex:1">${ic("search")}<input id="${id}Q" placeholder="Address, station or area" autocomplete="off" enterkeyhint="search"></div><button class="btn sm sec2">Search</button></form><div class="results" id="${id}R"></div>`,
    bind() {
      $(`#${id}F`).onsubmit = async e => {
        e.preventDefault(); const q = $(`#${id}Q`).value.trim(); if (q.length < 2) return;
        const box = $(`#${id}R`); box.innerHTML = `<div class="row small" style="padding:10px 4px"><span class="spin"></span>Searching…</div>`;
        try {
          const rs = await searchPlaces(q);
          box.innerHTML = `<div class="list">${rs.map((r, i) => `<button class="li" data-i="${i}"><span class="ico">${ic("pin")}</span><span class="tx"><b>${esc(r.label)}</b><span>${esc(r.source)}</span></span>${ic("chev", "chev")}</button>`).join("")}</div>`;
          box.onclick = async ev => { const b = ev.target.closest("[data-i]"); if (!b) return; const r = rs[+b.dataset.i]; box.innerHTML = `<div class="row small" style="padding:10px 4px"><span class="spin"></span>Checking the area…</div>`;
            try { onPick(await resolvePlace(r.lat, r.lon, { source: "search", query: r.label })); } catch (err) { box.innerHTML = `<p class="err">${esc(locError(err).t)}</p>`; } };
        } catch (err) { box.innerHTML = `<p class="err">${err.message === "not_found" ? "No match. Try a station name or a Japanese address (e.g. 本郷3丁目)." : "Search isn't available right now. Try again."}</p>`; }
      };
    } };
}

/* ---------- router ---------- */
const VIEWS = { home: renderHome, map: renderMap, scan: renderScan, saved: renderSaved, profile: renderProfile, moveout: (o) => renderMoveout(o) };
let current = "home";
function go(v, opts) {
  if (!VIEWS[v]) v = "home";
  if (current === "map" && v !== "map") teardownMap();
  current = v; document.body.dataset.view = v;
  $$("#tabs button").forEach(b => b.dataset.v === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  root.onclick = null; VIEWS[v](opts || {}); window.scrollTo(0, 0);
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (b) go(b.dataset.v); });
document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); go(g.dataset.go, g.dataset.opt ? JSON.parse(g.dataset.opt) : undefined); } });

/* ---------- welcome ---------- */
function renderWelcome() {
  $("#tabs").hidden = true; const b = S.building;
  root.innerHTML = `<div class="welcome">
    <div class="brand"><span class="seal">分</span>Wakeru <span class="ja">分ける</span></div>
    <div class="art">
      ${b ? `<span class="badge ai">${ic("building")} ${esc(b.name)}${b.demo ? " · demo property" : ""}</span>` : ""}
      ${HERO_ART}
      <h1>Sort it right,<br>the <em>first</em> time.</h1>
      <p class="lead">Japan's garbage rules change street by street. Wakeru knows yours.</p>
      <div class="trio">
        <div><span class="ico">${ic("scan")}</span><p><b>Scan any item</b><span>AI splits it into parts; your city's official rules sort each one.</span></p></div>
        <div><span class="ico">${ic("cal")}</span><p><b>Your collection days</b><span>Filled in from your address where the official calendar is available.</span></p></div>
        <div><span class="ico">${ic("map")}</span><p><b>Nearest place to drop it</b><span>Confirmed recycling points first, then places to ask — never guessed.</span></p></div>
      </div>
    </div>
    <div class="stack">
      <button class="btn" id="wStart">${b ? "Set up my building" : "Get started"}</button>
      <button class="btn ghost" id="wTry">Try a demo scan first</button>
      <p class="small" style="text-align:center">No account needed — you continue as a guest and everything stays on this phone.</p>
    </div></div>`;
  $("#wStart").onclick = () => onboard("you");
  $("#wTry").onclick = () => { S.onboarded = true; save(); startApp("scan", { demo: true }); };
}

/* ---------- onboarding ---------- */
const USES = [["sort", "scan", "Sorting household garbage", "What goes in which bag"], ["days", "cal", "Collection days", "What goes out today, and reminders"], ["bins", "bin", "Finding bins outside", "Public bins and recycling points"], ["recycle", "recycle", "Recycling drop-offs", "Batteries, PET bottles, cans"], ["reuse", "leaf", "Reuse and giving away", "Ideas before you throw away"]];
function obShell(step, total, inner) {
  $("#tabs").hidden = true;
  root.innerHTML = `<div class="ob"><div class="bar"><button class="iconBtn" id="obBack" aria-label="Back">${ic("back")}</button><div class="prog"><i style="width:${Math.round(step / total * 100)}%"></i></div><span class="small">${step}/${total}</span></div><div class="body">${inner}</div></div>`;
}
function onboard(step) {
  const visitor = S.residency === "visitor", steps = S.building ? ["you", "days"] : visitor ? ["you", "uses", "location"] : ["you", "uses", "location", "days"];
  const n = steps.indexOf(step) + 1, total = steps.length, next = () => { const i = steps.indexOf(step); i + 1 < steps.length ? onboard(steps[i + 1]) : finishOnboarding(); };
  if (step === "you") {
    obShell(n, total, `<h1>Welcome. What should we call you?</h1><p class="sub">Optional — used only on this phone.</p>
      <label class="f" for="oName">Your name</label><input id="oName" autocomplete="given-name" value="${esc(S.name)}" placeholder="e.g. Krish" maxlength="40">
      <label class="f">Are you living in Japan, or visiting?</label>
      <div class="stack" id="oRes">
        <button class="choice" data-r="resident" aria-pressed="${!visitor}"><span class="ico">${ic("home")}</span><span><b>I live in Japan</b><span>Home collection days, sorting at home</span></span><span class="tick">${ic("check")}</span></button>
        <button class="choice" data-r="visitor" aria-pressed="${visitor}"><span class="ico">${ic("pin")}</span><span><b>I'm visiting</b><span>Bins and recycling points while out</span></span><span class="tick">${ic("check")}</span></button>
      </div>
      <div class="actions"><button class="btn" id="oNext">Continue</button></div>`);
    $("#oRes").onclick = e => { const x = e.target.closest("[data-r]"); if (!x) return; S.residency = x.dataset.r; $$("#oRes .choice").forEach(y => y.setAttribute("aria-pressed", y === x)); };
    $("#oNext").onclick = () => { S.name = $("#oName").value.trim().slice(0, 40); S.mode = S.residency === "visitor" ? "travel" : "home"; if (!S.uses.length) S.uses = S.residency === "visitor" ? ["bins", "sort"] : ["sort", "days"]; save(); onboard(S.building ? "days" : "uses"); };
    $("#obBack").onclick = renderWelcome;
  } else if (step === "uses") {
    obShell(n, total, `<h1>What do you need help with?</h1><p class="sub">Pick any. We'll put these first — everything stays available.</p>
      <div class="stack" id="oUses" style="margin-top:18px">${USES.map(([k, i, t, d]) => `<button class="choice" data-u="${k}" aria-pressed="${S.uses.includes(k)}"><span class="ico">${ic(i)}</span><span><b>${t}</b><span>${d}</span></span><span class="tick">${ic("check")}</span></button>`).join("")}</div>
      <div class="actions"><button class="btn" id="oNext">Continue</button></div>`);
    $("#oUses").onclick = e => { const x = e.target.closest("[data-u]"); if (!x) return; const k = x.dataset.u; S.uses = S.uses.includes(k) ? S.uses.filter(u => u !== k) : [...S.uses, k]; x.setAttribute("aria-pressed", S.uses.includes(k)); save(); };
    $("#oNext").onclick = next; $("#obBack").onclick = () => onboard("you");
  } else if (step === "location") {
    const ps = placeSearch("oS", loc => confirmLoc(loc));
    obShell(n, total, `<h1>${visitor ? "Where are you now?" : "Where do you live?"}</h1>
      <p class="sub">Rules and collection days depend on your exact area. ${visitor ? "We use your position to find bins near you." : "We use it to load your area's official rules and days."}</p>
      <div class="locHero"><span class="pin">${ic("locate")}</span></div>
      <div id="oLoc"><button class="btn" id="oGps">${ic("locate")} Use my current location</button>
      <p class="small" style="margin-top:8px;text-align:center">Your browser will ask for permission. Your position stays on this phone; it is sent only to look up your area.</p></div>
      <label class="f">Or search for ${visitor ? "a place" : "your address"}</label>${ps.html}`);
    ps.bind(); $("#obBack").onclick = () => onboard("uses");
    $("#oGps").onclick = async () => {
      $("#oLoc").innerHTML = `<div class="card flat row"><span class="spin"></span><span>Finding your position…</span></div>`;
      try { confirmLoc(await locateMe()); }
      catch (e) { const m = locError(e); $("#oLoc").innerHTML = `<div class="warnBox"><b>${esc(m.t)}</b><br>${esc(m.d)}</div><button class="btn ghost" id="oGps2" style="margin-top:6px">${ic("refresh")} Try location again</button>`; $("#oGps2").onclick = () => onboard("location"); $("#oSQ").focus(); $("#oSQ").closest(".searchRow").classList.add("hl"); }
    };
    function confirmLoc(loc) {
      const ok = covered(loc.muniCd);
      $("#oLoc").innerHTML = `<div class="card found"><div class="row"><span class="ico" style="background:var(--mossTint);color:var(--moss)">${ic("pin")}</span><div style="flex:1"><span class="small">${loc.source === "gps" ? `Detected${loc.acc ? ` · within about ${loc.acc < 1000 ? loc.acc + " m" : (loc.acc / 1000).toFixed(1) + " km"}` : ""}` : "Selected"}</span><b style="display:block">${esc(loc.town ? `${loc.town}${loc.townEn ? ` (${loc.townEn})` : ""}` : loc.label)}</b><span class="small">${esc(loc.label)}</span></div></div>
        <p style="margin-top:10px">${ok ? `<span class="badge ok">${ic("shield")} Verified official rules</span>` : `<span class="badge warn">AI guidance here — rules not verified yet</span>`}</p>
        ${loc.acc > 1500 ? `<p class="small" style="margin-top:8px">That's approximate. If it's wrong, search your address below.</p>` : ""}</div>
        <div class="actions" style="margin-top:12px"><button class="btn" id="oYes">${ic("check")} Yes, that's right</button><button class="btn ghost" id="oNo">No — search instead</button></div>`;
      $("#oYes").onclick = () => { if (visitor) { S.current = loc; S.mode = "travel"; } else { S.home = loc; S.current = loc; S.mode = "home"; } save(); next(); };
      $("#oNo").onclick = () => { $("#oSQ").focus(); };
    }
  } else if (step === "days") {
    obShell(n, total, `<h1>Your collection days</h1><div id="oDays"></div>`);
    $("#obBack").onclick = () => onboard(S.building ? "you" : "location");
    daysStep($("#oDays"), finishOnboarding, true);
  }
}
/* collection-days step, shared by onboarding and profile */
function daysStep(box, done, inOnboarding) {
  const loc = S.home, off = officialFor(loc, S.homeBlock);
  if (S.building && S.scheduleSource === "building") {
    box.innerHTML = `<p class="sub">Your building manager set these days for ${esc(S.building.name)}.</p>${schedSummary(S.schedule)}<div class="actions"><button class="btn" id="dOk">Continue</button></div>`;
    $("#dOk").onclick = done; return;
  }
  if (off.status === "need_block") {
    box.innerHTML = `<p class="sub">${esc(off.area)} is split into two collection areas. Which block (番地) is your building in? It's the middle number of your address, e.g. 1-<b>20</b>-3.</p>
      <div class="stack" style="margin-top:16px">${off.options.map(o => `<button class="choice" data-b="${o.block}"><span class="ico">${ic("building")}</span><span><b>${esc(o.label)}</b></span><span class="tick">${ic("check")}</span></button>`).join("")}</div>`;
    box.onclick = e => { const b = e.target.closest("[data-b]"); if (!b) return; S.homeBlock = +b.dataset.b; save(); daysStep(box, done, inOnboarding); }; return;
  }
  if (off.status === "ok") {
    box.innerHTML = `<p class="sub">From Bunkyo City's official calendar (April 2026 – March 2027) for <b>${esc(off.area)}</b>.</p>${schedSummary(off.schedule)}
      <p class="small" style="margin-top:10px">${ic("shield")} Source: <a href="${SOURCES.B6.url}" target="_blank" rel="noopener">${esc(SOURCES.B6.title)}</a></p>
      <div class="actions"><button class="btn" id="dOk">${ic("check")} Use these days</button><button class="btn ghost" id="dEdit">My building uses different days</button></div>`;
    $("#dOk").onclick = () => { S.schedule = off.schedule; S.scheduleSource = "official"; S.scheduleArea = off.area; save(); done(); };
    $("#dEdit").onclick = () => manual(); return;
  }
  manual();
  function manual() {
    box.innerHTML = `<p class="sub">${covered(loc?.muniCd) ? "We couldn't match your exact area to the official calendar." : "Wakeru doesn't have official calendars for this area yet."} Copy the days from your area's calendar, or take a photo of it and we'll read it for you to check.</p>
      <div style="margin-top:14px">${scheduleEditor()}</div>
      <div class="actions"><button class="btn" id="dDone">Save days</button>${inOnboarding ? '<button class="btn ghost" id="dSkip">Skip for now</button>' : ""}</div>`;
    bindScheduleEditor(() => {});
    $("#dDone").onclick = () => { if (hasSchedule()) { S.scheduleSource = S.scheduleSource === "calendar_photo" ? "calendar_photo" : "manual"; S.scheduleArea = ""; } save(); done(); };
    $("#dSkip") && ($("#dSkip").onclick = done);
  }
}
function schedSummary(sc) {
  return `<div class="card schedSum">${Object.keys(SCHEDULE_KEYS).map(k => `<div><span class="dot" style="background:${SCOLOR[k]}"></span>${catName(k)} <span class="ja">${SCHEDULE_KEYS[k].ja}</span><b>${(sc[k] || []).map(d => WD[d]).join(" & ") || "—"}${k === "nonburnable" && sc.nonburnable_weeks !== "all" && (sc[k] || []).length ? ` · ${sc.nonburnable_weeks === "13" ? "1st & 3rd" : "2nd & 4th"}` : ""}</b></div>`).join("")}</div>`;
}
function finishOnboarding() { S.onboarded = true; save(); startApp("home"); }

/* ---------- schedule editor ---------- */
function scheduleEditor(err) {
  return `<div class="sched card" id="schedEd">
    ${Object.entries(SCHEDULE_KEYS).map(([k, m]) => `<div class="r" id="se-${k}"><div class="between"><b><span class="dot" style="background:${SCOLOR[k]}"></span> ${m.en} <span class="ja">${m.ja}</span></b><span class="small">up to ${m.max}</span></div>
      <div class="wd">${WD.map((w, i) => `<button data-k="${k}" data-d="${i}" aria-pressed="${(S.schedule[k] || []).includes(i)}" aria-label="${m.en} ${w}">${w}</button>`).join("")}</div>
      ${m.weeks ? `<select data-weeks style="margin-top:8px"><option value="all"${S.schedule.nonburnable_weeks === "all" ? " selected" : ""}>Every week</option><option value="13"${S.schedule.nonburnable_weeks === "13" ? " selected" : ""}>1st &amp; 3rd week (第1・第3)</option><option value="24"${S.schedule.nonburnable_weeks === "24" ? " selected" : ""}>2nd &amp; 4th week (第2・第4)</option></select>` : ""}
      ${err && err[k] ? `<p class="err">${esc(err[k])}</p>` : ""}</div>`).join("")}
    <div class="r"><label class="btn sec2 sm" style="width:100%;position:relative">${ic("image")} Read days from a photo of my calendar<input type="file" accept="image/*" id="calPhoto" style="position:absolute;inset:0;opacity:0"></label>
    <p class="small" id="calMsg" style="margin-top:6px">AI reads it; you check before saving.</p></div></div>`;
}
function bindScheduleEditor(onChange) {
  const ed = $("#schedEd"); if (!ed) return;
  ed.onclick = e => {
    const b = e.target.closest("button[data-k]"); if (!b) return;
    const k = b.dataset.k, d = +b.dataset.d, arr = S.schedule[k] || [], max = SCHEDULE_KEYS[k].max;
    if (arr.includes(d)) S.schedule[k] = arr.filter(x => x !== d);
    else if (arr.length >= max) { rerender({ [k]: `At most ${max} day${max > 1 ? "s" : ""} a week. Tap a chosen day to remove it first.` }); return; }
    else S.schedule[k] = [...arr, d].sort();
    S.scheduleSource = "manual"; S.scheduleArea = ""; save(); rerender(); onChange();
  };
  ed.onchange = e => {
    if (e.target.matches("[data-weeks]")) { S.schedule.nonburnable_weeks = e.target.value; S.scheduleSource = "manual"; save(); onChange(); }
    if (e.target.id === "calPhoto" && e.target.files[0]) readCalendar(e.target.files[0], onChange);
  };
  function rerender(err) { ed.outerHTML = scheduleEditor(err); bindScheduleEditor(onChange); }
}
async function readCalendar(file, onChange) {
  const msg = $("#calMsg"); msg.innerHTML = `<span class="row"><span class="spin"></span>Reading your calendar…</span>`;
  if (!S.consentAI) { msg.textContent = "AI reads it; you check before saving."; return askConsent(() => readCalendar(file, onChange)); }
  try {
    const image = await compress(file), r = await scanApi({ mode: "calendar", image }), c = r.data;
    if (!c.readable) { msg.textContent = "Couldn't read a calendar in that photo. Try a flat, well-lit photo, or tap the days."; return; }
    openSheet(`<h2>Check these days</h2><p class="small" style="margin-top:6px">Read by AI from your photo. Compare with your calendar before saving.</p>${schedSummary(c)}
      ${c.note ? `<p class="small" style="margin-top:8px">${esc(c.note)}</p>` : ""}${c.nonburnable_weeks === "unknown" ? `<div class="warnBox">Non-burnable weeks were unclear. Set them after saving.</div>` : ""}
      <div class="stack" style="margin-top:16px"><button class="btn" id="calOk">These match — save</button><button class="btn ghost" id="calNo">Don't save</button></div>`);
    $("#calOk").onclick = () => { ["burnable", "nonburnable", "plastic", "resource"].forEach(k => S.schedule[k] = (c[k] || []).slice(0, SCHEDULE_KEYS[k].max)); if (c.nonburnable_weeks !== "unknown") S.schedule.nonburnable_weeks = c.nonburnable_weeks; S.scheduleSource = "calendar_photo"; S.scheduleArea = ""; save(); closeSheet(); onChange(); const ed = $("#schedEd"); if (ed) { ed.outerHTML = scheduleEditor(); bindScheduleEditor(onChange); } toast("Collection days saved"); };
    $("#calNo").onclick = closeSheet; msg.textContent = "AI reads it; you check before saving.";
  } catch (e) { msg.textContent = apiErrorText(e); }
}

/* ---------- app bar + location sheet ---------- */
function appbar() {
  const loc = activeLoc();
  return `<div class="appbar"><span class="seal" aria-hidden="true">分</span>
    <button class="locBtn" id="locBtn" aria-label="Change location">${ic("pin")}<span class="t">${esc(shortPlace(loc))}</span><span class="m">${S.mode === "travel" ? "Out" : "Home"}</span></button>
    <button class="avatar" data-go="profile" aria-label="Profile">${esc((S.name || "G")[0].toUpperCase())}</button></div>`;
}
function bindAppbar(rerender) { const b = $("#locBtn"); if (b) b.onclick = () => locationSheet(rerender); }
function locationSheet(rerender) {
  const h = S.home, c = S.current, ps = placeSearch("lS", loc => { S.current = loc; S.mode = "travel"; save(); closeSheet(); rerender(); toast(`Now using ${shortPlace(loc)}`); });
  openSheet(`<h2>Location</h2><p class="small" style="margin-top:4px">Rules, days and nearby bins follow the location you choose.</p>
    <div class="list" style="margin-top:14px">
      <button class="li" data-m="home" ${h ? "" : "disabled"}><span class="ico">${ic("home")}</span><span class="tx"><b>Home</b><span>${esc(h ? shortPlace(h) + " · " + h.label : "Not set")}</span></span>${S.mode === "home" ? `<span class="badge ok">${ic("check")} In use</span>` : ""}</button>
      <button class="li" data-m="travel" ${c && c !== h ? "" : "disabled"}><span class="ico">${ic("pin")}</span><span class="tx"><b>Where I am now</b><span>${esc(c ? shortPlace(c) + (c.ts ? " · " + ago(c.ts) : "") : "Not set")}</span></span>${S.mode === "travel" ? `<span class="badge ok">${ic("check")} In use</span>` : ""}</button>
    </div>
    <button class="btn" id="lsGps" style="margin-top:14px">${ic("locate")} Use my current location</button><div id="lsMsg"></div>
    <label class="small" style="display:block;margin:16px 0 8px">Or search a place</label>${ps.html}
    ${h ? "" : `<button class="btn ghost" data-go="profile" style="margin-top:8px">Set my home in Profile</button>`}`);
  ps.bind();
  $("#scrim").querySelector(".list").onclick = e => { const b = e.target.closest("[data-m]"); if (!b || b.disabled) return; S.mode = b.dataset.m; save(); closeSheet(); rerender(); };
  $("#lsGps").onclick = async () => {
    $("#lsMsg").innerHTML = `<div class="row small" style="margin-top:10px"><span class="spin"></span>Finding your position…</div>`;
    try { const loc = await locateMe(); S.current = loc; S.mode = h && h.muniCd === loc.muniCd && distM([h.lat || 0, h.lon || 0], [loc.lat, loc.lon]) < 300 ? "home" : "travel"; save(); closeSheet(); rerender(); toast(`Location: ${shortPlace(loc)}`); }
    catch (e) { const m = locError(e); $("#lsMsg").innerHTML = `<div class="warnBox"><b>${esc(m.t)}</b><br>${esc(m.d)}</div>`; }
  };
}

/* ---------- home ---------- */
function renderHome() {
  const loc = activeLoc(), cd = activeMuni(), b = S.building, now = new Date(), visitor = S.mode === "travel" || S.residency === "visitor";
  const hr = now.getHours(), hello = hr < 5 ? "Good evening" : hr < 11 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
  const setup = !loc ? setupCard() : "";
  const blocks = { days: loc ? collectionCard(now) : "", scan: scanHero(), map: loc ? mapPreview() : "", recent: recentBlock(), move: !visitor && loc ? moveCard() : "" };
  const order = ["scan", "map", "days", "recent", "move"];
  root.innerHTML = `<div class="view">${appbar()}
    <p class="greet">${hello}${S.name ? `, ${esc(S.name)}` : ""}.<small>${WD[now.getDay()]}, ${now.getDate()} ${now.toLocaleString("en", { month: "long" })}${cd ? ` · ${covered(cd) ? `<span class="okTx">${ic("shield")} Official ${esc(MUNICIPALITIES[cd].name)} rules</span>` : "AI guidance for this area"}` : ""}</small></p>
    ${setup}
    ${b ? `<div class="card bldg sec"><div class="row"><span class="ico">${ic("building")}</span><div style="flex:1"><b>${esc(b.name)}</b>${b.demo ? ' <span class="badge">Demo property</span>' : ""}${b.where ? `<p class="small">Garbage area: ${esc(b.where)}</p>` : ""}</div></div>${b.notice_en ? `<p style="margin-top:10px;font-size:14px">${esc(b.notice_en)}</p>` : ""}${b.notice_ja ? `<p class="ja" lang="ja" style="margin-top:4px;font-size:14px">${esc(b.notice_ja)}</p>` : ""}</div>` : ""}
    ${order.map(k => blocks[k]).filter(Boolean).map(h => `<div class="sec">${h}</div>`).join("")}
  </div>`;
  bindAppbar(renderHome); bindScanHero(); bindCollection(); bindSetup();
  initPreview();
}
function setupCard() {
  const ps = placeSearch("hS", loc => { if (S.residency === "visitor") { S.current = loc; S.mode = "travel"; } else { S.home = loc; S.current = S.current || loc; S.mode = "home"; } save(); renderHome(); });
  return `<div class="card setup sec"><span class="pill2">${ic("pin")} One step left</span><h2 style="margin-top:8px">Set your area</h2><p class="small" style="margin-top:4px">Rules, collection days and the nearest bins all depend on where you are.</p>
    <button class="btn" id="hGps" style="margin-top:12px">${ic("locate")} Use my location</button><div id="hMsg"></div><div style="margin-top:10px">${ps.html}</div></div>`;
}
function bindSetup() {
  if (!$("#hGps")) return;
  placeSearch("hS", loc => { if (S.residency === "visitor") { S.current = loc; S.mode = "travel"; } else { S.home = loc; S.current = S.current || loc; S.mode = "home"; } save(); renderHome(); }).bind();
  $("#hGps").onclick = async () => { $("#hMsg").innerHTML = `<div class="row small" style="margin-top:10px"><span class="spin"></span>Finding your position…</div>`;
    try { const loc = await locateMe(); if (S.residency === "visitor") { S.current = loc; S.mode = "travel"; } else { S.home = loc; S.current = loc; S.mode = "home"; } save(); renderHome(); }
    catch (e) { const m = locError(e); $("#hMsg").innerHTML = `<div class="warnBox"><b>${esc(m.t)}</b><br>${esc(m.d)}</div>`; $("#hSQ").focus(); } };
}
function moveCard() {
  return `<button class="moveCard" data-go="moveout"><span class="ico">${ic("truck")}</span><span class="tx"><b>Moving out or clearing big items?</b><span>Free plan for furniture and appliances, from official rules</span></span>${ic("chev", "chev")}</button>`;
}
function collectionCard(now) {
  if (S.mode === "travel" && S.residency === "visitor") return "";
  if (!hasSchedule()) {
    const off = officialFor(S.home, S.homeBlock);
    return `<div class="secH"><h2>Collection days</h2></div><div class="card"><div class="row"><span class="ico">${ic("cal")}</span><div style="flex:1"><b>${off.status !== "unknown" ? "Your official days are ready" : "Add your collection days"}</b><p class="small">${off.status !== "unknown" ? `Bunkyo's calendar for ${esc(off.area)}` : "See what goes out today, and get reminders."}</p></div></div><button class="btn sm" id="hDays" style="margin-top:12px;width:100%">${off.status !== "unknown" ? "Review and use them" : "Set collection days"}</button></div>`;
  }
  const todays = dayCats(now), past8 = now.getHours() >= 8;
  const nexts = Object.keys(SCHEDULE_KEYS).map(k => [k, nextPickup(k)]).filter(x => x[1]).sort((a, c) => a[1].d - c[1].d);
  const firstNext = nexts[0], sameDay = firstNext ? nexts.filter(x => x[1].d.toDateString() === firstNext[1].d.toDateString()) : [];
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  let headline, sub, cats;
  if (todays.length && !past8) { headline = "Today · by 8:00 AM"; cats = todays; sub = "Put it at your collection point before 8:00."; }
  else if (firstNext) { const w = dayWord(firstNext[1].d, firstNext[1].i); headline = `${w.charAt(0).toUpperCase() + w.slice(1)} · by 8:00 AM`; cats = sameDay.map(x => x[0]); sub = todays.length ? `Today's collection (${todays.map(catName).join(", ")}) was due by 8:00.` : "Nothing is collected today."; }
  const dec = now.getMonth() === 11 && now.getDate() >= 15 || now.getMonth() === 0 && now.getDate() <= 7;
  return `<div class="secH"><h2>My collection calendar</h2><button id="hIcs">${ic("bell")} Reminders</button></div>
    <div class="card coll"><div class="top"><span class="eyebrow">Next collection${S.mode === "travel" ? " · at home" : ""}</span>
      <div class="big">${esc(headline || "No upcoming collection")}</div>
      <div class="cats">${(cats || []).map(k => `<span class="cpill" style="background:${SCOLOR[k]}">${catName(k)} <span style="opacity:.8;font-weight:500">${SCHEDULE_KEYS[k].ja}</span></span>`).join("")}</div>
      ${sub ? `<p class="small" style="margin-top:8px">${esc(sub)}</p>` : ""}
      ${dec ? `<button class="nyLine" id="hNY">${ic("info")} New Year: no collection Dec 31 – Jan 3 · details</button>` : ""}</div>
      <div class="week">${[...Array(7)].map((_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return `<div class="d ${i === 0 ? "today" : ""}"><span>${WD[d.getDay()]}</span><b>${d.getDate()}</b><span class="ds">${dayCats(d).map(k => `<i style="background:${SCOLOR[k]}"></i>`).join("")}</span></div>`; }).join("")}</div>
      <button class="monthBtn" id="hMonthBtn" aria-expanded="false">${ic("cal")} Show full month</button>
      <div id="hMonth" hidden>${monthGrid(now.getFullYear(), now.getMonth())}<div class="legend" style="padding:0 12px 10px">${Object.keys(SCHEDULE_KEYS).map(k => `<span><i class="dot" style="background:${SCOLOR[k]}"></i>${catName(k)}</span>`).join("")}</div></div>
      <div class="foot"><span>${S.scheduleSource === "official" ? ic("shield") : ""} ${schedSourceText()}</span></div></div>`;
}
function bindCollection() {
  $("#hDays") && ($("#hDays").onclick = () => { openSheet(`<h2>Collection days</h2><div id="shDays" style="margin-top:6px"></div>`); daysStep($("#shDays"), () => { closeSheet(); renderHome(); }); });
  $("#hCal") && ($("#hCal").onclick = calendarSheet); $("#hNY") && ($("#hNY").onclick = calendarSheet);
  $("#hIcs") && ($("#hIcs").onclick = () => openSheet(`<h2>Collection reminders</h2><p style="margin-top:8px">Add your collection days to your phone's calendar. You'll get a reminder at 20:00 the night before each one.</p><button class="btn" id="icsGo" style="margin-top:14px">${ic("download")} Add to my calendar</button><p class="small" style="margin-top:8px">Optional · works with iPhone and Google Calendar · no account needed.</p>`) && ($("#icsGo").onclick = () => { downloadIcs(); closeSheet(); }));
  $("#hMonthBtn") && ($("#hMonthBtn").onclick = () => { const m = $("#hMonth"), open = m.hidden; m.hidden = !open; $("#hMonthBtn").setAttribute("aria-expanded", open); $("#hMonthBtn").innerHTML = `${ic("cal")} ${open ? "Hide full month" : "Show full month"}`; });
}
function monthGrid(y, m) { const now = new Date(); now.setHours(0, 0, 0, 0); const first = new Date(y, m, 1), lead = first.getDay(), days = new Date(y, m + 1, 0).getDate();
  return `<h3 style="margin:12px 12px 4px">${first.toLocaleString("en", { month: "long", year: "numeric" })}</h3><div class="month">${WD.map(w => `<div class="h">${w[0]}</div>`).join("")}${"<div></div>".repeat(lead)}${[...Array(days)].map((_, i) => { const d = new Date(y, m, i + 1); return `<div class="c ${d < now ? "past" : ""} ${d.getTime() === now.getTime() ? "today" : ""} ${mayChange(d) ? "chg" : ""}">${i + 1}<span class="ds">${dayCats(d).map(k => `<i style="background:${SCOLOR[k]}"></i>`).join("")}</span></div>`; }).join("")}</div>`; }
function calendarSheet() {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const month = (y, m) => { const first = new Date(y, m, 1), lead = first.getDay(), days = new Date(y, m + 1, 0).getDate();
    return `<h3 style="margin:14px 0 4px">${first.toLocaleString("en", { month: "long", year: "numeric" })}</h3><div class="month">${WD.map(w => `<div class="h">${w[0]}</div>`).join("")}${"<div></div>".repeat(lead)}${[...Array(days)].map((_, i) => { const d = new Date(y, m, i + 1); return `<div class="c ${d < now ? "past" : ""} ${d.getTime() === now.getTime() ? "today" : ""} ${mayChange(d) ? "chg" : ""}">${i + 1}<span class="ds">${dayCats(d).map(k => `<i style="background:${SCOLOR[k]}"></i>`).join("")}</span></div>`; }).join("")}</div>`; };
  openSheet(`<div class="between"><h2>Collection calendar</h2><button class="btn sm sec2" id="calIcs">${ic("download")} Add to calendar</button></div>
    <div class="legend" style="margin-top:10px">${Object.keys(SCHEDULE_KEYS).map(k => `<span><i class="dot" style="background:${SCOLOR[k]}"></i>${catName(k)}</span>`).join("")}</div>
    ${month(now.getFullYear(), now.getMonth())}${month(new Date(now.getFullYear(), now.getMonth() + 1).getFullYear(), (now.getMonth() + 1) % 12)}
    <p class="small">${schedSourceText()}. Out by 8:00 on the day.</p><div class="warnBox">No collection Dec 31 – Jan 3. Days marked with a line around New Year may change — ${S.scheduleSource === "official" ? `<a href="${SOURCES.B6.url}" target="_blank" rel="noopener">check Bunkyo's notice</a>` : "check your ward's notice"}.</div>`);
  $("#calIcs").onclick = downloadIcs;
}
function scanHero() {
  return `<div class="scanHero"><h2>Not sure where it goes?</h2><p>Scan any item — each part gets its own rule.</p>
    <div class="acts"><label class="p">${ic("scan")} Take photo<input type="file" accept="image/*" capture="environment" id="hCam" aria-label="Take a photo"></label>
    <label class="s">${ic("image")} Upload<input type="file" accept="image/*" id="hUp" aria-label="Upload a photo"></label></div>
    <form id="hType"><input id="hTypeIn" placeholder="Or type it — e.g. broken umbrella" maxlength="120" autocomplete="off" enterkeyhint="go" aria-label="Type an item"><button aria-label="Identify">${ic("arrow")}</button></form></div>`;
}
function bindScanHero() {
  const f = e => { const file = e.target.files[0]; if (file) go("scan", { file }); };
  $("#hCam") && ($("#hCam").onchange = f); $("#hUp") && ($("#hUp").onchange = f);
  $("#hType") && ($("#hType").onsubmit = e => { e.preventDefault(); const t = $("#hTypeIn").value.trim(); if (t) go("scan", { text: t }); });
}
function recentBlock() {
  const h = S.history.slice(0, 3), pl = S.places.slice(0, 2);
  if (!h.length && !pl.length) return "";
  return `<div class="secH"><h2>Recent</h2><button data-go="saved">See all</button></div><div class="list">
    ${h.map(x => `<button class="li" data-hist="${x.id}"><span class="ico">${ic("scan")}</span><span class="tx"><b>${esc(x.data.name_en)}</b><span>${esc(x.data.name_ja)} · ${ago(x.t)}</span></span>${ic("chev", "chev")}</button>`).join("")}
    ${pl.map(p => `<a class="li" href="${dirUrl(p)}" target="_blank" rel="noopener"><span class="ico" style="background:${(KINDS[p.kind]?.color || "#1d2b64")}1a;color:${KINDS[p.kind]?.color}">${ic(KINDS[p.kind]?.icon || "pin")}</span><span class="tx"><b>${esc(p.title)}</b><span>Saved place · directions</span></span>${ic("nav", "chev")}</a>`).join("")}</div>`;
}
document.addEventListener("click", e => { const h = e.target.closest("[data-hist]"); if (h) { e.preventDefault(); const x = S.history.find(y => y.id === h.dataset.hist); if (x) go("scan", { history: x }); } });

/* ---------- nearby disposal (shared by home preview, map and scan results) ----------
   Three tiers, never mixed up:
   CONFIRMED  — mapped recycling point that lists what it accepts (OSM recycling:* tags)
   COMMUNITY  — mapped bin / recycling point without accepted-items data, or reported by a Wakeru user
   POTENTIAL  — a place that MAY offer disposal (convenience store, supermarket, station, drink vending machine). Never shown as a bin. */
const TIER = {
  confirmed: { label: "Confirmed", ja: "確認済み", w: 1, note: "Mapped with what it accepts." },
  community: { label: "Community-mapped", ja: "地図データ", w: 0.75, note: "Mapped by the community; check the sign." },
  potential: { label: "Ask first", ja: "要確認", w: 0.45, note: "Not a confirmed bin. Availability and permission unknown." }
};
const KINDS = {
  bin: { label: "Public bin", ja: "ごみ箱", color: "#3b4250", icon: "bin", tier: "community" },
  recycle: { label: "Recycling point", ja: "リサイクル", color: "#1f9d61", icon: "recycle" },
  battery: { label: "Battery collection", ja: "電池回収", color: "#3566d6", icon: "battery" },
  bottles: { label: "Bottle & can recycling", ja: "ペットボトル・缶", color: "#1690c9", icon: "bottle" },
  centre: { label: "Recycling centre", ja: "リサイクルセンター", color: "#8a5a12", icon: "building" },
  report: { label: "Bin reported by a user", ja: "ユーザー報告", color: "#7a4fd1", icon: "bin", tier: "community" },
  vending: { label: "Vending machine box", ja: "自販機横回収箱", color: "#ef6c1a", icon: "can", tier: "potential" },
  konbini: { label: "Convenience store", ja: "コンビニ", color: "#e0463a", icon: "store", tier: "potential" },
  supermarket: { label: "Supermarket", ja: "スーパー", color: "#c2417a", icon: "store", tier: "potential" },
  station: { label: "Station", ja: "駅", color: "#5b6170", icon: "train", tier: "potential" }
};
const POTENTIAL_NOTE = {
  vending: "Recycling boxes next to drink vending machines are for empty drink bottles and cans only — not general rubbish. (全国清涼飲料連合会)",
  konbini: "Bins inside convenience stores are for things bought there. Don't bring household garbage — ask staff if unsure.",
  supermarket: "Some supermarkets collect PET bottles, cans, food trays or cartons in boxes at the entrance. Check before you go.",
  station: "Some stations have bins for bottles, cans and newspapers; many have removed them. Check on site.",
  seven: "Some 7-Eleven stores have a PET bottle collection machine: caps and labels off, clear, not crushed — 1 nanaco point per 5 bottles."
};
const ACC = { "recycling:PET_bottles": "pet", "recycling:plastic_bottles": "pet", "recycling:cans": "cans", "recycling:glass_bottles": "glass", "recycling:glass": "glass", "recycling:batteries": "batteries", "recycling:paper": "paper", "recycling:cardboard": "paper", "recycling:clothes": "clothes", "recycling:small_appliances": "appliances", "recycling:mobile_phones": "phones", "recycling:plastic": "plastic", "recycling:beverage_cartons": "cartons" };
const ACC_LABEL = { general: "general litter", pet: "PET bottles", cans: "cans", glass: "glass bottles", batteries: "batteries", paper: "paper", clothes: "clothes", appliances: "small appliances", phones: "phones", plastic: "plastic", cartons: "drink cartons" };
const FILTERS = [["all", "All"], ["bins", "Public bins"], ["konbini", "Konbini"], ["pet", "PET bottles"], ["plastic", "Plastic"], ["cansglass", "Cans & glass"], ["collection", "Collection points"], ["facilities", "Recycling centres"]];
const CHAINS = [[/7-?eleven|セブン-?イレブン/i, "7-Eleven"], [/lawson|ローソン/i, "Lawson"], [/family ?mart|ファミリーマート|ファミマ/i, "FamilyMart"], [/ministop|ミニストップ/i, "Ministop"], [/daily ?yamazaki|デイリーヤマザキ/i, "Daily Yamazaki"], [/new ?days|ニューデイズ/i, "NewDays"], [/seicomart|セイコーマート/i, "Seicomart"], [/poplar|ポプラ/i, "Poplar"]];
const chainOf = t => { const s = [t.brand, t["brand:en"], t.name, t["name:en"]].filter(Boolean).join(" "); const c = CHAINS.find(([r]) => r.test(s)); return c ? c[1] : ""; };
const isSeven = t => /7-Eleven|セブン-?イレブン|セブンイレブン/i.test((t.brand || "") + (t["brand:en"] || "") + (t.name || ""));
function classifyPoint(p) {
  const t = p.tags || {};
  if (p.report) return Object.assign(p, { kind: "report", tier: "community", acc: p.report.accepts?.length ? p.report.accepts : ["general"], sure: false });
  if (t.amenity === "waste_basket") return Object.assign(p, { kind: "bin", tier: "community", acc: ["general"], sure: true });
  if (t.amenity === "recycling") {
    const acc = [...new Set(Object.entries(ACC).filter(([k]) => t[k] === "yes").map(([, v]) => v))];
    const kind = t.recycling_type === "centre" ? "centre" : acc.includes("batteries") ? "battery" : acc.some(a => ["pet", "cans", "glass"].includes(a)) ? "bottles" : "recycle";
    return Object.assign(p, { kind, tier: acc.length ? "confirmed" : "community", acc, sure: acc.length > 0 });
  }
  if (t.amenity === "vending_machine") return Object.assign(p, { kind: "vending", tier: "potential", acc: ["pet", "cans"], sure: false });
  if (t.shop === "convenience") return Object.assign(p, { kind: "konbini", tier: "potential", acc: ["general", "pet", "cans"], sure: false, seven: isSeven(t) });
  if (t.shop === "supermarket") return Object.assign(p, { kind: "supermarket", tier: "potential", acc: ["pet", "cans", "paper"], sure: false });
  if (t.railway === "station") return Object.assign(p, { kind: "station", tier: "potential", acc: ["general", "pet", "cans"], sure: false });
  return Object.assign(p, { kind: "bin", tier: "community", acc: ["general"], sure: false });
}
const titleOf = p => p.kind === "konbini" ? (chainOf(p.tags || {}) || p.tags?.["name:en"] || p.tags?.name || "Convenience store") : p.tags?.["name:en"] || p.tags?.name || KINDS[p.kind].label;
const restricted = p => ["customers", "private", "permissive_customers"].includes(p.tags?.access);
const fits = (p, f) => !f || f === "all" ? true
  : f === "bins" ? ["bin", "report"].includes(p.kind)
  : f === "konbini" ? p.kind === "konbini"
  : f === "cansglass" ? p.acc.includes("cans") || p.acc.includes("glass")
  : f === "collection" ? ["recycle", "bottles", "battery"].includes(p.kind)
  : f === "facilities" ? p.kind === "centre"
  : p.acc.includes(f);
/* rank = straight-line distance stretched by uncertainty, plus a flat detour for "ask first" places:
   a confirmed box 300 m away beats a shop 150 m away; a shop wins only when nothing better is near. */
const TIER_EXTRA = { confirmed: 0, community: 40, potential: 220 };
function rankScore(p, f) { let w = TIER[p.tier].w; if (restricted(p)) w *= 0.6; if (f && f !== "all" && p.sure && p.acc.includes(f)) w *= 1.15; if (p.gone) w *= 0.2; return p.dist / w + TIER_EXTRA[p.tier]; }
const walkEst = m => Math.max(1, Math.round(m * 1.3 / 80)); // straight line × 1.3 detour ÷ 80 m/min
const fmtWalk = m => `~${walkEst(m)} min walk (est.)`;
const dirUrl = p => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking`;
const placeCache = new Map();
function withReports(points, reports) {
  const byRef = {};
  for (const r of reports || []) if (r.ref) (byRef[r.ref] = byRef[r.ref] || []).push(r);
  points.forEach(p => { const rs = byRef[p.id]; if (rs) { const last = rs[rs.length - 1]; p.lastReport = last; p.gone = last.status === "gone"; } });
  const added = (reports || []).filter(r => r.status === "new").map(r => ({ id: "r" + r.id, lat: r.lat, lon: r.lon, tags: { amenity: r.kind === "recycling" ? "recycling" : "waste_basket" }, report: r }));
  return points.concat(added);
}
async function nearby(lat, lon, fresh) {
  const k = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  if (!fresh && placeCache.has(k)) return placeCache.get(k);
  const v = S.lastReport && Date.now() - S.lastReport < 6e5 ? `&v=${S.lastReport}` : "";
  const j = await getJSON(`/api/places?lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}${v}`, {}, 30000);
  const r = { at: [lat, lon], fetched_at: j.fetched_at, cache: j.cache, points: withReports(j.points || [], j.reports).map(classifyPoint) };
  placeCache.set(k, r); return r;
}
/* Fallback when the Overpass data service is down: bins, recycling points and potential places from the vector tiles on screen. */
function tilePoints(map) {
  if (!map || map.getZoom() < 13.5) return [];
  let fs = [];
  try { fs = map.querySourceFeatures("openmaptiles", { sourceLayer: "poi", filter: ["any", ["in", ["get", "class"], ["literal", ["recycling", "waste_basket"]]], ["in", ["get", "subclass"], ["literal", ["convenience", "supermarket", "station"]]]] }); } catch { return []; }
  const seen = new Set(), out = [];
  for (const f of fs) {
    const [lon, lat] = f.geometry.coordinates || []; if (lat == null) continue;
    const k = lat.toFixed(6) + "," + lon.toFixed(6); if (seen.has(k)) continue; seen.add(k);
    const c = f.properties.class, sc = f.properties.subclass, tags = {};
    if (c === "recycling") tags.amenity = "recycling"; else if (c === "waste_basket") tags.amenity = "waste_basket";
    else if (sc === "station") tags.railway = "station"; else tags.shop = sc;
    if (f.properties["name:en"] || f.properties.name_en) tags["name:en"] = f.properties["name:en"] || f.properties.name_en;
    if (f.properties.name) tags.name = f.properties.name;
    out.push(classifyPoint({ id: "t" + k, lat, lon, tags, tile: true }));
  }
  return out;
}
const idle = map => new Promise(r => { if (map.loaded() && !map.isMoving()) return setTimeout(r, 50); let d = false; const f = () => { if (!d) { d = true; r(); } }; map.once("idle", f); setTimeout(f, 6000); });
function refPoint() {
  const l = activeLoc();
  if (mapState.me) return { c: mapState.me, why: "you" };
  if (l?.lat) return { c: [l.lat, l.lon], why: l.source === "gps" ? "you" : "place" };
  return null;
}
function ranked(points, ref, f, includePotential = true) {
  return points.filter(p => fits(p, f) && (includePotential || p.tier !== "potential"))
    .map(p => Object.assign(p, { dist: ref ? distM(ref, [p.lat, p.lon]) : 0 }))
    .sort((a, b) => rankScore(a, f) - rankScore(b, f));
}

/* ---------- MapLibre loader + marker images ---------- */
let mlP = null;
function loadMapLib() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (mlP) return mlP;
  mlP = new Promise((res, rej) => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/vendor/maplibre/maplibre-gl.css"; document.head.append(css);
    const s = document.createElement("script"); s.src = "/vendor/maplibre/maplibre-gl.js"; s.onload = () => res(window.maplibregl); s.onerror = () => { mlP = null; rej(new Error("maplib")); }; document.head.append(s);
  });
  return mlP;
}
const STYLE = "https://tiles.openfreemap.org/styles/liberty";
function pinSvg(kind, tier, big) {
  const k = KINDS[kind], c = k.color, s = big ? 1.25 : 1, pot = tier === "potential";
  const body = pot ? `<path d="M32 4C18.7 4 8 14.4 8 27.3 8 45 32 60 32 60s24-15 24-32.7C56 14.4 45.3 4 32 4z" fill="#fff" stroke="${c}" stroke-width="4" stroke-dasharray="7 4"/>`
    : `<path d="M32 4C18.7 4 8 14.4 8 27.3 8 45 32 60 32 60s24-15 24-32.7C56 14.4 45.3 4 32 4z" fill="${c}" stroke="#fff" stroke-width="4"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${64 * s}" height="${64 * s}" viewBox="0 0 64 64">${body}<g transform="translate(20 15) scale(1)" fill="none" stroke="${pot ? c : "#fff"}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${P[k.icon] || P.bin}</g></svg>`;
}
async function addPinImages(map) {
  const jobs = [];
  for (const kind of Object.keys(KINDS)) for (const tier of ["confirmed", "community", "potential"]) {
    const name = `pin-${kind}-${tier}`; if (map.hasImage(name)) continue;
    jobs.push(new Promise(res => { const img = new Image(64, 64); img.onload = () => { try { map.addImage(name, img, { pixelRatio: 2 }); } catch {} res(); }; img.onerror = res; img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(pinSvg(kind, tier)); }));
  }
  await Promise.all(jobs);
}
function pinEl(p, sel) { const e = document.createElement("div"); e.className = "pinEl" + (sel ? " sel" : ""); e.innerHTML = pinSvg(p.kind, p.tier, sel); return e; }
function meEl() { const e = document.createElement("div"); e.className = "me"; return e; }

/* ---------- home map preview ---------- */
function mapPreview() {
  const ref = refPoint();
  return `<div class="secH"><h2>Nearest disposal</h2><button data-go="map">Open map</button></div>
    <div class="mapPrev" id="mapPrev" role="link" tabindex="0" aria-label="Open the full map">${ref ? `<div class="mp" id="mp"></div>` : `<div class="empty"><div><span class="ico">${ic("locate")}</span><p style="margin-top:8px">See bins and recycling near you.</p><span class="link" id="prevLoc">Use my location</span></div></div>`}
    ${ref ? `<div class="cap" id="mpCap"><span class="spin"></span><span class="tx">Looking near ${ref.why === "you" ? "you" : "this place"}…</span></div>` : ""}</div>`;
}
let prevMap = null;
function capHtml(best, n) {
  if (!best) return `<span class="tx"><b>Nothing mapped nearby</b>Public bins are rare in Japan. Open the map for places to ask.</span><span class="go">Map ${ic("chev")}</span>`;
  const k = KINDS[best.kind];
  return `<span class="ico" style="background:${k.color}1a;color:${k.color};width:36px;height:36px">${ic(k.icon)}</span><span class="tx"><b>${esc(titleOf(best))}</b>${fmtDist(best.dist)} · ${fmtWalk(best.dist)} · <span class="tierTx ${best.tier}">${TIER[best.tier].label}</span></span><span class="go">${n} nearby ${ic("chev")}</span>`;
}
async function initPreview() {
  const el = $("#mapPrev"); if (!el) return;
  el.onkeydown = e => { if (e.key === "Enter") go("map"); };
  el.onclick = async e => {
    if (e.target.closest("#prevLoc")) { e.stopPropagation(); try { const loc = await locateMe(); mapState.me = [loc.lat, loc.lon]; S.current = loc; if (S.mode !== "home" || !S.home) S.mode = "travel"; save(); renderHome(); } catch (err) { toast(locError(err).t); } return; }
    go("map");
  };
  const ref = refPoint(); if (!ref) return;
  if (!mapState.me && (await permState()) === "granted") { getCoords().then(p => { mapState.me = [p.coords.latitude, p.coords.longitude]; }).catch(() => {}); }
  try {
    const ml = await loadMapLib(); if (!$("#mp")) return;
    prevMap?.remove(); prevMap = new ml.Map({ container: "mp", style: STYLE, center: [ref.c[1], ref.c[0]], zoom: 15.3, interactive: false, attributionControl: false });
    prevMap.addControl(new ml.AttributionControl({ compact: true }), "top-right");
    prevMap.on("error", () => {});
    await new Promise(r => { let d = false; const f = () => { if (!d) { d = true; r(); } }; prevMap.once("load", f); setTimeout(f, 4000); }); if (!$("#mp")) return; prevMap.resize();
    if (ref.why === "you") new ml.Marker({ element: meEl() }).setLngLat([ref.c[1], ref.c[0]]).addTo(prevMap);
    const srv = nearby(ref.c[0], ref.c[1]).catch(() => null);
    let data = await Promise.race([srv, new Promise(r => setTimeout(() => r("slow"), 2500))]);
    if (!data || data === "slow") { await idle(prevMap); const tp = { points: tilePoints(prevMap), tiles: true }; data = data === "slow" && !tp.points.length ? (await srv) || tp : tp; }
    if (!$("#mp")) return;
    const pts = ranked(data.points, ref.c, "all").filter(p => p.dist < 2000);
    const solid = pts.filter(p => p.tier !== "potential");
    const best = solid[0] && solid[0].dist < 800 ? solid[0] : pts[0];
    pts.slice(0, 14).forEach(p => new ml.Marker({ element: pinEl(p), anchor: "bottom" }).setLngLat([p.lon, p.lat]).addTo(prevMap));
    if (best && best.dist < 1500) { const b = new ml.LngLatBounds([ref.c[1], ref.c[0]], [ref.c[1], ref.c[0]]); b.extend([best.lon, best.lat]); prevMap.fitBounds(b, { padding: { top: 40, bottom: 86, left: 40, right: 40 }, maxZoom: 16.5, duration: 0 }); }
    $("#mpCap").innerHTML = capHtml(best, pts.filter(p => p.dist < 1000).length);
  } catch (e) {
    const cap = $("#mpCap"); if (cap) cap.innerHTML = `<span class="tx"><b>The map couldn't load</b>Check your connection, or open the map to try again.</span><span class="go">Map ${ic("chev")}</span>`;
  }
}

/* ---------- full map ---------- */
let mapState = { me: null, center: null, data: null, sel: null, item: null, potential: true };
let fullMap = null, meMarker = null, selMarker = null, lastFetch = null, sheetOpen = false, loadTok = 0, addMode = false;
function teardownMap() { fullMap?.remove(); fullMap = null; meMarker = selMarker = null; addMode = false; document.body.style.overflow = ""; }
async function renderMap(opts) {
  if (opts.filter) S.mapFilter = opts.filter;
  mapState.item = opts.item || null;
  document.body.style.overflow = "hidden";
  root.innerHTML = `<div class="mapView"><div id="fullMap" role="region" aria-label="Map of disposal options"></div>
    <div class="mapTop"><form class="mSearch" id="mS">${ic("search")}<input id="mQ" placeholder="Search a place or station" autocomplete="off" enterkeyhint="search" aria-label="Search the map"><button type="button" class="clr" id="mClr" hidden aria-label="Clear">${ic("x")}</button></form>
      <div class="mSugg" id="mSugg" hidden></div>
      ${mapState.item ? `<div class="forItem">${ic("scan")} For your <b>${esc(mapState.item)}</b><button id="mItemX" aria-label="Show everything">${ic("x")}</button></div>` : ""}
      <div class="chips" id="mF"></div></div>
    <button class="areaBtn" id="mArea" hidden>${ic("refresh")} Search this area</button>
    <div class="crosshair" id="mCross" hidden><span></span></div>
    <div class="fabs" id="mFabs" style="bottom:166px"><button class="fab2" id="mAdd" aria-label="Report a bin here">${ic("plus")}</button><button class="fab2" id="mMe" aria-label="Show my location">${ic("locate")}</button></div>
    <div class="msheet" id="mSheet"><div class="hd" id="mHd"><div class="grab"></div><div id="mHead" class="between"><b>Nearby</b></div></div><div class="bd" id="mBody"><div class="row small"><span class="spin"></span>Loading the map…</div></div></div></div>`;
  bindSheet(); paintFilters();
  $("#mS").onsubmit = mapSearch; $("#mQ").oninput = () => { $("#mClr").hidden = !$("#mQ").value; };
  $("#mClr").onclick = () => { $("#mQ").value = ""; $("#mClr").hidden = true; $("#mSugg").hidden = true; };
  $("#mMe").onclick = () => locateOnMap(true);
  $("#mAdd").onclick = startAdd;
  $("#mItemX") && ($("#mItemX").onclick = () => { mapState.item = null; S.mapFilter = "all"; $(".forItem")?.remove(); paintFilters(); paintPoints(); paintList(); });
  $("#mArea").onclick = () => { const c = fullMap.getCenter(); loadArea([c.lat, c.lng], true); };
  let ml; try { ml = await loadMapLib(); } catch { $("#mBody").innerHTML = `<p>The map couldn't load. Check your connection and try again.</p>`; return; }
  const loc = activeLoc(), perm = await permState();
  const start = mapState.center || mapState.me || (loc?.lat ? [loc.lat, loc.lon] : null);
  fullMap = new ml.Map({ container: "fullMap", style: STYLE, center: start ? [start[1], start[0]] : [138.5, 36.2], zoom: start ? 15.5 : 4.3, attributionControl: { compact: true }, pitchWithRotate: false, dragRotate: false });
  fullMap.touchZoomRotate.disableRotation();
  fullMap.on("error", () => {});
  fullMap.on("moveend", () => { mapState.center = [fullMap.getCenter().lat, fullMap.getCenter().lng];
    if (addMode) return;
    if (mapState.data?.tiles && !mapState.sel) { idle(fullMap).then(() => { if (!mapState.data?.tiles || addMode) return; lastFetch = mapState.center; mapState.data = { points: tilePoints(fullMap), tiles: true }; paintFilters(); paintPoints(); paintList(); }); return; }
    if (lastFetch && distM(lastFetch, mapState.center) > 700 && fullMap.getZoom() > 12) $("#mArea").hidden = false; });
  fullMap.on("load", async () => {
    await addPinImages(fullMap); if (!fullMap) return;
    fullMap.addSource("pts", { type: "geojson", data: { type: "FeatureCollection", features: [] }, cluster: true, clusterRadius: 44, clusterMaxZoom: 15 });
    fullMap.addLayer({ id: "cl", type: "circle", source: "pts", filter: ["has", "point_count"], paint: { "circle-color": "#1d2b64", "circle-opacity": .9, "circle-radius": ["step", ["get", "point_count"], 17, 10, 21, 30, 26], "circle-stroke-width": 4, "circle-stroke-color": "rgba(255,255,255,.85)" } });
    fullMap.addLayer({ id: "cln", type: "symbol", source: "pts", filter: ["has", "point_count"], layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 13 }, paint: { "text-color": "#fff" } });
    fullMap.addLayer({ id: "pt", type: "symbol", source: "pts", filter: ["!", ["has", "point_count"]], layout: { "icon-image": ["get", "img"], "icon-anchor": "bottom", "icon-allow-overlap": true, "icon-size": ["interpolate", ["linear"], ["zoom"], 13, 0.7, 17, 1], "symbol-sort-key": ["get", "rank"] } });
    fullMap.on("click", "cl", e => { const f = e.features[0]; fullMap.getSource("pts").getClusterExpansionZoom(f.properties.cluster_id).then(z => fullMap.easeTo({ center: f.geometry.coordinates, zoom: z + .3 })); });
    fullMap.on("click", "pt", e => { const id = e.features[0].properties.id; const p = mapState.data?.points.find(x => x.id === id); if (p) selectPoint(p, false); });
    ["cl", "pt"].forEach(l => { fullMap.on("mouseenter", l, () => fullMap.getCanvas().style.cursor = "pointer"); fullMap.on("mouseleave", l, () => fullMap.getCanvas().style.cursor = ""); });
    if (mapState.me) { meMarker = new ml.Marker({ element: meEl() }).setLngLat([mapState.me[1], mapState.me[0]]).addTo(fullMap); }
    if (mapState.data && start) { paintFilters(); paintPoints(); paintList(); }
    else if (perm === "granted" && !mapState.center) locateOnMap(false);
    else if (start) loadArea(start);
    else { $("#mHead").innerHTML = `<b>Where should we look?</b>`; $("#mBody").innerHTML = `<div class="empty"><span class="ico">${ic("locate")}</span><b>Where should we look?</b><p class="small" style="margin-top:6px">Show your location, or search a place or station above.</p><button class="btn sm" id="mMe2" style="margin-top:12px">${ic("locate")} Show my location</button></div>`; $("#mMe2").onclick = () => locateOnMap(true); openSheetPanel(true); }
  });
}
function paintFilters() {
  const pts = mapState.data?.points || [];
  const counts = Object.fromEntries(FILTERS.map(([k]) => [k, pts.filter(p => fits(p, k) && (mapState.potential || p.tier !== "potential")).length]));
  if (!FILTERS.some(f => f[0] === S.mapFilter) || (mapState.data && S.mapFilter !== "all" && !counts[S.mapFilter])) S.mapFilter = "all";
  $("#mF").innerHTML = FILTERS.filter(([k]) => k === "all" || !mapState.data || counts[k] > 0).map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${S.mapFilter === k}">${l}${mapState.data ? ` <span class="n">${counts[k]}</span>` : ""}</button>`).join("")
    + (mapState.data && pts.some(p => p.tier === "potential") ? `<button class="chip ask" data-pot="1" aria-pressed="${mapState.potential}">${ic("store")} Places to ask</button>` : "");
  $("#mF").onclick = e => { if (e.target.closest("button") && !addMode) { mapState.sel = null; selMarker?.remove(); } const p = e.target.closest("[data-pot]"); if (p) { mapState.potential = !mapState.potential; paintFilters(); paintPoints(); paintList(); return; } const b = e.target.closest("[data-f]"); if (!b) return; S.mapFilter = b.dataset.f; save(); paintFilters(); paintPoints(); paintList(); };
}
function filtered() { const ref = mapState.me || lastFetch; return ranked(mapState.data?.points || [], ref, S.mapFilter, mapState.potential); }
function paintPoints() {
  const src = fullMap?.getSource("pts"); if (!src) return;
  src.setData({ type: "FeatureCollection", features: filtered().map((p, i) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { id: p.id, img: `pin-${p.kind}-${p.tier}`, rank: i } })) });
}
async function loadArea(c, fresh) {
  const tok = ++loadTok; lastFetch = c; $("#mArea").hidden = true; mapState.sel = null; selMarker?.remove();
  $("#mHead").innerHTML = `<div class="row"><span class="spin"></span><b>Finding disposal options…</b></div>`; $("#mBody").innerHTML = [1, 2, 3].map(() => `<div class="skel" style="height:48px;margin:10px 0"></div>`).join("");
  const show = data => { if (tok !== loadTok) return; mapState.data = data; paintFilters(); paintPoints(); if (!mapState.sel) paintList(); };
  const srv = nearby(c[0], c[1], fresh).catch(() => null);
  const first = await Promise.race([srv, new Promise(r => setTimeout(() => r("slow"), 2500))]);
  if (first && first !== "slow") return show(first);
  let tp = [];
  if (fullMap) { await idle(fullMap); tp = tilePoints(fullMap); if (tp.length) show({ points: tp, tiles: true }); }
  const later = first === "slow" ? await srv : null;
  if (later) return show(later);
  if (tp.length || tok !== loadTok) return;
  $("#mHead").innerHTML = `<b>Map data unavailable</b>`;
  $("#mBody").innerHTML = `<div class="empty"><span class="ico">${ic("info")}</span><b>Couldn't load disposal places</b><p class="small" style="margin-top:6px">The OpenStreetMap data service is busy. Wakeru never guesses locations, so nothing is shown. Try again in a minute.</p><button class="btn sm" id="mRetry" style="margin-top:12px">${ic("refresh")} Try again</button></div>`;
  $("#mRetry").onclick = () => loadArea(c, true);
}
function paintList() {
  if (mapState.sel || addMode) return;
  const pts = filtered(), near = pts.filter(p => p.dist <= 1000), ref = mapState.me ? "you" : "this area";
  const fName = FILTERS.find(f => f[0] === S.mapFilter)[1].toLowerCase();
  const solid = near.filter(p => p.tier !== "potential"), pot = near.filter(p => p.tier === "potential");
  $("#mHead").innerHTML = `<div style="width:100%"><b>${S.mapFilter === "konbini" ? `${pot.length} convenience store${pot.length === 1 ? "" : "s"} within 1 km · ask first` : `${solid.length ? `${solid.length} disposal point${solid.length > 1 ? "s" : ""} within 1 km` : "No mapped bins within 1 km"}${pot.length ? ` · ${pot.length} places to ask` : ""}`}</b><div class="small">${S.mapFilter === "all" ? "" : `For ${esc(fName)} · `}near ${ref}${mapState.data?.tiles ? " · from map tiles" : mapState.data?.fetched_at ? ` · data ${new Date(mapState.data.fetched_at).toLocaleDateString("en", { day: "numeric", month: "short" })}` : ""}</div></div>`;
  const row = p => `<button class="prow ${p.tier}" data-p="${esc(p.id)}"><span class="mk" style="${p.tier === "potential" ? `background:#fff;color:${KINDS[p.kind].color};border:2px dashed ${KINDS[p.kind].color}` : `background:${KINDS[p.kind].color}`}">${ic(KINDS[p.kind].icon)}</span><span class="tx"><b>${esc(titleOf(p))}</b><span><span class="tierTx ${p.tier}">${TIER[p.tier].label}</span> · ${esc(p.acc.map(a => ACC_LABEL[a]).slice(0, 3).join(", "))}${restricted(p) ? " · customers only" : ""}${p.gone ? " · reported gone" : ""}</span></span><span class="dist"><b>${fmtDist(p.dist)}</b><span>~${walkEst(p.dist)} min</span></span></button>`;
  const best = pts.slice(0, 3), rest = pts.slice(3, 40);
  $("#mBody").innerHTML = pts.length
    ? `<p class="lbl">Best options${mapState.item ? ` for your ${esc(mapState.item)}` : ""}</p>${best.map(row).join("")}${rest.length ? `<p class="lbl">More nearby</p>${rest.map(row).join("")}` : ""}`
    : `<div class="empty"><span class="ico">${ic("bin")}</span><b>Nothing mapped here${S.mapFilter === "all" ? "" : " for " + esc(fName)}</b><p class="small" style="margin-top:6px">Public bins are rare in Japan — most people carry rubbish home. Turn on “Places to ask”, search a station, or report a bin you know.</p></div>`;
  $("#mBody").insertAdjacentHTML("beforeend", `<p class="foot">Distances are straight-line; walking times are estimates — Directions gives the real route. Map data © OpenStreetMap contributors (ODbL). “Ask first” places are not confirmed bins.</p>`);
  $("#mBody").onclick = e => { const b = e.target.closest("[data-p]"); if (b) selectPoint(mapState.data.points.find(p => p.id === b.dataset.p), true); };
}
function selectPoint(p, fly) {
  if (!p) return; mapState.sel = p; const k = KINDS[p.kind], saved = S.places.some(x => x.id === p.id), t = TIER[p.tier];
  selMarker?.remove(); selMarker = new window.maplibregl.Marker({ element: pinEl(p, true), anchor: "bottom" }).setLngLat([p.lon, p.lat]).addTo(fullMap);
  if (fly) fullMap.easeTo({ center: [p.lon, p.lat], zoom: Math.max(fullMap.getZoom(), 16.5), offset: [0, -120] });
  const note = p.kind === "konbini" && p.seven ? POTENTIAL_NOTE.konbini + " " + POTENTIAL_NOTE.seven : POTENTIAL_NOTE[p.kind] || t.note;
  const lr = p.lastReport;
  $("#mHead").innerHTML = `<div class="between" style="width:100%"><button class="link" id="mBack" style="min-height:32px">${ic("back")} All places</button><span class="tierBadge ${p.tier}">${t.label} · ${t.ja}</span></div>`;
  $("#mBody").innerHTML = `<div class="pd"><div class="row"><span class="mk" style="width:46px;height:46px;border-radius:15px;display:grid;place-items:center;${p.tier === "potential" ? `background:#fff;color:${k.color};border:2px dashed ${k.color}` : `background:${k.color};color:#fff`}">${ic(k.icon)}</span><div style="flex:1"><h2>${esc(titleOf(p))}</h2><p class="small">${esc(k.label)} · ${esc(k.ja)}${p.dist ? ` · ${fmtDist(p.dist)} straight-line · ${fmtWalk(p.dist)}` : ""}</p></div></div>
    ${p.tier === "potential" ? `<div class="warnBox"><b>Not a confirmed bin.</b> ${esc(note)}</div>` : ""}
    ${p.gone ? `<div class="warnBox">A Wakeru user reported this gone on ${new Date(lr.t).toLocaleDateString("en", { day: "numeric", month: "short" })}.</div>` : lr && lr.status === "exists" ? `<p class="small" style="margin-top:8px">${ic("check")} A user confirmed it was still here on ${new Date(lr.t).toLocaleDateString("en", { day: "numeric", month: "short" })}.</p>` : ""}
    <dl class="kv"><dt>${p.tier === "potential" ? "May accept" : "Accepts"}</dt><dd>${esc(p.acc.map(a => ACC_LABEL[a]).join(", ") || "Not recorded")}</dd>
      <dt>Access</dt><dd>${restricted(p) ? "Customers only" : p.tier === "potential" ? "Ask or check on site" : p.tags?.access === "yes" ? "Public" : "Not recorded — likely public"}</dd>
      ${p.kind === "konbini" ? `<dt>Bins</dt><dd>Varies by store. Usually for things bought there; many stores moved bins inside or behind the counter.</dd><dt>Restrictions</dt><dd>No household garbage. Ask staff before using.</dd>` : ""}
      ${p.tags?.operator ? `<dt>Run by</dt><dd>${esc(p.tags.operator)}</dd>` : ""}<dt>Hours</dt><dd>${p.tags?.opening_hours ? esc(p.tags.opening_hours) : "Not recorded"}</dd>
      <dt>Status</dt><dd><span class="tierTx ${p.tier}">${t.label}</span> — ${esc(t.note)}</dd>
      <dt>Source</dt><dd>${p.report ? "Reported by a Wakeru user (unverified)" : `OpenStreetMap community · <a href="${p.tile || p.id[0] === "r" ? `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=19/${p.lat}/${p.lon}` : `https://www.openstreetmap.org/${p.id[0] === "w" ? "way" : "node"}/${p.id.slice(1)}`}" target="_blank" rel="noopener">view on OSM</a>`}</dd></dl>
    <div class="acts"><a class="btn" href="${dirUrl(p)}" target="_blank" rel="noopener">${ic("nav")} Walking directions</a><button class="btn sec2" id="mSave">${ic(saved ? "check" : "saved")} ${saved ? "Saved" : "Save"}</button></div>
    ${p.tier !== "potential" ? `<div class="report"><span class="small">Is it still here?</span><button class="chip" data-rep="exists">${ic("check")} Yes</button><button class="chip" data-rep="gone">${ic("x")} It's gone</button></div>` : ""}</div>`;
  openSheetPanel(true);
  $("#mBack").onclick = () => { mapState.sel = null; selMarker?.remove(); paintList(); };
  $("#mSave").onclick = () => { if (S.places.some(x => x.id === p.id)) { S.places = S.places.filter(x => x.id !== p.id); toast("Removed from Saved"); } else { S.places.unshift({ id: p.id, lat: p.lat, lon: p.lon, kind: p.kind, tier: p.tier, title: titleOf(p), accepts: p.acc.map(a => ACC_LABEL[a]), t: Date.now() }); toast("Saved — find it in Saved"); } save(); selectPoint(p, false); };
  $$("[data-rep]").forEach(b => b.onclick = async () => { b.disabled = true; try { const r = await getJSON("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: p.lat, lon: p.lon, ref: p.id, status: b.dataset.rep }) }, 10000); p.lastReport = r.report; p.gone = r.report.status === "gone"; placeCache.clear(); S.lastReport = Date.now(); save(); toast("Thanks — your report helps everyone"); selectPoint(p, false); } catch { b.disabled = false; toast("Couldn't send — try again"); } });
}
function startAdd() {
  if (!fullMap) return; addMode = true; mapState.sel = null; selMarker?.remove(); $("#mCross").hidden = false; openSheetPanel(true);
  const acc = new Set(["general"]);
  $("#mHead").innerHTML = `<div class="between" style="width:100%"><b>Report a bin</b><button class="link" id="addX" style="min-height:32px">Cancel</button></div>`;
  $("#mBody").innerHTML = `<p class="small">Move the map so the pin sits on the bin, then tell us what it takes. Reports show as “Community-mapped” until others confirm them.</p>
    <div class="seg" id="addK" style="margin-top:12px"><button data-k="bin" aria-pressed="true">Bin</button><button data-k="recycling" aria-pressed="false">Recycling box</button></div>
    <p class="lbl">It takes</p><div class="chips" id="addA" style="flex-wrap:wrap">${["general", "pet", "cans", "glass", "batteries", "paper"].map(a => `<button class="chip" data-a="${a}" aria-pressed="${acc.has(a)}">${ACC_LABEL[a]}</button>`).join("")}</div>
    <button class="btn" id="addGo" style="margin-top:16px">${ic("check")} Report it here</button>`;
  let kind = "bin";
  $("#addK").onclick = e => { const b = e.target.closest("[data-k]"); if (!b) return; kind = b.dataset.k; $$("#addK button").forEach(x => x.setAttribute("aria-pressed", x === b)); };
  $("#addA").onclick = e => { const b = e.target.closest("[data-a]"); if (!b) return; acc.has(b.dataset.a) ? acc.delete(b.dataset.a) : acc.add(b.dataset.a); b.setAttribute("aria-pressed", acc.has(b.dataset.a)); };
  const end = () => { addMode = false; $("#mCross").hidden = true; paintList(); };
  $("#addX").onclick = end;
  $("#addGo").onclick = async () => {
    const c = fullMap.getCenter(); $("#addGo").disabled = true;
    try { const r = await getJSON("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: c.lat, lon: c.lng, status: "new", kind, accepts: [...acc] }) }, 10000);
      const p = classifyPoint({ id: "r" + r.report.id, lat: r.report.lat, lon: r.report.lon, tags: { amenity: kind === "recycling" ? "recycling" : "waste_basket" }, report: r.report });
      if (mapState.data) mapState.data.points.push(p); placeCache.clear(); S.lastReport = Date.now(); save(); end(); paintFilters(); paintPoints(); toast("Thanks — reported. It shows as community-mapped."); }
    catch (e) { $("#addGo").disabled = false; toast(e.message === "rate_limited" ? "Too many reports — try later" : "Couldn't send — try again"); }
  };
}
function bindSheet() {
  const hd = $("#mHd"); let y0 = null;
  hd.onclick = e => { if (!e.target.closest("button")) openSheetPanel(!sheetOpen); };
  hd.addEventListener("touchstart", e => { y0 = e.touches[0].clientY; }, { passive: true });
  hd.addEventListener("touchend", e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; if (Math.abs(dy) > 30) openSheetPanel(dy < 0); y0 = null; });
}
function openSheetPanel(open) { sheetOpen = open; $("#mSheet")?.classList.toggle("open", open); const f = $("#mFabs"); if (f) f.style.bottom = open ? "calc(62% + 12px)" : "166px"; }
async function locateOnMap(userAsked) {
  const btn = $("#mMe"); btn?.classList.add("on");
  try {
    const p = await getCoords(); const c = [p.coords.latitude, p.coords.longitude]; mapState.me = c;
    meMarker?.remove(); meMarker = new window.maplibregl.Marker({ element: meEl() }).setLngLat([c[1], c[0]]).addTo(fullMap);
    fullMap.flyTo({ center: [c[1], c[0]], zoom: 16, speed: 1.6 }); loadArea(c);
    resolvePlace(c[0], c[1], { source: "gps", acc: Math.round(p.coords.accuracy) }).then(loc => { S.current = loc; save(); }).catch(() => {});
  } catch (e) {
    btn?.classList.remove("on");
    const m = locError(e), loc = activeLoc();
    if (userAsked || !loc?.lat) { $("#mHead").innerHTML = `<b>${esc(m.t)}</b>`; $("#mBody").innerHTML = `<p class="small">${esc(m.d)}</p><p class="small" style="margin-top:8px">Or type a place or station in the search bar above.</p>`; openSheetPanel(true); setTimeout(() => $("#mQ")?.focus(), 200); }
    if (!lastFetch && loc?.lat) loadArea([loc.lat, loc.lon]);
  }
}
async function mapSearch(e) {
  e.preventDefault(); const q = $("#mQ").value.trim(); if (q.length < 2) return; const box = $("#mSugg"); box.hidden = false;
  box.innerHTML = `<div class="li small"><span class="spin"></span>Searching…</div>`;
  try {
    const rs = await searchPlaces(q);
    box.innerHTML = rs.map((r, i) => `<button class="li" data-i="${i}"><span class="ico">${ic("pin")}</span><span class="tx"><b>${esc(r.label)}</b></span></button>`).join("");
    box.onclick = ev => { const b = ev.target.closest("[data-i]"); if (!b) return; const r = rs[+b.dataset.i]; box.hidden = true; $("#mQ").blur(); fullMap.flyTo({ center: [r.lon, r.lat], zoom: 16 }); loadArea([r.lat, r.lon]); };
  } catch (err) { box.innerHTML = `<div class="li small">${err.message === "not_found" ? "No match. Try a station name or a Japanese address." : "Search isn't available right now."}</div>`; }
}

/* ---------- scan ---------- */
let lastScan = null;
function renderScan(opts) {
  const cd = activeMuni(), loc = activeLoc();
  root.innerHTML = `<div class="view">${appbar()}
    <h1>What are you throwing away?</h1>
    <p class="small" style="margin-top:6px">Rules for ${esc(loc ? shortPlace(loc) : "no location")} · ${cd ? (covered(cd) ? `<span style="color:var(--moss);font-weight:700">official ${esc(MUNICIPALITIES[cd].name)} rules</span>` : "AI guidance only (not verified here)") : `<button class="link" id="sLoc" style="min-height:0">set your location</button>`}</p>
    <label class="drop" style="margin-top:14px"><span class="ic">${ic("scan")}</span><b style="font-size:18px">Take a photo</b><span>Point at one item. Each part gets its own rule.</span><input type="file" accept="image/*" capture="environment" id="photo" aria-label="Take a photo"></label>
    <div class="row" style="margin-top:8px"><label class="btn sec2" style="position:relative;flex:1">${ic("image")} Upload a photo<input type="file" accept="image/*" id="upload" style="position:absolute;inset:0;opacity:0" aria-label="Upload a photo"></label></div>
    <form class="typeRow" id="typeForm"><input id="typed" placeholder="Or type it, e.g. broken umbrella" maxlength="120" autocomplete="off" enterkeyhint="go"><button class="btn sm">Identify</button></form>
    <details class="sec" ${opts.demo ? "open" : ""}><summary class="small" style="cursor:pointer;padding:6px 0">Demo items (stored examples — no AI call)</summary><div class="chips" id="samples" style="margin-top:8px;flex-wrap:wrap">${SAMPLES.map((s, i) => `<button class="chip" data-s="${i}">${esc(s.label)}</button>`).join("")}</div></details>
    <section class="sec" id="result"></section></div>`;
  bindAppbar(() => go("scan", lastScan ? { again: true } : {})); $("#sLoc") && ($("#sLoc").onclick = () => locationSheet(() => go("scan")));
  const onFile = e => { const f = e.target.files[0]; if (f) startPhoto(f); };
  $("#photo").onchange = onFile; $("#upload").onchange = onFile;
  $("#typeForm").onsubmit = e => { e.preventDefault(); const t = $("#typed").value.trim(); if (t) runScan({ text: t }); };
  $("#samples").onclick = e => { const b = e.target.closest("[data-s]"); if (b) showResult(SAMPLES[+b.dataset.s].data, { sample: true }); };
  if (opts.file) startPhoto(opts.file);
  else if (opts.text) { $("#typed").value = opts.text; runScan({ text: opts.text }); }
  else if (opts.history) showResult(opts.history.data, { history: opts.history });
  else if (opts.again && lastScan) showResult(lastScan.data, lastScan.meta);
}
function startPhoto(f) { const url = URL.createObjectURL(f), im = new Image(); im.src = url; im.alt = ""; $(".drop img")?.remove(); $(".drop").prepend(im); runScan({ file: f }); }
const status = html => { $("#result").innerHTML = `<div class="card status">${html}</div>`; $("#result").scrollIntoView({ behavior: "smooth", block: "start" }); };
const norm = s => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
async function runScan({ file, text, hint, force }) {
  if (text && !file && !hint && !force) {
    const hit = S.history.find(h => h.q === norm(text) && Date.now() - h.t < 30 * 864e5);
    if (hit) return showResult(hit.data, { history: hit, cached: true });
  }
  if (!navigator.onLine) return status(`<span>You're offline. Try a demo item, or scan again when you're connected.</span>`);
  if (!S.consentAI) return askConsent(() => runScan({ file, text, hint, force }));
  status(`<span class="spin"></span><span>${file ? "Looking at your photo…" : "Identifying…"} <span class="ja">確認中</span></span>`);
  try {
    const body = { mode: "item", text: [text, hint].filter(Boolean).join(". Correction from user: ") };
    if (file) { body.image = await compress(file); $("#result").insertAdjacentHTML("afterbegin", `<div class="scanning"><img src="${body.image}" alt=""><span class="sweep"></span><span class="corner a"></span><span class="corner b"></span><span class="corner c"></span><span class="corner d"></span></div>`); }
    else $("#result").insertAdjacentHTML("afterbegin", `<div class="sortAnim" aria-hidden="true">${["burnable", "plastic", "resource", "nonburnable"].map((k, i) => `<span style="background:${SCOLOR[k]};animation-delay:${i * .12}s"></span>`).join("")}</div>`);
    const r = await scanApi(body);
    let entry = null;
    if (r.data.recognized) { entry = { id: Math.random().toString(36).slice(2, 10), t: Date.now(), q: file ? "" : norm(text), photo: !!file, data: r.data, muniCd: activeMuni(), star: false }; S.history.unshift(entry); S.history = S.history.slice(0, 60); save(); }
    showResult(r.data, { ms: r.ms, history: entry });
  } catch (e) { $("#result").innerHTML = `<div class="card"><b>${esc(apiErrorText(e))}</b><div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn sm" id="retryScan">${ic("refresh")} Try again</button><button class="btn sm sec2" id="demoScan">Use a demo item</button></div></div>`;
    $("#retryScan").onclick = () => runScan({ file, text, hint, force: true }); $("#demoScan").onclick = () => { $("details")?.setAttribute("open", ""); $("#samples").scrollIntoView({ behavior: "smooth" }); }; }
}
function askConsent(next) {
  openSheet(`<h2>Before your first scan</h2>
    <p style="margin-top:10px">Your photo or text is sent to Google's Gemini AI to identify the item. Wakeru doesn't keep it on a server.</p>
    <p style="margin-top:8px">On the free tier Google may use requests to improve its products, so please don't photograph people, faces, addresses or documents.</p>
    <p class="small" style="margin-top:8px">Disposal rules come from official city sources, not from the AI.</p>
    <div class="stack" style="margin-top:16px"><button class="btn" id="cOk">OK, continue</button><button class="btn ghost" id="cNo">Not now</button></div>`);
  $("#cOk").onclick = () => { S.consentAI = true; save(); closeSheet(); next(); };
  $("#cNo").onclick = closeSheet;
}
async function scanApi(body) {
  const call = () => getJSON("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, 30000);
  try { return await call(); }
  catch (e) { if (!["busy", "timeout"].includes(e.message) && !/^upstream_5/.test(e.message)) throw e; const st = $("#result .status span:last-child"); if (st) st.textContent = "The AI is busy — trying again…"; await new Promise(r => setTimeout(r, 2500)); return call(); }
}
function apiErrorText(e) {
  const m = e.message || "";
  if (m === "ai_not_configured") return "Live AI isn't switched on for this site yet. Try a demo item.";
  if (m === "rate_limited" || m === "busy") return "Lots of scans right now. Please wait a minute and try again.";
  if (m === "timeout" || /^upstream_5/.test(m)) return "The AI is busy for a moment. Try again in a few seconds.";
  if (m === "image_too_large" || m === "bad_image") return "That image couldn't be used. Try another photo.";
  if (/Failed to fetch|NetworkError|load failed/i.test(m)) return "Couldn't reach Wakeru. Check your connection.";
  return "Something went wrong identifying that. Try again or type the item name.";
}
function compress(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const max = 1024, s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.8)); URL.revokeObjectURL(img.src); };
    img.onerror = () => rej(new Error("bad_image")); img.src = URL.createObjectURL(file);
  });
}
const KIND = { reuse: "Reuse", repair: "Repair", donate: "Donate", give_away: "Give away", resell: "Sell second-hand", take_back: "Store take-back" };
const MAPFILTER = { pet_bottle: "pet", metal_can_drink: "cansglass", glass_bottle_drink: "cansglass", plastic_packaging: "plastic", plastic_product: "plastic", dry_battery: "collection", rechargeable_battery: "collection", small_electronic: "collection", fluorescent_bulb: "collection", textile_clothing: "collection" };
const PART_ICON = { pet_bottle: "🧴", plastic_packaging: "🛍️", plastic_product: "🪣", paper_clean: "📄", newspaper_magazine: "📰", cardboard: "📦", paper_carton: "🧃", paper_dirty: "🧻", glass_bottle_drink: "🍾", glass_other: "🥛", metal_can_drink: "🥫", spray_can: "🧯", metal_small: "🔩", ceramic: "🍽️", textile_clothing: "👕", shoes_bags: "👟", food_waste: "🍌", dry_battery: "🔋", rechargeable_battery: "🔋", small_electronic: "🔌", mobile_phone: "📱", pc: "💻", home_appliance_4: "📺", fluorescent_bulb: "💡", lighter: "🔥", knife_sharp: "🔪", mercury_device: "🌡️", furniture_large: "🛋️", bicycle: "🚲" };
const SVG_PART = {
  bottle: '<svg viewBox="0 0 32 32" width="26" height="26"><path d="M13 3h6v4l2 3v17a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2V10l2-3z" fill="#cfeef0" stroke="#0e8a91" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 15h10" stroke="#0e8a91" stroke-width="1.5"/></svg>',
  cap: '<svg viewBox="0 0 32 32" width="26" height="26"><rect x="8" y="9" width="16" height="13" rx="3" fill="#2f7fd8"/><path d="M11 9v13M14.5 9v13M18 9v13M21.5 9v13" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/></svg>',
  label: '<svg viewBox="0 0 32 32" width="26" height="26"><path d="M5 11h22v10H5z" fill="#f2b51b"/><path d="M5 11c3 2 3 8 0 10M27 11c-3 2-3 8 0 10" fill="none" stroke="#b77d00" stroke-width="1.5"/><path d="M10 16h12" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>' };
const partIcon = c => { const n = c.name_en + c.name_ja; return /cap|lid|キャップ|ふた|蓋/i.test(n) ? SVG_PART.cap : /label|wrap|film|ラベル|フィルム/i.test(n) ? SVG_PART.label : c.material === "pet_bottle" ? SVG_PART.bottle : PART_ICON[c.material] || "♻️"; };
const MAT_EN = m => String(m || "item").replace(/_/g, " ");
const binSvg = c => `<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect x="7" y="10" width="18" height="19" rx="3" fill="${c}"/><rect x="5" y="6" width="22" height="5" rx="2.5" fill="${c}"/><rect x="13" y="3" width="6" height="4" rx="2" fill="${c}"/><path d="M12 15v10M16 15v10M20 15v10" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/></svg>`;
function showResult(data, meta) {
  lastScan = { data, meta };
  const cd = activeMuni(), m = MUNICIPALITIES[cd], loc = activeLoc();
  if (!data.recognized) {
    $("#result").innerHTML = `<div class="card"><h2>I'm not sure what that is</h2><p style="margin-top:8px">${esc(data.clarification_question || "Could you tell me what it is, or take a closer photo?")}</p>
      <form class="typeRow" id="clar"><input id="clarIn" placeholder="Describe it" maxlength="120"><button class="btn sm">Send</button></form></div>`;
    $("#clar").onsubmit = e => { e.preventDefault(); const v = $("#clarIn").value.trim(); if (v) runScan({ text: v }); }; return;
  }
  const comps = data.components.map(c => ({ c, r: classify(c, data, cd) }));
  const locLabel = loc ? shortPlace(loc) : "your area";
  const big = comps.some(x => ["oversized", "not_collected"].includes(x.r.cat));
  const mf = big ? null : (comps.map(x => MAPFILTER[x.c.material]).find(Boolean) || "general");
  const mapOpt = mf ? esc(JSON.stringify({ filter: mf, item: data.name_en })) : "";
  const badge = r => r.status === "verified_rule" || r.status === "verified_item"
    ? `<span class="badge ok">${ic("shield")} Official ${esc(m.name)} ${r.status === "verified_item" ? "item list" : "rule"}</span>${r.src ? `<a class="small" href="${SOURCES[r.src].url}" target="_blank" rel="noopener">Source</a>` : ""}`
    : r.status === "not_covered" ? `<span class="badge warn">Not covered yet</span>${r.src ? `<a class="small" href="${SOURCES[r.src].url}" target="_blank" rel="noopener">Official list</a>` : ""}`
    : `<span class="badge warn">AI guidance · not verified for ${esc(locLabel)}</span><a class="small" href="https://www.google.com/search?q=${encodeURIComponent((loc?.label || "").split("·").pop().trim() + " ごみ 分別")}" target="_blank" rel="noopener">Official guide</a>`;
  const contact = r => {
    if (!m) return ""; const ct = r.cat === "oversized" ? m.contacts.oversized : r.cat === "not_collected" ? (/pc|laptop|パソコン/i.test(data.name_en + data.name_ja) ? m.contacts.pc : m.contacts.appliances) : null;
    return ct ? `<p class="small">${esc(ct.label)}${ct.tel ? ` · <a href="tel:${ct.tel}">${ct.tel}</a>` : ""}${ct.url ? ` · <a href="${ct.url}" target="_blank" rel="noopener">Website</a>` : ""}</p>` : "";
  };
  const h = meta.history;
  $("#result").innerHTML = `
    <div class="between" style="align-items:flex-start"><div class="itemH"><h2>${esc(data.name_en)}</h2><p class="ja" lang="ja">${esc(data.name_ja)}</p>
      <p class="small">${meta.sample ? "Demo item · stored example" : meta.cached ? `Saved answer from ${ago(h.t)} · no new AI request` : h && !meta.ms ? `From your history · ${ago(h.t)}` : `AI confidence ${Math.round(data.confidence * 100)}%${data.confidence < 0.6 ? " — please check the item name" : ""}`}</p></div>
      ${h ? `<button class="iconBtn" id="rStar" aria-label="Save this answer" style="${h.star ? "color:var(--gold)" : ""}">${ic("star")}</button>` : ""}</div>
    <div class="row" style="flex-wrap:wrap;gap:4px 14px"><button class="link" id="fixOpen" style="min-height:32px">Wrong item? Fix it</button>${meta.cached ? `<button class="link" id="reask" style="min-height:32px">${ic("refresh")} Ask the AI again</button>` : ""}</div>
    <form class="typeRow" id="fix" hidden><input id="fixIn" placeholder="What is it really?" maxlength="120"><button class="btn sm sec2">Fix</button></form>
    <h3 class="whereH">Where does it go? <span class="small">· ${esc(locLabel)}</span></h3>
    <div class="parts">${comps.map(({ c, r }) => { const cat = CATEGORIES[r.cat] || CATEGORIES.unknown, sk = cat.sched, np = sk ? nextPickup(sk) : null;
      const verified = r.status === "verified_rule" || r.status === "verified_item";
      return `<div class="part"><div class="pRow"><span class="pIco" aria-hidden="true">${partIcon(c)}</span><div class="pName"><b>${esc(c.name_en)}</b><span class="ja" lang="ja">${esc(c.name_ja)}</span></div>
        <span class="arrow" aria-hidden="true">→</span><div class="bin" style="--bc:${cat.color}">${binSvg(cat.color)}<div><b>${esc(cat.en)}</b><span lang="ja">${esc(cat.ja)}</span></div></div></div>
        ${r.prep ? `<p class="prep">${ic("check")} ${esc(r.prep)}</p>` : ""}
        ${sk && m ? `<p class="when">${ic("cal")} ${np ? `Next: <b>${fmtNext(np)}</b>` : `<button class="link" data-go="profile" style="min-height:0">Add collection days</button>`}</p>` : ""}${contact(r)}
        <details class="why"><summary>Why?</summary><p>${verified ? `${esc(m.name)}'s official ${r.status === "verified_item" ? "item list names this item" : "rules sort " + esc(MAT_EN(c.material)) + (c.condition && c.condition !== "normal" ? " (" + esc(c.condition.replace(/_/g, " ")) + ")" : "")} as <b>${esc(cat.en)}</b>${r.status === "verified_rule" ? "" : ""}.` : r.status === "not_covered" ? "Wakeru has no verified rule for this material in your city yet." : `Your area isn't verified in Wakeru yet, so this is the AI's general guidance for Japan — check your city's guide.`}
          ${r.cat === "oversized" && c.size_over_30cm ? " It looks about 30 cm or more on one side, which makes it Oversized." : ""} The AI only recognised the part (${esc(MAT_EN(c.material))}); the bin comes from the rule, not the AI.</p><div class="row" style="gap:10px;flex-wrap:wrap;margin-top:6px">${badge(r)}</div></details></div>`; }).join("")}</div>
    ${data.warnings.map(w => `<div class="warnBox">${esc(w)}</div>`).join("")}
    ${m ? `<p class="small" style="margin-top:10px">${esc(m.general.time)}</p>` : ""}
    ${data.reuse.length ? `<div class="reuse"><h3>${ic("leaf")} Or give it a second life <span class="ja" lang="ja">もったいない</span></h3>${data.reuse.map((x, i) => `<div class="ri"><span class="kind">${KIND[x.kind] || "Reuse"}</span><h3 style="color:var(--ink);margin-top:2px">${esc(x.idea)}</h3><p style="margin-top:4px;font-size:14px">${esc(x.how)}</p>
      <div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn sm moss" data-reuse="${i}">${S.reuse.some(r => r.item === data.name_en && r.idea === x.idea) ? `${ic("check")} Added` : "I'll do this"}</button>${x.kind === "give_away" || x.kind === "donate" ? '<a class="small" href="https://jmty.jp/" target="_blank" rel="noopener">Jimoty (local give-away board)</a>' : ""}${x.kind === "resell" ? `<a class="small" href="https://jp.mercari.com/search?keyword=${encodeURIComponent(data.name_ja || data.name_en)}" target="_blank" rel="noopener">See listings on Mercari</a>` : ""}</div></div>`).join("")}</div>` : ""}
    ${mf ? `<button class="btn nearBtn" style="margin-top:14px" data-go="map" data-opt="${mapOpt}">${ic("map")} Out and about? Nearest place for this</button>` : ""}
    ${big ? `<button class="btn sec2" style="margin-top:14px" data-go="moveout">${ic("truck")} Getting rid of big items? Open the move-out helper</button>` : ""}`;
  $("#fixOpen").onclick = () => { $("#fixOpen").hidden = true; $("#fix").hidden = false; $("#fixIn").focus(); };
  $("#fix").onsubmit = e => { e.preventDefault(); const v = $("#fixIn").value.trim(); if (v) runScan({ text: v, force: true }); };
  $("#reask") && ($("#reask").onclick = () => runScan({ text: h.q, force: true }));
  $("#rStar") && ($("#rStar").onclick = () => { h.star = !h.star; save(); $("#rStar").style.color = h.star ? "var(--gold)" : ""; toast(h.star ? "Saved to your answers" : "Removed from saved answers"); });
  $$("[data-reuse]").forEach(b => b.onclick = () => { const x = data.reuse[+b.dataset.reuse]; if (!S.reuse.some(r => r.item === data.name_en && r.idea === x.idea)) { S.reuse.unshift({ id: Math.random().toString(36).slice(2, 9), t: Date.now(), item: data.name_en, idea: x.idea, kind: x.kind }); S.reuse = S.reuse.slice(0, 100); save(); toast("Added to Saved → Reuse"); } b.innerHTML = `${ic("check")} Added`; });
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- move-out helper (B2C) ----------
   Free: a plan for every big item, from the ward's own rules. Proposed paid tier (not on sale): a concierge that books it in Japanese. */
const MOVE_ITEMS = [
  ["sofa", "Sofa", "ソファ", "big"], ["bed", "Bed / mattress", "ベッド・マットレス", "big"], ["futon", "Futon", "布団", "big"], ["desk", "Desk / table", "机・テーブル", "big"],
  ["chair", "Chair", "いす", "big"], ["shelf", "Shelf / cabinet", "棚・収納", "big"], ["bicycle", "Bicycle", "自転車", "big"], ["microwave", "Microwave", "電子レンジ", "big"],
  ["fridge", "Fridge", "冷蔵庫", "law"], ["washer", "Washing machine", "洗濯機", "law"], ["tv", "TV", "テレビ", "law"], ["aircon", "Air conditioner", "エアコン", "law"],
  ["pc", "PC / laptop", "パソコン", "pc"], ["clothes", "Clothes", "衣類", "small"], ["books", "Books / paper", "本・紙", "small"], ["kitchen", "Kitchen items", "台所用品", "small"]
];
let moveSel = new Set();
function renderMoveout() {
  const m = MUNICIPALITIES[activeMuni()];
  root.innerHTML = `<div class="view">${appbar()}
    <div class="moveHero"><span class="pill2">${ic("truck")} Move-out helper</span><h1>Clearing out your room?</h1><p>Pick what you're getting rid of. Wakeru builds a plan from ${m ? `${esc(m.name)}'s official rules` : "your city's rules"} — sell or give first, then the right way to dispose of the rest.</p></div>
    <p class="lbl" style="margin-top:18px">What are you getting rid of?</p>
    <div class="itemGrid" id="moveItems">${MOVE_ITEMS.map(([k, en, ja]) => `<button class="itemChip" data-k="${k}" aria-pressed="${moveSel.has(k)}"><b>${en}</b><span>${ja}</span></button>`).join("")}</div>
    <div id="movePlan" class="sec"></div></div>`;
  bindAppbar(renderMoveout);
  $("#moveItems").onclick = e => { const b = e.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k; moveSel.has(k) ? moveSel.delete(k) : moveSel.add(k); b.setAttribute("aria-pressed", moveSel.has(k)); paintPlan(); };
  paintPlan();
}
function paintPlan() {
  const box = $("#movePlan"), m = MUNICIPALITIES[activeMuni()], ct = m?.contacts || {};
  if (!moveSel.size) { box.innerHTML = `<div class="card empty"><span class="ico">${ic("truck")}</span><b>Tap the items above</b><p class="small" style="margin-top:6px">You'll get a step-by-step plan with official contacts — free.</p></div>`; return; }
  const sel = MOVE_ITEMS.filter(i => moveSel.has(i[0])), g = t => sel.filter(i => i[3] === t).map(i => i[1]);
  const big = g("big"), law = g("law"), pc = g("pc"), small = g("small");
  const step = (n, color, title, items, body) => `<div class="planStep"><span class="num" style="background:${color}">${n}</span><div><b>${title}</b>${items.length ? `<p class="small">${esc(items.join(" · "))}</p>` : ""}<div class="planBody">${body}</div></div></div>`;
  let n = 0;
  box.innerHTML = `<div class="secH"><h2>Your plan</h2><button id="copyPlan">${ic("download")} Copy checklist</button></div><div class="card plan">
    ${step(++n, "var(--matcha)", "Sell or give away first — もったいない", sel.map(i => i[1]), `<p>Post 1–2 weeks before you move. Free give-aways go fast.</p><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px"><a class="chip" href="https://jmty.jp/" target="_blank" rel="noopener">Jimoty (give away)</a><a class="chip" href="https://jp.mercari.com/" target="_blank" rel="noopener">Mercari (sell)</a></div>`)}
    ${big.length ? step(++n, "var(--c-oversized)", "Book an oversized pickup — 粗大ごみ", big, `<p>Items about 30 cm or more on one side are oversized: book a pickup, buy the ward's 粗大ごみ処理券 stickers at a convenience store, and put the items out on the morning of the pickup. The fee is per item, set by the ward.</p>${ct.oversized ? `<p class="small" style="margin-top:6px">${esc(ct.oversized.label)} · <a href="tel:${ct.oversized.tel}">${ct.oversized.tel}</a> · <a href="${ct.oversized.url}" target="_blank" rel="noopener">Book online</a> · <a href="${SOURCES[ct.oversized.src].url}" target="_blank" rel="noopener">Source</a></p>` : `<p class="small" style="margin-top:6px">Search your ward's 粗大ごみ受付センター to book.</p>`}<p class="small">Book as early as you can.</p>`) : ""}
    ${law.length ? step(++n, "var(--c-law)", "Appliance recycling law items — 家電リサイクル", law, `<p>Wards don't collect these. Ask the shop selling your new one or the shop you bought it from to take it back, or pay the recycling fee with a 家電リサイクル券 at a post office and arrange collection.</p>${ct.appliances ? `<p class="small" style="margin-top:6px">${esc(ct.appliances.label)} · <a href="tel:${ct.appliances.tel}">${ct.appliances.tel}</a> · <a href="${ct.appliances.url}" target="_blank" rel="noopener">Website</a></p>` : ""}`) : ""}
    ${pc.length ? step(++n, "var(--c-pc)", "Computers — PCリサイクル", pc, `<p>Wipe your data first. Then use the maker's take-back service or a certified collector.</p>${ct.pc ? `<p class="small" style="margin-top:6px"><a href="${ct.pc.url}" target="_blank" rel="noopener">${esc(ct.pc.label)}</a></p>` : ""}`) : ""}
    ${small.length ? step(++n, "var(--c-resource)", "Everyday items — normal collection days", small, `<p>Use your normal collection days. Scan anything you're unsure about.</p><button class="btn sm sec2" data-go="scan" style="margin-top:8px">${ic("scan")} Scan an item</button>`) : ""}
    <div class="warnBox">Avoid “free pickup” trucks and flyers: cities warn about surprise charges. A company that collects household waste needs a municipal licence (一般廃棄物収集運搬業許可).</div></div>
    <div class="concierge"><span class="pill2 light">${ic("sparkle")} Proposed · not on sale yet</span><h2>Wakeru Move-out Concierge</h2><p>We book your oversized pickup in Japanese, tell you exactly which stickers to buy, and send reminders until move-out day.</p><p class="price2">¥1,480 <small>one-time · proposed price</small></p>
      <form id="waitF"><input type="email" id="waitE" required placeholder="Email for early access" autocomplete="email" maxlength="120"><select id="waitM"><option value="">Moving month</option>${["Dec", "Jan", "Feb", "Mar", "Apr", "Later"].map(x => `<option>${x}</option>`).join("")}</select><button class="btn">Join the waitlist</button></form>
      <p class="small" style="margin-top:8px;color:#c9d2ec">No payment is taken. We only use your email to tell you when it launches.</p><p id="waitOk" class="badge ok" hidden>You're on the list — thank you.</p></div>`;
  $("#copyPlan").onclick = () => { const t = box.querySelector(".plan").innerText.replace(/\n{2,}/g, "\n"); navigator.clipboard?.writeText("Wakeru move-out plan\n" + t).then(() => toast("Checklist copied"), () => toast("Couldn't copy")); };
  $("#waitF").onsubmit = async e => {
    e.preventDefault(); const b = new URLSearchParams({ "form-name": "moveout-waitlist", email: $("#waitE").value, month: $("#waitM").value, items: [...moveSel].join(","), area: activeMuni() });
    try { const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: b.toString() }); if (!r.ok) throw 0; $("#waitF").hidden = true; $("#waitOk").hidden = false; S.waitlisted = true; save(); }
    catch { toast("Couldn't join right now — try again"); }
  };
}

/* ---------- saved & activity ---------- */
let savedTab = "scans", savedQ = "";
function renderSaved() {
  const tabs = [["scans", "Scans", S.history.length], ["places", "Places", S.places.length], ["reuse", "Reuse", S.reuse.length]];
  root.innerHTML = `<div class="view">${appbar()}<h1>Saved</h1><p class="small" style="margin-top:4px">Your answers, places and reuse plans — on this phone, no AI needed to reopen them.</p>
    <div class="seg" id="svT" style="margin-top:14px">${tabs.map(([k, l, n]) => `<button data-t="${k}" aria-pressed="${savedTab === k}">${l}${n ? ` · ${n}` : ""}</button>`).join("")}</div><div id="svB" class="sec" style="margin-top:14px"></div></div>`;
  bindAppbar(renderSaved);
  $("#svT").onclick = e => { const b = e.target.closest("[data-t]"); if (b) { savedTab = b.dataset.t; renderSaved(); } };
  const B = $("#svB");
  if (savedTab === "scans") {
    if (!S.history.length) { B.innerHTML = emptyState("scan", "No scans yet", "Scan or type an item. Answers are kept here so you can check them again without a new AI request.", "Scan an item", "scan"); return; }
    B.innerHTML = `<div class="searchBox">${ic("search")}<input id="svQ" placeholder="Search your scans" value="${esc(savedQ)}" autocomplete="off"></div><div class="chips" style="margin-top:10px"><button class="chip" data-star="0" aria-pressed="${!renderSaved.star}">All</button><button class="chip" data-star="1" aria-pressed="${!!renderSaved.star}">${ic("star")} Starred</button></div><div id="svL" style="margin-top:10px"></div>`;
    const paint = () => { const q = norm(savedQ); const xs = S.history.filter(h => (!renderSaved.star || h.star) && (!q || norm(h.data.name_en + " " + h.data.name_ja).includes(q)));
      $("#svL").innerHTML = xs.length ? `<div class="list">${xs.map(h => `<div class="li"><button class="row" data-hist="${h.id}" style="flex:1;text-align:left"><span class="ico">${ic(h.photo ? "image" : "type")}</span><span class="tx"><b>${h.star ? `<span style="color:var(--gold)">★</span> ` : ""}${esc(h.data.name_en)}</b><span>${esc(h.data.name_ja)} · ${ago(h.t)} · ${h.data.components.length} part${h.data.components.length > 1 ? "s" : ""}</span></span></button><button class="swipeDel" data-del="${h.id}" aria-label="Delete">${ic("trash")}</button></div>`).join("")}</div>` : `<p class="small" style="padding:12px 4px">No matches.</p>`; };
    paint();
    $("#svQ").oninput = e => { savedQ = e.target.value; paint(); };
    B.onclick = e => { const s = e.target.closest("[data-star]"); if (s) { renderSaved.star = s.dataset.star === "1"; renderSaved(); return; } const d = e.target.closest("[data-del]"); if (d) { S.history = S.history.filter(h => h.id !== d.dataset.del); save(); paint(); toast("Deleted"); } };
  } else if (savedTab === "places") {
    if (!S.places.length) { B.innerHTML = emptyState("pin", "No saved places", "On the map, open a bin or recycling point and tap Save. It stays here with directions.", "Open the map", "map"); return; }
    B.innerHTML = `<div class="list">${S.places.map(p => `<div class="li"><span class="ico" style="background:${(KINDS[p.kind]?.color || "#1d2b64")}1a;color:${KINDS[p.kind]?.color}">${ic(KINDS[p.kind]?.icon || "pin")}</span><span class="tx"><b>${esc(p.title)}</b><span>${esc(KINDS[p.kind]?.label || "Place")}${p.accepts?.length ? " · " + esc(p.accepts.slice(0, 3).join(", ")) : ""}</span></span><a class="iconBtn" href="${dirUrl(p)}" target="_blank" rel="noopener" aria-label="Directions">${ic("nav")}</a><button class="swipeDel" data-del="${esc(p.id)}" aria-label="Remove">${ic("trash")}</button></div>`).join("")}</div><p class="foot">Community data © OpenStreetMap contributors. Check the sign on site.</p>`;
    B.onclick = e => { const d = e.target.closest("[data-del]"); if (d) { S.places = S.places.filter(p => p.id !== d.dataset.del); save(); renderSaved(); } };
  } else {
    if (!S.reuse.length) { B.innerHTML = emptyState("leaf", "No reuse plans yet", "When a scan suggests reusing, repairing or giving something away, tap “I'll do this” and it's kept here as a reminder.", "Scan an item", "scan"); return; }
    B.innerHTML = `<div class="list">${S.reuse.map(r => `<div class="li"><span class="ico" style="background:var(--mossTint);color:var(--moss)">${ic("leaf")}</span><span class="tx"><b>${esc(r.idea)}</b><span>${esc(r.item)} · ${esc(KIND[r.kind] || "Reuse")} · ${ago(r.t)}</span></span><button class="swipeDel" data-del="${r.id}" aria-label="Remove">${ic("trash")}</button></div>`).join("")}</div><p class="foot">Your own notes. Wakeru doesn't verify them or estimate environmental impact.</p>`;
    B.onclick = e => { const d = e.target.closest("[data-del]"); if (d) { S.reuse = S.reuse.filter(r => r.id !== d.dataset.del); save(); renderSaved(); } };
  }
}
const emptyState = (i, t, d, cta, v) => `<div class="card empty"><span class="ico">${ic(i)}</span><b>${t}</b><p class="small" style="margin-top:6px">${d}</p><button class="btn sm" data-go="${v}" style="margin-top:14px">${cta}</button></div>`;

/* ---------- profile ---------- */
function renderProfile() {
  const h = S.home, off = officialFor(h, S.homeBlock);
  root.innerHTML = `<div class="view">${appbar()}
    <div class="prof"><span class="avatar">${esc((S.name || "G")[0].toUpperCase())}</span><div><h1 style="font-size:22px">${esc(S.name || "Guest")}</h1><p class="small">Guest profile · stored on this phone only · ${S.residency === "visitor" ? "Visiting" : "Living in Japan"}</p></div></div>
    <div class="sec"><div class="secH"><h2>Home</h2></div><div class="card"><div class="row"><span class="ico">${ic("home")}</span><div style="flex:1"><b>${esc(h ? (h.town ? `${h.town}${h.townEn ? ` (${h.townEn})` : ""}` : h.label) : "Not set")}</b><p class="small">${esc(h?.label || "Set it to load your area's rules and days")}</p></div></div>
      <div class="row" style="margin-top:12px"><button class="btn sm" id="pGps">${ic("locate")} Use my location</button></div><div id="pMsg"></div><div style="margin-top:12px">${placeSearch("pS", loc => setHome(loc)).html}</div></div></div>
    ${S.building ? `<div class="sec"><div class="secH"><h2>Building</h2></div><div class="card"><div class="row"><span class="ico">${ic("building")}</span><div style="flex:1"><b>${esc(S.building.name)}</b><p class="small">${S.building.id ? `Kept up to date by your building manager${S.building.updated_at ? " · updated " + new Date(S.building.updated_at).toLocaleDateString("en", { day: "numeric", month: "short" }) : ""}` : "Loaded from your building's QR code"}${S.building.demo ? " · demo property" : ""}</p></div></div><button class="link" id="pLeave">Leave this building</button></div></div>` : ""}
    <div class="sec"><div class="secH"><h2>Collection days</h2>${hasSchedule() ? `<button id="pIcs">${ic("download")} Add to calendar</button>` : ""}</div>
      ${hasSchedule() ? `${schedSummary(S.schedule)}<p class="small" style="margin-top:8px">${schedSourceText()}</p>` : ""}
      <div class="row" style="margin-top:10px;flex-wrap:wrap">${off.status !== "unknown" && S.scheduleSource !== "official" ? `<button class="btn sm" id="pOff">${ic("shield")} Use official days for my area</button>` : ""}<button class="btn sm sec2" id="pEdit">${hasSchedule() ? "Edit days" : "Set days"}</button></div><div id="pDays"></div></div>
    <div class="sec"><div class="secH"><h2>About Wakeru</h2></div><div class="list">
      <button class="li" data-go="moveout"><span class="ico">${ic("truck")}</span><span class="tx"><b>Move-out helper</b><span>Plan for furniture and appliances</span></span>${ic("chev", "chev")}</button>
      <a class="li" href="/business.html"><span class="ico">${ic("building")}</span><span class="tx"><b>For property managers</b><span>One QR code with your building's rules, in two languages</span></span>${ic("chev", "chev")}</a>
      <button class="li" id="pSrc"><span class="ico">${ic("shield")}</span><span class="tx"><b>Sources &amp; accuracy</b><span>Where every rule comes from</span></span>${ic("chev", "chev")}</button>
      <button class="li" id="pPriv"><span class="ico">${ic("info")}</span><span class="tx"><b>Privacy &amp; your data</b><span>What is stored, and where</span></span>${ic("chev", "chev")}</button></div></div>
    <p class="foot">Wakeru 分ける · student prototype (TETR × SEKAIA, Dec 2026). The AI identifies items; disposal rules come from official city sources. Verified today: Bunkyo City. Accounts and sync are not available yet — your data stays on this phone.</p></div>`;
  bindAppbar(renderProfile);
  function setHome(loc) { S.home = loc; S.homeBlock = null; if (!S.current) S.current = loc; S.mode = "home"; if (S.scheduleSource === "official") { S.schedule = blankSchedule(); S.scheduleSource = null; } save(); renderProfile(); toast("Home saved"); }
  placeSearch("pS", setHome).bind();
  $("#pGps").onclick = async () => { $("#pMsg").innerHTML = `<div class="row small" style="margin-top:10px"><span class="spin"></span>Finding your position…</div>`; try { setHome(await locateMe()); } catch (e) { const m = locError(e); $("#pMsg").innerHTML = `<div class="warnBox"><b>${esc(m.t)}</b><br>${esc(m.d)}</div>`; } };
  $("#pLeave") && ($("#pLeave").onclick = () => { S.building = null; if (S.scheduleSource === "building") S.scheduleSource = "manual"; save(); renderProfile(); });
  $("#pIcs") && ($("#pIcs").onclick = downloadIcs);
  $("#pOff") && ($("#pOff").onclick = () => daysStep($("#pDays"), () => renderProfile()));
  $("#pEdit").onclick = () => { $("#pDays").innerHTML = `<div style="margin-top:12px">${scheduleEditor()}</div><button class="btn" id="pDone" style="margin-top:10px">Done</button>`; bindScheduleEditor(() => {}); $("#pDone").onclick = renderProfile; };
  $("#pSrc").onclick = () => openSheet(`<h2>Sources &amp; accuracy</h2><p class="small" style="margin-top:6px">The AI only names the item and its parts. Bins, days and rules come from these official documents (checked ${MUNICIPALITIES["13105"].checked}). Outside Bunkyo, answers are labelled “AI guidance” with a link to the official guide.</p><div class="list" style="margin-top:12px">${Object.values(SOURCES).map(s => `<a class="li" href="${s.url}" target="_blank" rel="noopener"><span class="tx"><b style="font-size:14px">${esc(s.title)}</b></span>${ic("chev", "chev")}</a>`).join("")}<a class="li" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"><span class="tx"><b style="font-size:14px">Map data © OpenStreetMap contributors (ODbL) · tiles by OpenFreeMap</b></span>${ic("chev", "chev")}</a></div>`);
  $("#pPriv").onclick = () => { openSheet(`<h2>Privacy &amp; your data</h2><p style="margin-top:10px;font-size:14px">Stored on this phone only: your name, home area, collection days, scan history, saved places and reuse notes.</p><p style="margin-top:8px;font-size:14px">Photos and text you scan go to Google's Gemini AI to identify the item; Wakeru doesn't keep them on a server. Your position is sent only to look up your area and nearby bins, and isn't stored.</p><button class="btn sec2" id="pReset" style="margin-top:16px">${ic("trash")} Delete everything on this phone</button>`);
    $("#pReset").onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { localStorage.removeItem(KEY); location.replace("/"); } else { b.dataset.sure = 1; b.textContent = "Tap again to delete everything"; } }; };
}
function downloadIcs() {
  const BY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"], p = n => String(n).padStart(2, "0"), now = new Date();
  const ev = Object.keys(SCHEDULE_KEYS).filter(k => (S.schedule[k] || []).length).map(k => {
    const d = new Date(now); let g = 0; while (!collects(k, d) && g++ < 60) d.setDate(d.getDate() + 1);
    const ds = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`, w = k === "nonburnable" ? S.schedule.nonburnable_weeks : "all";
    const rr = w === "all" ? `RRULE:FREQ=WEEKLY;BYDAY=${S.schedule[k].map(x => BY[x]).join(",")}` : `RRULE:FREQ=MONTHLY;BYDAY=${S.schedule[k].flatMap(x => (w === "13" ? [1, 3] : [2, 4]).map(n => n + BY[x])).join(",")}`;
    return ["BEGIN:VEVENT", `UID:wakeru-${k}@wakeru`, `DTSTAMP:${ds}T000000Z`, `DTSTART;TZID=Asia/Tokyo:${ds}T070000`, `DTEND;TZID=Asia/Tokyo:${ds}T080000`, rr, `SUMMARY:${SCHEDULE_KEYS[k].en} ${SCHEDULE_KEYS[k].ja} - out by 8:00`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:Tomorrow: ${SCHEDULE_KEYS[k].en}. Put it out by 8:00.`, "TRIGGER:-PT11H", "END:VALARM", "END:VEVENT"].join("\r\n");
  });
  const blob = new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wakeru//EN", ...ev, "END:VCALENDAR"].join("\r\n")], { type: "text/calendar" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "wakeru-collection-days.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast("Calendar file downloaded — open it to add reminders");
}

/* ---------- boot ---------- */
function startApp(v, opts) { $("#tabs").hidden = false; go(v, opts); }
window.addEventListener("online", () => toast("Back online"));
window.addEventListener("offline", () => toast("You're offline — saved answers still work"));
async function boot() {
  const id = propId || S.building?.id;
  if (id) {
    try { const b = await getJSON(`/api/property?id=${encodeURIComponent(id)}`, {}, 10000); applyBuilding(Object.assign({ id: b.id }, b)); if (propId) history.replaceState(null, "", location.pathname); }
    catch (e) { if (propId) toast("Couldn't load your building right now"); }
  }
  if (!S.onboarded) renderWelcome(); else startApp("home");
}
boot();
window.__wakeru = { S, classify, go, AREAS }; // for automated tests
})();
