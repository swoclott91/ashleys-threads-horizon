# horizon-upgrade - merge a new Shopify Horizon release

Upstream is `https://github.com/Shopify/horizon.git`, set up as the `upstream` remote. Last run: 4.1.1 to 4.1.5 (2026-09).

| Stage | Job | Check |
|---|---|---|
| [01_prepare](01_prepare/CONTEXT.md) | fetch upstream, back up | backup branch exists |
| [02_merge](02_merge/CONTEXT.md) | merge and resolve conflicts | no conflict markers; every `AT CUSTOM` marker survives |
| [03_migrate-settings](03_migrate-settings/CONTEXT.md) | settings and schema migrations | no `color_scheme` settings left |
| [04_verify-and-push](04_verify-and-push/CONTEXT.md) | test, preview, hand over | owner approves the preview |

Factory: [map/effects.md](../../map/effects.md), [references/](references/), [theme facts](../../_shared/theme-facts.md).
Product: each stage's `output/` notes. Fold anything learned into `references/` before the run ends, as a new dated notes file.
