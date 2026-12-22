approved

# Spec - quick filters wave 3: Outerwear, Bags, Activewear, and icons for Polos, Tank Tops and Sweaters

Request: [request.md](request.md). Approved by the owner 2026-12-21 in the ICM quick-filter thread ("Approve the spec"), including the Cropped Tank and Leggings exceptions.

To be built on branch `claude/quick-filters-wave-3`, cut from `dev` at 11a033f. Feature card: [quick-filters](../../../../../map/objects/quick-filters.md). No Horizon core files change.

All counts are products a shopper sees on the storefront, read on 2026-12-21.

## Change

**`snippets/at-quick-filter-icon.liquid`** gains all 29 new icons. They are converted the same way as before: `currentColor`, ids prefixed with the icon key, and `aria-hidden`.

| Key | Art |
|---|---|
| `jacket`, `vest`, `puffer`, `rain-coat`, `bomber`, `windbreaker`, `parka` | Outerwear |
| `bag-backpack`, `bag-laptop`, `bag-tote`, `bag-duffel`, `bag-luggage`, `bag-drawstring`, `bag-pouch`, `bag-clear` | Bags |
| `polo-short-sleeve`, `polo-long-sleeve`, `polo-tall`, `polo-performance` | Polos |
| `tank-racerback`, `tank-performance`, `tank-cropped` | Tank Tops |
| `sweater`, `cardigan` | Sweaters & Cardigans |
| `pants-active`, `pants-jogger`, `leggings`, `shorts`, `jersey` | Activewear |

The clear bag is keyed `bag-clear` because `clear` is already the × that removes a filter.

`bag-pouch` and `bag-clear` go into the snippet but get no tile yet. Their collections don't pass the tile rule; see the end of this spec.

**`sections/at-quick-filters.liquid`:** the icon picker in the block settings lists the new icons. Nothing else in the code changes.

**`templates/collection.json`:**

