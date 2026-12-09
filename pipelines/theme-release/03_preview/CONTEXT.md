# 03_preview - see it on a real theme

One job: put the change on a theme the owner can look at, without changing the live theme.

## Inputs
- Working (this run): `../02_build/output/build.md`, `../01_spec/output/spec.md`
- Reference (every run): `../../../_shared/theme-facts.md` (environments, upload order)
- Reference (every run): `../CONTEXT.md` (which phase we are in)

Do NOT load: the standards folders, feature cards.

## Process
1. Pre-launch: the dev theme is live, so merging into `dev` publishes the change. Preview before the merge on a review theme: duplicate the live dev theme, push only the branch's changed files to the duplicate, and check each file against git (see [owner review](https://github.com/swoclott91/ashleys-threads-icm/blob/main/_shared/owner-review.md#which-theme-to-preview)). Never push a branch to `-e ashleys-dev`; that is the live theme.
2. Public: merge `dev` into `staging`; Shopify's sync updates the staging theme (`-e ashleys-staging`).
3. Never run a push without an `-e ashleys*` environment, and check which theme it targets in `shopify.theme.toml` first. Follow the upload order.
4. Walk the checks from the spec, desktop and mobile, and record the preview link.

## Outputs
- `preview.md` -> `output/`: theme, link, what was checked, anything wrong

## Check
The owner looks at the preview and writes `approved` as the first line of `preview.md`.
