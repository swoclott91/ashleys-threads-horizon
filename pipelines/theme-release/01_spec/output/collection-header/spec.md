approved

# Spec - collection page header cleanup

Request: [request.md](request.md). Approved by the owner 2026-12-22 in the ICM thread ("Approve the spec").

To be built on branch `claude/collection-header`, cut from `dev` at c440819. No feature card covers this yet; the build adds `map/objects/collection-header.md` and links it from [effects](../../../../../map/effects.md). Related cards: [quick-filters](../../../../../map/objects/quick-filters.md), and [breadcrumbs](../../../../../docs/breadcrumbs/README.md) for the trail logic. No Horizon core files change.

## Why

Measured on the live store, 2026-12-21:

- **Brand pages have no page title.** The brand template's only heading is the logo image (`custom.brand` metaobject, `logo` field). There is no H1 for search or screen readers, and no breadcrumb back to Brands.
- **Brand logos don't match each other.** Of 143 brand logos, 114 are 1000×450 images whose artwork fills them differently, so they show at very different sizes (Red Kap takes 135px of a phone screen). The other 29 are small images, mostly 200×50 JPGs on white that sit on the tan page like stickers. Eight of those brands have products, among them Port Authority (734), Sport-Tek (431) and OGIO (241).
- **A brand without a logo shows a placeholder.** Port & Company (170 products) shows the image block's 378px placeholder illustration on phones, because its brand record is linked to another collection.
- **On desktop the heading takes a whole row.** The H1 is 48px with 48px of padding above and below. It sits at the page edge while the quick filters just under it start 25% in, where the product grid starts.
- **Phones:** the first product starts at about 500px on an 844px screen on department pages, and about 650px on Port & Company.

## Change

One new section, `sections/at-collection-header.liquid`, replaces three things:
- in `templates/collection.json`: the `at_breadcrumbs` section and the generic heading `section`
- in `templates/collection.brand.json`: the logo `section`

The brand template's description section at the bottom of the page stays.

**Content, top to bottom:**
1. **Breadcrumb.** The existing trail from `snippets/at-breadcrumbs`, unchanged in logic.
   - On desktop it shows the trail and then the current collection as plain text, for example "T-Shirts / Short Sleeve T-Shirts".
   - On phones it keeps today's "‹ parent" back link.
   - On brand pages, which have no trail today, it shows "Brands", linking to `/pages/brands`.
   - No breadcrumb when there is no parent, for example on T-Shirts itself.
2. **Brand logo** (brand pages only).
   - It comes from the brand record's logo.
   - It sits in a white tile with a 1px soft brown border (`rgb(152 123 99 / 0.28)`, the quick-filter line) and 8px corners.
   - Desktop: 48px tall, up to 132px wide. Phone: 40px tall, up to 92px wide.
   - The logo is contained inside the tile, never cropped or stretched.
   - The alt text is empty, because the H1 beside it names the brand.
   - No logo means no tile, and never a placeholder.
3. **Title.** An H1 with the collection's title on every collection page, brands included. Archivo 700 at 28px on desktop and 26px on phones, with line-height 1.1.
4. **Description.** Shown under the title only when the collection has one; none of today's department or brand collections do. On brand pages it stays in its own section at the bottom, so the header doesn't show it.
5. **Style count (phones only).** For example "847 styles", in DM Sans at 14px.
   - It follows filters picked in the drawer, which update the grid without a page load. It listens to the same events the quick filters use.
   - If that can't be done cleanly, drop the count rather than show a stale one. Desktop already shows "847 items" in the toolbar.

**Layout:**
- **Desktop, from 750px, with the filter sidebar and a quick-filter row on the page:**
  - The header sits in the left column above the sidebar, on the same row as the quick filters.
  - The title starts at the page's content edge. The quick filters keep starting where the product grid starts.
  - It's done in CSS: a grid on the template's main wrapper, scoped with `:has()`, and the empty quick-filter sections take no space.
  - The quick filters' own 25% indent comes off in this layout, so they don't indent twice.
  - There's no JavaScript placement, and the layout doesn't shift after load.
- **Desktop with no quick-filter row:** the header spans the page width with the same compact spacing, about 16px above and 12px below.
- **Phones:**
  - One slim block above the quick filters: the back link, then a row with the logo tile (brands) and the title and count beside it.
  - 10px above and 4px below.
  - The title wraps to two lines before it truncates.
- **Look:** page background, no card. Green `rgb(34 69 54)` breadcrumb link with an underline, as today, and the theme's dark text for the title.

**Editor:** the section has width, padding and "Show breadcrumb" settings, and appears only on collection templates.

**Files expected to change:**
- `sections/at-collection-header.liquid` (new)
- `templates/collection.json` and `templates/collection.brand.json`
- `sections/at-quick-filters.liquid`: the indent rule only
- `locales/en.default.schema.json`: the section's editor labels
- `map/objects/collection-header.md` (new), `map/effects.md`, and the quick-filters card's look notes

The `at-breadcrumbs` section stays for product pages.

## Works when

On the unpublished preview theme 193261273363:

1. **Desktop 1280, Short Sleeve T-Shirts:**
   - the breadcrumb "T-Shirts / Short Sleeve T-Shirts" and the H1 sit left of the quick filters on one row
   - the title lines up with the page edge and the quick filters line up with the grid
   - the first product starts at about 390px (560px today)
2. **Desktop, T-Shirts:** no breadcrumb, H1 beside the quick filters.
3. **Desktop, Red Kap and Port Authority:**
   - "Brands" breadcrumb, logo tile and H1 beside the category tiles
   - both logos sit in same-sized tiles
   - the first product starts at about 375px on Red Kap (453px today)
4. **Phone 390, Short Sleeve T-Shirts:**
   - "‹ T-Shirts", a 26px H1 and the count, then the quick filters
   - the first product starts at about 440px (501px today)
5. **Phone, Port Authority and Bella + Canvas:** the logo tile sits beside the title, and the small JPG logo no longer looks like a sticker.
6. **Phone, Port & Company:**
   - no placeholder image, just the breadcrumb, title and count
   - the first product starts at about 400px (about 650px today)
7. **A collection with no quick filters**, for example Sale: the header spans the width with no empty column.
8. **Drawer filters:** applying one updates the phone count, or the count isn't there. The quick filters still sync, and nothing jumps.
9. **Every page has exactly one H1:** departments, sub-collections and brands.
10. **Keyboard:** the breadcrumb link shows the focus outline.
11. **Other collection templates are unchanged:** the 15 guide templates (`collection.*.json` other than `brand`) and the curated sets pages.
12. **Product pages** still show their breadcrumbs.
13. **Code checks:** Theme Check is clean on the new and changed files, and the live files match git after the merge.

## Not in this change

These are store data fixes in Shopify admin, for the owner, not theme work:
- **Port & Company:** link its brand record to the `port-and-company` collection. The record is on `port-company` today.
- **Unisex:** take the `unisex` collection (3,610 products) off the brand template.
- **Five brands on the default template:** decide whether Shaka Wear, Unionwear, AWDIS, Glyder and Headsweats should use the brand template. They have brand records but use the default template.

Also left out:
- **Logo artwork:** replacing the eight small JPG logos with transparent PNGs, or trimming the padding in the 1000×450 logos, is optional and can come later. The tile makes both look acceptable.
- **Guide and curated-set collection templates:** they keep their own headers.