| Department | Audience row | Style row (collection, products) | Men's note |
|---|---|---|---|
| Outerwear `outerwear` (new, 882) | on (unisex 201, women 92, men 85, kids 39) | Jackets (`jackets`, 443), Vests (`vests`, 257), Puffer (`puffer-jackets`, 40), Rain Coats (`rain-coats`, 38), Bomber (`bomber-jackets`, 25), Windbreaker (`windbreakers`, 23), Parka (`parkas`, 22) | "Our unisex outerwear fits men too, with many more styles to choose from. Shop Unisex →" |
| Bags `bags` (new, 410) | off: almost no bags carry a gender | Backpacks (`backpacks`, 224), Laptop Bags (`laptop-bags`, 139), Totes (`tote-bags`, 132), Duffels (`duffel-bags`, 72), Luggage (`luggage`, 37), Drawstring (`drawstring-bags`, 22) | none |
| Activewear `activewear` (new, 1,687) | on (unisex 338, women 270, men 172, kids 117) | category tiles, see below | "Our unisex activewear fits men too, with many more styles to choose from. Shop Unisex →" |
| Polos (existing, 515) | as is | text → icons: Short Sleeve (`short-sleeve-polos`, 460), Long Sleeve (`long-sleeve-polos`, 52), Tall (`tall-polos`, 37) | none, as is |
| Tank Tops (existing, 171) | as is (no Men's) | none → icons: Performance (`performance-tank-tops`, 61), Racerback (`racerback-tank-tops`, 47), Cropped (`cropped-tank-tops`, 7, owner exception) | none |
| Sweaters & Cardigans (existing, 46) | as is (off) | text → icons: Sweaters (`sweaters`, 23), Cardigans (`cardigans`, 28) | none |

**Activewear is the category-first design.** Activewear is a mix of garment types, so its row lets the shopper pick a garment first, using the Activewear collections and the icons we already have.

| Tile | Collection | Products | Icon |
|---|---|---|---|
| Sweatshirts & Hoodies | `activewear-sweatshirts-hoodies` | 433 | `hoodie` |
| Polos | `activewear-polos` | 395 | `polo-performance` |
| Jackets | `activewear-jackets` | 190 | `jacket` |
| Shorts | `activewear-shorts` | 152 | `shorts` |
| Pants | `activewear-pants` | 150 | `pants-active` |
| T-Shirts | `activewear-t-shirts` | 104 | `tee-short-sleeve` |
| Tank Tops | `activewear-tank-tops` | 83 | `tank-performance` |
| Joggers | `joggers` | 68 | `pants-jogger` |
| Jerseys | `activewear-jerseys` | 51 | `jersey` |
| Leggings | `leggings` | 18, owner exception | `leggings` |

Joggers overlaps Pants (61 of 68), the same way Hooded Tees sits inside Tees. A shopper who wants joggers can go straight there.

**Why some new icons go to Activewear rather than Polos or Tank Tops:**
- **Performance Polo** is 387 of the 515 polos. A tile that keeps three quarters of the page barely narrows it, and fabric is already a filter in the drawer. In Activewear the same icon is the Polos tile, where it reads as a garment type.
- **Performance Tank** is a different case: it is 61 of 171 tank tops, a real split. It sits beside Racerback and Cropped in Tank Tops, as well as being the Activewear tank tile.

**Owner exception to the 20-product rule: Cropped Tank (7) and Leggings (18).** The owner decided on 2026-12-21 that these styles have enough demand to be worth surfacing even with few products. The rule stays at about 20 products; an exception is the owner's call, made per tile and recorded in the spec and on the feature card.

**Tile rule changes from "at least 3 tiles" to "at least 2 tiles" for an icon row.** Polos and Tank Tops are now 3 tiles; Sweaters & Cardigans is a plain choice between two shapes. The feature card is updated to match. The text style row stays in the code for departments without art.

## Works when

On an unpublished preview theme, at desktop and phone width:

1. **Outerwear:**
   - four audience chips, then seven icon tiles in the order above
   - on Jackets, the Jackets tile is selected with an ×, and tapping it returns to Outerwear with the audience kept
   - Men's shows the note, and its link opens Unisex with any other filter kept
2. **Bags:** no audience row and six icon tiles. On Luggage, the Luggage tile is selected.
3. **Activewear:**
   - four audience chips, the Men's note, and the category tiles in the order above
   - on Activewear Pants, the Pants tile is selected
   - Activewear tiles don't show on the Polos, Jackets or T-Shirts department pages, and those departments' rows don't show on Activewear pages
4. **Polos, Tank Tops and Sweaters & Cardigans:** icon tiles as listed. Selection and the × behave as before.
5. **Icons:** every new icon renders in the tile colour, with no stray fills or clipping, at 96px and at 84px on phones.
6. **No regressions:** T-Shirts, Sweatshirts and Hats are unchanged. Shirts and every other collection show no quick filters.
7. **Drawer sync** still works on Outerwear and Activewear: pick a drawer filter, then tap an audience chip; the filter is kept. (Tiles keep only the audience, as before, because a drawer filter may not exist on the tile's collection. Corrected during the build.)
8. **Code checks:** Theme Check is clean on the changed files, and the live files match git after the merge.

## Not in this change

- **Zippered Pouch: no tile.**
  - The `zippered-bags` collection (168) is mostly backpacks with a zipper, not pouches. A pouch icon on it would show the wrong shape.
  - Only about 9 products in the store are pouches, toiletry kits or tech pouches, so a pouch tile would fall short of 20 even with a clean collection.
- **Clear Bag: no tile yet.**
  - `clear-bags` shows 20 products, but 4 are hi-vis backpacks that aren't clear: M8127NB, M8127F, M10101F-M and M8105-F. That leaves 16 clear bags.
  - Fixing the collection's rule is catalog work for the handle cleanup. Once it holds 20 or more clear bags, adding the tile is a template-only change.
- **Track Pants (7) and Sports Bras (9)** are too small for Activewear tiles.
- **Brands:** a category-first design, still to be mocked up separately.
- **Shirts:** still needs gender data first.
