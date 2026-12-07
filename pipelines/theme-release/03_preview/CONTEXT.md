# 03_preview - see it on a real theme

One job: put the change on a theme the owner can look at.

## Inputs
- Working (this run): `../02_build/output/build.md`, `../01_spec/output/spec.md`
- Reference (every run): `../../../_shared/theme-facts.md` (environments, upload order)
- Reference (every run): `../CONTEXT.md` (which phase we are in)

Do NOT load: the standards folders, feature cards.

## Process
1. Pre-launch: after the PR merges into `dev`, Shopify's sync updates the dev theme; or push the branch with `-e ashleys-dev`.
2. Public: merge `dev` into `staging`; Shopify's sync updates the staging theme.
3. Never run a push without an `-e ashleys*` environment. Follow the upload order.
4. Walk the checks from the spec, desktop and mobile, and record the preview link.

## Outputs
- `preview.md` -> `output/`: theme, link, what was checked, anything wrong

## Check
The owner looks at the preview and writes `approved` as the first line of `preview.md`.
