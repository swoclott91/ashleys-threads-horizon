# Effects - which Horizon files carry AT changes, and what a change hits

Read before changing a Horizon core file or merging an upstream release. When resolving a conflict, keep both the upstream change and the AT change.

## Horizon core files with `AT CUSTOM` markers

Verified 2026-12-07 by searching `dev` for `AT CUSTOM:` outside `at-*` files. Re-run `grep -rn 'AT CUSTOM:' assets blocks config layout locales sections snippets templates` after a merge.

| File | Line | AT change | Feature card |
|---|---:|---|---|
| `assets/header.js` | 164 | scroll-up header reads scroll direction and visibility in the same frame on mobile and desktop | none (sticky header) |
| `blocks/_product-details.liquid` | 75 | schema `blocks` adds at-popup-link, at-variant-picker, at-buy-buttons, size-guide | [buy buttons](objects/buy-buttons-and-bulk-grid.md), [size guide](objects/size-guide.md) |
| `blocks/icon.liquid` | 2 | collection picker for metaobject collection refs, URL fallback | [AT menu](objects/at-menu.md) |
| `sections/footer-utilities.liquid` | 97 | four-column grid when `at-footer-utility-text` is present (schema also sets `max_blocks` 4) | [footer utilities](objects/footer-utilities.md) |
| `sections/product-list.liquid` | 39 | no `paginate` around the product loop (paginate rejects the assigned `products` array: "Array 'products' is not paginateable"; also fixed the 404 page) | [curated sets](../docs/curated-sets.md) |
| `sections/main-collection.liquid` | 62 | lead set card: `at_lead_set` setting renders `at-set-card` as the first grid item on the unfiltered first page; stylesheet block sizes it for the phone grid | [curated sets](../docs/curated-sets.md) |
| `blocks/_announcement.liquid` | 13 | "Show to guests only" (next to the unmarked "Hide on bundle product pages"); every slide renders hidden and the section shows the first | [bundle PDP](../docs/bundle-pdp.md) |
| `sections/header-announcements.liquid` | 1 | arrows, autoplay and first slide follow the announcements that rendered | [bundle PDP](../docs/bundle-pdp.md) |
| `sections/header.liquid` | 103 | uses an `_at-menu` block in place of `_header-menu` when present | [AT menu](objects/at-menu.md) |
| `sections/header.liquid` | 625 | hover rules for the fixed mega panel over a transparent header | [AT menu](objects/at-menu.md) |
| `sections/header.liquid` | 814 | keeps the top row elevated while the brands panel is open | [AT menu](objects/at-menu.md) |
| `snippets/media.liquid` | 26 | image block shows a bound video when its file metafield holds a video (bundle editorial media) | [bundle PDP](../docs/bundle-pdp.md) |
| `snippets/card-gallery.liquid` | 139 | skips variant-image walks when `product_card_carousel` is off | none (performance) |
| `snippets/product-media.liquid` | 38 | variant metafield file references alongside product media | [variant gallery](objects/variant-gallery.md) |
| `snippets/product-media-gallery-content.liquid` | 110 | uses `custom.variant_gallery_images` when a variant has it | [variant gallery](objects/variant-gallery.md) |
| `snippets/slideshow-controls.liquid` | 110 | file references for thumbnail ratio and image source | [variant gallery](objects/variant-gallery.md) |
| `snippets/quick-add-modal.liquid` | 30 | bulk order modal inside quick add | [buy buttons](objects/buy-buttons-and-bulk-grid.md) |

## Changed without markers (check by diff)

- `templates/product.json`: AT accordion and buy-button structure. Keep it over upstream's default description block.
- `config/settings_data.json`: merchant values such as zero button and pill radii. Never accept upstream defaults.
- `sections/footer-group.json`: keep the store's sibling `email-signup` block.
- `snippets/cart-summary.liquid`, `snippets/header-actions.liquid`: discount strip placement ([discount progress](objects/discount-progress.md)).

## Feature cards

| Feature | Card |
|---|---|
| AT Buy buttons and the bulk grid | [buy-buttons-and-bulk-grid](objects/buy-buttons-and-bulk-grid.md) |
| Member discount progress bar | [discount-progress](objects/discount-progress.md) |
| Size guide | [size-guide](objects/size-guide.md) |
| Variant gallery | [variant-gallery](objects/variant-gallery.md) |
| Footer utilities | [footer-utilities](objects/footer-utilities.md) |
| AT menu | [at-menu](objects/at-menu.md) |
| Homepage feature row | [homepage-tiles](objects/homepage-tiles.md) |
| DTF product page | [dtf-product-page](objects/dtf-product-page.md) |
| Collection quick filters | [quick-filters](objects/quick-filters.md) |
| Collection header (breadcrumb, H1, brand logo) | [collection-header](objects/collection-header.md) |

Specs that stay in `docs/` (code comments link to them): [bundle PDP](../docs/bundle-pdp.md), [curated sets](../docs/curated-sets.md), [Pro membership PDP](../docs/pro-membership-pdp.md), [feature badges](../docs/feature-badges.md), [header and menu hierarchy](../docs/header-menu-hierarchy.md), [cart drawer preview](../docs/cart-drawer-preview.md), [breadcrumbs](../docs/breadcrumbs/README.md).
