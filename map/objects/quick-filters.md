# Collection quick filters

- [Section](../../sections/at-quick-filters.liquid): one instance per department in the [collection template](../../templates/collection.json). Each instance has:
  - a department collection
  - optional audience chips
  - `tile` blocks, each with a collection, an icon and a label

  An instance renders only on its department collection and on its tiles' collections, so T-Shirts, Sweatshirts and Hats share the default template without showing on each other's pages or anywhere else.
- **Audience chips** (Unisex, Women's, Kids, Men's):
  - Built from the collection's Search & Discovery filters `target-gender` and `age-group`, matched by label.
  - Unisex, Women's and Men's add the Adults age value. Kids takes every kids, teens, toddler, baby and month or year age value.
  - Other active filters and a non-default sort are kept.
  - A chip whose value the collection doesn't have is not shown.
  - Turn the row off when one audience covers nearly everything; Hats is off because 769 of 813 are unisex.
- **Hiding chips:** "Hide audience chips" takes a comma list (`unisex`, `female`, `kids`, `male`) for an audience too small to be worth a tap. Tank Tops hides `male`.
- **Men's note:** shown under the chips while Men's is selected, with a link to Unisex that keeps other filters. Set it only where unisex clearly outnumbers men's (T-Shirts, Sweatshirts); leave it blank where men's rivals unisex (Polos).
- **Tiles:** each links to its collection and keeps the active audience. "Style row" is `icon` tiles or `text` chips; text is for departments without drawn icons (Polos, Sweaters & Cardigans).
- **Clearing a choice:** there is no "All" control. The selected chip or tile shows an ×.
  - Tapping the chip clears the audience and keeps the page.
  - Tapping the tile goes to the department collection and keeps the audience.
  - Screen readers hear "selected. Remove filter" on the chip and "selected. Show {department name}" on the tile.
- **Filter drawer:** the drawer updates the grid without a page load. The section listens for `shopify:collection:update` and `popstate` and re-renders itself from the current URL, so chip and tile links keep drawer filters and the selected chip follows the drawer.
- **Icons:** the [icon snippet](../../snippets/at-quick-filter-icon.liquid) holds the owner-drawn SVGs, keyed by name (`tee-*`, `hoodie`, `sweat-*`, `hat-*`, plus `clear`).
  - To add an icon: 64×64 viewBox, fills changed to `currentColor`, `width`/`height` removed, and `class="at-qf-icon" aria-hidden="true" focusable="false"` added.
  - Prefix every `id` (and its `url(#…)` references) with the icon key.
  - Add the key to the section schema's `icon` select. `none` shows a dashed placeholder.
- **Tile rule:** at least about 20 products per tile, and at least 3 tiles for an icon row. Tiles show shape only; fabric, performance, safety and fit stay in the filter drawer.
- **Not here:** the Men's department templates use their own `at-guide-navigation` garment filters.

Spec: [collection quick filters](../../pipelines/theme-release/01_spec/output/collection-quick-filters/spec.md). Verification uses an unpublished review theme and `shopify theme check` on the two files.
