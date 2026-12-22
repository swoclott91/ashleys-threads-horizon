approved

# Spec - quick filters on brand pages

Request: [request.md](request.md). Approved by the owner 2026-12-21 in the ICM quick-filter thread ("Approve the spec").

To be built on branch `claude/quick-filters-brands`, cut from `dev` at 1d69efc. Feature card: [quick-filters](../../../../../map/objects/quick-filters.md). No Horizon core files change.

Counts are products a shopper sees on the storefront, measured across the 116 brand pages in the `at-brands` menu on 2026-12-21.

## Why brands need a different row

Department pages link each tile to its own collection, such as Hooded Tees. Brands have no such collections; Port Authority Hats doesn't exist. What brand pages do have is the drawer's **Category** filter (`filter.p.t.category`, Shopify's product categories).

That filter's values can't be copied into fixed links. The same category gets a different value on different brands, because Shopify merges categories that share a name. T-Shirts is `aa-1-13-8` on one brand and `aa-1-13-8__aa-1-25-9-7` on another. So the theme reads the brand's own filter values as the page renders and matches them by category code.

## Change

**`sections/at-quick-filters.liquid`** gains a second mode, chosen by a new setting **"Tiles come from"**:

- **Collections** (the default, as today): unchanged.
- **Category filter**, the new mode for brand pages:
  - **Where it shows:** on every collection that uses the template. The department-collection setting is ignored.
  - **Tiles are `category` blocks**, each with a label, an icon, and a comma list of category codes. A code also covers every category below it, so `aa-2-17` (Hats) covers Baseball Caps `aa-2-17-1`.
  - **Matching:** each filter value is split on `__`, and the value goes to the first block, in block order, that has a matching code. That order decides overlaps; for example, Shorts sits before Pants because activewear shorts sit under activewear pants.
  - **Counts:** a tile's count is the sum of its values' counts. Counts follow the drawer's other filters, so they always match what the tile will show.
  - **What shows:** only tiles with at least **Minimum products per tile** (a setting, 5), largest first. The row hides when fewer than 2 tiles qualify.
  - **Tapping a tile** stays on the brand page. It replaces any category filter with that tile's values and keeps every other drawer filter and the sort.
  - **Selected state:** a tile with any active value is selected. It shows the ×, and tapping it removes only that tile's values.
  - **Audience chips** are off in this mode.
  - **Drawer sync** from wave 2 works unchanged: picking a category in the drawer selects the matching tile.

**Icons.** Four new owner-drawn icons: `shirt`, `workwear`, `apron` and `blanket`.
- `shirt` goes into the tops snippet.
- The other three go into a new `at-quick-filter-icons-work-home` snippet.
- The router in `at-quick-filter-icon` learns these keys.

**`templates/collection.brand.json`** gains one quick filter section in category mode, above the product grid, with these blocks in this order:

| Order | Tile | Category codes | Icon | Brands at 5+ |
|---|---|---|---|---|
| 1 | Jerseys & Uniforms | `aa-1-24-7` (sports uniforms) | `jersey` | ~7 |
| 2 | Shorts | `aa-1-14`, `aa-1-1-1-3`, `aa-1-16` | `shorts` | 14 |
| 3 | Pants | `aa-1-12`, `aa-1-1-1`, `aa-1-10-3`, `aa-1-25-1`, `aa-1-24-1-1` (work pants) | `pants-active` | 19 |
| 4 | Workwear | `aa-1-24` (coveralls, scrubs, chef wear) | `workwear` | ~5 |
| 5 | T-Shirts | `aa-1-13-8`, `aa-1-1-2-2`, `aa-1-25-9-7` | `tee-short-sleeve` | 50 |
| 6 | Sweatshirts | `aa-1-13-14`, `aa-1-13-13`, `aa-1-1-7-2`, `aa-1-1-7-4`, `aa-1-25-9-11`, `aa-1-25-9-13` | `hoodie` | 44 |
| 7 | Polos | `aa-1-13-6`, `aa-1-25-9-5` | `polo-short-sleeve` | 17 |
| 8 | Tank Tops | `aa-1-13-9`, `aa-1-1-2-3` | `tank-performance` | 12 |
| 9 | Shirts | `aa-1-13-7`, `aa-1-13-5`, `aa-1-13-1`, `aa-1-25-9-6` (button-ups, work shirts, henleys, blouses) | `shirt` | 17 |
| 10 | Sweaters & Cardigans | `aa-1-13-12`, `aa-1-13-3` | `sweater` | 3 |
| 11 | Outerwear | `aa-1-10-2`, `aa-1-10-6`, `aa-1-1-8`, `aa-1-1-7-5`, `aa-1-25-4-17` | `jacket` | 26 |
| 12 | Hats | `aa-2-17`, `aa-2-33-3`, `aa-2-18` | `hat-baseball` | 24 |
| 13 | Bags | `lb`, `aa-5-4`, `vp-1-7-6`, `hg-11-3-6`, `ha-6-24-3` | `bag-backpack` | 12 |
| 14 | Aprons | `hg-11-8-1`, `bi-25-5-1` | `apron` | 4 |
| 15 | Blankets & Towels | `hg-15`, `sg-4-7-13`, `hg-12-2-5-2` | `blanket` | 5 |

Categories outside these codes stay in the drawer only. That covers masks, gaiters, socks, dresses and about 50 others, none carried by more than 9 brands.

Examples of what brands would show:
- **Port Authority:** Outerwear, Hats, Polos, Bags, Shirts, Sweatshirts, Blankets & Towels, Aprons and Sweaters.
- **Red Kap:** Shirts, Workwear, Pants, Outerwear, Shorts and Polos.
- **Bella + Canvas:** T-Shirts, Sweatshirts, Tank Tops, Pants and Shorts.

**At 5 products per tile**, 51 of the 116 brands get a row. 40 carry only one category, so there's nothing to split; Atlantis Headwear, for example, is all hats. The other 25 are empty or very small.

## Works when

On an unpublished preview theme, at desktop and phone width:

1. **Port Authority:**
   - category tiles, largest first, no audience chips
   - tapping Hats stays on Port Authority, shows only hats, and the Hats tile is selected with an ×
   - tapping the × returns to all of Port Authority
2. **Switching tiles:** from Hats, tapping Polos shows polos only; the hats filter is replaced, not added to.
3. **Drawer filters are kept:** with a color picked in the drawer, tapping a tile keeps the color.
4. **Drawer sync:** ticking Baseball Caps in the drawer selects the Hats tile. Unticking it clears the tile.
5. **Red Kap** leads with Shirts. **Bella + Canvas** leads with T-Shirts.
6. **No row** on a brand with only one category (Atlantis Headwear) or an empty brand.
7. **No change** to any department page from waves 1 to 3, or to other collections.
8. **Icons:** the four new icons render in the tile colour at 96px and at 84px on phones.
9. **Code checks:** Theme Check is clean on the changed files. Every file stays under Shopify's 256 KB limit, and the live files match git after the merge.

## Not in this change

- **One-category brands** (40) get no row. A later option is to show that category's style row there instead, for example hat styles on Atlantis Headwear.
- **The Shirts department** can now get an icon row using the `shirt` icon, but it still needs gender data and style collections first.
- **Category data quality:** some products have odd categories, such as pouches filed as Motorcycle Bags. Bags includes that code so they still land under Bags. Fixing the categories is catalog work.
