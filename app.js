/* Wakeru app — vanilla JS, no build step. Views: welcome/onboarding, home, map, scan, rewards, profile. */
(() => {
"use strict";
const RULES = window.WAKERU_RULES, SAMPLES = window.WAKERU_SAMPLES || [];
const { CATEGORIES, SCHEDULE_KEYS, MUNICIPALITIES, SOURCES, classify } = RULES;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WDJ = ["日", "月", "火", "水", "木", "金", "土"];
const ymd = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const root = $("#root");

/* Tokyo 23 wards for manual selection (muniCd from the national municipality code list). */
const WARDS = [["13101","Chiyoda","千代田区"],["13102","Chuo","中央区"],["13103","Minato","港区"],["13104","Shinjuku","新宿区"],["13105","Bunkyo","文京区"],["13106","Taito","台東区"],["13107","Sumida","墨田区"],["13108","Koto","江東区"],["13109","Shinagawa","品川区"],["13110","Meguro","目黒区"],["13111","Ota","大田区"],["13112","Setagaya","世田谷区"],["13113","Shibuya","渋谷区"],["13114","Nakano","中野区"],["13115","Suginami","杉並区"],["13116","Toshima","豊島区"],["13117","Kita","北区"],["13118","Arakawa","荒川区"],["13119","Itabashi","板橋区"],["13120","Nerima","練馬区"],["13121","Adachi","足立区"],["13122","Katsushika","葛飾区"],["13123","Edogawa","江戸川区"]];
const CENTER = { "13105": [35.7081, 139.7522] }; // Bunkyo City Office area
const DEFAULT_CENTER = [35.6812, 139.7671]; // Tokyo Station

/* ---------------- state ---------------- */
const KEY = "wakeru.v3";
const blankSchedule = () => ({ burnable: [], nonburnable: [], nonburnable_weeks: "all", plastic: [], resource: [] });
let S;
try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { S = null; }
if (!S || S.v !== 3) S = { v: 3, name: "", residency: "resident", mode: "home", home: null, current: null, building: null, schedule: blankSchedule(), scheduleSource: null, ledger: [], onboarded: false, consentAI: false };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

/* building QR config in the URL hash: #b=<base64url JSON> */
function readBuildingFromUrl() {
  const m = /[#&]b=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (!m) return null;
  try {
    const json = new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
    const b = JSON.parse(json);
    if (!b || typeof b.n !== "string") return null;
    const d = a => (Array.isArray(a) ? a : []).map(Number).filter(n => n >= 0 && n <= 6);
    return { name: b.n.slice(0, 80), muniCd: String(b.m || ""), area: String(b.a || "").slice(0, 80), where: String(b.w || "").slice(0, 240), notice_en: String(b.ne || "").slice(0, 280), notice_ja: String(b.nj || "").slice(0, 280), demo: !!b.demo,
      schedule: { burnable: d(b.s?.b), nonburnable: d(b.s?.n), nonburnable_weeks: ["all","13","24"].includes(b.s?.nw) ? b.s.nw : "all", plastic: d(b.s?.p), resource: d(b.s?.r) } };
  } catch { return null; }
}
const urlBuilding = readBuildingFromUrl();
if (urlBuilding) {
  S.building = urlBuilding;
  const label = muniLabel(urlBuilding.muniCd);
  S.home = { muniCd: urlBuilding.muniCd, label, town: urlBuilding.area, source: "building" };
  S.schedule = JSON.parse(JSON.stringify(urlBuilding.schedule));
  S.scheduleSource = "building";
  S.mode = "home";
  save();
  history.replaceState(null, "", location.pathname);
}
if (/[#&]reset/.test(location.hash)) { localStorage.removeItem(KEY); location.replace(location.pathname); }

function muniLabel(cd) {
  const m = MUNICIPALITIES[cd]; if (m) return `${m.name} · ${m.name_ja}`;
  const w = WARDS.find(x => x[0] === cd); return w ? `${w[1]} City · ${w[2]}` : (cd ? "Your area" : "");
}
const activeLoc = () => (S.mode === "travel" && S.current) ? S.current : (S.home || S.current);
const activeMuni = () => activeLoc()?.muniCd || "";
const covered = cd => !!MUNICIPALITIES[cd];

/* ---------------- helpers ---------------- */
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 1900); }
function award(type, pts, label, key) {
  const today = ymd(new Date()), k = `${type}:${key}:${today}`;
  if (S.ledger.some(l => l.k === k)) return false;
  S.ledger.unshift({ k, type, pts, label, t: Date.now(), self: true });
  S.ledger = S.ledger.slice(0, 300); save();
  toast(`+${pts} · ${label}`); paintPts(); return true;
}
const points = () => S.ledger.reduce((a, l) => a + l.pts, 0);
function paintPts() { const e = $("#ptsN"); if (e) e.textContent = points(); }

function weekOK(date, weeks) {
  if (!weeks || weeks === "all") return true;
  const n = Math.ceil(date.getDate() / 7);
  return weeks === "13" ? (n === 1 || n === 3) : (n === 2 || n === 4);
}
function collects(key, date) {
  const sc = S.schedule, days = sc[key] || [];
  return days.includes(date.getDay()) && (key !== "nonburnable" || weekOK(date, sc.nonburnable_weeks));
}
const hasSchedule = () => Object.keys(SCHEDULE_KEYS).some(k => (S.schedule[k] || []).length);
function nextPickup(key) {
  if (!(S.schedule[key] || []).length) return null;
  const now = new Date();
  for (let i = 0; i < 40; i++) {
    const d = new Date(now); d.setDate(now.getDate() + i);
    if (collects(key, d)) { if (i === 0 && now.getHours() >= 8) continue; return { d, i }; }
  }
  return null;
}
function fmtNext(np) {
  if (!np) return "";
  const { d, i } = np, lbl = i === 0 ? "Today" : i === 1 ? "Tomorrow" : WD[d.getDay()];
  return `${lbl}, ${d.getDate()} ${d.toLocaleString("en", { month: "short" })} · by 8:00`;
}

/* ---------------- router ---------------- */
const VIEWS = ["home", "map", "scan", "rewards", "profile"];
let current = "home";
function go(v, opts) {
  if (!VIEWS.includes(v)) v = "home";
  current = v;
  $$("#tabs button").forEach(b => b.dataset.v === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  ({ home: renderHome, map: renderMap, scan: renderScan, rewards: renderRewards, profile: renderProfile })[v](opts || {});
  window.scrollTo(0, 0);
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (b) go(b.dataset.v); });

function header() {
  return `<div class="top"><div class="brand"><span class="seal">分</span>Wakeru</div><button class="pts" data-go="rewards" aria-label="Points"><span class="coin"></span><span id="ptsN">${points()}</span></button></div>`;
}
document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); go(g.dataset.go, g.dataset.opt ? JSON.parse(g.dataset.opt) : undefined); } });

