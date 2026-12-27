# Build: brand logo as the title

Spec: [spec.md](../../../01_spec/output/brand-logo-title/spec.md). Branch `claude/brand-logo-title`. Waiting for the owner's approval to merge.

## Changed

- `sections/at-collection-header.liquid`: the title logo is the H1; without one, the text name. Area sizing with a 28px fallback.
- [Collection header map](../../../../../map/objects/collection-header.md).
- **Difference from the spec:** on phones the 48px title row has 4px above and below, because tall badges crowded the back link and the style count.

## Shopify, done 2026-12-26 after the owner approved the logo sheet

- Added the `title_logo` field (images only) to the Brand definition.
- Uploaded 100 files named `<brand>-title-logo` (94 PNG, 6 SVG) and set the field on 100 brand records. No existing field was changed. The live theme does not read the new field until the merge.
- CORE365 also comes from the owner's Figma file, because the store's file has a white fill.
- To undo one brand, clear its Title logo; the page shows the text name.

## Checked on preview theme 193261273363

- All 104 brand pages: one H1 each. 100 show their own logo with the brand name as alt text. AllMade, CornerStone, Mercer+Mettle and Shaka Wear show text.
- All 100 logos are vectors or at least twice their displayed width.
- Phone 390: Port & Company 201x26, Red Kap 80x48, CornerStone text. No sideways scroll, and the quick filters start at the same height with a logo or a name.
- Tablet 768: Bella + Canvas 145px wide, inside its column. Desktop 1280: Gildan 163x32.
- Red Kap, Shirts filter on: 305 styles becomes 120, logo stays.
- T-Shirts: same layout as the live theme at 390 and 1280.
- Theme Check on the section: no errors.

## After the merge

- Compare the live file with the merge commit, and look at one logo page and one text page.
