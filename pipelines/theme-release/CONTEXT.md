# theme-release - take a theme change from idea to the live theme

**Current phase: pre-launch.** The store is password-protected, so nobody outside sees the live theme. Set by the owner on 2026-12-07. Change this line when the password comes off.

| Phase | Where work happens | Where it is previewed | How it reaches production |
|---|---|---|---|
| Pre-launch (now) | `dev`, or a branch from it | the dev theme (`-e ashleys-dev`), or the live theme directly | merge to `main` when the owner says; Shopify's GitHub sync deploys it |
| Public | `dev`, or a branch from it | `staging` branch, staging theme (`-e ashleys-staging`) | from `staging` to `main` only, with the owner's approval |

Git `main` syncs to the live theme (confirmed by its "Update from Shopify" commits). `dev` and `staging` match the dev and staging themes by environment name; confirm each is connected to GitHub sync before relying on it. Theme IDs live in `shopify.theme.toml`.

| Stage | Job | Check |
|---|---|---|
| [01_spec](01_spec/CONTEXT.md) | what changes and how we'll know it works | owner approves the spec |
| [02_build](02_build/CONTEXT.md) | make the change on a branch from `dev` | tests pass, PR into `dev` |
| [03_preview](03_preview/CONTEXT.md) | see it on a real theme | owner checks the preview |
| [04_promote](04_promote/CONTEXT.md) | get it to production | owner approves; live read-back matches |

Factory: [customizations](../../_shared/customizations.md), [theme facts](../../_shared/theme-facts.md), [map](../../map/CONTEXT.md).

Open idea (not decided): bring `dev` and `main` back into line so previews are simpler while the store is still password-protected. Confirm with the owner before merging or pushing anything to `main`.
