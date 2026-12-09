approved (owner, 2026-12-09, decision card "Approve and fix RA7401B category")

# Preview - consumer storefront

[Build](../../../02_build/output/consumer-storefront/build.md). Pre-launch phase.

**Theme:** "Consumer storefront preview 2026-12-09" (`192822673683`), a copy of the dev theme with this change applied (dev theme files match `dev` for every file touched). The dev theme itself updates when the PR merges into `dev`.

**Links** (store password needed):
- Home: https://ashleys-threads-3.myshopify.com/?preview_theme_id=192822673683
- Curated Sets landing: https://ashleys-threads-3.myshopify.com/pages/contact?view=curated-sets&preview_theme_id=192822673683 (the real page `/pages/curated-sets` is hidden, so it 404s until it is made visible; `?view=` renders the same template)
- https://ashleys-threads-3.myshopify.com/collections/mens-weekendwear?preview_theme_id=192822673683
- https://ashleys-threads-3.myshopify.com/collections/mens-workwear?preview_theme_id=192822673683

Screenshots (1440 and 390 wide) are in the project files, `consumer-storefront-preview-2026-12-09/`.

## Checked

| Check | Result |
|---|---|
| Bento placement | Directly after the guest hero on desktop and phone, before "What are you making?". At 1440×900 it starts just below the fold; on a phone it follows the hero modules. No business section moved or disappeared |
| Landing page | Six set cards in registry order, each with gender and department eyebrow, editorial name and description; department buttons below |
| Department pages | Title and description from the collection; shortcuts render; one set card; four-row guide closed by default; grid order matches the ICM plans (12 and 10 products) |
| Shortcut filters | Category filter works with bare taxonomy IDs. Weekendwear "Shorts" returned 1468 and 2PQ |
| Headings | One `h1` per page; section titles `h2`; accordion rows `h3`; set cards `h3` |

## Anything wrong

- **RA7401B category fixed 2026-12-09** (owner-approved): moved from Pants (aa-1-12) to Shorts (aa-1-14), so it now appears under Weekendwear "Shorts" and no longer under "Pants & joggers".
- Category data is uneven elsewhere: shorts sit in two categories, hoodies in two, and CS450's product type is "Hats" (category is right). Shortcuts list every category involved, so they work today.
- The set card shows no price. That is the current `at-set-card` design, not this change.
- Unrelated, already on the dev theme: the 404 page's "Discover something new" shows a Liquid error (`product-list` line 39, not paginateable).
