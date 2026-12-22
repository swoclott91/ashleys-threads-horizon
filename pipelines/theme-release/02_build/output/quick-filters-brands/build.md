# Build - quick filters on brand pages

Spec: [spec.md](../../../01_spec/output/quick-filters-brands/spec.md) (approved 2026-12-21).

- Branch: `claude/quick-filters-brands`, cut from `dev` at 1d69efc.
- Theme files changed:
  - `sections/at-quick-filters.liquid`: a "Tiles come from" setting and a "Minimum products per tile" setting, a `category` block type, and the category-mode row.
    - The sync script now hides a category row that drops below two tiles after a drawer change.
  - `snippets/at-quick-filter-categories.liquid` (new): works out each brand's tiles from its category filter.
  - `snippets/at-quick-filter-icons-work-home.liquid` (new): Workwear, Apron and Blanket icons.
  - `snippets/at-quick-filter-icons-tops.liquid`: the Shirt icon.
  - `snippets/at-quick-filter-icon.liquid`: routing for the four new keys.
  - `templates/collection.brand.json`: one category-mode section with the 15 tiles from the spec, above the product grid.
- Docs: the [quick-filters](../../../../../map/objects/quick-filters.md) card gains a brand-pages entry. No core file changes.

## Change from the spec: counting

The spec summed each tile's category counts. Shopify's count for a parent category already includes everything below it; the "Hats" value counts every baseball cap too. Summing double-counted: Port Authority Hats came to 244 against a real 125, and the tiles sorted wrongly.

The tile count now leaves out any value whose parent category is in the same tile. Every Port Authority, Red Kap, Sport-Tek, Dickies and Liberty Bags tile now matches the number of products the tile actually shows.

Moving the counting into its own snippet also cleared a Theme Check complexity warning on the section.

## Tests (2026-12-21)

- `shopify theme check` on the section and all icon and category snippets: 13 files, no offenses. All files are under 256 KB; the largest is 84 KB.
- Repo tests: unchanged. 70 of 78 pass, and the 8 failures need Playwright or the local breadcrumb test harness, which aren't installed here.
- Preview theme `193261273363`:

  | Brand | Tiles, with the products each shows |
  |---|---|
  | Port Authority | Outerwear 174, Bags 128, Hats 125, Polos 117, Shirts 63, Sweatshirts 40, Blankets & Towels 31, Aprons 20, Sweaters & Cardigans 15 |
  | Red Kap | Shirts 120, Workwear 72, Pants 50, Outerwear 26, Shorts 21, Polos 13, T-Shirts 6 |
  | Bella + Canvas | T-Shirts, Sweatshirts, Tank Tops, Pants, Shorts |
  | Sport-Tek | Sweatshirts 108, T-Shirts 76, Polos 66, Outerwear 61, Hats 34, Jerseys & Uniforms 26, Pants 21, Shorts 17, Tank Tops 11 |

  - Atlantis Headwear (hats only) and Anvil (empty) show no row.
  - Tapping Hats on Port Authority stays on the brand and selects Hats. The × returns to all of Port Authority, and Polos replaces the hats filter rather than adding to it.
  - With a colour picked in the drawer, the tile links keep the colour, and the tiles re-sort to the colour's counts.
  - Ticking Baseball Caps in the drawer selects Hats; unticking clears it. No console errors.
  - Department pages (T-Shirts, Hats) are unchanged.
  - The four new icons render at phone width.
