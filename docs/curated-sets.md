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

- `snippets/at-set-eyebrow`: "Men’s · Weekendwear" as text; CSS uppercases it.
- `snippets/at-set-card`: image, eyebrow, editorial title, line, "Shop the set →".
- `sections/at-curated-sets`: a row of set cards from a product picker. Presets: department
  ("Shop Curated Sets") and feature ("Curated by Ashley’s Threads" / "Better together. Easier
  to shop." / "Explore curated sets"). Not placed on any template yet.
- `blocks/at-product-title`: on a product with `bundle.display_name`, eyebrow above the heading
  (outside the `h1`, so the heading is the set name alone) and the name in the editorial serif.
- `assets/at-curated-sets.css`: `.at-set-eyebrow` (body font, 0.75rem, medium, 0.08em tracking,
  uppercase, forest green `color5`) and `.at-set-title` (the "Editorial serif" theme setting,
  regular weight). Loaded by the section and on bundle pages (`snippets/at-pdp-styles`).

## Copy on the set page

| Place | Text |
|---|---|
| Configurator heading (variant picker) | Build your set |
| Purchase bar button and the link after the story | Build your set |
| Add to cart | Add set to cart — [price] |
| Gallery badge, purchase bar title | [count]-piece set |
| Description accordion | About this set |
| Recommendations heading | More curated sets |
| Story caption | `bundle.display_name` |

Buttons and links are sentence case. "Wardrobe" is not used for the feature.

## Adding a set

Fill the five fields above, set the product title to the gender-qualified name, and leave the
title block's Eyebrow setting blank. New departments need adding to the choice list on the
`bundle.primary_department` definition first.
