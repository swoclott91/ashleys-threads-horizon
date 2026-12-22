# Spec - quick filters wave 3: Outerwear, Bags, and icons for Polos and Sweaters

Request: [request.md](request.md). Waiting for the owner's approval.

To be built on branch `claude/quick-filters-wave-3`, cut from `dev` at 11a033f. Feature card: [quick-filters](../../../../../map/objects/quick-filters.md). No Horizon core files change.

## Change

**`snippets/at-quick-filter-icon.liquid`** gains all 20 new icons. They are converted the same way as before: `currentColor`, ids prefixed with the icon key, and `aria-hidden`.

| Key | Art |
|---|---|
| `jacket`, `vest`, `puffer`, `rain-coat`, `bomber`, `windbreaker`, `parka` | Outerwear |
| `bag-backpack`, `bag-laptop`, `bag-tote`, `bag-duffel`, `bag-luggage`, `bag-drawstring`, `bag-pouch`, `bag-clear` | Bags |
| `polo-short-sleeve`, `polo-long-sleeve`, `sweater`, `cardigan` | Polos, Sweaters & Cardigans |

The clear bag is keyed `bag-clear` because `clear` is already the × that removes a filter.

`bag-pouch` and `bag-clear` go into the snippet but get no tile yet. Their collections don't pass the tile rule; see the end of this spec.

**`sections/at-quick-filters.liquid`:** the icon picker in the block settings lists the new icons. Nothing else in the code changes.

**`templates/collection.json`:**

| Department | Audience row | Style row (collection, products) | Men's note |
|---|---|---|---|
| Outerwear `outerwear` (new) | on (unisex 201, women 92, men 85, kids 39 shown) | icons: Jackets (`jackets`, 443), Vests (`vests`, 257), Puffer (`puffer-jackets`, 40), Rain Coats (`rain-coats`, 38), Bomber (`bomber-jackets`, 25), Windbreaker (`windbreakers`, 23), Parka (`parkas`, 22) | "Our unisex outerwear fits men too, with many more styles to choose from. Shop Unisex →" |
| Bags `bags` (new) | off: almost no bags carry a gender | icons: Backpacks (`backpacks`, 224), Laptop Bags (`laptop-bags`, 139), Totes (`tote-bags`, 132), Duffels (`duffel-bags`, 72), Luggage (`luggage`, 37), Drawstring (`drawstring-bags`, 22) | none |
| Polos (existing) | as is | text → icons: Short Sleeve, Long Sleeve | none, as is |
| Sweaters & Cardigans (existing) | as is (off) | text → icons: Sweaters (`sweaters`, 23), Cardigans (`cardigans`, 28) | none |

The Outerwear note follows the wave 2 rule: show it where unisex clearly outnumbers men's. On Outerwear unisex outnumbers men's more than 2 to 1. Outerwear and Bags sections go in the template after the existing ones.

**Tile rule changes from "at least 3 tiles" to "at least 2 tiles" for an icon row.** Polos and Sweaters & Cardigans are a plain choice between two shapes, and the art exists. The feature card is updated to match. The text style row stays in the code for departments without art.

## Works when

On an unpublished preview theme, at desktop and phone width:

1. **Outerwear:**
   - four audience chips, then seven icon tiles in the order above
   - on Jackets, the Jackets tile is selected with an ×, and tapping it returns to Outerwear with the audience kept
   - Men's shows the note, and its link opens Unisex with any other filter kept
2. **Bags:** no audience row and six icon tiles. On Luggage, the Luggage tile is selected.
3. **Polos and Sweaters & Cardigans:** icon tiles where the text chips were. Selection and the × behave as before.
4. **Icons:** every new icon renders in the tile colour, with no stray fills or clipping, at 96px and at 84px on phones. Drawstring's line weight matches the others.
5. **No regressions:** T-Shirts, Sweatshirts, Hats and Tank Tops are unchanged. Shirts and every other collection show no quick filters.
6. **Drawer sync** still works on Outerwear: pick a drawer filter, then tap a tile; the filter is kept.
7. **Code checks:** Theme Check is clean on the changed files, and the live files match git after the merge.

## Not in this change

- **Zippered Pouch: no tile.**
  - The `zippered-bags` collection (168) is mostly backpacks with a zipper, not pouches. A pouch icon on it would show the wrong shape.
  - Only about 9 products in the store are pouches, toiletry kits or tech pouches, so a pouch tile would fall short of 20 even with a clean collection.
  - The icon waits in the snippet until the range grows.
- **Clear Bag: no tile yet.**
  - `clear-bags` shows 20 products, but 4 are hi-vis backpacks that aren't clear: M8127NB, M8127F, M10101F-M and M8105-F. That leaves 16 clear bags.
  - Fixing the collection's rule is catalog work for the handle cleanup. Once it holds 20 or more clear bags, adding the tile is a template-only change.
- **Activewear and Brands:** a category-first design, still to be mocked up separately.
- **Shirts:** still needs gender data first.
