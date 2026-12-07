# 04_promote - get it to production

One job: move an approved change to the live theme, and confirm it arrived.

## Inputs
- Working (this run): `../03_preview/output/preview.md` (first line `approved`)
- Reference (every run): `../CONTEXT.md` (which phase we are in)

Do NOT load: anything else.

## Process
1. Stop unless the owner has said to promote this change. Approval of the preview is not approval to promote.
2. Pre-launch: merge to `main` as the owner directs.
3. Public: merge `staging` into `main`. Nothing reaches `main` except from `staging`.
4. Read back the live theme: the changed files arrived, and Shopify's sync reported no errors.

## Outputs
- `promote.md` -> `output/`: what was merged, when, read-back result

## Check
The live read-back matches the preview. Any sync error stops here and is reported.
