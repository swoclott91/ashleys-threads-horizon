# Ashley's Threads Horizon theme

The storefront theme for Ashley's Threads (`ashleys-threads-3.myshopify.com`): a fork of Shopify Horizon with Ashley's Threads (`at-`) customizations. What leaves it: theme code that Shopify's GitHub sync deploys. `main` is the live theme; theme work happens on `dev`.

Business strategy, brand, store facts and the bundle and collection page pipelines live in the private ICM workspace, [swoclott91/ashleys-threads-icm](https://github.com/swoclott91/ashleys-threads-icm). This repo holds only what the theme needs.

## Where things live

| Path | What it holds |
|---|---|
| `assets/ blocks/ config/ layout/ locales/ sections/ snippets/ templates/` | theme code (deployed) |
| `_shared/` | rules for every change ([router](_shared/CONTEXT.md)) |
| `_templates/` | starter block, section and snippet |
| `.cursor/rules/access-threads.md` | feature internals and the Horizon upgrade procedure, until they move to a feature map |
| `docs/` | feature specs and dated run records |
| `scripts/` | Node tests and data builders (`node scripts/<name>.cjs`) |
| `shopify.theme.toml` | the only home for theme IDs and CLI environments |
| `_archive/` | old snapshots; never deployed, never read for a task |

## Route by task

| If | Read | Then |
|---|---|---|
| any theme change | [customizations](_shared/customizations.md), then the file-type rules in [shopify/](_shared/shopify/CONTEXT.md) | build on `dev` or a branch from it |
| changing markup or an interactive component | [accessibility/](_shared/accessibility/CONTEXT.md) | the matching component rule |
| changing an existing AT feature (bulk grid, discount bar, AT menu, buy buttons, size guide, cart drawer) | its section in `.cursor/rules/access-threads.md` | run the feature's `scripts/test-*.cjs` |
| bundle or Pro pages | `docs/bundle-pdp.md`, `docs/curated-sets.md`, `docs/pro-membership-pdp.md` | preview on the dev theme |
| pushing to a theme, or touching colours | [theme facts](_shared/theme-facts.md) | always `-e ashleys*` |
| merging a new Horizon release | "Upstream Update Process" in `.cursor/rules/access-threads.md` | Theme Check, then a preview push |
| committing | [commit messages](_shared/commit-messages.md) | |

## The rules

- Load the router, then only the rule files the task needs. Nothing is always-on.
- Never push to a theme without an `-e ashleys*` environment. Live changes need the owner's approval.
- Edit theme code at the repo root only. Nothing under `_archive/` deploys.
- One home per fact: link, don't copy.
