# Preview - Curated Sets by men's and women's

[Build](../../../02_build/output/curated-sets-mens-womens/build.md). Pre-launch phase.

**Theme:** "Curated Sets men's and women's preview 2026-12-09" (`192827392275`). This was the "Live read-back 2026-12-09 (safe to delete)" copy of the live theme, renamed and reused because the store is at its theme limit. Every file this change touches was confirmed identical to `main` before the change was applied (md5). Dev-only bundle-photo work (`at-bundle-*`) is not on this copy.

**Links** (store password needed):
- https://ashleys-threads-3.myshopify.com/pages/curated-sets?preview_theme_id=192827392275
- https://ashleys-threads-3.myshopify.com/collections/mens-curated-sets?preview_theme_id=192827392275
- https://ashleys-threads-3.myshopify.com/collections/womens-curated-sets?preview_theme_id=192827392275
- https://ashleys-threads-3.myshopify.com/products/mens-workhorse-edit?preview_theme_id=192827392275
- https://ashleys-threads-3.myshopify.com/collections/mens-workwear?preview_theme_id=192827392275

Screenshots (1440 and 390 wide): project files, `curated-sets-mens-womens-2026-12-09/`.

## Checked

| Check | Result |
|---|---|
| Landing | Peach page throughout. "Men’s Sets" carousel (5 sets) and "Women’s Sets" (1 set), "Shop all" top right, price on every card, set eyebrow and serif name. Phone: swipeable cards at 60% width |
| Sets collections | "Curated Sets" breadcrumb, title and description, grid of set tiles, no filter column |
| Set page | "Curated Sets › Men’s Sets" breadcrumb; "MEN’S · WORKWEAR" eyebrow with both halves linked; serif title unchanged |
| Department page | "Start with a set" now in the heading font like "Pick the right work gear"; the set card matches the product tiles and shows $279.00 |
| Headings | One `h1` per page; slider titles `h2`; card names level-3 headings |

## Anything wrong

- Off-Duty sets show $200.00, their lowest price, without "From".
- "Pairs well with" on the set page renders empty placeholder cards. It does the same before this change.

## Follow-up, 2026-12-09 (owner: "remove the shop by department now, and shorten the cards")

- "Shop by department" removed from the landing page.
- Slider cards shortened: square photos, six across on desktop, 44% of the screen wide on phones, tighter section spacing.
- 1440×900: the Women’s Sets heading and the top of its first card are above the fold. 390×844: the heading is above the fold and the card starts right at the fold.
- Screenshots: `landing-compact-desktop.webp`, `landing-compact-mobile.webp` in the same project folder.

## Follow-up 2, 2026-12-09 (dev theme is live; owner: "How do we finish out the rest of the Sets work now?")

Live check after the dev theme was published: the Curated Sets files on the live theme
(`ashleys-threads-horizon/dev`) match git `dev` (Shopify checksums for `at-curated-sets.css`,
`_product-card-style-info`, `at-product-title`, `at-breadcrumbs`, `product-list`,
`at-set-card`, `at-set-eyebrow`, `at-set-breadcrumbs`, `main-collection`, the two department
templates). GitHub sync had skipped seven of them after PR 61; they were written from `dev`
before the publish. `templates/product.bundles.json` differs from git only by settings Shopify
fills in (`extend_media: false`).

Department pages already show the set card in the tile design with its price ("From $200.00"
on Men’s Weekendwear): `weekendwear-live-lead-set-desktop.webp`.

Set pages: "Pairs well with" (Shopify complementary recommendations, fetched in the browser
after the page loads) showed empty placeholder cards, although O1's four companions are set
and published on the Online Store. Why the fetch doesn't fill them is not confirmed (it needs a
browser with the store password). It is turned off on
`product.bundles` and replaced with "More Men’s Sets": the other sets in the gender's sets
collection, four across on desktop, two on phones, "Shop all men’s sets" below. The women's set
page shows nothing there until a second women's set exists.

Review theme: "Sets review copy of live 2026-12-09 (safe to delete)" (192850231571), a
duplicate of the live theme plus this branch's three files.
- https://ashleys-threads-3.myshopify.com/products/mens-off-duty-edit?preview_theme_id=192850231571
- https://ashleys-threads-3.myshopify.com/products/womens-off-duty-edit?preview_theme_id=192850231571

Screenshots: `set-page-more-sets-desktop.webp`, `set-page-more-sets-mobile.webp`.
