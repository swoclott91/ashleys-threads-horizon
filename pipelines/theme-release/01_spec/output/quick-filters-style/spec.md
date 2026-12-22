approved

# Spec - quick filters styled as part of the theme

Request: [request.md](request.md). Approved by the owner 2026-12-21 in the ICM quick-filter thread ("Approve the spec").

To be built on branch `claude/quick-filters-style`, cut from `dev` at 3c6319a. Feature card: [quick-filters](../../../../../map/objects/quick-filters.md). No Horizon core files change. Only the `{% stylesheet %}` in `sections/at-quick-filters.liquid` changes; the markup, settings and behaviour stay as they are.

## Why

The quick filters currently use their own look:
- white boxes and fully round chips
- a solid green chip when selected

That makes them the loudest thing on the page, louder than the products, and they read as a second set of cards above the product cards.

The theme already has a vocabulary for this:
- **Product cards:** 12px corners, a warm tan fill (`rgb(245 228 212)`) and a soft brown border (`rgb(152 123 99 / 0.28)`).
- **Selected or informational pills** (price tiers, active filters): a light green tint (`rgb(34 69 54 / 0.09)`) with a green border.
- **Green:** the theme's primary button colour, `rgb(34 69 54)`.

The icons stay: the line drawings are what make the row quick to read. Only the containers change.

## Change

**Audience chips (B's style):**
- **Unselected:** the product card's tan fill and soft brown border, 6px corners, 36px tall (was 44px), 14px text.
- **Selected:** the green tint with a green border and green text, keeping the ×. It replaces the solid green fill.
- **Hover:** the border darkens to the green.
- **Style chips:** the text style chips, used only by a department without icons (none today), take the same look.

**Style tiles (C, the icon strip):**
- **Unselected:** no box, fill or border. The icon and label sit on the page background.
- **Hover:** a 2px underline in the soft brown.
- **Selected:** a 2px green underline, with the icon and label in green. The green × badge stays on the icon's corner.
- **Divider:** one soft brown hairline under the whole row, so the strip reads as a control bar above the results.
- **Size:** desktop keeps today's sizes (56px icons in 96px-wide tiles). Phones keep 48px icons in 84px-wide tiles, with less padding.
- Brand pages use the same tiles, so they change too.

**Spacing:** less padding above the section. The chips and the strip get slightly tighter gaps.

**Desktop alignment:**
- From 750px wide, on pages with the filter sidebar, the row starts where the product grid starts instead of above the sidebar. The sidebar takes 3 of the page's 12 columns, so that's an indent of 25% of the content width, measured as exact on 2026-12-21.
- It's done in CSS only: `body:has(.facets-block-wrapper--vertical)`.
- Pages without the sidebar, and phones, stay full width.

**Focus and contrast:**
- Keyboard focus keeps a visible 2px green outline on chips and tiles.
- The selected green on the page's cream background, and on the 9% tint, passes WCAG AA for text.

## Works when

On an unpublished preview theme:

1. **Phone width, T-Shirts:**
   - chips in tan with 6px corners
   - Women's selected shows the green tint and ×
   - tiles have no boxes, and Short Sleeve selected shows the green underline, green icon and ×
   - the first product sits about 40px higher than today
2. **Desktop, T-Shirts:** the chips and the strip start in line with the product grid's left edge, not above the sidebar.
3. **Brand page (Port Authority)**, desktop and phone: the category strip looks the same. The selected tile is underlined, and it lines up with the grid.
4. **Every department** shows the new look and no white boxes: Sweatshirts, Hats, Polos, Tank Tops, Sweaters & Cardigans, Outerwear, Bags and Activewear.
5. **Keyboard:** tabbing through chips and tiles shows the focus outline.
6. **Behaviour is unchanged:** tap, clear and drawer sync work as before.
7. **Code checks:** Theme Check is clean on the section, and the live file matches git after the merge.

## Not in this change

- **Icon artwork:** unchanged.
- **Tile order, labels and counts:** unchanged.
- **Moving the row into the filter toolbar:** a bigger change to Horizon's own section. Not needed if the alignment above reads well.
