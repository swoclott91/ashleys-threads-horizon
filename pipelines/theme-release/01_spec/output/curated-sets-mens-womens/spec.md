# Spec - Curated Sets by men's and women's

[Request](request.md). Owner asked for this directly in the thread; the decision card settled where "Shop all" goes. Feature doc: [curated-sets](../../../../../docs/curated-sets.md).

## Reading of the ask

- **Consistency pass.** One rule for every set surface: section headings in the theme heading font, the editorial serif for set names only; set cards look like the store's product tile (tan card, 12px radius, multiplied photo well, price first).
- **Men's and women's.** The landing page shows two stacked carousels, "Men's Sets" and "Women's Sets", each with "Shop all men's / women's →" at the top right. Cards are product cards with the price.
- **Set pages.** "Allow the headings": the "MEN'S · WORKWEAR" eyebrow above the set name stays and each half links up (Men's → Men's Sets, Workwear → Men's Workwear when that department collection is published). Breadcrumbs read "Curated Sets › Men's Sets".

## Files

| File | Change |
|---|---|
| `templates/page.curated-sets.json` | Intro, two `product-list` carousels sourced from the sets collections, department links |
| `templates/collection.curated-sets.json` | New. Breadcrumb, intro, grid without filters |
| `blocks/_product-card-style-info.liquid` | Set-aware: set eyebrow, serif name, "N-piece set" |
| `snippets/at-set-card.liquid`, `assets/at-curated-sets.css` | Tile look and price; section heading font |
| `snippets/at-set-eyebrow.liquid`, `blocks/at-product-title.liquid` | Linked eyebrow on the set page |
| `snippets/at-set-breadcrumbs.liquid` (new), `sections/at-breadcrumbs.liquid` | Set trail |
| `sections/product-list.liquid` (Horizon core, `AT CUSTOM`) | Drop `paginate`, which errors on the assigned products array |

## Store data (owner-approved by the decision card)

Manual collections `mens-curated-sets` ("Men's Sets", 5 sets) and `womens-curated-sets` ("Women's Sets", 1 set), template suffix `curated-sets`, published to the Online Store only.

## Works when

- Landing, desktop and phone: two carousels, every active set once, price on each card, "Shop all" links open the sets collections.
- Sets collections: "Curated Sets" breadcrumb, title, description, set cards, no filters.
- A set page: "Curated Sets › Men's Sets" breadcrumb; eyebrow halves link; one `h1`.
- Department pages: the featured set card matches the product tiles and shows its price.
- No homepage change.
