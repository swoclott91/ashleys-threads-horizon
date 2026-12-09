# Promote - consumer storefront

[Preview](../../../03_preview/output/consumer-storefront/preview.md) (approved). Owner approved the release on 2026-12-09 ("Release it"). Pre-launch: the store stays password-protected.

## What was merged

- PR #51 into `main` (merge `b32fb56`, 2026-12-09 03:36 UTC): the three commits of PR #50, cherry-picked onto `main`. The other unreleased work on `dev` (PR #49, bundle colour photos) was left out and needs its own release decision.
- Page `curated-sets` made visible (gid://shopify/Page/209203659027).

## Read-back

- Live theme `187518812435`: `assets/at-curated-sets.css`, `templates/index.json`, `templates/page.curated-sets.json` and both collection templates match `main` by MD5. Sync updated them at 03:36 UTC with no errors.
- Render: the screenshot tool showed a stale copy of the live theme, so a fresh copy ("Live read-back 2026-12-09 (safe to delete)", `192827392275`) was made from it. `/pages/curated-sets` renders the landing template there, matching the preview.
