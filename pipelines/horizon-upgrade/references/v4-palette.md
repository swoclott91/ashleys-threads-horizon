# Horizon v4 colour palette - migrating across v4.0.0

Upstream removed global `color_schemes` in favor of `settings.color_palette` (5 slots) plus `palette_*` overrides and per-section `background_color` / `text_color` pickers.

- **AT discount bar:** inherits parent surface colors (drawer / cart / product). Do not reintroduce a fixed `color-custom-at-discount-progress` / `contrast-override` palette or `at_discount_progress_color_scheme`.
- **Cart drawer:** lives in `snippets/cart-drawer.liquid` + `sections/cart-drawer-section.liquid`; header trigger is only a button in `snippets/header-actions.liquid`.
- **Product badges:** `snippets/product-card-badge.liquid` uses `color-custom-badge-sale` / `color-custom-badge-sold-out` (not scheme IDs).
- **No `color_scheme` settings:** Horizon v4 removed the global color scheme system. Do not leave `"type": "color_scheme"` in `config/settings_schema.json` or any block/section schema — Shopify will fail theme upload and the editor will 404. Use `background_color` / `text_color` + `contrast-override` (see `blocks/_header-menu.liquid`) or global classes `color-custom-popover` / `color-custom-drawer`.
- **Template JSON cleanup:** Remove stale `color_scheme`, `inherit_color_scheme`, and `home_color_scheme` keys from all `templates/*.json` and `sections/*-group.json`. Script: `scripts/migrate-v4-color-schemes.py`.
- **AT menu block:** `blocks/_at-menu.liquid` mirrors `_header-menu.liquid` color pickers; mobile drawer uses `color-custom-drawer`.
- **GitHub theme sync upload order:** see `_shared/theme-facts.md`.
- **Mixed v3/v4 on live theme:** GitHub sync can leave **v4 config** (`color_palette` in `settings_data` / `settings_schema`) while **some block files stay on v3** (still declare `"type": "color_scheme"`). Shopify then shows *"color schemes must be defined in settings_data and settings_schema"* and the theme editor 404s. Known stale files on Ashley's main (2026-06): `blocks/email-signup.liquid`, `blocks/_search-input.liquid`. Fix: push v4 blocks via CLI (`shopify theme push -e ashleys-main --only "blocks/*" --allow-live`) or re-sync blocks after config.

- **CLI store targeting:** theme IDs and environments live only in `shopify.theme.toml`; see `_shared/theme-facts.md`.

- **Horizon v4 theme events (breaking):** Upstream removed `CartAddEvent`, `CartUpdateEvent`, `VariantUpdateEvent`, and `ThemeEvents.cartUpdate` / `variantUpdate` / `discountUpdate` from `assets/events.js`. Cart/product listeners must use `@shopify/events` (`CartLinesUpdateEvent`, `ProductSelectEvent`, `StandardEvents.cartLinesUpdate`, etc. — see `product-form.js` / `cart-icon.js`). AT scripts that still imported the old names (`at-bulk-grid.js`, `at-discount-progress.js`, `wagner-fe.js`) **failed to load as ES modules**, so the bulk modal opened (Liquid + `dialog.js`) but the grid never rendered. After fixing imports, bump the `?v=` cache-buster on `at-bulk-grid.js` script tags.
