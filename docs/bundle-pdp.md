# Consumer bundle PDP

How the `product.bundles` template presents native Shopify fixed bundles. Shopify owns the
bundle; the theme only explains it and submits the selected parent variant.

## What Liquid can see

| Surface | Native bundle data available |
|---|---|
| Product page (`product`, `variant`) | None. `variant.components`, `requires_components` and similar return nothing (checked on the Rugged Essentials test product). |
| Cart (`line_item.item_components`) | Yes: component product, variant, title and quantity. Quantities are per cart line (they double when the bundle quantity is 2). |
| Storefront API | `ProductVariant.components`, but using it would need theme JS and a token. Not used. |

So the product page reads a small derived copy, and the cart reads Shopify directly.

## Data

All definitions are on products in the `bundle` namespace, with storefront read access.

| Field | Type | Role |
|---|---|---|
| `bundle.contents` | json | **Derived, read-only.** Written by `scripts/sync-bundle-contents.cjs` from `productVariantComponents`: total garments, each component style with its fixed options (colors) and quantities, and which parent option sizes it. Never used for cart, price, stock or fulfillment. |
| `bundle.eyebrow` | single line | Collection label above the title ("The Hard Workweek"). |
| `bundle.subtitle` | single line | One-sentence proposition. |
| `bundle.highlights` | list of single line | Why the wardrobe is useful. |
| `bundle.fit_guidance` | rich text | General sizing guidance. |
| `bundle.shipping_message` | single line | Per-bundle shipping line; blank shows nothing. |
| `bundle.components` | list of `bundle_component` metaobjects | Presentation only: display name, summary labels, role, fabric/construction details, fit note, optional image, link toggle. List order is display order. |

Longer copy uses the product description.

### Keeping `bundle.contents` in sync

Run after creating a bundle or changing its components (needs `shopify store auth`):

```
node scripts/sync-bundle-contents.cjs <product id>          # print
node scripts/sync-bundle-contents.cjs <product id> --write  # print and save
node scripts/test-sync-bundle-contents.cjs                  # unit test
```

It reads every parent variant and stops without writing if any variant contains different
styles, colors or quantities. Option names are read from the product; nothing is assumed.

## Theme pieces

New blocks (all render nothing on products without `bundle.contents`):

- `at-bundle-summary`: "9 pieces included / 5 work tees · 2 cargo pants · …".
- `at-bundle-shipping`: the shipping message.
- `at-bundle-fit-guide`: which garments each size selector controls; fit notes, general guidance and component size-guide dialogs sit behind a collapsed disclosure.
- `at-bundle-highlights`: the highlights list.
- `at-bundle-showcase`: one card per garment style, with colors grouped.
- `snippets/at-bundle-summary-line`: shared by the summary block, the fit guide and the cart.

Shared files changed, with no effect when the new settings are blank:

- `at-product-title`: optional `eyebrow` setting replaces the brand/style label.
- `add-to-cart`: optional `label` setting ("Add all [count] pieces to cart"); sold-out and unavailable text unchanged.
- `cart-products`: only the `item_components` branch. It now shows the piece count, selected sizes, the summary and a collapsed native component list. Standalone lines are unchanged.

`product.bundles.json` removes the bulk-order shipping progress, the single-product size
guide, maker membership price bar, feature badges and the algorithmic "related"
recommendations (disabled until other wardrobes exist).