/* ---------------- welcome + onboarding ---------------- */
function renderWelcome() {
  $("#tabs").hidden = true;
  const b = S.building;
  root.innerHTML = `<div class="view welcome">
    <div>
      <div class="brand" style="margin:8px 0 18px"><span class="seal">分</span>Wakeru <span class="ja" style="font-weight:400">分ける</span></div>
      <div class="hero">
        ${b ? `<p class="small" style="margin-bottom:8px">Welcome to ${esc(b.name)}${b.demo ? " (demonstration property)" : ""}</p>` : ""}
        <h1>One photo. Know how, when and where to throw it away.</h1>
        <ul>
          <li><b>1</b><p><strong>How</strong> — AI splits your item into parts. Each part gets your city's official rule.</p></li>
          <li><b>2</b><p><strong>When</strong> — your collection days, with the next pickup for each part.</p></li>
          <li><b>3</b><p><strong>Where</strong> — mapped recycling points near you, and reuse ideas first.</p></li>
        </ul>
      </div>
    </div>
    <div class="stack">
      ${b ? `<div class="card"><b>${esc(b.name)}</b><p class="small" style="margin-top:4px">Your building's bin days and rules are already loaded. ${esc(muniLabel(b.muniCd))}</p></div>` : ""}
      <button class="btn" id="wStart">${b ? "Start" : "Get started"}</button>
      <button class="btn ghost" id="wTry">Try a sample scan first</button>
      <p class="small" style="text-align:center">No account needed. Your guest profile is saved only on this phone.</p>
    </div></div>`;
  $("#wStart").onclick = () => b ? finishOnboarding() : renderOnboard(1);
  $("#wTry").onclick = () => { S.onboarded = true; save(); startApp("scan"); };
}

function renderOnboard(step) {
  $("#tabs").hidden = true;
  const bar = [1, 2, 3].map(i => `<i class="${i <= step ? "on" : ""}"></i>`).join("");
  if (step === 1) {
    root.innerHTML = `<div class="view ob"><div class="steps">${bar}</div>
      <h1>About you</h1><p class="muted" style="margin-top:8px">Two quick questions, so Wakeru shows what matters to you.</p>
      <label for="oName">What should we call you? <span class="small">(optional)</span></label>
      <input id="oName" autocomplete="given-name" value="${esc(S.name)}" placeholder="e.g. Krish">
      <label>Do you live here, or are you visiting?</label>
      <div class="seg" id="oRes"><button data-r="resident" aria-pressed="${S.residency === "resident"}">I live in Japan</button><button data-r="visitor" aria-pressed="${S.residency === "visitor"}">I'm visiting</button></div>
      <button class="btn" id="oNext" style="margin-top:28px">Continue</button></div>`;
    $("#oRes").onclick = e => { const x = e.target.closest("button"); if (!x) return; S.residency = x.dataset.r; $$("#oRes button").forEach(y => y.setAttribute("aria-pressed", y === x)); };
    $("#oNext").onclick = () => { S.name = $("#oName").value.trim().slice(0, 40); S.mode = S.residency === "visitor" ? "travel" : "home"; save(); renderOnboard(2); };
  } else if (step === 2) {
    const visitor = S.residency === "visitor";
    root.innerHTML = `<div class="view ob"><div class="steps">${bar}</div>
      <h1>${visitor ? "Where are you now?" : "Where do you live?"}</h1>
      <p class="muted" style="margin-top:8px">Rules change from city to city. Wakeru uses your location once to find yours — it isn't tracked or stored on a server.</p>
      <button class="btn" id="oGps" style="margin-top:22px">Use my location</button>
      <div id="oGpsRes" class="locres"></div>
      <label for="oWard">Or choose a Tokyo ward</label>
      <select id="oWard"><option value="">Choose…</option>${WARDS.map(w => `<option value="${w[0]}">${w[1]} · ${w[2]}${covered(w[0]) ? " — verified rules" : ""}</option>`).join("")}</select>
      <p class="small" style="margin-top:8px">Verified rules today: Bunkyo City. Elsewhere Wakeru gives clearly-labelled AI guidance and the official link.</p>
      <p class="small" style="margin-top:18px">Have a building QR code? Scan it with your phone camera — it loads your building automatically.</p>
      <button class="btn" id="oNext" style="margin-top:26px" disabled>Continue</button></div>`;
    const setLoc = (loc) => {
      if (visitor) { S.current = loc; } else { S.home = loc; S.current = S.current || loc; }
      save(); $("#oNext").disabled = false;
      $("#oGpsRes").innerHTML = `<div class="card"><b>${esc(loc.label)}</b>${loc.town ? `<span class="small"> · ${esc(loc.town)}</span>` : ""}<p style="margin-top:6px">${covered(loc.muniCd) ? '<span class="badge ok">✓ Verified rules available</span>' : '<span class="badge warn">AI guidance only here (not yet verified)</span>'}</p></div>`;
    };
    $("#oGps").onclick = () => locate(loc => setLoc(loc), msg => { $("#oGpsRes").innerHTML = `<p class="err">${esc(msg)}</p>`; });
    $("#oWard").onchange = e => { const cd = e.target.value; if (cd) setLoc({ muniCd: cd, label: muniLabel(cd), town: "", source: "manual" }); };
    $("#oNext").onclick = () => (visitor ? finishOnboarding() : renderOnboard(3));
    if (activeLoc()) setLoc(activeLoc());
  } else {
    root.innerHTML = `<div class="view ob"><div class="steps">${bar}</div>
      <h1>Your collection days</h1>
      <p class="muted" style="margin-top:8px">In Japan the days depend on your street. Copy them from your area's calendar, or snap it and we'll read it for you to check.</p>
      <div style="margin-top:18px">${scheduleEditor()}</div>
      <button class="btn" id="oDone" style="margin-top:24px">Done</button>
      <button class="link" id="oSkip" style="width:100%">I'll set this later</button></div>`;
    bindScheduleEditor(() => {});
    $("#oDone").onclick = () => { if (hasSchedule()) S.scheduleSource = S.scheduleSource || "manual"; finishOnboarding(); };
    $("#oSkip").onclick = finishOnboarding;
  }
}
function finishOnboarding() { S.onboarded = true; save(); startApp("home"); }

