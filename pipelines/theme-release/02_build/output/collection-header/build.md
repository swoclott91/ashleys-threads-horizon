# Build - collection page header cleanup

Spec: [spec.md](../../../01_spec/output/collection-header/spec.md), approved 2026-12-22. Branch `claude/collection-header`, from `dev` at c440819. PR: [#93](https://github.com/swoclott91/ashleys-threads-horizon/pull/93) into `dev`, opened 2026-12-22 after the owner reviewed the preview.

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
   - The first look had the header taller than the tile row; see the spacing pass below.
3. **Phone, Short Sleeve T-Shirts:** the "‹ T-Shirts" back link, a 26px H1 and "847 styles", then the chips. The first product starts at about 435px (501px today).
4. **Phone, Port Authority:** "‹ Brands", then the logo tile beside "Port Authority" and "734 styles". The first product starts at about 410px.
5. **Phone, Port & Company:** no placeholder image, just the breadcrumb, the title and the count. The first product starts at about 395px (about 650px today).
6. **Desktop, Sale (no quick filters):** a compact "Sale" H1 spans the page, with no empty column, and the toolbar and grid follow straight after.
7. **Theme Check:** no offenses in the new or changed files. Its existing offenses are in other files.

## Spacing pass (owner request, 2026-12-22)

The owner asked for consistent spacing between elements. Measured on preview screenshots at 1440px, the page already uses:
- about 20px between blocks on desktop: quick filters to toolbar, toolbar to grid, between sidebar groups, and between grid rows
- about 12px between the quick-filter rows

Changes:
- **Desktop, beside the quick filters:**
  - The header's top padding matches the quick filters' (8px).
  - On pages with audience chips, the breadcrumb row is chip height (36px), so the breadcrumb text centres on the chip text (1px apart) and the title starts with the style tiles.
- **Desktop brand pages:** the logo tile (48×112px) sits beside the title, as on phones, instead of above it.
  - The header is now shorter than the category tile row, so the toolbar sits about 20px below the row (Red Kap: 21px).
  - Before this change it was 43px, because the stacked logo made the header taller than the tiles. The extra 12px added earlier is removed.
- **Phones:**
  - The header's bottom padding is 0 (was 4px), which tightens the gap from the count to the chips.
  - The "‹" before the back link is no longer underlined on its own; only the label is.

## Checked in a signed-in preview (2026-12-22)

1. **Drawer filters, phone (390px):** ticking Women in the drawer changed the header count from 847 to 247 styles, the same as the toolbar's "247 items". The Women's chip showed as selected. Going back restored 847 styles.
2. **Keyboard, desktop:** tabbing from the last menu link lands on the "T-Shirts" breadcrumb link, which shows a green focus outline (`:focus-visible`).
3. **Product page** (Bella + Canvas 6400): the breadcrumbs still show "T-Shirts › Short Sleeve › Adults › Female", and the page has no collection header.
4. **Title wrapping, desktop 1280px:**
   - At 1280px the 25% column is narrower than at 1440px, and "Short Sleeve T-Shirts" broke as "Short Sleeve T-" / "Shirts". Hyphenated words now stay whole and the lines are balanced, so it wraps as "Short Sleeve" / "T-Shirts".
   - "Port Authority" wraps as "Port" / "Authority" beside the logo tile.
   - Activewear Vests & Jackets, which has no quick filters, shows a full-width title with no breadcrumb, since it has no parent set.
