# Collection quick filters

- [Section](../../sections/at-quick-filters.liquid): one instance per department in the [collection template](../../templates/collection.json). Each instance has:
  - a department collection
  - optional audience chips
  - `tile` blocks, each with a collection, an icon and a label

  An instance renders only on its department collection and on its tiles' collections, so every department shares the default template without showing on another department's pages or anywhere else. Departments today: T-Shirts, Sweatshirts, Hats, Polos, Tank Tops, Sweaters & Cardigans, Outerwear, Bags and Activewear.
  - **Spring Sports** (`spring-sports-apparel`): seven sport tiles in the default template show on the sport pages; nine in its own [guide template](../../templates/collection.spring-sports-apparel.json) show at the top of the guide. Coaches and Fans stay out of the default template so the row doesn't appear on Performance Polos or the fan tee collection. The `sport_*` art lives in [icon.liquid](../../snippets/icon.liquid).
- **Audience chips** (Unisex, Women's, Kids, Men's):
  - Built from the collection's Search & Discovery filters `target-gender` and `age-group`, matched by label.
  - Unisex, Women's and Men's add the Adults age value. Kids takes every kids, teens, toddler, baby and month or year age value.
  - Other active filters and a non-default sort are kept.
  - A chip whose value the collection doesn't have is not shown.
  - Turn the row off when one audience covers nearly everything; Hats is off because 769 of 813 are unisex.
- **Hiding chips:** "Hide audience chips" takes a comma list (`unisex`, `female`, `kids`, `male`) for an audience too small to be worth a tap. Tank Tops hides `male`.
- **Men's note:** shown under the chips while Men's is selected, with a link to Unisex that keeps other filters. Set it only where unisex clearly outnumbers men's (T-Shirts, Sweatshirts, Outerwear, Activewear); leave it blank where men's rivals unisex (Polos).
- **Tiles:** each links to its collection and keeps the active audience. "Style row" is `icon` tiles or `text` chips; text is for a department without drawn icons (none today).
- **Clearing a choice:** there is no "All" control. The selected chip or tile shows an ×.
  - Tapping the chip clears the audience and keeps the page.
  - Tapping the tile goes to the department collection and keeps the audience.
  - Screen readers hear "selected. Remove filter" on the chip and "selected. Show {department name}" on the tile.
- **Filter drawer:** the drawer updates the grid without a page load. The section listens for `shopify:collection:update` and `popstate` and re-renders itself from the current URL, so chip and tile links keep drawer filters and the selected chip follows the drawer.
- **Icons:** the [icon snippet](../../snippets/at-quick-filter-icon.liquid) holds the owner-drawn SVGs, keyed by name (`tee-*`, `hoodie`, `sweat-*`, `hat-*`, `polo-*`, `tank-*`, `bag-*`, `shirt`, `workwear`, `apron`, `blanket`, outerwear and activewear names, plus `clear`, the × that removes a filter). The entry snippet routes each key to a group file (tops, layers, outerwear, hats, bags, active, work-home), since Shopify caps a file at 256 KB. `bag-pouch` and `bag-clear` are drawn but have no tile yet.
  - To add an icon: 64×64 viewBox, fills changed to `currentColor`, `width`/`height` removed, and `class="at-qf-icon" aria-hidden="true" focusable="false"` added.
  - Prefix every `id` (and its `url(#…)` references) with the icon key.
  - Add the key to the section schema's `icon` select. `none` shows a dashed placeholder.
- **Tile rule:** at least about 20 products per tile, and at least 2 tiles for an icon row. Tiles show shape only; fabric, performance, safety and fit stay in the filter drawer.
  - **Owner exceptions:** a tile under 20 is kept when the owner judges the style's demand worth surfacing. Today: Cropped tank (7) and Leggings (18), decided 2026-12-21. Don't remove these under the rule.
  - **Activewear** is category-first: its tiles are garment types (Polos, Tank Tops), so the performance polo and tank icons there show a garment, not a fabric. On Polos the performance tile is left out because it covers three quarters of the department.
- **Brand pages (category mode):** the [brand template](../../templates/collection.brand.json) has one instance with "Tiles come from" set to the category filter.
  - Tiles are `category` blocks (label, icon, category codes), worked out per brand by [at-quick-filter-categories](../../snippets/at-quick-filter-categories.liquid) from the brand's own `filter.p.t.category` values. Shopify merges same-named categories into one value (`aa-1-13-8__aa-1-25-9-7`), so the same category has a different value on different brands, which is why values are matched by code rather than linked.
  - A code covers the categories below it. Each value goes to the first block in block order that matches it (Jerseys & Uniforms and Shorts sit before Pants and Workwear on purpose).
  - A parent category's count already includes its children, so a value whose parent is in the same tile is left out of the count.
  - Tiles show at 5 or more products ("Minimum products per tile"), largest first, and the row needs 2 tiles. Counts follow the drawer's other filters.
  - Tapping a tile stays on the brand and replaces only the category filter. The selected tile's × removes only its own values. No audience chips.
  - A new brand needs no setup. To add a category, add a block with its codes; codes are in the drawer's category values.
- **Look:** styled from the theme's own vocabulary, not a look of its own.
  - Chips take the product card's tan fill and soft brown border, with 6px corners. Selected chips use the green tint and green border of the price-tier and active-filter pills, not a solid fill.
  - Tiles are an icon strip: no box, a hairline under the row, a soft brown underline on hover, and a green underline with a green icon when selected.
  - On desktop pages with the filter sidebar the row starts 25% in, where the product grid starts (the sidebar is 3 of 12 columns). Change that indent if the sidebar width changes. Where the [collection header](collection-header.md) shares the row, the indent is off and the header's grid places the row instead.
- **Not here:** the Men's department templates use their own `at-guide-navigation` garment filters.

Specs: [collection quick filters](../../pipelines/theme-release/01_spec/output/collection-quick-filters/spec.md), [wave 2](../../pipelines/theme-release/01_spec/output/quick-filters-wave-2/spec.md), [wave 3](../../pipelines/theme-release/01_spec/output/quick-filters-wave-3/spec.md), [brands](../../pipelines/theme-release/01_spec/output/quick-filters-brands/spec.md), [style](../../pipelines/theme-release/01_spec/output/quick-filters-style/spec.md). Verification uses an unpublished review theme and `shopify theme check` on the two files.
