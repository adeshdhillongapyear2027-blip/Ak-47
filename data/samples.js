/* Built-in demo items. These are stored AI-style identifications (not live AI calls),
   so the demo works without internet or an API key. Disposal rules are still applied
   live by the rules engine (data/rules.js), exactly as for a real scan. */
window.WAKERU_SAMPLES = [
  { label: "PET bottle", data: { recognized: true, name_en: "Plastic drink bottle", name_ja: "ペットボトル", confidence: 0.95, components: [
      { name_en: "Bottle", name_ja: "本体", material: "pet_bottle", condition: "clean", size_over_30cm: false, generic_category: "resource_pbc" },
      { name_en: "Cap", name_ja: "キャップ", material: "plastic_packaging", condition: "clean", size_over_30cm: false, generic_category: "plastic" },
      { name_en: "Label", name_ja: "ラベル", material: "plastic_packaging", condition: "clean", size_over_30cm: false, generic_category: "plastic" }],
    reuse: [{ kind: "reuse", idea: "Keep one as a refill bottle", how: "Refill it with tap water instead of buying a new drink." }], warnings: [] } },
  { label: "Instant noodle cup", data: { recognized: true, name_en: "Instant noodle cup", name_ja: "カップめんの容器", confidence: 0.9, components: [
      { name_en: "Cup (rinsed)", name_ja: "容器", material: "plastic_packaging", condition: "clean", size_over_30cm: false, generic_category: "plastic" },
      { name_en: "Paper lid", name_ja: "ふた", material: "paper_dirty", condition: "dirty", size_over_30cm: false, generic_category: "burnable" }],
    reuse: [], warnings: ["Never pour leftover soup oil down the sink. Soak it up with paper first."] } },
  { label: "AA batteries", data: { recognized: true, name_en: "Dry-cell batteries (AA)", name_ja: "乾電池", confidence: 0.93, components: [
      { name_en: "Batteries", name_ja: "乾電池", material: "dry_battery", condition: "not_applicable", size_over_30cm: false, generic_category: "dropoff" }],
    reuse: [{ kind: "reuse", idea: "Use up the last power", how: "Weak batteries often still run a wall clock or a TV remote." }], warnings: [] } },
  { label: "Broken umbrella", data: { recognized: true, name_en: "Umbrella", name_ja: "傘", confidence: 0.92, components: [
      { name_en: "Umbrella", name_ja: "傘", material: "metal_small", condition: "broken", size_over_30cm: true, generic_category: "nonburnable" }],
    reuse: [{ kind: "repair", idea: "Repair a bent rib", how: "Some shoe- and key-repair shops fix umbrellas. Ask before you throw a good one away." }], warnings: ["Wrap sharp rib tips so collectors don't get hurt."] } },
  { label: "Pizza box", data: { recognized: true, name_en: "Pizza box", name_ja: "ピザの箱", confidence: 0.9, components: [
      { name_en: "Clean cardboard parts", name_ja: "汚れていない部分", material: "cardboard", condition: "clean", size_over_30cm: true, generic_category: "resource_paper" },
      { name_en: "Greasy parts", name_ja: "油で汚れた部分", material: "paper_dirty", condition: "dirty", size_over_30cm: false, generic_category: "burnable" }],
    reuse: [], warnings: [] } },
  { label: "Old laptop", data: { recognized: true, name_en: "Laptop computer", name_ja: "ノートパソコン", confidence: 0.94, components: [
      { name_en: "Laptop", name_ja: "パソコン", material: "pc", condition: "not_applicable", size_over_30cm: true, generic_category: "not_collected" }],
    reuse: [{ kind: "resell", idea: "Sell or give it away if it still works", how: "Wipe your data first, then list it on a second-hand app or offer it on a local give-away board." }], warnings: ["Lithium battery inside: never put it in household garbage."] } },
  { label: "Glass jam jar", data: { recognized: true, name_en: "Glass jar with metal lid", name_ja: "ジャムのびん", confidence: 0.9, components: [
      { name_en: "Glass jar", name_ja: "びん", material: "glass_bottle_drink", condition: "clean", size_over_30cm: false, generic_category: "resource_pbc" },
      { name_en: "Metal lid", name_ja: "金属のふた", material: "metal_small", condition: "clean", size_over_30cm: false, generic_category: "nonburnable" }],
    reuse: [{ kind: "reuse", idea: "Use it for storage", how: "Clean jars are good for spices, rice or pens." }], warnings: [] } }
];
