# Build - bulk order page for signed-out guests

[Spec](../../../01_spec/output/bulk-order-guest/spec.md). Branch `claude/project-thread-x845wt` from `dev`; PR into `dev` linked from the thread.

## Departures from the spec

- Styles live in `assets/at-bulk-order-guest.css`, not a `{% stylesheet %}` tag, so they load on a preview theme straight away.

## Tests

`node scripts/test-at-multi-style-bulk-order.cjs`, `test-at-multi-style-quantities.cjs`, `test-at-bulk-display.cjs`, `test-at-bulk-transport.cjs`: all pass, same as `dev`. `shopify theme check`: CLI not available here.

## Left as is

`at_bulk_order.guest_heading` and `guest_body` in the locales are no longer rendered. Kept for now; remove them in a cleanup with the other locales.
