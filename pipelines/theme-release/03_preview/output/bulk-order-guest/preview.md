# Preview - bulk order page for signed-out guests

[Build](../../../02_build/output/bulk-order-guest/build.md). Pre-launch phase.

**Theme:** "Consumer storefront preview 2026-12-09" (`192822673683`). The store is at its 20-theme limit, so no new preview theme could be made; this change's four files were committed to that theme (it already matches `dev` plus the homepage sign-up form fix from PR 57). The dev theme itself is behind `dev` (it has no `blocks/at-join-card.liquid`), so it can't show this yet.

**Link** (store password needed, signed out): https://ashleys-threads-3.myshopify.com/pages/bulk-order?preview_theme_id=192822673683

Screenshots (1440 and 390 wide): project files, `bulk-order-guest-preview-2026-12-09/`.

## Checked

| Check | Result |
|---|---|
| Layout | Three steps, 40/30/30 on desktop, stacked on a phone; one `h1`, steps `h2` |
| Step 2 example | 1717 tee with Black and White hearted, Graphite and Pepper not |
| Step 3 example | Three rows with Past purchase / Favorite tags; titles wrap, tags sit under them on both widths |
| Form | The screenshot tool doesn't run Shopify Forms on this page or on the homepage, so step 1 shows the reserved space only. Needs a look in a real browser |

## Anything wrong

- Not yet checked: the Shopify Forms form inside step 1 in a real browser.
