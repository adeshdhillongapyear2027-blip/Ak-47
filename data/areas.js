/* Wakeru · verified collection days by area (町丁目).
   Bunkyo City, FY2026 calendars (Apr 2026 – Mar 2027). Each row was read from the official area calendar (B6)
   and cross-checked against the official year-end/new-year table (B7), checked 2026-12-16.
   Days: 0=Sun … 6=Sat. nbw = non-burnable weeks of the month ("13" = 1st & 3rd, "24" = 2nd & 4th). */
(function (g) {
  const SOURCES = {
    B6: { title: "Bunkyo-ku · ごみ出しカレンダー 令和8年度 (by area)", url: "https://www.city.bunkyo.lg.jp/b039/p000927.html" },
    B7: { title: "Bunkyo-ku · 年末年始の収集日 (2025/26 table; used to cross-check weekdays)", url: "https://www.city.bunkyo.lg.jp/documents/11995/nenmatsunenshi.pdf" }
  };
  // [schedule id, burnable days, nonburnable day, weeks, resource day, plastic day]
  const G = {
    A: [[2, 5], 4, "13", 3, 6], B: [[2, 5], 4, "13", 6, 3], C: [[1, 4], 6, "13", 5, 2], D: [[1, 4], 6, "13", 2, 5],
    E: [[3, 6], 5, "24", 4, 1], F: [[1, 4], 6, "24", 5, 2], H: [[1, 4], 3, "13", 2, 5], I: [[3, 6], 5, "13", 4, 1],
    J: [[2, 5], 1, "13", 6, 3], K: [[2, 5], 1, "24", 6, 3], M: [[2, 5], 4, "24", 3, 6], N: [[1, 4], 3, "24", 2, 5],
    P: [[3, 6], 2, "13", 1, 4], Q: [[3, 6], 5, "24", 1, 4], R: [[3, 6], 2, "24", 1, 4]
  };
  // town (as returned by the GSI reverse geocoder, without 丁目) → { chome: group } ; "split" rows need the block (番地) number.
  const BUNKYO = {
    "後楽": { 1: "A", 2: "B" }, "春日": { 1: "A", 2: "C" },
    "小石川": { 1: { split: 16, low: "D", high: "E", label: ["1–16", "17–28"] }, 2: "C", 3: "C", 4: { split: 14, low: "C", high: "F", label: ["1–14", "15–22"] }, 5: "F" },
    "白山": { 1: "H", 2: "E", 3: "I", 4: "I", 5: "E" }, "千石": { 1: "I", 2: "I", 3: "I", 4: "I" },
    "水道": { 1: "B", 2: "B" }, "小日向": { 1: "J", 2: "J", 3: "J", 4: "J" },
    "大塚": { 1: "J", 2: "J", 3: "F", 4: "F", 5: "F", 6: "F" },
    "関口": { 1: "K", 2: "K", 3: "K" }, "目白台": { 1: "K", 2: "K", 3: "K" }, "音羽": { 1: "J", 2: "J" },
    "本郷": { 1: "A", 2: "A", 3: "M", 4: "M", 5: "M", 6: "M", 7: "M" }, "湯島": { 1: "A", 2: "M", 3: "M", 4: "M" },
    "西片": { 1: "D", 2: "D" }, "向丘": { 1: "H", 2: "H" }, "弥生": { 1: "H", 2: "H" },
    "根津": { 1: "N", 2: "N" }, "千駄木": { 1: "N", 2: "N", 3: "P", 4: "P", 5: "P" },
    "本駒込": { 1: "Q", 2: "Q", 3: "R", 4: "R", 5: "R", 6: "R" }
  };
  const ROMAJI = { "後楽": "Koraku", "春日": "Kasuga", "小石川": "Koishikawa", "白山": "Hakusan", "千石": "Sengoku", "水道": "Suido", "小日向": "Kohinata", "大塚": "Otsuka", "関口": "Sekiguchi", "目白台": "Mejirodai", "音羽": "Otowa", "本郷": "Hongo", "湯島": "Yushima", "西片": "Nishikata", "向丘": "Mukogaoka", "弥生": "Yayoi", "根津": "Nezu", "千駄木": "Sendagi", "本駒込": "Honkomagome" };
  const KANJI_NUM = { "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9 };

  // "本郷三丁目" / "本郷3丁目" → { town: "本郷", chome: 3 }
  function parseTown(s) {
    const m = /^(.+?)([一二三四五六七八九]|[0-9０-９]+)丁目/.exec(String(s || "").trim());
    if (!m) return { town: String(s || "").replace(/丁目.*$/, ""), chome: null };
    const n = KANJI_NUM[m[2]] || Number(String(m[2]).replace(/[０-９]/g, c => c.charCodeAt(0) - 0xFEE0));
    return { town: m[1], chome: n };
  }
  const toSchedule = gid => { const r = G[gid]; return { burnable: r[0].slice(), nonburnable: [r[1]], nonburnable_weeks: r[2], resource: [r[3]], plastic: [r[4]] }; };

  /* Returns { status: "ok", schedule, area, src } | { status: "need_block", options } | { status: "unknown" } */
  function lookup(muniCd, townText, block) {
    if (muniCd !== "13105") return { status: "unknown" };
    const { town, chome } = parseTown(townText);
    const row = BUNKYO[town]; if (!row || !chome || !row[chome]) return { status: "unknown" };
    let gid = row[chome];
    const area = `${ROMAJI[town] || town} ${chome}-chome · ${town}${chome}丁目`;
    if (typeof gid === "object") {
      if (!block) return { status: "need_block", area, options: [{ label: `Blocks ${gid.label[0]} (${gid.label[0]}番)`, block: 1 }, { label: `Blocks ${gid.label[1]} (${gid.label[1]}番)`, block: gid.split + 1 }] };
      gid = Number(block) <= gid.split ? gid.low : gid.high;
    }
    return { status: "ok", schedule: toSchedule(gid), area, src: "B6" };
  }
  const towns = () => Object.entries(BUNKYO).flatMap(([t, row]) => Object.keys(row).map(c => ({ value: `${t}${c}丁目`, label: `${ROMAJI[t]} ${c}-chome · ${t}${c}丁目` })));

  g.WAKERU_AREAS = { SOURCES, lookup, parseTown, towns };
  if (typeof module !== "undefined") module.exports = g.WAKERU_AREAS;
})(typeof window !== "undefined" ? window : globalThis);
