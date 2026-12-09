# Preview - streamline the Men's department collection pages

**Theme:** "Weekendwear streamline preview 2026-12-09" (`192822673683`), reused from "Consumer storefront preview 2026-12-09" (that change is released) because the store is at the 20-theme limit. It carries the dev-only Curated Sets card files (PRs 59 and 60) plus this branch's files; each uploaded file's MD5 matches git.

**Links** (store password needed):
- https://ashleys-threads-3.myshopify.com/collections/mens-weekendwear?preview_theme_id=192822673683
- https://ashleys-threads-3.myshopify.com/collections/mens-workwear?preview_theme_id=192822673683

Screenshots (1440 and 390): project files `weekendwear-review-2026-12-09/`.

| Check | Result |
|---|---|
| Set card first | Off-Duty Edit (From $200.00) and Workhorse Edit ($279.00) lead the grid on desktop and phone, serif name, "Shop the set" |
| Dead space | First product row starts right under the quick filters; the accordion and set section are gone |
| Quick filter | Weekendwear "Tees" shows 3 tees and no set card |

## Anything wrong
- The live theme (`ashleys-threads-horizon/main`) does not contain either department template, although git `main` does: Shopify's GitHub sync has not updated the live or dev themes since early December. Both department pages render the default collection layout live.
