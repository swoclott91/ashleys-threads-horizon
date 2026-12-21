approved

# Spec - quick filters wave 2: Men's note and text-row departments

Request: [request.md](request.md). Approved by the owner 2026-12-21 in the ICM quick-filter thread ("Approve the spec"), including the drawer sync fix.

Built on branch `claude/quick-filters-wave-2` (from `dev` at 2e39207). Previewed on unpublished theme `193261273363`. Feature card: [quick-filters](../../../../../map/objects/quick-filters.md).

## Change

`sections/at-quick-filters.liquid` gains four settings; nothing else in the code changes:

- **Hide audience chips:** a comma list (`unisex`, `female`, `kids`, `male`) that drops chips whose audience is too small to be worth a tap.
- **Men's chip note, and its link text:** shown under the chips while Men's is selected. The link goes to Unisex and keeps any other filters. Blank means no note.
- **Style row:** `icon` tiles (as now) or `text` chips for departments without icons. Text chips use a squarer pill, and the selected one shows the same × as the icon tiles.

**Fix: keep in sync with the filter drawer** (found by the owner on the live site, 2026-12-21).
- **The problem:** the drawer updates the grid and the URL without a page load, so the chip and tile links kept the filters from page load. Tapping a chip after using the drawer dropped the drawer's filter, and the chips didn't show an audience picked in the drawer.
- **The fix:** the section listens for the drawer's `shopify:collection:update` event and the browser's back and forward, then re-renders itself from the new URL through the Section Rendering API. That's a small `{% javascript %}` block in the section; no Horizon file changes.

`templates/collection.json`:

| Department | Audience row | Style row | Men's note |
|---|---|---|---|
| T-Shirts (existing) | as is | as is | "Our unisex tees fit men too, with many more styles to choose from. Shop Unisex →" |
| Sweatshirts (existing) | as is | as is | "Our unisex sweatshirts fit men too, with many more styles to choose from. Shop Unisex →" |
| Hats (existing) | off | as is | none |
| Polos `polos` | on | text: Short Sleeve (`short-sleeve-polos`, 643 after the Linnaeus fill), Long Sleeve (`long-sleeve-polos`, 56) | none: men's (152 shown) rivals unisex (156) |
| Tank Tops `tank-tops` | on, without Men's (13 shown) | none: only Racerback has 20 or more | none |
| Sweaters & Cardigans `sweaters-cardigans` | off: 31 of 46 are women's, 2 unisex | text: Sweaters (`sweaters`), Cardigans (`cardigans`) | none |

Shirts gets nothing yet. Only about 25 of the 433 shown shirts have a gender set, and Dress Shirts is the only style collection with 20 or more.

The counts are products a shopper sees on the storefront, read from the live filters on 2026-12-21.

## Works when

On the preview theme, at desktop and phone width:

1. **T-Shirts and Sweatshirts with Men's selected:** the note shows under the chips. Its link opens Unisex and keeps any other filter. With any other chip selected, or none, there is no note.
2. **Polos:**
   - four audience chips, then Short Sleeve and Long Sleeve as text chips
   - Men's shows no note
   - on Short Sleeve Polos, Short Sleeve is selected with an ×, and tapping it returns to Polos with the audience kept
3. **Tank Tops:** Unisex, Women's and Kids, with no Men's and no style row.
4. **Sweaters & Cardigans:** Sweaters and Cardigans text chips and no audience row. On Cardigans, Cardigans is selected.
5. **Shirts and every other collection** show no quick filters.
6. **Drawer, then quick filter:**
   - Pick a drawer filter, for example a category, then tap Women's. The page keeps the category and adds Women's.
   - Tick Women in the drawer: the Women's chip shows as selected. Untick it: the chip clears.
7. **Phones:** rows scroll sideways and the note wraps without overflowing.
8. **Code checks:** Theme Check is clean on the section file, and the live files match git after the merge.

Checked on the preview on 2026-12-21: items 1 to 7 pass.

## Next waves, not in this change

**Outerwear and Bags: icon rows once the icons exist.** The tile lists below pass the 20-product rule, so these are the icons to draw. Same rules as before: 64×64 viewBox, shape only, `currentColor`.

| Department | Audience row | Icons to draw (collection, products) |
|---|---|---|
| Outerwear `outerwear` | on (unisex 201, women 92, men 85, kids 39 shown); possibly a Men's note | Jacket (`jackets`, 443), Vest (`vests`, 257), Puffer (`puffer-jackets`, 40), Rain Jacket (`rain-coats`, 38), Bomber (`bomber-jackets`, 25), Windbreaker (`windbreakers`, 23), Parka (`parkas`, 22) |
| Bags `bags` | off: almost no bags carry a gender | Backpack (`backpacks`, 224), Laptop Bag (`laptop-bags`, 139), Tote (`tote-bags`, 132), Duffel (`duffel-bags`, 72), Luggage (`luggage`, 37), Drawstring (`drawstring-bags`, 22) |

Left out of those tiles:
- **Outerwear:** Track Jackets (15) and Varsity (7) are too small. Coats & Jackets (609) overlaps Jackets, as the handle cleanup flagged.
- **Bags:** Zippered and Clear describe a feature, not a shape. Laptop Backpacks is part of Backpacks.

**Activewear and Brands:** a category-first design, to be mocked up separately.

**Shirts:** needs gender data before an audience row makes sense.
