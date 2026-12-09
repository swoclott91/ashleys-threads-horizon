# Ashley's Threads Horizon theme

The storefront theme for Ashley's Threads (`ashleys-threads-3.myshopify.com`): a fork of Shopify Horizon with Ashley's Threads (`at-`) customizations. What leaves it: theme code that Shopify's GitHub sync deploys. Pre-launch (since 2026-12-09) the `dev` theme is the live theme: theme changes merge to `dev` only, and nothing goes to `main` until launch ([theme-release](pipelines/theme-release/CONTEXT.md)).

Business strategy, brand, store facts and the bundle and collection page pipelines live in the private ICM workspace, [swoclott91/ashleys-threads-icm](https://github.com/swoclott91/ashleys-threads-icm). This repo holds only what the theme needs.

## Where things live

| Path | What it holds |
|---|---|
| `assets/ blocks/ config/ layout/ locales/ sections/ snippets/ templates/` | theme code (deployed) |
| `_shared/` | rules for every change ([router](_shared/CONTEXT.md)) |
| `_templates/` | starter block, section and snippet |
| `map/` | one card per AT feature, plus the Horizon files each one changes ([effects](map/effects.md)) |
| `pipelines/` | repeatable theme work: [theme release](pipelines/theme-release/CONTEXT.md), [Horizon upgrade](pipelines/horizon-upgrade/CONTEXT.md) |
| `docs/` | feature specs and the data behind theme features ([catalog](docs/CONTEXT.md)) |
| `scripts/` | Node tests and data builders (`node scripts/<name>.cjs`) |
| `shopify.theme.toml` | the only home for theme IDs and CLI environments |
| `_archive/` | old snapshots; never deployed, never read for a task |

## Route by task

| If | Read | Then |
|---|---|---|
| any theme change | [theme-release/01_spec](pipelines/theme-release/01_spec/CONTEXT.md) | each stage's check |
| changing markup or an interactive component | [accessibility/](_shared/accessibility/CONTEXT.md) | the matching component rule |
| changing an existing AT feature (bulk grid, discount bar, AT menu, buy buttons, size guide, variant gallery) | its card in [map/](map/CONTEXT.md), then [effects](map/effects.md) | run the feature's `scripts/test-*.cjs` |
| bundle or Pro pages | `docs/bundle-pdp.md`, `docs/curated-sets.md`, `docs/pro-membership-pdp.md` | preview on a review theme |
| pushing to a theme, or touching colours | [theme facts](_shared/theme-facts.md) | always `-e ashleys*` |
| merging a new Horizon release | [horizon-upgrade/01_prepare](pipelines/horizon-upgrade/01_prepare/CONTEXT.md) | each stage's check |
| committing | [commit messages](_shared/commit-messages.md) | |

## The rules

- Load the router, then only the rule files the task needs. Nothing is always-on.
- Never push to a theme without an `-e ashleys*` environment. `-e ashleys-dev` is the live theme; `-e ashleys` is not. Live changes need the owner's approval.
- Pre-launch: no PRs or pushes to `main`, and don't edit or publish the main theme. After each merge to `dev`, check the live theme's files match git ([theme facts](_shared/theme-facts.md#verify-the-live-theme-after-a-merge)).
- Edit theme code at the repo root only. Nothing under `_archive/` deploys.
- One home per fact: link, don't copy.
