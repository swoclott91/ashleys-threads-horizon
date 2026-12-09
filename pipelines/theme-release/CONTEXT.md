# theme-release - take a theme change from idea to the live theme

**Current phase: pre-launch, dev is live.** The store is password-protected and the owner is the only developer. On 2026-12-09 the owner published the `dev` theme (`ashleys-threads-horizon/dev`, `-e ashleys-dev`) as the store's live theme. Change this line, and the pre-launch rows below, at launch.

| Phase | Where work happens | Where it is previewed | How it reaches the live theme |
|---|---|---|---|
| Pre-launch (now) | a branch from `dev` | a review theme (a duplicate of the live dev theme plus the branch's files), see [03_preview](03_preview/CONTEXT.md) | PR merged into `dev` with the owner's approval; Shopify's GitHub sync deploys it; then [verify the live files](../../_shared/theme-facts.md#verify-the-live-theme-after-a-merge) |
| Public (after launch) | a branch from `dev` | `staging` branch, staging theme (`-e ashleys-staging`) | from `staging` to `main` only, by reviewed PR with the owner's approval |

Pre-launch rules, set by the owner 2026-12-09:

- Merge theme changes to `dev` only. Open no release PRs to `main`, push nothing to `main`, and don't edit or publish the main theme (`ashleys-threads-horizon/main`, `-e ashleys-main`).
- After every merge to `dev`, check that the live theme's files match git. Shopify's GitHub sync has skipped files before.
- At launch the owner merges `dev` into `main` and publishes the main theme. PR-based releases to `main` (the Public row) start then, and this section is replaced.
- This applies to the Shopify theme only. Wagner and Render keep their own release rules.

Git `main`, `dev` and `staging` each sync to their own theme through Shopify's GitHub integration (confirmed by the owner 2026-12-07). Theme IDs and CLI environments live in `shopify.theme.toml`; [theme facts](../../_shared/theme-facts.md#store-and-themes) says which one is live.

| Stage | Job | Check |
|---|---|---|
| [01_spec](01_spec/CONTEXT.md) | what changes and how we'll know it works | owner approves the spec |
| [02_build](02_build/CONTEXT.md) | make the change on a branch from `dev` | tests pass, PR into `dev` |
| [03_preview](03_preview/CONTEXT.md) | see it on a real theme | owner checks the preview |
| [04_promote](04_promote/CONTEXT.md) | get it to the live theme | owner approves; live files match git |

Factory: [customizations](../../_shared/customizations.md), [theme facts](../../_shared/theme-facts.md), [map](../../map/CONTEXT.md).
