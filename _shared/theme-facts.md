# Theme facts - store targeting, sync order and palette traps

## Store and themes

- Store: `ashleys-threads-3.myshopify.com`. Theme IDs and CLI environments live only in [`shopify.theme.toml`](../shopify.theme.toml).
- Always pass an environment: `shopify theme <command> -e ashleys` (or `-e ashleys-main`, `-e ashleys-dev`, `-e ashleys-staging`). Never run a bare `shopify theme push`.
- Git `main` syncs to the live theme. Theme work happens on `dev`. Bundle features (`product.bundles` and its sections) are on `dev` only.

## Shopify GitHub sync upload order

Shopify's GitHub sync can validate a file before its dependencies have uploaded. Typical failures: a template before its section, a section before its block, a parent block's preset before the child block's new setting. Push in this order (config first, because block schemas read `settings.color_palette`):

```bash
shopify theme push -e ashleys --only "config/*"
shopify theme push -e ashleys --only "blocks/*"
shopify theme push -e ashleys --only "sections/*" --only "snippets/*" --only "layout/*"
shopify theme push -e ashleys --only "templates/*" --only "assets/*" --only "locales/*"
shopify theme push -e ashleys
```

Or commit in the same order: blocks, then sections, then template and group JSON.

## Palette traps

- `color_palette.foreground` is gold `#bb987c`. Page text and `--color-border` are `#2c2c2c`. Anything that inherits `--color-foreground` renders gold.
- Brand green `#243e34` is `color5`.
- Horizon v4 removed `color_scheme` settings. Never add `"type": "color_scheme"` to any schema: theme upload fails and the editor 404s.

## Folders that are not theme code

- `.shopify-verify/` is a private local folder for exports, evidence and test dependencies. It is git-ignored; nothing in it is committed.
- `_archive/` holds old snapshots. Nothing there is deployed or read by agents.
