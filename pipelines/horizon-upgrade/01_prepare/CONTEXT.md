# 01_prepare - fetch upstream and back up

One job: know exactly which release is coming in, and be able to undo the merge.

## Inputs
- Reference (every run): `../CONTEXT.md`

Do NOT load: the map, the references, theme code.

## Process
1. `git fetch upstream --tags`
2. `git log upstream/main --oneline -5` and note the target version.
3. Sync local `main` with `origin/main` (`git pull`).
4. `git branch dev-backup-pre-vX.Y.Z`

## Outputs
- `prepare.md` -> `output/`: current version, target version, backup branch name

## Check
`git rev-parse dev-backup-pre-vX.Y.Z` succeeds.
