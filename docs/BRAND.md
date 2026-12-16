# Wakeru brand guide (v3)

**Idea:** 分ける — "to sort / to share out". Calm Japanese structure (藍 indigo, whitespace, one type family) with confident traditional accent colours (朱 vermilion, 抹茶 matcha, 山吹 gold, 空 sky). Expressive, never childish: no mascots, no points, no confetti.

## Colour
| Token | Hex | Job |
|---|---|---|
| Ai 藍 `--indigo` | #1d2b64 | Primary buttons, headings on dark, app chrome |
| Shu 朱 `--shu` | #e8492f | Brand mark (分 seal), the scan button, one highlight word per screen |
| Matcha 抹茶 `--matcha` | #3f9a4e | Confirmed / official / "go" actions (nearest place) |
| Sora 空 `--sora` | #2f7fd8 | Community-mapped data, building info |
| Yamabuki 山吹 `--yamabuki` | #f2b51b | Notices (New Year, warnings) |
| Fuji 藤 `--fuji` | #7a4fd1 | Move-out helper, user reports |
| Washi `--bg` | #f6f5f1 | Background (warm, not beige-heavy) |

Category colours (bins, chips, calendar dots): burnable #e8603c · plastic #e2a312 · resources #14a0a8 · non-burnable #7b8290 · oversized #7a4fd1. Text versions are darkened in `data/rules.js` for contrast.

## Trust language (fixed)
- **Confirmed** (green, solid pin) — mapped and lists what it accepts.
- **Community-mapped** (blue, solid pin) — mapped without accepted items, or reported by a user.
- **Ask first** (vermilion, dashed hollow pin) — a place that *may* help (konbini, supermarket, station, vending box). Never called a bin.
- **Official [City] rules** with a shield icon; otherwise **AI guidance**.

## Type & shape
Zen Kaku Gothic New (EN + JP), 700 for headings, 400 body. Radii 10/14/20/28. One primary button per screen.

## Motion
Bins pop in on welcome; photo scan shows a teal sweep with viewfinder corners; typed scan hops the four category colours; the selected map pin bobs. All disabled under `prefers-reduced-motion`.

## Illustration
Five category bins + vermilion sun with 分 (welcome, deck cover, signage). Flat shapes, no outlines, no characters.

## Everywhere
App, business page and manager page share `styles.css`. Deck, QR sign and video use the same palette, the 分 seal, and the Confirmed / Ask first language.
