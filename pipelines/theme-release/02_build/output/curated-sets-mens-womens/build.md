# Build - Curated Sets by men's and women's

[Spec](../../../01_spec/output/curated-sets-mens-womens/spec.md). Branch `claude/project-thread-akcoh7` from `dev`; PR into `dev` linked from the thread.

## What changed

See the spec's file table. Departures and notes:

- **Sliders read collections, not a product picker.** A new set shows up once it is added to `mens-curated-sets` or `womens-curated-sets`.
- **Set cards everywhere come from `_product-card-style-info`.** Any product card showing a set (sliders, sets collections, search, recommendations) now shows the set eyebrow, the serif name and "N-piece set" instead of brand, style number and specs.
- **Horizon core change:** `sections/product-list.liquid` loses its `paginate` (`AT CUSTOM`, row added to `map/effects.md`). With it, any product list errored with "Array 'products' is not paginateable". This also clears the known Liquid error on the 404 page.
- Price on the card is the lowest set price. The Off-Duty sets vary with options ($200–$229/$241) and show $200.00 without "From"; that is the theme's price block as it stands.

## Shopify writes (owner-approved on the decision card, 2026-12-09)

| Object | Change |
|---|---|
| Collection `533081555219` | Created "Men’s Sets", handle `mens-curated-sets`, manual, 5 sets in landing order, template suffix `curated-sets`, SEO title and description; published to Online Store only |
| Collection `533081587987` | Created "Women’s Sets", handle `womens-curated-sets`, manual, 1 set, same template; published to Online Store only |

Rollback: unpublish or delete both collections in admin.

## Tests

- `node scripts/test-at-set-breadcrumbs.cjs` (new): pass. Trail for men's and women's sets, curly apostrophes, non-member and unpublished fallbacks, the sets collection page, linked and plain eyebrows.
- All other `scripts/test-*.cjs` pass (15 of 15) with `LIQUIDJS_PATH` pointing at liquidjs 10.
- `shopify theme check`: CLI not available here.
