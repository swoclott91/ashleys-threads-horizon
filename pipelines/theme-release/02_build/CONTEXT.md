# 02_build - make the change

One job: implement the spec on a branch from `dev`.

## Inputs
- Working (this run): `../01_spec/output/spec.md`
- Reference (every run): `../../../_shared/customizations.md`
- Reference (by file type): `../../../_shared/shopify/CONTEXT.md`, `../../../_shared/accessibility/CONTEXT.md`
- Reference (per feature): the card the spec names

Do NOT load: unrelated feature cards, the whole `_shared/` folder.

## Process
1. Branch from `dev`. Follow the `at-` naming and `AT CUSTOM` markers.
2. Run the feature's `node scripts/test-*.cjs` and `shopify theme check` if available.
3. Update the feature card if behaviour changed, and `map/effects.md` if a core file gained a marker.
4. Commit in Conventional Commits format and open a PR into `dev`.

## Outputs
- the PR link and test results in `build.md` -> `output/`

## Check
Tests pass and the PR is open into `dev`.