/* ---------------- location ---------------- */
function locate(ok, fail) {
  if (!navigator.geolocation) return fail("Location isn't available on this device. Choose your area instead.");
  navigator.geolocation.getCurrentPosition(async p => {
    const { latitude: lat, longitude: lon } = p.coords;
    try {
      const r = await fetch(`/api/locate?lat=${lat}&lon=${lon}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "lookup");
      ok({ muniCd: j.muniCd, label: covered(j.muniCd) ? muniLabel(j.muniCd) : `${j.municipality || "Your area"}${j.prefecture ? " · " + j.prefecture : ""}`, town: j.town || "", source: "gps", lat, lon, ts: Date.now() });
    } catch (e) {
      fail(e.message === "outside_japan" ? "You seem to be outside Japan. Choose an area instead." : "Couldn't look up your city right now. Choose your area instead.");
    }
  }, err => fail(err.code === 1 ? "Location permission was declined. You can choose your area instead." : "Couldn't get your location. Choose your area instead."), { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
}

/* ---------------- schedule editor ---------------- */
function scheduleEditor(err) {
  return `<div class="sched card" id="schedEd">
    ${Object.entries(SCHEDULE_KEYS).map(([k, m]) => `<div class="r" id="se-${k}"><div class="between"><b>${m.en} <span class="ja">${m.ja}</span></b><span class="small">up to ${m.max}</span></div>
      <div class="wd">${WD.map((w, i) => `<button data-k="${k}" data-d="${i}" aria-pressed="${(S.schedule[k] || []).includes(i)}" aria-label="${m.en} ${w}">${w}</button>`).join("")}</div>
      ${m.weeks ? `<select data-weeks style="margin-top:8px"><option value="all"${S.schedule.nonburnable_weeks === "all" ? " selected" : ""}>Every week</option><option value="13"${S.schedule.nonburnable_weeks === "13" ? " selected" : ""}>1st &amp; 3rd week (第1・第3)</option><option value="24"${S.schedule.nonburnable_weeks === "24" ? " selected" : ""}>2nd &amp; 4th week (第2・第4)</option></select>` : ""}
      ${err && err[k] ? `<p class="err">${esc(err[k])}</p>` : ""}</div>`).join("")}
    <div class="r"><label class="btn ghost sm" style="width:100%;position:relative">Read days from a photo of my calendar<input type="file" accept="image/*" id="calPhoto" style="position:absolute;inset:0;opacity:0"></label>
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
    S.scheduleSource = "manual"; save(); rerender(); onChange();
  };
  ed.onchange = e => {
    if (e.target.matches("[data-weeks]")) { S.schedule.nonburnable_weeks = e.target.value; save(); onChange(); }
    if (e.target.id === "calPhoto" && e.target.files[0]) readCalendar(e.target.files[0], onChange);
  };
  function rerender(err) { ed.outerHTML = scheduleEditor(err); bindScheduleEditor(onChange); }
}
async function readCalendar(file, onChange) {
  const msg = $("#calMsg"); msg.innerHTML = `<span class="row"><span class="spin"></span>Reading your calendar…</span>`;
  try {
    const image = await compress(file);
    const r = await api({ mode: "calendar", image });
    const c = r.data;
    if (!c.readable) { msg.textContent = "Couldn't read a calendar in that photo. Try a flat, well-lit photo, or tap the days."; return; }
    openSheet(`<h2>Check these days</h2><p class="muted" style="margin-top:6px">Read by AI from your photo. Compare with your calendar before saving.</p>
      <div class="card" style="margin-top:14px">${Object.entries(SCHEDULE_KEYS).map(([k, m]) => `<div class="between" style="padding:8px 0"><span>${m.en} <span class="ja">${m.ja}</span></span><b>${(c[k] || []).map(d => WD[d]).join(", ") || "—"}${k === "nonburnable" && c.nonburnable_weeks !== "all" && c.nonburnable_weeks !== "unknown" ? ` (${c.nonburnable_weeks === "13" ? "1st & 3rd" : "2nd & 4th"})` : ""}</b></div>`).join("")}</div>
      ${c.note ? `<p class="small" style="margin-top:8px">${esc(c.note)}</p>` : ""}
      ${c.nonburnable_weeks === "unknown" ? `<p class="warn">Non-burnable weeks were unclear. Set them yourself after saving.</p>` : ""}
      <div class="stack" style="margin-top:16px"><button class="btn" id="calOk">These match my calendar — save</button><button class="btn ghost" id="calNo">Don't save</button></div>`);
    $("#calOk").onclick = () => { ["burnable", "nonburnable", "plastic", "resource"].forEach(k => S.schedule[k] = (c[k] || []).slice(0, SCHEDULE_KEYS[k].max)); if (c.nonburnable_weeks !== "unknown") S.schedule.nonburnable_weeks = c.nonburnable_weeks; S.scheduleSource = "calendar_photo"; save(); closeSheet(); onChange(); const ed = $("#schedEd"); if (ed) { ed.outerHTML = scheduleEditor(); bindScheduleEditor(onChange); } toast("Collection days saved"); };
    $("#calNo").onclick = closeSheet;
    msg.textContent = "AI reads it; you check before saving.";
  } catch (e) { msg.textContent = apiErrorText(e); }
}

/* ---------------- sheet ---------------- */
function openSheet(html) { closeSheet(); const s = document.createElement("div"); s.className = "scrim"; s.id = "scrim"; s.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; s.onclick = e => { if (e.target === s) closeSheet(); }; document.body.append(s); }
function closeSheet() { $("#scrim")?.remove(); }

/* ---------------- home ---------------- */
function renderHome() {
  const loc = activeLoc(), cd = activeMuni(), b = S.building, now = new Date();
  const todays = Object.keys(SCHEDULE_KEYS).filter(k => collects(k, now));
  const nexts = Object.keys(SCHEDULE_KEYS).map(k => [k, nextPickup(k)]).filter(x => x[1]).sort((a, c) => a[1].d - c[1].d);
  const start = new Date(now); start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  root.innerHTML = `<div class="view">${header()}
    <h1>${S.name ? `Hi ${esc(S.name)}.` : "Hello."}</h1>
    <div class="card sec" style="margin-top:16px">
      <div class="loc"><div><span class="small">${S.mode === "travel" ? "On the go · rules for" : "Home · rules for"}</span><b>${esc(loc?.label || "Location not set")}</b>
        <div style="margin-top:6px">${!cd ? '<button class="link" data-go="profile">Set your location</button>' : covered(cd) ? '<span class="badge ok">✓ Verified official rules</span>' : '<span class="badge warn">AI guidance only</span>'}</div></div>
        <div class="mode" role="group" aria-label="Mode"><button data-mode="home" aria-pressed="${S.mode === "home"}">Home</button><button data-mode="travel" aria-pressed="${S.mode === "travel"}">On the go</button></div></div>
    </div>
    ${b ? `<div class="card notice" style="margin-top:12px"><b>${esc(b.name)}</b>${b.demo ? ' <span class="badge">Demo property</span>' : ""}
      ${b.where ? `<p style="margin-top:6px"><span class="small">Garbage area</span><br>${esc(b.where)}</p>` : ""}
      ${b.notice_en ? `<p style="margin-top:8px">${esc(b.notice_en)}</p>` : ""}${b.notice_ja ? `<p class="ja" lang="ja" style="margin-top:4px">${esc(b.notice_ja)}</p>` : ""}</div>` : ""}
    <button class="hero scanCta" data-go="scan"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg></span><span><b>Scan an item</b><span class="small">Photo, upload or type — sorted part by part</span></span></button>
    ${S.mode === "home" ? `<div class="sec"><div class="between"><h2>Today's collection</h2><span class="small">${WD[now.getDay()]} ${now.getDate()} ${now.toLocaleString("en", { month: "short" })}</span></div>
      <div class="card today" style="margin-top:10px">${!hasSchedule() ? `<p>Add your collection days to see today's pickup and reminders.</p><button class="btn sm" data-go="profile" style="margin-top:10px">Set collection days</button>`
        : todays.length ? todays.map(k => { const c = CATEGORIES[k === "resource" ? "resource_pbc" : k]; const done = S.ledger.some(l => l.k === `checkin:${k}:${ymd(now)}`);
          return `<div class="item"><span><span class="dotc" style="background:${c.color}"></span>${SCHEDULE_KEYS[k].en} <span class="ja">${SCHEDULE_KEYS[k].ja}</span></span><button class="btn sm ${done ? "ghost" : ""}" data-checkin="${k}" ${done ? "disabled" : ""}>${done ? "Done ✓" : "I put it out · +15"}</button></div>`; }).join("") + `<p class="small" style="margin-top:8px">Out by 8:00. Points are self-reported.</p>`
        : `<p>No collection today.</p>${nexts[0] ? `<p class="small" style="margin-top:4px">Next: ${SCHEDULE_KEYS[nexts[0][0]].en} — ${fmtNext(nexts[0][1])}</p>` : ""}`}</div></div>
    ${hasSchedule() ? `<div class="sec"><h2>This week</h2><div class="week" style="margin-top:10px">${[...Array(7)].map((_, i) => { const d = new Date(start); d.setDate(start.getDate() + i);
        return `<div class="day ${d.toDateString() === now.toDateString() ? "today" : ""}"><b>${WD[d.getDay()]}</b><span>${d.getDate()}</span>${Object.keys(SCHEDULE_KEYS).filter(k => collects(k, d)).map(k => `<i style="background:${CATEGORIES[k === "resource" ? "resource_pbc" : k].color}" title="${SCHEDULE_KEYS[k].en}"></i>`).join("")}</div>`; }).join("")}</div>
      <p class="small" style="margin-top:8px">${Object.keys(SCHEDULE_KEYS).map(k => `<span class="dotc" style="background:${CATEGORIES[k === "resource" ? "resource_pbc" : k].color}"></span>${SCHEDULE_KEYS[k].en}`).join(" &nbsp; ")}</p>
      <p class="small">Source: ${S.scheduleSource === "building" ? "your building manager" : S.scheduleSource === "calendar_photo" ? "your calendar photo (you confirmed)" : "entered by you"}.</p></div>` : ""}`
    : `<div class="sec"><h2>Nearby</h2><div class="card" style="margin-top:10px"><p>Find mapped bins and recycling points around you.</p><button class="btn sm" data-go="map" style="margin-top:10px">Open the map</button></div></div>`}
    </div>`;
  root.onclick = e => {
    const m = e.target.closest("[data-mode]"); if (m) { S.mode = m.dataset.mode; if (S.mode === "travel" && !S.current) S.current = S.home; save(); renderHome(); return; }
    const c = e.target.closest("[data-checkin]"); if (c) { const k = c.dataset.checkin; if (collects(k, new Date())) award("checkin", 15, `${SCHEDULE_KEYS[k].en} put out`, k); renderHome(); }
  };
}

/* ---------------- scan ---------------- */
let lastScan = null;
function renderScan(opts) {
  const cd = activeMuni();
  root.innerHTML = `<div class="view">${header()}
    <h1>What are you throwing away?</h1>
    <p class="muted" style="margin-top:6px">Rules for <b>${esc(activeLoc()?.label || "no location set")}</b> ${cd ? (covered(cd) ? '<span class="badge ok">✓ Verified</span>' : '<span class="badge warn">AI guidance</span>') : '· <button class="link" data-go="profile">set location</button>'}</p>
    <label class="hero drop" style="margin-top:16px"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg></span><b style="font-size:20px">Take a photo</b><span class="small">or choose one from your phone</span>
      <input type="file" accept="image/*" capture="environment" id="photo" aria-label="Take or choose a photo"></label>
    <form class="typeRow" id="typeForm"><input id="typed" placeholder="Or type it, e.g. broken umbrella" maxlength="120" autocomplete="off"><button class="btn sm">Sort</button></form>
    <p class="small" style="margin-top:16px">Demo items (stored identifications — work offline):</p>
    <div class="chips" id="samples" style="margin-top:8px">${SAMPLES.map((s, i) => `<button class="chip" data-s="${i}">${esc(s.label)}</button>`).join("")}</div>
    <section class="result" id="result"></section></div>`;
  $("#photo").onchange = async e => { const f = e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f); const im = new Image(); im.src = url; im.alt = "Your photo"; $(".drop img")?.remove(); $(".drop").prepend(im); runScan({ file: f }); };
  $("#typeForm").onsubmit = e => { e.preventDefault(); const t = $("#typed").value.trim(); if (t) runScan({ text: t }); };
  $("#samples").onclick = e => { const b = e.target.closest("[data-s]"); if (b) showResult(SAMPLES[+b.dataset.s].data, { sample: true }); };
  if (opts.again && lastScan) showResult(lastScan.data, lastScan.meta);
}
const status = (html) => { $("#result").innerHTML = `<div class="card status">${html}</div>`; $("#result").scrollIntoView({ behavior: "smooth", block: "start" }); };
async function runScan({ file, text, hint }) {
  if (!navigator.onLine) return status(`<span>You're offline. Try a demo item above, or scan again when you're connected.</span>`);
  if (!S.consentAI) return askConsent(() => runScan({ file, text, hint }));
  status(`<span class="spin"></span><span>${file ? "Looking at your photo…" : "Identifying…"} <span class="ja">確認中</span></span>`);
  try {
    const body = { mode: "item", text: [text, hint].filter(Boolean).join(". Correction from user: ") };
    if (file) body.image = await compress(file);
    const r = await api(body);
    showResult(r.data, { model: r.model, ms: r.ms, text });
  } catch (e) { status(`<span>${esc(apiErrorText(e))}</span>`); }
}
function askConsent(next) {
  openSheet(`<h2>Before your first scan</h2>
    <p style="margin-top:10px">Your photo or text is sent to Google's Gemini AI to identify the item. Wakeru doesn't store it.</p>
    <p style="margin-top:8px">On the free tier, Google may use requests to improve its products. Please don't photograph people, faces, addresses or documents.</p>
    <p class="small" style="margin-top:8px">Disposal rules come from official city sources, not from the AI.</p>
    <div class="stack" style="margin-top:16px"><button class="btn" id="cOk">OK, continue</button><button class="btn ghost" id="cNo">Not now — use demo items</button></div>`);
  $("#cOk").onclick = () => { S.consentAI = true; save(); closeSheet(); next(); };
  $("#cNo").onclick = closeSheet;
}
async function api(body) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 30000);
  try {
    const r = await fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ac.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || "http_" + r.status); throw e; }
    return j;
  } catch (e) { if (e.name === "AbortError") throw new Error("timeout"); throw e; }
  finally { clearTimeout(t); }
}
function apiErrorText(e) {
  const m = e.message || "";
  if (m === "ai_not_configured") return "Live AI isn't switched on for this site yet. Try a demo item above.";
  if (m === "rate_limited" || m === "busy") return "Lots of scans right now. Please wait a minute and try again.";
  if (m === "timeout" || /^upstream_5/.test(m)) return "The AI is busy for a moment. Try again in a few seconds, or try a demo item above.";
  if (m === "image_too_large" || m === "bad_image") return "That image couldn't be used. Try another photo.";
  if (/Failed to fetch|NetworkError|load failed/i.test(m)) return "Couldn't reach Wakeru. Check your connection.";
  return "Something went wrong identifying that. Try again, type the item name, or use a demo item.";
}
function compress(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const max = 1024, s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.8)); URL.revokeObjectURL(img.src); };
    img.onerror = () => rej(new Error("bad_image"));
    img.src = URL.createObjectURL(file);
  });
}

