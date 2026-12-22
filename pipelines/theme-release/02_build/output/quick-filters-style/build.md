# Build - quick filters styled as part of the theme

Spec: [spec.md](../../../01_spec/output/quick-filters-style/spec.md), approved 2026-12-21. Branch `claude/quick-filters-style`, from `dev` at 3c6319a.

## Changed

- `sections/at-quick-filters.liquid`: only the `{% stylesheet %}`. The markup, settings, schema and script are unchanged.
  - **Chips:** tan card fill (`rgb(245 228 212)`) and soft brown border, 6px corners, 36px tall, 14px text. Selected chips use the green tint (the accent at 9%, via `color-mix`), a green border and green text.
  - **Tiles:** no box. A hairline under the row, a soft brown underline on hover, and a green underline with a green icon and label when selected. The × badge sits on the icon's corner.
  - **Spacing:** the section's top padding goes from 16px to 8px, and the gaps from 14px to 10px between rows and from 8–10px to 4–6px within rows.
  - **Desktop indent:** `body:has(.facets-block-wrapper--vertical) .at-qf__inner { margin-inline-start: 25% }` from 750px.
- `map/objects/quick-filters.md`: a **Look** entry and the spec link.

## Checked on the preview theme 193261273363

1. **Phone, Short Sleeve T-Shirts with Women's:** the chips are tan with 6px corners, and Women's shows the tint and ×. The tiles have no boxes, and Short Sleeve shows a green underline, a green icon and the ×. The Filter bar sits directly under the strip.
2. **Desktop 1280, T-Shirts:** chips, strip and product grid all start at x=337.
3. **Port Authority with Hats selected, desktop:** the strip starts at x=337, the same as the grid. Hats is underlined in the accent green `rgb(36 62 52)`.
4. **Departments:** tile counts are as before. Sweatshirts & Hoodies 5, Hats 7, Polos 3, Tank Tops 3, Sweaters & Cardigans 2, Outerwear 7, Bags 6, Activewear 10. Port Authority 9.
5. **Keyboard:** tabbing to a tile shows a solid green outline (`:focus-visible`).
6. **Behaviour:** links, × and drawer sync are untouched, since no markup or script changed. No console errors.
7. **Theme Check:** 13 files, no offenses.
