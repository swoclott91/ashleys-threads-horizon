approved

# Spec - the brand logo as the page title

Request: [request.md](request.md). Approved by the owner 2026-12-26 in the ICM thread ("Approve the spec").

To be built on branch `claude/brand-logo-title`, cut from `dev`. Feature card: [collection-header](../../../../../map/objects/collection-header.md). This replaces the "Brand logo" and "Title" parts of the [collection header spec](../collection-header/spec.md) on brand pages only. No Horizon core files change.

## Why

- **The logo and the name say the same thing** side by side.
- **The white tile looks like a sticker.** It was there to hide how mismatched the logo files are, and it draws attention to them instead.

The logo files were measured on the live store on 2026-12-26, across the 104 brands listed on the Brands page:

| Files | Brands | What it means |
|---|---|---|
| Large enough | 94 | Usable once trimmed; the empty margin around the artwork varies a lot |
| Too small to be sharp on the store today | 8 | Port Authority (734 styles), Sport-Tek (431), Port & Company (170), District (145), CornerStone (104), Mercer+Mettle (81), Allmade (25), A4 (24). The artwork is 48 to 196 pixels wide |
| All white | 1 | Ei Lo (4 styles). Its tile looks empty today |
| Has a large logo, not shown | 1 | Shaka Wear (83 styles) uses the default template, which shows no logo |

## Change

### 1. Brand pages: the logo is the title

- **With a title logo:** the logo takes the title's place, with no tile, border or fill, directly on the page background.
  - It sits inside the page's one H1, and its alt text is the collection title, so search engines and screen readers still get the brand name.
  - Its left edge lines up with the breadcrumb and the style count.
- **Without one:** the text title, exactly as on other collection pages. Never a placeholder, and never the logo and the name together.
- **Color:** each brand's own colors.
- **The breadcrumb and the style count stay.** On desktop the breadcrumb still ends in the brand's name as small text, which gives the name in plain type where a logo is stylized.

### 2. Balanced sizes

- Logos are sized by area, not height, so a wide wordmark and a compact badge look equally prominent.
- Target area 5,200 square pixels, at most 48px tall and 210px wide, and never wider than the header's column. For example, Gildan shows at about 164×32px, Red Kap at 80×48px and Bella + Canvas at 210×18px.
- The size comes from the image's own proportions, so no brand needs a hand-set size. A browser without CSS `sqrt()` shows the logo at a fixed height of 28px.
- The title row is always 48px tall, so the quick filters and products start at the same place on every brand page and nothing moves while the logo loads.

### 3. A prepared logo per brand

CSS can't trim the margins inside an image, so each brand gets a prepared copy:

- **New field on the brand record: "Title logo"** (`title_logo`, a file).
  - The existing `logo` field and its files stay as they are.
  - Wagner writes `logo` when it is empty and never touches fields it doesn't know, so it can't overwrite this one.
- **How a file is prepared:** trimmed to the artwork, with the white or black surround removed and a transparent background. White that is part of the artwork stays white. The artwork itself is not redrawn or recolored.
- **A PNG or JPG qualifies** only if it is at least twice as wide as it will be shown, so it stays sharp on phones. A true vector always qualifies.
- **100 brands get one at launch:**
  - the 94 with large enough files
  - Six from the owner's [Figma logo file](https://www.figma.com/design/Uzc1vjMAqCJtr2dk63sz3c/Logos), checked by eye on 2026-12-26:

    | Brand | Figma layer | File |
    |---|---|---|
    | Port Authority | 46:95 | 4000px, transparent |
    | Sport-Tek | 46:24 | 4000px, transparent |
    | Port & Company | 45:14, vector at 97:42 | 4000px original, and a vector filled white |
    | District | 47:132 | 4000px, transparent |
    | A4 | 47:137 | 4000px, white on a red square |
    | Ei Lo | 86:4 | vector, black |
- **Vectors are preferred.** SVG stays sharp at any size, so only its proportions matter. The Figma file also has clean vectors for Gildan, Bella + Canvas, Comfort Colors, Next Level and Hanes. All but Hanes are filled white for dark backgrounds, so they get the colors of the brand's current logo.
- **Three of those need a look:** BAGedge, Devon & Jones and Threadfast are white lettering on a dark band. They are trimmed to the band.
- **CornerStone, Mercer+Mettle and Allmade show the text name** until there is a good file. SanMar's vector files for them are shorthand icons, not the full logos, so they aren't used.
- **New brands** show the text name until someone adds a title logo. No code change is needed.

### Files expected to change

- `sections/at-collection-header.liquid`: the logo and title markup and styles
- `map/objects/collection-header.md`: the logo rules, the field, and how to prepare a file

### Store changes, made with this approval

1. Add the "Title logo" field to the Brand definition.
2. Upload the 100 prepared files to Shopify Files and set the field on those brand records.

The owner sees a contact sheet of all 100 prepared logos on the page background before step 2. Nothing shoppers see changes until the theme change is merged, because the live theme doesn't read the new field.

## For the owner

**Three logos still to find:** CornerStone (104 styles), Mercer+Mettle (81) and Allmade (25). A vector of the full logo, or an image at least 420 pixels wide, can be added at any time.

## Works when

On an unpublished preview theme:

1. **Phone 390, Red Kap, Gildan and Bella + Canvas:** back link, then the logo with no box and no text name, then the count. The left edges line up.
2. **Phone 390, CornerStone and Allmade:** the text name, no logo and no empty space where one would be.
3. **Desktop 1280, Red Kap and Bella + Canvas:** the logo sits beside the category tiles, inside its column.
4. **Tablet 768, Bella + Canvas and Comfort Colors:** the widest logos fit their column without touching the category tiles.
5. **The quick filters start at the same height** on Red Kap, Bella + Canvas and CornerStone, at phone and desktop width.
6. **Every brand page has exactly one H1**, and its accessible name is the brand name.
7. **Sharp at 2x:** every title logo is a vector or at least twice its displayed width, checked for all 100.
8. **All 100 checked by eye** on the page background: no white or black surround, no cut-off artwork.
9. **Other collection pages are unchanged:** T-Shirts, Short Sleeve T-Shirts, Sale and Unisex.
10. **The style count still follows the filter drawer** on a brand page.
11. **Theme Check** is clean on the changed file, and the live file matches git after the merge.

## Not in this change

- **The Brands page and product pages:** they don't use the new field.
- **Shaka Wear, Unionwear, AWDIS, Glyder and Headsweats** use the default template, so they show the text name either way. Shaka Wear has a large logo file on record, so it could join if the owner moves it to the brand template.
