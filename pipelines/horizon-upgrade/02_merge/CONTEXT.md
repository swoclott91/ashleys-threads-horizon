# 02_merge - merge upstream and resolve conflicts

One job: bring in upstream without losing any Ashley's Threads change.

## Inputs
- Working (this run): `../01_prepare/output/prepare.md`
- Reference (every run): `../../../map/effects.md`
- Reference (every run): `../references/v4.1.5-merge-notes.md` (how each conflict was settled last time)
- Reference (per conflict): the feature card that the effects table names for that file

Do NOT load: the accessibility or Shopify standards, unrelated feature cards.

## Process
1. `git merge upstream/main --no-commit`
2. Restore the agent files if upstream deleted or changed them: `git checkout HEAD -- AGENTS.md CLAUDE.md _shared/ _templates/ _archive/ _tools/ map/ pipelines/ .cursor/rules/`
3. Resolve each conflict in an AT-changed file: keep both the upstream change and the AT change. Follow the previous notes where they apply.
4. Note every conflict and how it was resolved.

## Outputs
- `merge-notes.md` -> `output/`: file, conflict, resolution

## Check
`git diff --check` and `grep -rn '^<<<<<<<'` find nothing, and `grep -rn 'AT CUSTOM:'` lists every file in `map/effects.md`.
