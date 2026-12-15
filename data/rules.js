/* Wakeru rules engine data.
   The AI only identifies items and materials. Disposal categories come from here.
   Every verified rule carries a source id listed in SOURCES. Unverified rules say so. */
(function (g) {
  const SOURCES = {
    B1: { title: "Bunkyo-ku · ごみと資源の分け方・出し方 (保存版, R7.4)", url: "https://www.city.bunkyo.lg.jp/documents/955/gomitoshigennowakekatadashikata_hozonban.pdf" },
    B2: { title: "Bunkyo-ku · ごみと資源の分け方・出し方 (簡易版, R8.4)", url: "https://www.city.bunkyo.lg.jp/documents/955/gomitoshigennowakekatadashikata_kanniban.pdf" },
    B3: { title: "Bunkyo-ku · 分別品目一覧表 (R8.10)", url: "https://www.city.bunkyo.lg.jp/documents/956/itiranr810.pdf" },
    B4: { title: "Bunkyo-ku · 家庭からごみ・資源を出すとき (updated 2026-03-06)", url: "https://www.city.bunkyo.lg.jp/tetsuzuki/recycling/kateigomisigen.html" },
    B5: { title: "Bunkyo-ku · ペットボトル・ペットボトルキャップ", url: "https://www.city.bunkyo.lg.jp/tetsuzuki/recycling/kateigomisigen/petto.html" }
  };

  // Display meta for every category key (shared by all municipalities).
  const CATEGORIES = {
    burnable:      { en: "Burnable",                 ja: "可燃ごみ",                     color: "#c9553c", sched: "burnable" },
    nonburnable:   { en: "Non-burnable",             ja: "不燃ごみ",                     color: "#6e7681", sched: "nonburnable" },
    plastic:       { en: "Plastic (resource)",       ja: "プラスチック（資源）",          color: "#c49526", sched: "plastic" },
    resource_pbc:  { en: "Bottles · cans · PET",     ja: "資源（びん・缶・ペットボトル）", color: "#3a878d", sched: "resource" },
    resource_paper:{ en: "Paper resources",          ja: "資源（古紙）",                 color: "#8a6e47", sched: "resource" },
    dropoff:       { en: "Drop-off box",             ja: "拠点回収",                     color: "#3f62a6", sched: null },
    oversized:     { en: "Oversized · book & pay",   ja: "粗大ごみ（申込制・有料）",      color: "#5b5196", sched: null },
    not_collected: { en: "Not collected by the ward",ja: "区では回収不可",               color: "#22386a", sched: null },
    unknown:       { en: "Check the official guide", ja: "要確認",                       color: "#6b6a64", sched: null }
  };

  const SCHEDULE_KEYS = {
    burnable:    { en: "Burnable",          ja: "可燃ごみ",          max: 3 },
    nonburnable: { en: "Non-burnable",      ja: "不燃ごみ",          max: 2, weeks: true },
    plastic:     { en: "Plastic",           ja: "プラスチック（資源）", max: 2 },
    resource:    { en: "Resources",         ja: "資源（古紙・びん・缶・PET）", max: 2 }
  };

  const R = (cat, prep, src, extra) => Object.assign({ cat, prep, src }, extra || {});

  const BUNKYO = {
    id: "13105",
    name: "Bunkyo City",
    name_ja: "文京区",
    verified: true,
    checked: "2026-12-15",
    general: { time: "Put it out by 8:00 on collection morning — not the night before.", src: "B1" },
    contacts: {
      oversized: { label: "Oversized Garbage Reception Centre", tel: "03-5296-7000", url: "https://ecolife.e-tumo.jp/sodai-bunkyo-tokyo-u/", src: "B2" },
      office: { label: "Bunkyo Cleaning Office", tel: "03-3813-6661", src: "B1" },
      appliances: { label: "Home Appliance Recycling Centre (TV, air-con, fridge, washer)", tel: "0570-08-7200", url: "https://kaden23rc.jp", src: "B2" },
      pc: { label: "PC 3R Association / ReNet (certified PC collector)", url: "https://www.pc3r.jp/", src: "B2" }
    },
    // material -> rule. Optional: dirty, broken, large override.
    materials: {
      pet_bottle:         R("resource_pbc", "Remove the cap and label (they go to Plastic). Rinse lightly, crush, put in the green net or container.", "B5"),
      plastic_packaging:  R("plastic", "Empty and rinse. If it won't wash clean, it goes in Burnable.", "B3", { dirty: R("burnable", "Too dirty to rinse clean, so it goes in Burnable.", "B3") }),
      plastic_product:    R("plastic", "Plastic products under about 30 cm go to Plastic (resource).", "B3"),
      paper_clean:        R("resource_paper", "Mixed paper (雑がみ): bundle with string. No tape.", "B1", { dirty: R("burnable", "Oily, smelly or dirty paper cannot be recycled. Burnable.", "B1") }),
      newspaper_magazine: R("resource_paper", "Tie with string. Collected even when it rains.", "B1"),
      cardboard:          R("resource_paper", "Flatten and tie with string. About 10 sheets at a time.", "B3", { dirty: R("burnable", "Greasy or wet cardboard cannot be recycled. Burnable.", "B1") }),
      paper_carton:       R("dropoff", "White-lined cartons (500 ml+): rinse, open, dry, take to a ward collection box. Silver-lined cartons are not accepted.", "B3"),
      paper_dirty:        R("burnable", "Oily, smelly or dirty paper cannot be recycled.", "B1"),
      glass_bottle_drink: R("resource_pbc", "Remove the lid, rinse lightly, put in the yellow container.", "B3", { broken: R("nonburnable", "Broken glass: wrap in newspaper and write 「キケン」.", "B3") }),
      glass_other:        R("nonburnable", "Wrap broken glass in newspaper and write 「キケン」 (danger).", "B3"),
      metal_can_drink:    R("resource_pbc", "Rinse lightly, put in the blue container.", "B3"),
      spray_can:          R("resource_pbc", "Use it up completely first, then put in the blue container.", "B3", { contents: R("nonburnable", "Still has contents: write 「キケン」 and put out with Non-burnable.", "B3") }),
      metal_small:        R("nonburnable", "Small metal items go to Non-burnable.", "B3"),
      ceramic:            R("nonburnable", "Wrap broken pieces in newspaper and write 「キケン」.", "B3"),
      textile_clothing:   R("dropoff", "Clean clothes: ward collection box. Dirty ones go in Burnable.", "B3", { dirty: R("burnable", "Dirty clothes go in Burnable.", "B3") }),
      shoes_bags:         R("dropoff", "Ward collection box. Dirty ones go in Burnable.", "B3", { dirty: R("burnable", "Dirty shoes/bags go in Burnable.", "B3") }),
      food_waste:         R("burnable", "Drain the water well first.", "B3"),
      dry_battery:        R("dropoff", "Take to a ward collection box. Tape the terminals. If you can't, put them out on Non-burnable day in a separate bag.", "B4"),
      rechargeable_battery: R("nonburnable", "Tape the terminals, separate bag marked 「充電式電池」 on Non-burnable day. Swollen or damaged: take to the ward counter. Never in Burnable — fire risk.", "B3"),
      small_electronic:   R("dropoff", "Use the ward's small-appliance collection (events) or the paid courier service. Remove batteries first.", "B3"),
      mobile_phone:       R("dropoff", "Recycling counter or ward events. If not possible: remove the battery, then Non-burnable.", "B3"),
      pc:                 R("not_collected", "The ward does not collect PCs. Wipe your data, then use the maker's take-back, PC 3R Association or ReNet.", "B2"),
      home_appliance_4:   R("not_collected", "TVs, air-cons, fridges and washers are not collected by the ward. Ask the shop, or the Home Appliance Recycling Centre (fee).", "B2"),
      fluorescent_bulb:   R("dropoff", "Put it in its paper case and take to a ward collection box. Broken: wrap, write 「キケン」, Non-burnable day, separate.", "B3"),
      lighter:            R("nonburnable", "Use it up, write 「キケン」, keep separate from other Non-burnable.", "B2"),
      knife_sharp:        R("nonburnable", "Wrap in newspaper or a case and write 「キケン」.", "B2"),
      mercury_device:     R("dropoff", "Mercury thermometers/gauges: recycling counter or ward events.", "B3"),
      furniture_large:    R("oversized", "Book a pickup (fee). Things about 30 cm or more on one side are Oversized.", "B2"),
      bicycle:            R("oversized", "Book a pickup (fee). Remove e-bike batteries.", "B3")
    },
    // exact item exceptions (checked against the official item list)
    dictionary: [
      { keys: ["umbrella", "傘", "かさ"], rule: R("nonburnable", "Close and bundle it. Fewer than 10 umbrellas go to Non-burnable — no booking needed.", "B3"), noOversize: true },
      { keys: ["ice pack", "保冷剤"], rule: R("burnable", "Put out as it is.", "B2") },
      { keys: ["futon", "布団", "blanket", "毛布"], rule: R("oversized", "Book a pickup (fee).", "B3") },
      { keys: ["microwave", "電子レンジ"], rule: R("oversized", "Book a pickup (fee).", "B3") },
      { keys: ["chair", "いす", "椅子", "stool"], rule: R("oversized", "Book a pickup (fee).", "B3") },
      { keys: ["frying pan", "pan", "pot", "フライパン", "なべ", "鍋"], rule: R("nonburnable", "Non-burnable. About 30 cm or more: Oversized.", "B3") },
      { keys: ["plant pot", "flower pot", "植木鉢"], rule: R("nonburnable", "Remove the soil. About 30 cm or more: Oversized.", "B3") },
      { keys: ["food tray", "食品トレイ"], rule: R("plastic", "Rinse. If it won't wash clean, Burnable.", "B3") }
    ],
    oversizeRule: { cats: ["burnable", "nonburnable", "plastic"], rule: R("oversized", "About 30 cm or more on one side: Oversized. Book a pickup (fee).", "B2") }
  };

  const MUNICIPALITIES = { "13105": BUNKYO };

  function norm(s) { return String(s || "").toLowerCase(); }

  // component: {name_en, name_ja, material, condition, size_over_30cm, generic_category}
  // item: {name_en, name_ja}
  function classify(component, item, muniCd) {
    const m = MUNICIPALITIES[muniCd];
    if (!m) {
      const gc = CATEGORIES[component.generic_category] ? component.generic_category : "unknown";
      return { cat: gc, prep: "", src: null, status: "ai_unverified" };
    }
    const names = [component.name_en, component.name_ja, item && item.name_en, item && item.name_ja].map(norm).join(" | ");
    for (const d of m.dictionary) {
      if (d.keys.some(k => names.includes(norm(k)))) return Object.assign({ status: "verified_item" }, d.rule, { noOversize: d.noOversize });
    }
    const base = m.materials[component.material];
    if (!base) {
      return { cat: "unknown", prep: "Wakeru has no verified rule for this material yet. Check the official item list or ask the Cleaning Office.", src: "B3", status: "not_covered" };
    }
    let rule = base;
    const c = component.condition;
    if (c === "dirty" && base.dirty) rule = base.dirty;
    if (c === "broken" && base.broken) rule = base.broken;
    if (c === "contains_contents" && base.contents) rule = base.contents;
    if (component.size_over_30cm && m.oversizeRule.cats.includes(rule.cat)) rule = m.oversizeRule.rule;
    return Object.assign({ status: "verified_rule" }, rule);
  }

  g.WAKERU_RULES = { SOURCES, CATEGORIES, SCHEDULE_KEYS, MUNICIPALITIES, classify };
  if (typeof module !== "undefined") module.exports = g.WAKERU_RULES;
})(typeof window !== "undefined" ? window : globalThis);
