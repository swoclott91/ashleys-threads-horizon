# Build - quick filters wave 2

Spec: [spec.md](../../../01_spec/output/quick-filters-wave-2/spec.md) (approved 2026-12-21).

- Branch: `claude/quick-filters-wave-2`, cut from `dev` at 2e39207.
- Theme files changed:
  - `sections/at-quick-filters.liquid`: new settings and the drawer sync script.
  - `templates/collection.json`: the Men's note on two departments, and three new departments.
- Docs: the [quick-filters](../../../../../map/objects/quick-filters.md) card is updated. No core file changes.

## Tests (2026-12-21)

- `shopify theme check` on the section and icon snippet: no offenses.
- Repo tests: unchanged from the first quick filters build. 70 of 78 pass, and the 8 failures need Playwright or the local breadcrumb test harness, which aren't installed here. None cover this section.
- Preview theme `193261273363`, desktop and phone:
  - the Men's note shows on T-Shirts and Sweatshirts, and not on Polos
  - Polos, Tank Tops and Sweaters & Cardigans rows are as specified
  - Shirts shows no quick filters
  - drawer sync works both ways (category kept, Women chip follows the drawer)

## Data this depends on (Linnaeus, 2026-12-21)

Every tee and polo now has a sleeve value: Short Sleeve Polos 470 → 643, Long Sleeve Polos 55 → 56 (counted 56 by listing). 13 tees got a crew neckline; 12 stay blank with no source.
