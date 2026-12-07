# 01_spec - write down the change

One job: agree what changes, and how we will know it works, before code is written.

## Inputs
- Working (this run): the request, saved as `output/request.md`
- Reference (every run): `../../../map/CONTEXT.md` (find the feature card)

Do NOT load: the standards folders, unrelated cards.

## Process
1. If `output/request.md` is missing or empty, stop and say so.
2. Name the feature card and the files expected to change. Check `../../../map/effects.md` for Horizon core files the change would touch.
3. Write what "works" means: the pages, states and devices to check.

## Outputs
- `spec.md` -> `output/`

## Check
The owner writes `approved` as the first line of `spec.md`. A one-line fix may skip this stage if the owner asked for it directly.