const KIND = { reuse: "Reuse", repair: "Repair", donate: "Donate", give_away: "Give away", resell: "Sell second-hand", take_back: "Store take-back" };
function showResult(data, meta) {
  lastScan = { data, meta };
  const cd = activeMuni(), m = MUNICIPALITIES[cd];
  const key = (data.name_en || "item").toLowerCase().slice(0, 40);
  if (!data.recognized) {
    $("#result").innerHTML = `<div class="card"><h2>I'm not sure what that is</h2><p style="margin-top:8px">${esc(data.clarification_question || "Could you tell me what it is, or take a closer photo?")}</p>
      <form class="typeRow" id="clar"><input id="clarIn" placeholder="Describe it" maxlength="120"><button class="btn sm">Send</button></form></div>`;
    $("#clar").onsubmit = e => { e.preventDefault(); const v = $("#clarIn").value.trim(); if (v) runScan({ text: v }); };
    return;
  }
  if (!meta.sample) award("scan", 5, `Scanned: ${data.name_en}`, key);
  const comps = data.components.map(c => ({ c, r: classify(c, data, cd) }));
  const locLabel = activeLoc()?.label || "your area";
  const anyPbc = comps.some(x => x.r.cat === "resource_pbc");
  const statusBadge = r => r.status === "verified_rule" || r.status === "verified_item"
    ? `<span class="badge ok">✓ ${esc(m.name)} official ${r.status === "verified_item" ? "item list" : "rule"}</span>${r.src ? ` <a class="small" href="${SOURCES[r.src].url}" target="_blank" rel="noopener">Source</a>` : ""}`
    : r.status === "not_covered" ? `<span class="badge warn">Not covered yet</span>${r.src ? ` <a class="small" href="${SOURCES[r.src].url}" target="_blank" rel="noopener">Official list</a>` : ""}`
    : `<span class="badge warn">AI guidance · not verified for ${esc(locLabel)}</span> <a class="small" href="https://www.google.com/search?q=${encodeURIComponent((locLabel.split("·")[1] || locLabel).trim() + " ごみ 分別")}" target="_blank" rel="noopener">Official guide</a>`;
  const contact = r => {
    if (!m) return "";
    const ct = r.cat === "oversized" ? m.contacts.oversized : r.cat === "not_collected" ? (/pc|laptop|パソコン/i.test(data.name_en + data.name_ja) ? m.contacts.pc : m.contacts.appliances) : null;
    if (!ct) return "";
    return `<p class="small" style="margin-top:6px">${esc(ct.label)}${ct.tel ? ` · <a href="tel:${ct.tel}">${ct.tel}</a>` : ""}${ct.url ? ` · <a href="${ct.url}" target="_blank" rel="noopener">Website</a>` : ""}</p>`;
  };
  $("#result").innerHTML = `
    <div class="itemH"><h2>${esc(data.name_en)}</h2><p class="ja" lang="ja">${esc(data.name_ja)}</p>
      <p class="small conf">${meta.sample ? "Demo item · stored identification" : `AI confidence ${Math.round(data.confidence * 100)}%${data.confidence < 0.6 ? " — please check the item name" : ""}`}</p>
      <button class="link" id="fixOpen" style="padding:4px 0;min-height:0">Wrong item? Fix it</button><form class="typeRow" id="fix" hidden><input id="fixIn" placeholder="What is it really?" maxlength="120"><button class="btn sm ghost">Fix</button></form></div>
    ${data.reuse.length ? `<div class="reuse"><h3>Before you throw it away <span class="ja" lang="ja">もったいない</span></h3>${data.reuse.map((x, i) => `<div class="ri"><span class="kind">${KIND[x.kind] || "Reuse"}</span><h3 style="color:var(--ink);margin-top:2px">${esc(x.idea)}</h3><p style="margin-top:4px;font-size:15px">${esc(x.how)}</p>
      <div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn sm moss" data-reuse="${i}">I'll do this · +20</button>${x.kind === "give_away" || x.kind === "donate" ? '<a class="small" href="https://jmty.jp/" target="_blank" rel="noopener">Jimoty (local give-away board)</a>' : ""}${x.kind === "resell" ? `<a class="small" href="https://jp.mercari.com/search?keyword=${encodeURIComponent(data.name_ja || data.name_en)}" target="_blank" rel="noopener">See listings on Mercari</a>` : ""}</div></div>`).join("")}</div>` : ""}
    <h3 style="margin-top:22px">${data.reuse.length ? "Or dispose of it correctly" : "How to dispose of it"} <span class="small">· ${esc(locLabel)}</span></h3>
    ${comps.map(({ c, r }) => { const cat = CATEGORIES[r.cat] || CATEGORIES.unknown; const sk = cat.sched; const np = sk ? nextPickup(sk) : null;
      return `<div class="comp"><div class="bar" style="background:${cat.color}"></div><div><b>${esc(c.name_en)}</b> <span class="ja" lang="ja">${esc(c.name_ja)}</span>
        <div class="cat" style="color:${cat.color}">${cat.en}<small lang="ja">${cat.ja}</small></div>
        ${r.prep ? `<p>${esc(r.prep)}</p>` : ""}${contact(r)}
        <div class="meta">${sk && m ? (np ? `<span class="small">Next pickup: <b style="color:var(--ink)">${fmtNext(np)}</b></span>` : `<button class="link" data-go="profile" style="padding:0;min-height:0">Add collection days</button>`) : ""}${statusBadge(r)}</div></div></div>`; }).join("")}
    ${data.warnings.map(w => `<p class="warn">${esc(w)}</p>`).join("")}
    ${m ? `<p class="small" style="margin-top:10px">${esc(m.general.time)}</p>` : ""}
    <div class="stack" style="margin-top:16px"><button class="btn" id="sorted">I sorted it correctly · +10</button>${anyPbc || S.mode === "travel" ? `<button class="btn ghost" data-go="map" data-opt='{"filter":"recycle"}'>Find recycling points near me</button>` : ""}</div>
    <p class="small" style="margin-top:10px">Points are self-reported. ${meta.ms ? `Identified in ${(meta.ms / 1000).toFixed(1)} s.` : ""}</p>`;
  $("#fixOpen").onclick = () => { $("#fixOpen").hidden = true; $("#fix").hidden = false; $("#fixIn").focus(); };
  $("#fix").onsubmit = e => { e.preventDefault(); const v = $("#fixIn").value.trim(); if (v) runScan({ text: v }); };
  $$("[data-reuse]").forEach(b => b.onclick = () => { if (award("reuse", 20, `Reuse: ${data.reuse[+b.dataset.reuse].idea}`, key)) { b.textContent = "Chosen ✓"; } else toast("Already counted today"); $$("[data-reuse]").forEach(x => x.disabled = true); });
  $("#sorted").onclick = e => { if (!award("sorted", 10, `Sorted: ${data.name_en}`, key)) toast("Already counted today"); e.target.disabled = true; e.target.textContent = "Sorted ✓"; };
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------------- map ---------------- */
let L = null, mapObj = null, layer = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  return new Promise((res, rej) => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/vendor/leaflet/leaflet.css"; document.head.append(css);
    const s = document.createElement("script"); s.src = "/vendor/leaflet/leaflet.js"; s.onload = () => res(window.L); s.onerror = rej; document.head.append(s);
  });
}
const FILTERS = { all: "All", bin: "Public bins", recycle: "PET & cans", battery: "Batteries", other: "Other recycling" };
function kindOf(tags) {
  if (tags.amenity === "waste_basket") return "bin";
  if (tags.amenity === "recycling") {
    if (tags["recycling:batteries"] === "yes") return "battery";
    if (tags["recycling:PET_bottles"] === "yes" || tags["recycling:cans"] === "yes" || tags["recycling:plastic_bottles"] === "yes" || tags["recycling:glass_bottles"] === "yes") return "recycle";
    return "other";
  }
  return "other";
}
const ACCEPTS = { "recycling:PET_bottles": "PET bottles", "recycling:plastic_bottles": "plastic bottles", "recycling:cans": "cans", "recycling:glass_bottles": "glass bottles", "recycling:batteries": "batteries", "recycling:paper": "paper", "recycling:clothes": "clothes", "recycling:small_appliances": "small appliances" };
let mapState = { filter: "all", center: null, points: [] };
async function renderMap(opts) {
  if (opts.filter) mapState.filter = opts.filter;
  root.innerHTML = `<div class="view">${header()}<h1>Where can I throw it?</h1>
    <p class="muted" style="margin-top:6px">Bins and recycling points mapped by the OpenStreetMap community near you.</p>
    <div class="chips" id="mf" style="margin:14px 0">${Object.entries(FILTERS).map(([k, v]) => `<button class="chip" data-f="${k}" aria-pressed="${mapState.filter === k}">${v}</button>`).join("")}</div>
    <div id="map" role="region" aria-label="Map"></div>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="mMe">Use my location</button><button class="btn sm ghost" id="mHere">Search this area</button></div>
    <div class="card sec plist" id="plist" style="margin-top:14px"><div class="status"><span class="spin"></span>Loading the map…</div></div>
    <p class="foot">Community data from OpenStreetMap contributors (ODbL). Not verified by Wakeru — always check the sign on the bin. Recycling boxes beside vending machines are generally meant for drinks bought from that machine.</p></div>`;
  $("#mf").onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; mapState.filter = b.dataset.f; $$("#mf .chip").forEach(x => x.setAttribute("aria-pressed", x === b)); drawPoints(); };
  try { L = await loadLeaflet(); } catch { $("#plist").innerHTML = `<p>The map couldn't load. Check your connection.</p>`; return; }
  const start = mapState.center || (activeLoc()?.lat ? [activeLoc().lat, activeLoc().lon] : CENTER[activeMuni()] || DEFAULT_CENTER);
  mapObj = L.map("map", { zoomControl: true, attributionControl: true }).setView(start, 16);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(mapObj);
  layer = L.layerGroup().addTo(mapObj);
  $("#mMe").onclick = () => { $("#plist").innerHTML = `<div class="status"><span class="spin"></span>Finding you…</div>`; navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => { const c = [p.coords.latitude, p.coords.longitude]; mapState.me = c; mapObj.setView(c, 17); L.circleMarker(c, { radius: 8, color: "#fff", weight: 3, fillColor: "#22386a", fillOpacity: 1 }).addTo(mapObj); fetchPoints(c); }, () => { $("#plist").innerHTML = `<p>Location was declined. Move the map and tap “Search this area”.</p>`; }, { timeout: 12000, maximumAge: 120000 }) : null; };
  $("#mHere").onclick = () => { const c = mapObj.getCenter(); fetchPoints([c.lat, c.lng]); };
  fetchPoints(start);
}
async function fetchPoints(c) {
  mapState.center = c;
  $("#plist").innerHTML = `<div class="status"><span class="spin"></span>Looking for mapped bins within 800 m…</div>`;
  const q = `[out:json][timeout:20];(node["amenity"="waste_basket"](around:800,${c[0]},${c[1]});node["amenity"="recycling"](around:800,${c[0]},${c[1]});way["amenity"="recycling"](around:800,${c[0]},${c[1]}););out center 150;`;
  const toPoints = els => els.map(e => ({ id: e.id, lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, tags: e.tags || {} })).filter(p => p.lat).map(p => Object.assign(p, { kind: kindOf(p.tags), dist: distM(c, [p.lat, p.lon]) })).sort((a, b) => a.dist - b.dist);
  // 1) Our server: retries several Overpass mirrors and caches each ~100 m area for a day.
  try {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 28000);
    const r = await fetch(`/api/places?lat=${c[0].toFixed(3)}&lon=${c[1].toFixed(3)}`, { signal: ac.signal });
    clearTimeout(t);
    if (r.ok) { const j = await r.json(); mapState.points = toPoints(j.points || []); drawPoints(); return; }
  } catch {}
  // 2) Fallback: ask Overpass directly from the phone.
  const hosts = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  for (const h of hosts) {
    try {
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 20000);
      const r = await fetch(h, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: ac.signal });
      clearTimeout(t);
      if (!r.ok) continue;
      const j = await r.json();
      mapState.points = toPoints(j.elements);
      drawPoints(); return;
    } catch {}
  }
  $("#plist").innerHTML = `<p>Couldn't load map data right now. Try again in a minute.</p>`;
}
function distM(a, b) { const R = 6371000, r = x => x * Math.PI / 180, dLat = r(b[0] - a[0]), dLon = r(b[1] - a[1]); const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLon / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(h))); }
function drawPoints() {
  if (!layer) return;
  layer.clearLayers();
  const pts = mapState.points.filter(p => mapState.filter === "all" || p.kind === mapState.filter);
  const color = { bin: "#6e7681", recycle: "#3a878d", battery: "#3f62a6", other: "#8a6e47" };
  const label = { bin: "Public bin", recycle: "Recycling point", battery: "Battery collection", other: "Recycling point" };
  pts.forEach(p => L.circleMarker([p.lat, p.lon], { radius: 9, color: "#fff", weight: 2, fillColor: color[p.kind], fillOpacity: 1 }).bindPopup(`<b>${esc(p.tags.name || label[p.kind])}</b><br>${esc(accepts(p.tags))}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking" target="_blank" rel="noopener">Walk there</a>`).addTo(layer));
  const list = pts.slice(0, 12);
  $("#plist").innerHTML = list.length ? list.map(p => `<div class="p"><div><b>${esc(p.tags.name || label[p.kind])}</b><br><span class="small">${esc(accepts(p.tags))}${p.tags.access === "customers" || p.tags.access === "private" ? " · customers only" : ""}${p.tags.operator ? " · " + esc(p.tags.operator) : ""}</span></div><div style="text-align:right;flex:none"><b>${p.dist} m</b><br><a class="small" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking" target="_blank" rel="noopener">Walk there</a></div></div>`).join("")
    : `<p><b>No mapped ${mapState.filter === "all" ? "bins or recycling points" : FILTERS[mapState.filter].toLowerCase()} within 800 m.</b></p><p class="small" style="margin-top:6px">Public bins are rare in Japan. Keep the item and use your home collection, or try “Search this area” somewhere busier like a station.</p>`;
}
const accepts = t => { const a = Object.entries(ACCEPTS).filter(([k]) => t[k] === "yes").map(([, v]) => v); return a.length ? "Accepts: " + a.join(", ") : t.amenity === "waste_basket" ? "General litter bin" : "Accepted items not recorded"; };

