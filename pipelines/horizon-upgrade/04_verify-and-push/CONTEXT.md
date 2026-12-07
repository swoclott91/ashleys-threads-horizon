# 04_verify-and-push - test, preview and hand over

One job: prove the merged theme works before it reaches `dev`.

## Inputs
- Working (this run): `../02_merge/output/merge-notes.md`, `../03_migrate-settings/output/settings-notes.md`
- Reference (every run): `../../../_shared/theme-facts.md` (upload order, environments)

Do NOT load: feature cards unless a test fails in that feature.

## Process
1. Run `shopify theme check` and every `node scripts/test-*.cjs`.
2. Push to an unpublished preview theme in the upload order from `theme-facts.md`. Never push to the live theme.
3. Check the PDP (buy buttons, bulk grid, discount bar, size guide), cart drawer, header menu and footer on desktop and mobile.
4. Commit `feat: merge upstream Horizon vX.Y.Z` and open a PR into `dev`. Add anything learned as `../references/vX.Y.Z-merge-notes.md`.

## Outputs
- `verify.md` -> `output/`: test results, preview theme ID, what was checked

## Check
The owner reviews the preview theme and approves the PR.
