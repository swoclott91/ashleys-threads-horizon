# Theme facts - store targeting, sync order and palette traps

## Store and themes

- Store: `ashleys-threads-3.myshopify.com`. Theme IDs and CLI environments live only in [`shopify.theme.toml`](../shopify.theme.toml).
- Always pass an environment: `shopify theme <command> -e <env>`. Never run a bare `shopify theme push`.
- Which environment is which (theme names as Shopify lists them, checked 2026-12-09):

| Environment | Theme | Role |
|---|---|---|
| `-e ashleys-dev` | `ashleys-threads-horizon/dev` (synced to git `dev`) | **live** (published 2026-12-09) |
| `-e ashleys-main` | `ashleys-threads-horizon/main` (synced to git `main`) | unpublished; don't edit or publish before launch |
| `-e ashleys-staging` | `ashleys-threads-horizon/staging` | unpublished; used after launch |
| `-e ashleys` | `ashleys-threads-horizon/dev-v4-upgrade` | unpublished, old upgrade theme. Not the live theme, despite the name |

- Pre-launch: the `dev` theme is live and theme changes merge to `dev` only. Nothing goes to `main` until the owner merges `dev` into `main` and publishes it at launch. Release phases: [theme-release](../pipelines/theme-release/CONTEXT.md).

## Shopify GitHub sync upload order

Shopify's GitHub sync can validate a file before its dependencies have uploaded. Typical failures: a template before its section, a section before its block, a parent block's preset before the child block's new setting. Push in this order to the theme you mean (here the live dev theme; config first, because block schemas read `settings.color_palette`):

```bash
shopify theme push -e ashleys-dev --only "config/*"
shopify theme push -e ashleys-dev --only "blocks/*"
shopify theme push -e ashleys-dev --only "sections/*" --only "snippets/*" --only "layout/*"
shopify theme push -e ashleys-dev --only "templates/*" --only "assets/*" --only "locales/*"
shopify theme push -e ashleys-dev
```

Or commit in the same order: blocks, then sections, then template and group JSON.

## Verify the live theme after a merge

Shopify's GitHub sync has skipped files before, so after every merge to `dev`, confirm the live theme matches git:

1. List the files the merge changed: `git diff --name-only <before>..<merge> -- assets blocks config layout locales sections snippets templates`.
2. Read Shopify's own file records for the live theme, not a cached copy: Admin GraphQL `theme(id: "gid://shopify/OnlineStoreTheme/<live id>") { files(filenames: [...], first: 100) { nodes { filename checksumMd5 size updatedAt } } }`. Compare each `checksumMd5` with `git show <merge>:<file> | md5sum`. (Checked 2026-12-09: the two match byte for byte on an unchanged file.) A missing file or a different checksum is a gap. The theme-reading tools (`theme_bash` and similar) have returned stale cached copies before, so don't rely on them alone.
3. Expect differences only where the owner edits in the theme editor (`config/settings_data.json`, template and section-group JSON). Shopify commits those back to `dev` as "Update from Shopify"; pull them before comparing.
4. Fix a gap by pushing only that file: `shopify theme push -e ashleys-dev --only <file> --nodelete`, then check its checksum again. Record what was compared and fixed in the run's `promote.md`.

## Palette traps

- `color_palette.foreground` is gold `#bb987c`. Page text and `--color-border` are `#2c2c2c`. Anything that inherits `--color-foreground` renders gold.
- Brand green `#243e34` is `color5`.
- Horizon v4 removed `color_scheme` settings. Never add `"type": "color_scheme"` to any schema: theme upload fails and the editor 404s.

## Folders that are not theme code

- `.shopify-verify/` is a private local folder for exports, evidence and test dependencies. It is git-ignored; nothing in it is committed.
- `_archive/` holds old snapshots. Nothing there is deployed or read by agents.

## Dev theme missing JSON templates

If **Online Store → Themes → … → Edit code** on a development theme shows no `templates/product.json` (or other JSON templates) but the theme's Git branch contains them, the store copy is stale or was created from an incomplete source. **Fix:** From this repo root, push the full theme (or at least `templates/`) to that theme, for example with Shopify CLI: `shopify theme push` and select the dev theme, or `shopify theme push --only templates/product.json templates/product.access-threads.json` to upload the product templates only. Avoid habitually using `--only` for unrelated paths, which can leave the remote theme missing folders that exist in Git. If the theme is connected to GitHub in Admin, confirm the connected branch is the one that includes `templates/` and trigger a sync or reconnect.
