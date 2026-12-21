# Build - collection quick filters

Spec: [spec.md](../../../01_spec/output/collection-quick-filters/spec.md) (approved 2026-12-21).

- Branch: `claude/collection-quick-filters`, cut from `dev` at 11c15ea. `dev` had not moved on 2026-12-21.
- PR into `dev`: https://github.com/swoclott91/ashleys-threads-horizon/pull/88
- Feature card: [quick-filters](../../../../../map/objects/quick-filters.md). An `effects.md` row was added. No core file gained an `AT CUSTOM` marker.

## Tests (2026-12-21)

- `shopify theme check` on `sections/at-quick-filters.liquid` and `snippets/at-quick-filter-icon.liquid`: no offenses. A full-repo run has about 2,750 offenses that were there before this change.
- `node --test scripts/test-*.cjs`: 70 of 78 pass. `liquidjs` came from a scratch install, because the repo has no `package.json`.
  - The same 8 files fail on untouched `origin/dev`.
  - `test-at-header`, `test-at-menu-mobile` and `test-at-sticky-header` need Playwright.
  - The breadcrumb tests need the local `.shopify-verify/breadcrumbs` harness.
  - None of them cover this change.
- `templates/collection.json` parses, and all 22 department and tile collections use the default template.

## Waiting on

The data fixes approved in the spec are running in other sessions:
- Hooded tees, Rope hats and Cropped tees: the Linnaeus session.
- Baseball snapbacks: the handle-cleanup session.

03_preview: the mockup theme `193261273363` already holds these files. Re-push it after the data fixes land, then the owner reviews.
