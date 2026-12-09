# Curated Sets in the theme

Customer-facing name for the consumer bundles. The owner-approved naming spec (2026-12-06)
lives in the ICM repo: `ashleys-threads-icm/_shared/curated-sets.md`. This page is only what the
theme does with it. Bundle page mechanics are in [bundle-pdp.md](bundle-pdp.md).

## Data the theme reads

Product metafields, `bundle` namespace, storefront read:

| Field | Example | Used for |
|---|---|---|
| `bundle.set_id` | `O1`, `W3A+3` | Internal ID. `data-set-id` on cards; never shown. |
| `bundle.display_name` | The Off-Duty Edit | Editorial title on the set page, cards and tiles. No gender. |
| `bundle.gender` | Men's / Women's (choice list) | First half of the eyebrow. |
| `bundle.primary_department` | Weekendwear (choice list) | Second half of the eyebrow, everywhere, even in a secondary department. |
| `bundle.card_description` | Relaxed essentials for life outside of work. | One line on cards. Falls back to `bundle.subtitle`. |
| product title | Men's Off-Duty Edit | Transactional name: cart, checkout, orders, search, product cards, SEO. |

Nothing parses or rewrites the product title. If `bundle.display_name` is blank, the page and
cards show the product title and no eyebrow.

## Pieces

- `snippets/at-set-eyebrow`: "Men’s · Weekendwear" as text; CSS uppercases it. With
  `links: true` (set page title only) each half links to its published collection: the gender
  to its sets collection, the department to `<gender>-<department>` (`mens-workwear`). A half
  with no published collection stays plain text.
- `snippets/at-set-card`: image, price, eyebrow, editorial title, line, "Shop the set →".
  Styled like the store's product tile (tan card, 12px radius, multiplied photo well).
- `blocks/_product-card-style-info`: on any product card, a set shows the set eyebrow, the
  editorial name in the serif and "[count]-piece set" (from `bundle.contents`) in place of
  brand, style number and specs. So sets read the same in sliders, collection grids, search and
  recommendations.
- `snippets/at-set-breadcrumbs`: set pages read "Curated Sets › Men’s Sets"; the sets
  collections read "Curated Sets". Called from `sections/at-breadcrumbs` for products with
  `bundle.display_name` and collections with template suffix `curated-sets`.
- `sections/at-curated-sets`: a row of set cards from a product picker. Presets: department
  ("Shop Curated Sets") and feature ("Curated by Ashley’s Threads" / "Better together. Easier
  to shop." / "Explore curated sets").
  Source "More sets like this one" (set pages): the other sets in the set's gender collection,
  current set left out, up to the column count, two across on phones, heading "More Men’s Sets"
  and a "Shop all men’s sets" button. Prints nothing when the gender has no other set.
- `sections/main-collection` (AT CUSTOM): "Lead set card" puts one set first in the grid with `at-set-card`. Hidden when a filter or non-default sort is active, so a quick filter shows only garments.
- `blocks/at-product-title`: on a product with `bundle.display_name`, eyebrow above the heading
  (outside the `h1`, so the heading is the set name alone) and the name in the editorial serif.
- `assets/at-curated-sets.css`: `.at-set-eyebrow` (body font, 0.75rem, medium, 0.08em tracking,
  uppercase, forest green `color5`) and `.at-set-title` (the "Editorial serif" theme setting,
  regular weight). Loaded by the section and on bundle pages (`snippets/at-pdp-styles`).
  Section headings ("Start with a set") use the theme heading font; the serif is for set
  names only.

## Where sets live

| Place | What |
|---|---|
| `/pages/curated-sets` (`page.curated-sets`) | Intro, then a "Men’s Sets" and a "Women’s Sets" slider (Horizon `product-list`, carousel, product cards with price, square photos, six across on desktop and 44% wide on phones so both sliders start above the fold), each with "Shop all men’s / women’s" at the top right |
| `/collections/mens-curated-sets`, `/collections/womens-curated-sets` | Manual collections of the active sets, template `collection.curated-sets` (breadcrumb, intro, grid, no filters). The sliders read these, so a new set appears once it is added to its collection |
| Set pages (`product.bundles`) | After the story, "More Men’s Sets" / "More Women’s Sets" (`at-curated-sets`, source "More sets like this one"). Shopify's complementary "Pairs well with" row is turned off: it loads in the browser after the page and showed empty placeholder cards on set pages, although the companions are set (`shopify--discovery--product_recommendation.complementary_products`) and published. The section is kept, disabled, so it can return once the load is fixed |
| Department pages | The department's set as the first card in the product grid (`main-collection` setting "Lead set card", `at-set-card`). Shown on the unfiltered, default-sorted first page only |

## Copy on the set page

| Place | Text |
|---|---|
| Configurator heading (variant picker) | Build your set |
| Purchase bar button and the link after the story | Build your set |
| Add to cart | Add set to cart — [price] |
| Gallery badge, purchase bar title | [count]-piece set |
| Description accordion | About this set |
| More sets heading | More Men’s Sets / More Women’s Sets (from `bundle.gender`) |
| Story caption | `bundle.display_name` |

Buttons and links are sentence case. "Wardrobe" is not used for the feature.

## Adding a set

Fill the five fields above, set the product title to the gender-qualified name, and leave the
title block's Eyebrow setting blank. Add the set to `mens-curated-sets` or
`womens-curated-sets` (manual order) so it shows in the slider, the sets page and the
breadcrumb. New departments need adding to the choice list on the
`bundle.primary_department` definition first.
