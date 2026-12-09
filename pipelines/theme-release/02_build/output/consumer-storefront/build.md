# Build - consumer storefront

[Spec](../../../01_spec/output/consumer-storefront/spec.md) (approved 2026-12-09). Branch `claude/project-thread-tn1wrt` from `dev`; PR into `dev` linked from the thread.

## What changed

| File | Change |
|---|---|
| `templates/page.curated-sets.json` | New. Intro `section`, `at-curated-sets` with all six active sets in registry order, department buttons in a `section` |
| `templates/index.json` | New `at_curated_sets_bento` (`section`, shown to guests only) directly after `at_guest_home`: eyebrow, "Better together. Easier to shop.", one line of copy, button to `/pages/curated-sets` |
| `templates/collection.mens-weekendwear.json` | New. Breadcrumbs, intro bound to the collection title and description, five garment shortcuts (`at-guide-navigation`), Off-Duty set, accordion guide, native grid copied from `collection.json` |
| `templates/collection.mens-workwear.json` | New. Same shape, four shortcuts, Workhorse set, work-gear guide |
| `assets/at-curated-sets.css` | One rule: a section with a single set keeps its card at single-column width (26rem) from 600px up, instead of stretching across the page |

## Departures from the spec

- **Bento uses `section`, not `at-curated-sets`.** `at-curated-sets` renders nothing when no sets are picked, so a card-free bento needs a plain `section`. Same content, template JSON only, no Liquid change.
- **Department links on the landing page use `section` buttons, not `collection-links`.** Neither collection has an image, so `collection-links` would show placeholders.
- **One CSS rule in an `at-` asset** (above). No Horizon core file changes; `map/effects.md` is unaffected.

## Shopify writes (owner-approved 2026-12-09)

- Page `curated-sets` (gid://shopify/Page/209203659027), hidden, template suffix `curated-sets`.
- Template suffixes `mens-weekendwear` and `mens-workwear` on both collections.
- Both collections published to the Online Store only (store is password-protected).

## Tests

`node scripts/test-*.cjs`: 8 pass (bulk display, bulk transport, bundle garment-first, home profile, multi-style bulk order, multi-style quantities, sync bundle contents). 6 fail the same way with and without this change: they need `.shopify-verify/*/node_modules/liquidjs`, which isn't installed in this checkout (breadcrumbs ×4, header, menu mobile, feature badges). None covers a file this change touches. `shopify theme check`: CLI not available here.
