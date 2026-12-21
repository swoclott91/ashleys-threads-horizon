approved

# Spec - visual quick filters on the department collection pages

Request: [request.md](request.md). Approved by the owner 2026-12-21 in the ICM quick-filter thread ("approved, go with your recommendations"): every row in "Decisions for the owner" takes the recommendation in bold.

The mockup is built and was previewed on unpublished theme `193261273363` ("Quick filters mockup (dev + tees) 2026-12-20"), from branch `claude/quick-filters-mockup` (cut from `dev` at 11c15ea; `dev` had not moved on 2026-12-21). The build stage turns that branch into the PR.

## Change

New AT files, no Horizon core file touched:

- `sections/at-quick-filters.liquid`: one section per department.
  - **Settings:** department collection; department name (read by screen readers, as in "Show all tees"); show audience chips; accessible name; width.
  - **Blocks:** `tile` blocks, each with a collection, an icon and a label.
  - It renders only on its department collection and on its tile collections, so several instances can share one template.
- `snippets/at-quick-filter-icon.liquid`: the 19 owner-drawn icons, inline SVG.
  - Recoloured to `currentColor`.
  - Clip and mask IDs are prefixed with the icon name so they can't clash on a page.
  - Also holds the × used to clear a choice.
- `templates/collection.json`: three instances of the section between the collection header and the product grid:

  | Department | Department collection | Audience row | Tiles (collection) |
  |---|---|---|---|
  | T-Shirts | `t-shirts` | on | Short Sleeve (`short-sleeve-t-shirts`), Long Sleeve (`long-sleeve-t-shirts`), V-Neck (`v-neck-t-shirts`), Pocket (`pocket-t-shirts`), Raglan (`raglan-t-shirts`), Hooded (`hooded-t-shirts`), Cropped (`cropped-t-shirts`) |
  | Sweatshirts | `sweatshirts-hoodies` | on | Hoodie (`hoodies`), Crewneck (`crewneck-sweatshirts`), Quarter-Zip (`quarter-zip-sweatshirts`), Full-Zip (`zip-up-sweatshirts`), Cropped (`cropped-sweatshirts`) |
  | Hats | `hats` | off: 769 of 813 hats are unisex | Baseball (`baseball-caps`), Beanie (`beanies`), Trucker (`trucker-hats`), Rope (`rope-hats`), Sun Hat (`protection-sun-hats`), Bucket (`bucket-hats`), Visor (`visors`) |

  All 22 collections use the default collection template (checked 2026-12-21). The Men's department templates keep their own `at-guide-navigation` garment filters; this change does not touch them.
- Docs: a new feature card `map/objects/quick-filters.md`, and a row in the feature-card table of `map/effects.md`. No `AT CUSTOM` marker row is needed, because no core file changes.

## How it behaves

- **Audience chips:** Unisex, Women's, Kids, Men's.
  - They use the store's existing Search & Discovery filters (`target-gender`, `age-group`) on the current page.
  - Unisex, Women's and Men's mean adults only. Kids covers kids, teens, toddlers and babies.
  - Any other filters and the sort order are kept.
  - A chip with no products on the page is not shown.
- **Style tiles:** each links to its collection and keeps the chosen audience.
- **No "All" chip or tile.** The selected chip or tile shows an ×.
  - Tapping the selected chip clears the audience and keeps the style.
  - Tapping the selected tile returns to the department page and keeps the audience.
- **Several genders chosen in the filter drawer:** no chip shows as selected.

## Works when

Check on the preview theme at desktop 1440 and phone 375 to 390:

1. **T-Shirts:** 4 chips and 7 tiles, with icons, lined up with the page title. Nothing is selected.
2. **Choosing an audience:** Women's filters the grid to adult women's tees, and the count matches the filter drawer. The chip turns green with an ×, and the drawer shows Women's and Adults ticked.
3. **Choosing a style:** V-Neck, chosen after Women's, opens `/collections/v-neck-t-shirts` with Women's still applied. Both are shown as selected.
4. **Clearing a style:** the V-Neck tile's × opens T-Shirts with Women's still applied.
5. **Clearing an audience:** the Women's chip's × keeps V-Neck and removes the audience.
6. **Kids:** shows youth, toddler and baby tees only.
7. **Other filters survive:** a colour filter or price range set in the drawer is still applied after tapping a chip. A non-default sort is kept.
8. **Sweatshirts:** same as T-Shirts, with 5 tiles.
9. **Hats:** 7 tiles and no chips.
10. **Every other collection** (for example Polos, a brand, a Men's department page) shows no quick filters.
11. **Phones:** both rows scroll sideways with no visible scrollbar, chips are at least 44px tall, and the page doesn't scroll sideways.
12. **Keyboard:**
    - Tab reaches every chip and tile with a visible focus ring.
    - A screen reader announces the selected chip as "Women's, selected. Remove filter" and the selected tile as "V-Neck, selected. Show all tees".
    - Icons are hidden from screen readers.
13. **Code checks:** `shopify theme check` reports no new offenses in the two new files. After the merge, the live theme's files match git ([verify the live theme](../../../../../_shared/theme-facts.md#verify-the-live-theme-after-a-merge)).

## Decisions for the owner

These are data fixes in Shopify admin, not theme code, but they decide what some tiles show. My recommendation is in bold.

| Tile | Problem | Options |
|---|---|---|
| Hooded tee (106) | 44 plain tees are wrongly marked hooded | **Fix the values before the merge**, or hide the tile until fixed |
| Rope hat (57) | some products are not rope hats | **Fix before the merge**, or hide the tile |
| Cropped tee (27) | crop vs boxy is undecided; 27 is close to the 20-product minimum per tile | **True crop length only; keep the tile if 20 or more remain**, else hide it |
| Baseball (360) | the 237 snapbacks sit in a separate collection | **Add snapbacks to Baseball**, or leave as is |
| Sun Hat (51) | built on "protection" rather than shape | **Leave as is for launch**; rebuild on shape (boonie, wide brim) later |

Hiding a tile is a template edit in the theme editor (remove its block), so any of these can be reversed after the merge.

## Not in this change

- The Men's nudge line ("Most of our tees are unisex... Shop Unisex").
- The other departments:
  - Outerwear and Bags (phase 2 icons).
  - Polos, Tanks, Sweaters, Shirts: text rows only.
  - Activewear and Brands: category first.
- The remaining sleeve data (tiers C and D in Linnaeus).
