# Team order page

One page where a coach or team admin picks the team color once, types how many of each size, and adds it all at once. Pieces are normal products at normal prices; nothing is required.

- **Section:** `sections/at-team-order.liquid`, one block per piece. Needs products whose options are exactly `Color`, then `Size`; others are skipped. `fixed_color` blank means the team color. `backup_color` stands in, and is named in the row, when the product isn't made in the team color (the cap has no True Red, the quarter zip has no Gold); on the golf page that is Black. A product with one size gets one box; copying sizes skips it and a roster fills it with the number of players.
- **Template:** `templates/page.golf-team.json`. Another sport is another template with other products and colors, no new code.
- **Banner:** optional photo beside the heading. `banner_image` (Shopify Files) wins over `banner_asset` (a theme file). Keep it near 2.1:1 so the form stays close to the top.
- **Picks:** "Pick explained" blocks sit under the form, with one Ashley's Choice badge above the heading for all of them (same markup as `snippets/product-card-badge.liquid`). Each is one centered unit: name, fabric line, one short reason (keep it to one line so the garments stay level), the garment in the team color with labels, and a product link. Features are one per line: `Name @ side across down`, where across and down place the dot as percentages of the photo. One set of positions fits every color because the supplier's `form_front` photos share a pose per style; check that before adding a garment. Caps (product type `Caps`) use the top of their tall photo, centered in the same frame, so place their dots by eye. Details in the grid jumps to the pick for the same product.
- **Shared with the bulk grid:** stock dots, "N left" and the summary line (`assets/at-bulk-display.js`), View all photos (`assets/at-bundle-gallery.js` opening `assets/at-bulk-gallery.js`), hearts (`assets/at-favorite-colors.js`, one per row, following the color on show), and the footer's shipping bar, seal, member subtotal and savings. Change those in their own files. Member wording shows only for a signed-in customer buying for a company location, the same rule as the bulk order page; savings need a compare-at price.
- **Narrow layout:** follows the grid's own width (container query), so it also applies beside the open cart panel.
- **The grid is the order.** The roster panel (`assets/at-team-roster-core.js`) only fills the grid in, replacing what was there, and asks about any size it can't read.
- **Privacy:** names never leave the page. Only variant IDs and quantities are posted. `sessionStorage` keeps the color and numbers for the visit, never the roster.
- **Stock:** sold out or too few blocks the add and names the box. Lines go through `assets/at-bulk-transport.js`.
- **Preview without a page:** add `?view=golf-team` to any page URL.
- **First upload:** a template can reach the theme before its section and be refused; save the template again.
- **Tests:** `node --test scripts/test-at-team-roster.cjs`.

## Logo options under the form

`sections/at-team-logo.liquid` with `assets/at-team-logo.js` and `assets/at-team-logo.css`. Two columns, both in full: **Decorate it yourself** (transfers) and **Have us decorate it** (embroidery, print or screen print, by quote). The request form opens under them from **Request a quote**. All wording, sizes and prices are theme editor settings.

- **Column photos:** one 3:2 photo each, showing the result: `assets/at-team-logo-transfer.webp` and `assets/at-team-logo-embroidery.webp`, or a photo picked in the editor. They repeat the words beside them, so they have no description for screen readers.
- **Order numbers:** `<at-team-order>` keeps `order` (pieces, colors, sizes, totals, never names) and fires `at-team-order:change`. The logo section reads it to count transfers and to fill in the request.
- **Transfer prices:** read live from the Custom DTF Transfers product, by square inch (width x height, rounded up). The bulk discounts (20, 30, 40 and 50% off at 15, 50, 100 and 250) are a setting copied from the transfer app on 2027-01-01, as is the $0.19 cutting charge: change them here when they change there. The heights are our own example sizes; a customer's price follows their artwork.
- **Transfers:** widths are typed into the transfer tool on the Custom DTF Transfers page; nothing is passed to it. Left chest, sleeve and upper back follow our transfer supplier's placement guide. The 10 in back for XS and S and the cap size are our own judgment: press a sample before relying on them.
- **Press settings:** 285 to 295°F, 13 seconds, medium. This is where the supplier's polyester (285 to 300) and spandex (285 to 295) settings overlap, since the quarter zip and cap have spandex.
- **Embroidery prices:** the decoration profile's price for one 8,000 stitch logo, less the blank, on 2027-01-01. Same for the polo, quarter zip and cap. Colors of one style count together toward a price break; styles don't. Prices don't update by themselves: recheck the profile before changing or relying on them.
- **Print price:** $10.00 for each printed spot, the decoration profile's price less the blank on 2027-01-01. Same on the polo, quarter zip and cap, at 1 to 144 polos, and for a 12 in back on the quarter zip. Screen print needs 24 pieces or more and isn't priced here.
- **Request:** a Shopify contact message to the store email, which can't carry files. Nothing is added to the cart.
- **Logo upload** (theme setting, on since Wagner's side went live on 2027-01-01): the browser asks Wagner (`/apps/wagner/artwork`) for a signed link, sends the file straight to private storage, and the message carries a link only staff can open. A failed upload never blocks the request. Off, the form asks for a link. Setup and limits: Wagner's `docs/ARTWORK_UPLOAD.md`.
