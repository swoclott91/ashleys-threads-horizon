# 03_migrate-settings - settings and schema migrations

One job: apply the settings migrations the new release needs.

## Inputs
- Working (this run): `../02_merge/output/merge-notes.md`
- Reference (when crossing v4.0.0 or a palette change): `../references/v4-palette.md`
- Reference (every run): `../../../_shared/theme-facts.md` (palette traps)

Do NOT load: feature cards, unrelated references.

## Process
1. Keep merchant values in `config/settings_data.json`. Never accept upstream default radii or colours.
2. When crossing Horizon v4.0.0: run `python scripts/migrate-v4-color-schemes.py` and follow `v4-palette.md`.
3. Note each settings change.

## Outputs
- `settings-notes.md` -> `output/`

## Check
`grep -rn '"type": "color_scheme"' blocks sections config` finds nothing.
