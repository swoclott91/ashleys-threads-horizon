# Spec - bulk order page for signed-out guests

Pending owner approval (the owner reviews this with the preview). [Request](request.md).

## What changes

Signed-out guests on `/pages/bulk-order` see, under the page title, one intro line and three steps instead of "Sign in to order your usual styles":

1. **Join free or sign in.** Green card like the homepage "The maker's advantage" card (dashed inner line, monogram) holding the same Shopify Forms "Become a member" form (form 1288344, same colors), with the reserved, bottom-anchored form height from the homepage card. "Already a Member? Sign in" returns to this page.
2. **Heart the colors you use.** An example product with four colors, two hearted, and a "Browse blanks" link.
3. **Build one order from all of them.** Three example rows tagged Past purchase / Favorite, as the signed-in page shows them.

Signed-in customers, the empty state and the theme editor preview are unchanged. Desktop uses the homepage bento's 40/30/30 columns; phones stack the steps.

## Files

- `sections/at-multi-style-bulk-order.liquid`: guest state renders the new snippet and a static `join` block (`at-join-card`); new "Signed-out guests" settings for every string and the example products.
- `snippets/at-bulk-order-guest.liquid` (new), `assets/at-bulk-order-guest.css` (new).
- `templates/page.bulk-order.json`: the `join` block with the Forms app block, example products, step 2 link.
- Feature card: none yet for the bulk order page (`map/objects/buy-buttons-and-bulk-grid.md` covers the PDP grid). No Horizon core file changes, so `map/effects.md` is unaffected.

## Works when

- Signed out, desktop 1440 and phone 390: three steps in order, one `h1`, steps are `h2`, form shows in step 1 without the card jumping as it loads.
- Example pictures are `aria-hidden` and not focusable; the only controls are the form, Browse blanks, and Sign in.
- Signed in: the page is unchanged.
