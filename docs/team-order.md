# Team order page

One page where a coach or team admin picks the team color once, types how many of each size, and adds it all at once. Pieces are normal products at normal prices; nothing is required.

- **Section:** `sections/at-team-order.liquid`, one block per piece. Needs products whose options are exactly `Color`, then `Size`; others are skipped. `fixed_color` blank means the team color.
- **Template:** `templates/page.golf-team.json`. Another sport is another template with other products and colors, no new code.
- **The grid is the order.** The roster panel (`assets/at-team-roster-core.js`) only fills the grid in, replacing what was there, and asks about any size it can't read.
- **Privacy:** names never leave the page. Only variant IDs and quantities are posted. `sessionStorage` keeps the color and numbers for the visit, never the roster.
- **Stock:** sold out or too few blocks the add and names the box. Lines go through `assets/at-bulk-transport.js`.
- **Preview without a page:** add `?view=golf-team` to any page URL.
- **First upload:** a template can reach the theme before its section and be refused; save the template again.
- **Tests:** `node --test scripts/test-at-team-roster.cjs`.
