# Source register (checked 15 Dec 2026)

| ID | Claim used | Source | Jurisdiction | Confidence | Limits |
|---|---|---|---|---|---|
| B1 | Categories, 8:00 rule, paper rules, Cleaning Office tel 03-3813-6661 | Bunkyo · ごみと資源の分け方・出し方 保存版 R7.4 — https://www.city.bunkyo.lg.jp/documents/955/gomitoshigennowakekatadashikata_hozonban.pdf | Bunkyo-ku | High | Collection days depend on area; not encoded |
| B2 | Oversized centre 03-5296-7000 + online booking; PC & appliance not collected; ice pack burnable; knives/lighters non-burnable | Bunkyo · 簡易版 R8.4 — https://www.city.bunkyo.lg.jp/documents/955/gomitoshigennowakekatadashikata_kanniban.pdf | Bunkyo-ku | High | — |
| B3 | Item-level rules (umbrella, PET, cans, bottles, batteries, trays, clothes, futon, chairs, pans…) | Bunkyo · 分別品目一覧表 R8.10 — https://www.city.bunkyo.lg.jp/documents/956/itiranr810.pdf | Bunkyo-ku | Medium-high | Read via text extraction; some columns ambiguous → those items excluded |
| B4 | Dry batteries → collection boxes; if not possible, non-burnable day in a separate bag; insulate terminals | Bunkyo · 家庭からごみ・資源を出すとき (updated 2026-03-06) — https://www.city.bunkyo.lg.jp/tetsuzuki/recycling/kateigomisigen.html | Bunkyo-ku | High | — |
| B5 | PET: remove cap & label, rinse, crush; caps/labels on plastic day | Bunkyo · ペットボトル — https://www.city.bunkyo.lg.jp/tetsuzuki/recycling/kateigomisigen/petto.html | Bunkyo-ku | High | — |
| B6 | Collection days by area (町丁目), FY2026 (Apr 2026–Mar 2027): 15 area calendars covering 32 areas | Bunkyo · ごみ出しカレンダー 令和8年度 — https://www.city.bunkyo.lg.jp/b039/p000927.html (PDFs under /documents/954/) | Bunkyo-ku | High | Read via text extraction; each calendar cross-checked against B7 weekdays; Koishikawa 1 & 4 split by block number |
| B7 | Weekday cross-check per area | Bunkyo · 年末年始の収集日 (2025/26 table) — https://www.city.bunkyo.lg.jp/documents/11995/nenmatsunenshi.pdf | Bunkyo-ku | High | Last year's dates; used only to confirm weekdays |
| M1 | Map tiles: free, no key, no view limits; provided as-is | OpenFreeMap — https://openfreemap.org/tos/ | — | High | No SLA |
| M2 | Google Maps needs a billing account; Essentials SKUs 10k free calls/month (since 1 Mar 2025) | https://mapsplatform.google.com/pricing/ | — | High | Rejected: card + setup, deadline risk |
| S1 | 4,281,026 foreign residents end-June 2026 | Immigration Services Agency | Japan | High | — |
| S2 | Ichikawa City FY2015: 5,116 of 21,809 collection points had bags left behind; of points with 5+ bags, 72.5% apartment-only | https://www.city.ichikawa.lg.jp/common/000249713.pdf | Ichikawa | Medium-high | One city, 2015 |
| S3 | YOLO JAPAN survey: garbage disposal was the top "rule I didn't know and had trouble with" (41%) | via at home — https://www.athome.co.jp/contents/for-owners/bukken-kanri/rent-foreigner/ | Japan | Medium | Secondary source; sample not stated |
| S4 | Kyoto ordinance: owners/managers of all apartment buildings must inform residents of sorting rules | Kyoto City — https://www.city.kyoto.lg.jp/kankyo/cmsfiles/contents/0000305/305876/handout3.pdf | Kyoto | High | Kyoto only |
| S5 | Minpaku waste = business waste (own contractor) | Shinjuku / Kobe / Kawasaki guidance (see docs/RESEARCH.md) | — | High | — |
| G1 | Coordinates → municipality code | GSI reverse geocoder (国土地理院) — https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress | Japan | High | Unofficial-API status; no SLA |
| O1 | Bins & recycling points | OpenStreetMap via Overpass API (ODbL) | Global | Community data | Incomplete; acceptance not verified |
| N1 | Lawson and FamilyMart suspended in-store bins (Apr 2020, COVID) | Impress Watch — https://www.watch.impress.co.jp/docs/news/1250169.html ; 流通ニュース — https://www.ryutsuu.biz/strategy/m042819.html | Japan | High | Current status varies by store → shown only as "ask first" |
| N2 | Household garbage in konbini bins: shops pay disposal; may breach Waste Management Act | 弁護士ドットコム — https://www.bengo4.com/c_18/n_15543/ | Japan | Medium | Legal commentary |
| N3 | Vending-machine recycling boxes are for empty drink containers; ~30% foreign matter; new orange downward-slot boxes | 全清飲 via Kobe Shimbun — https://www.kobe-np.co.jp/rentoku/omoshiro/202210/sp/0015709060.shtml ; Env. Ministry — https://www.env.go.jp/press/press_00750.html ; Fukuoka City (PDF) | Japan | High | — |
| N4 | 7-Eleven PET bottle collection machines: 1 nanaco point per 5 bottles; no caps/labels, clear, not crushed, ≤2 L; now in all prefectures | Impress Watch — https://www.watch.impress.co.jp/docs/news/2067217.html ; Sakai City — https://www.city.sakai.lg.jp/kurashi/gomi/torikumi/kaiyo/petbottle.html | Japan | High | Which store has one: check 7-Eleven's own list |
| N5 | Unlicensed junk-removal complaints >2,000 in FY2021; household waste collection needs a municipal licence | 国民生活センター — https://www.kokusen.go.jp/news/data/n-20221102_1.html | Japan | High | — |
| P1 | Gemini free tier: free of charge; content used to improve Google products; paid tier not | https://ai.google.dev/pricing | — | High | Limits change |

**Not claimed:** that landlords are fined for tenants' sorting; any customer demand or willingness to pay (pricing is a hypothesis).
