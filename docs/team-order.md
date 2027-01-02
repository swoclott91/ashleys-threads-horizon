# Team order page

One page where a coach or team admin picks the team color once, types how many of each size, and adds it all at once. Pieces are normal products at normal prices; nothing is required.

- **Section:** `sections/at-team-order.liquid`, one block per piece. Needs products whose options are exactly `Color`, then `Size`; others are skipped. `fixed_color` blank means the team color. `backup_color` stands in, and is named in the row, when the product isn't made in the team color (the cap has no True Red). A product with one size gets one box; copying sizes skips it and a roster fills it with the number of players.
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
