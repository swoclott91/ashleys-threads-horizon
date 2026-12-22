# Build - quick filters wave 3

Spec: [spec.md](../../../01_spec/output/quick-filters-wave-3/spec.md) (approved 2026-12-21).

- Branch: `claude/quick-filters-wave-3`, cut from `dev` at 11a033f.
- Theme files changed:
  - `snippets/at-quick-filter-icon.liquid`: now a small router.
  - Six new art snippets: `at-quick-filter-icons-tops`, `-layers`, `-outerwear`, `-hats`, `-bags` and `-active`. They hold the 19 earlier icons and the 29 new ones.
  - `sections/at-quick-filters.liquid`: the 29 new keys in the icon picker.
  - `templates/collection.json`:
    - new departments Outerwear, Bags and Activewear
    - Polos, Tank Tops and Sweaters & Cardigans switched to icon tiles
- Docs: the [quick-filters](../../../../../map/objects/quick-filters.md) card has the 2-tile rule, the owner exceptions and the Activewear note. No core file changes.

## Change from the spec: the icon art is split across files

With 48 icons in one file the snippet came to 353 KB. Shopify rejects any theme file over 256 KB, so the first push to the preview failed.
- `at-quick-filter-icon` keeps its name and its `icon` parameter, so nothing that renders it changed.
- It sends each key to its group's file by the key's first word.
- The largest file is now 84 KB.
- The art is untouched: rounding the path numbers alone would only have reached 220 KB, with little room for more icons.

## Tests (2026-12-21)

- `shopify theme check` on the section and all seven icon snippets: 11 files inspected, no offenses.
- Repo tests: unchanged. 70 of 78 pass, and the 8 failures need Playwright or the local breadcrumb test harness, which aren't installed here. None cover this section.
- Preview theme `193261273363`:
  - Outerwear: four chips, seven icon tiles. Men's shows the unisex note. On Jackets, the Jackets tile is selected.
  - Activewear: four chips, ten tiles. Men's shows the note. On Activewear Pants and on Leggings, that tile is selected.
  - Bags: no chips. Five tiles show, because Duffels hides itself (see below). On Luggage, Luggage is selected.
  - Polos: Short Sleeve, Long Sleeve and Tall. Tank Tops: Performance, Racerback and Cropped. Sweaters & Cardigans: Sweaters and Cardigans. Every tile renders its icon.
  - T-Shirts, Sweatshirts and Hats are unchanged. Shirts shows nothing.
  - Drawer sync on Outerwear: after a drawer category, the Women's chip keeps the category. No console errors.
  - Phone width: rows scroll sideways, and "Sweatshirts & Hoodies" wraps to two lines inside its tile.

## Open: Duffel Bags isn't published

The `duffel-bags` collection (72 products in admin) isn't published to any sales channel, Online Store included, so the storefront treats it as empty and its tile hides itself. Once the collection is published, the tile appears without a theme change.
