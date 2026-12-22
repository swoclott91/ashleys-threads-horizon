# Build - collection page header cleanup

Spec: [spec.md](../../../01_spec/output/collection-header/spec.md), approved 2026-12-22. Branch `claude/collection-header`, from `dev` at c440819. PR: not opened yet; it waits for the owner's review of the preview.

## Changed

- `sections/at-collection-header.liquid` (new): the breadcrumb (the existing `at-breadcrumbs` trail, then the current page), the brand logo tile, the H1, the phone style count and the description.
  - It carries the desktop grid that puts the header beside the quick-filter row: `#MainContent:has(...)`, CSS only.
  - The count refreshes on `shopify:collection:update` and `popstate`.
- `templates/collection.json`: `at_collection_header` replaces `at_breadcrumbs` and the generic heading `section`.
- `templates/collection.brand.json`: `at_collection_header` replaces the logo `section`. The description section at the bottom stays.
- `locales/en.default.json`:
  - "Brands"
  - the style count: "1 style", "N styles"
- `locales/en.default.schema.json`: the section name and two setting labels.
- `map/objects/collection-header.md` (new), plus a row in `map/effects.md` and a note in the quick-filters card.

`sections/at-quick-filters.liquid` is not changed. The spec expected its indent rule to change, but the header section turns the indent off only where it shares the row, so the quick filters work as before everywhere else.

**Deviation from the spec's example:** the desktop breadcrumb separates the current page with "›", the separator the trail already uses, not "/".

## Checked on the preview theme 193261273363

The preview needs an admin session (the store is password protected), so these checks use Shopify's theme screenshot tool at 1440px desktop and 390px phone widths.

1. **Desktop, Short Sleeve T-Shirts:**
   - "T-Shirts › Short Sleeve T-Shirts" and the H1 sit in the left column, on the same row as the chips and style tiles
   - the title is at the page edge and the quick filters line up with the product grid
   - the first product row starts right under the quick filters
2. **Desktop, Red Kap:**
   - "Brands › Red Kap", the logo tile and the H1 sit beside the category tiles
   - The header is taller than the tile row there, so 12px of space was added under the header after the first look, to keep "Filters" from crowding the title.
3. **Phone, Short Sleeve T-Shirts:** the "‹ T-Shirts" back link, a 26px H1 and "847 styles", then the chips. The first product starts at about 435px (501px today).
4. **Phone, Port Authority:** "‹ Brands", then the logo tile beside "Port Authority" and "734 styles". The first product starts at about 410px.
5. **Phone, Port & Company:** no placeholder image, just the breadcrumb, the title and the count. The first product starts at about 395px (about 650px today).
6. **Desktop, Sale (no quick filters):** a compact "Sale" H1 spans the page, with no empty column, and the toolbar and grid follow straight after.
7. **Theme Check:** no offenses in the new or changed files. Its existing offenses are in other files.

## Not yet checked

- **Drawer filters:** the phone count should follow a filter picked in the drawer.
- **Keyboard:** the focus outline on the breadcrumb link.
- **Product pages** should still show their breadcrumbs.

These need the owner's preview session, or a later screenshot once the tool's rate limit clears.
