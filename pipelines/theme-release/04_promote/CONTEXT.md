# 04_promote - get it to the live theme

One job: move an approved change to the live theme, and confirm every file arrived.

## Inputs
- Working (this run): `../03_preview/output/preview.md` (first line `approved`)
- Reference (every run): `../CONTEXT.md` (which phase we are in)
- Reference (every run): `../../../_shared/theme-facts.md#verify-the-live-theme-after-a-merge`

Do NOT load: anything else.

## Process
1. Stop unless the owner has said to promote this change. Approval of the preview is not approval to promote.
2. Pre-launch: merge the PR into `dev`. That is the release: the dev theme is live. Open no PR to `main`, push nothing to `main`, and don't edit or publish the main theme.
3. Public (after launch): merge `staging` into `main` by reviewed PR. Nothing reaches `main` except from `staging`.
4. Verify the live theme against git, file by file, using Shopify's file records ([how](../../../_shared/theme-facts.md#verify-the-live-theme-after-a-merge)). If the sync skipped or mangled a file, push just that file from the merged `dev` commit (`shopify theme push -e ashleys-dev --only <file> --nodelete`), then check again. The owner's standing pre-launch rule covers these gap fixes; anything beyond the merged files needs a new go-ahead.

## Outputs
- `promote.md` -> `output/`: what was merged, when, the files compared, any file fixed

## Check
Every file the merge changed matches git on the live theme. Any sync error or mismatch that can't be fixed stops here and is reported.