/* ---------------- rewards ---------------- */
const LEVELS = [[0, "Newcomer", "新人"], [100, "Sorter", "分別さん"], [300, "Good neighbour", "ご近所の味方"], [700, "Sorting master", "分別名人"]];
function renderRewards() {
  const p = points(); let li = 0; LEVELS.forEach((l, i) => { if (p >= l[0]) li = i; });
  const cur = LEVELS[li], nx = LEVELS[li + 1];
  const count = t => S.ledger.filter(l => l.type === t).length;
  const ach = [["First scan", "Scan your first item", count("scan") >= 1], ["Mottainai ×3", "Choose reuse 3 times", count("reuse") >= 3], ["On time ×3", "Put out the right bin on 3 collection days", count("checkin") >= 3], ["Careful sorter ×10", "Sort 10 items", count("sorted") >= 10]];
  root.innerHTML = `<div class="view">${header()}<h1>Rewards</h1>
    <div class="card" style="margin-top:16px"><span class="small">Your points</span><div class="big">${p}</div>
      <div class="between" style="margin-top:12px"><b>${cur[1]} <span class="ja">${cur[2]}</span></b><span class="small">${nx ? `${nx[0] - p} to ${nx[1]}` : "Top level"}</span></div>
      <div class="prog"><i style="width:${nx ? Math.min(100, (p - cur[0]) / (nx[0] - cur[0]) * 100) : 100}%"></i></div></div>
    <div class="sec"><h2>How you earn</h2><div class="card ledger" style="margin-top:10px">
      <div class="l"><span>Choose reuse over disposal</span><b>+20</b></div><div class="l"><span>Put out the right bin on collection day</span><b>+15</b></div><div class="l"><span>Sort an item correctly</span><b>+10</b></div><div class="l"><span>Scan a new item</span><b>+5</b></div></div>
      <p class="small" style="margin-top:8px">Each action counts once per item per day. Points are self-reported — not verified.</p></div>
    <div class="sec"><h2>Achievements</h2><div class="ach" style="margin-top:10px">${ach.map(a => `<div class="${a[2] ? "got" : ""}"><b>${a[2] ? "✓ " : ""}${a[0]}</b><span class="small">${a[1]}</span></div>`).join("")}</div></div>
    <div class="sec"><h2>Activity</h2><div class="card ledger" style="margin-top:10px">${S.ledger.length ? S.ledger.slice(0, 20).map(l => `<div class="l"><span>${esc(l.label)}<br><span class="small">${new Date(l.t).toLocaleString("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} · self-reported</span></span><b>+${l.pts}</b></div>`).join("") : `<p class="muted">No activity yet. Scan an item to start.</p>`}</div></div>
    <p class="foot">Planned: partner-funded rewards (e.g. building managers, local shops). None are available yet.</p></div>`;
}

/* ---------------- profile ---------------- */
function renderProfile() {
  root.innerHTML = `<div class="view">${header()}<h1>${S.name ? esc(S.name) : "Guest"}</h1>
    <p class="muted" style="margin-top:6px">Guest profile · saved only on this phone · ${S.residency === "visitor" ? "Visiting" : "Living in Japan"}</p>
    <div class="sec"><h2>Home location</h2><div class="card" style="margin-top:10px">
      <b>${esc(S.home?.label || "Not set")}</b>${S.home?.town ? `<span class="small"> · ${esc(S.home.town)}</span>` : ""}
      <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn sm" id="pGps">Use my location</button>
      <select id="pWard" style="flex:1;min-width:180px"><option value="">Choose a ward…</option>${WARDS.map(w => `<option value="${w[0]}"${S.home?.muniCd === w[0] ? " selected" : ""}>${w[1]} · ${w[2]}${covered(w[0]) ? " ✓" : ""}</option>`).join("")}</select></div><p class="err" id="pErr" hidden></p></div></div>
    ${S.building ? `<div class="sec"><h2>Building</h2><div class="card" style="margin-top:10px"><b>${esc(S.building.name)}</b>${S.building.demo ? ' <span class="badge">Demo property</span>' : ""}<p class="small" style="margin-top:4px">Loaded from your building's QR code.</p><button class="link" id="pLeave">Leave this building</button></div></div>` : ""}
    <div class="sec"><div class="between"><h2>Collection days</h2>${hasSchedule() ? '<button class="btn sm ghost" id="pIcs">Add to my calendar</button>' : ""}</div><div style="margin-top:10px">${scheduleEditor()}</div></div>
    <div class="sec"><h2>Privacy</h2><div class="card" style="margin-top:10px"><p style="font-size:15px">Stored on this phone only: your name, home area, collection days and points. Photos and text you scan go to Google's Gemini AI to identify the item and are not stored by Wakeru. Your location is used once to find your city and is not stored on a server.</p>
      <button class="btn sm ghost" id="pReset" style="margin-top:12px">Delete my data on this phone</button></div></div>
    <div class="sec"><h2>Sources</h2><div class="card" style="margin-top:10px">${Object.values(SOURCES).map(s => `<p style="margin:6px 0"><a href="${s.url}" target="_blank" rel="noopener">${esc(s.title)}</a></p>`).join("")}<p class="small" style="margin-top:8px">Rules checked ${MUNICIPALITIES["13105"].checked}. If anything looks wrong, follow the official source.</p></div></div>
    <div class="sec"><div class="card"><b>Building manager?</b><p class="small" style="margin-top:4px">Create a QR code that loads your building's bin days and notices for every resident.</p><a class="btn sm" href="/manager.html" style="margin-top:12px;display:inline-flex">Create a building QR</a></div></div>
    <p class="foot">Wakeru 分ける · student prototype (TETR × SEKAIA, Dec 2026). AI identifies items; disposal rules come from official city sources.</p></div>`;
  bindScheduleEditor(() => {});
  const setHome = loc => { S.home = loc; if (!S.current) S.current = loc; save(); renderProfile(); toast("Home location saved"); };
  $("#pGps").onclick = () => locate(setHome, m => { const e = $("#pErr"); e.hidden = false; e.textContent = m; });
  $("#pWard").onchange = e => e.target.value && setHome({ muniCd: e.target.value, label: muniLabel(e.target.value), town: "", source: "manual" });
  $("#pLeave") && ($("#pLeave").onclick = () => { S.building = null; S.scheduleSource = hasSchedule() ? "manual" : null; save(); renderProfile(); });
  $("#pReset").onclick = e => { if (e.target.dataset.sure) { localStorage.removeItem(KEY); location.replace("/"); } else { e.target.dataset.sure = 1; e.target.textContent = "Tap again to delete everything"; } };
  $("#pIcs") && ($("#pIcs").onclick = downloadIcs);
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
  toast("Calendar file downloaded");
}

/* ---------------- boot ---------------- */
function startApp(v) { $("#tabs").hidden = false; go(v); }
window.addEventListener("online", () => toast("Back online"));
window.addEventListener("offline", () => toast("You're offline — demo items still work"));
if (!S.onboarded) renderWelcome(); else startApp(urlBuilding ? "home" : "home");
window.__wakeru = { S, classify, go }; // for automated tests
})();
