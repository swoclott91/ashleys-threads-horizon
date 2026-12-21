# Preview - collection quick filters

Waiting for the owner: write `approved` as the first line after looking at the preview.

- **Theme:** unpublished `193261273363`, "Quick filters mockup (dev + tees) 2026-12-20".
  - It holds the live `dev` theme files plus this branch's three theme files.
  - On 2026-12-21 those files were pulled back and match git: `sections/at-quick-filters.liquid`, `snippets/at-quick-filter-icon.liquid`, `templates/collection.json`.
  - `dev` has since gained only #87, which changed doc files that aren't uploaded to the theme.
- **Links:**
  - T-Shirts: https://ashleys-threads-3.myshopify.com/collections/t-shirts?preview_theme_id=193261273363
  - Sweatshirts: https://ashleys-threads-3.myshopify.com/collections/sweatshirts-hoodies?preview_theme_id=193261273363
  - Hats: https://ashleys-threads-3.myshopify.com/collections/hats?preview_theme_id=193261273363

## Checked (spec "Works when")

| Check | Result | When |
|---|---|---|
| 1. T-Shirts: chips and 7 icon tiles, nothing selected | pass | 2026-12-20 and 2026-12-21 |
| 2. Women's filters the grid; drawer shows Women's and Adults | pass (317 tees at the time) | 2026-12-20 |
| 3. V-Neck after Women's keeps Women's; both selected | pass | 2026-12-20 and 2026-12-21 |
| 4. V-Neck × goes to T-Shirts with Women's kept | pass | 2026-12-21 |
| 5. Women's × on V-Neck keeps V-Neck, drops the audience | pass (link checked) | 2026-12-21 |
| 6. Kids chip covers kids, teens, toddler and baby | link built from all four age values | 2026-12-21 |
| 7. Other filters and sort are kept | built in; not clicked through | not checked |
| 8. Sweatshirts: chips and 5 icon tiles; Women's carries into Hoodie | pass | 2026-12-21 |
| 9. Hats: 7 icon tiles, no chips | pass | 2026-12-21 |
| 10. Other collections show nothing | Baseball Caps and Hooded show only their own department row | 2026-12-21 |
| 11. Phone 375: rows scroll sideways, no page overflow | pass | 2026-12-20 and 2026-12-21 |
| 12. Screen reader text on selected chip and tile | pass (text read from the page) | 2026-12-21 |
| 13. Theme Check on the new files | pass | 2026-12-21 |

## Data the tiles depend on (approved in the spec, done 2026-12-21)

| Collection | Count | Change |
|---|---|---|
| Hooded tees | 106 → 62 | Linnaeus removed the 44 plain tees |
| Rope hats | 57 → 56 | Linnaeus removed one bucket hat whose rope is a chin strap |
| Cropped tees | 27 → 26 | Linnaeus removed one boxy tee; the tile stays |
| Baseball Caps | 360 → 429 | snapback caps added, trucker caps excluded; none of the 125 trucker hats are in it |

The Baseball record is in ICM: `records/2026-12-21-baseball-caps-exclude-truckers/`.

## Not checked or open

- Check 7 (a colour or price filter set in the drawer, then a chip) wasn't clicked through.
- The 25 tees whose `hooded` neckline was cleared now have no neckline. Filling them is separate work.
