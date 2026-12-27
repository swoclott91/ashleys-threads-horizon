# Collection header

- [Section](../../sections/at-collection-header.liquid): the first section of the [collection template](../../templates/collection.json) and the [brand template](../../templates/collection.brand.json). It replaced the AT Breadcrumbs section and Horizon's generic heading section on collection pages, and the brand template's logo section, on 2026-12-22. The AT Breadcrumbs section stays on product pages.
- **Content:**
  - **Breadcrumb:** the trail from [at-breadcrumbs](../../snippets/at-breadcrumbs.liquid) (the `custom.breadcrumb_parent` chain), then the current page as plain text.
    - Phones show only "‹ parent".
    - Brand pages have no trail, so they get "Brands", linking to the section's "Brands page link" setting (default `/pages/brands`).
    - "Show breadcrumb" turns it off.
  - **Logo title:** brand pages only.
    - The logo comes from `collection.metafields.custom.brand` → brand metaobject → `title_logo`, a file prepared for this spot (trimmed, clear background). The brand's `logo` field is not used here.
    - The logo is the H1, with the collection title as its alt text. No title logo means the H1 is the text name. Never both.
    - Sized by area: 5200px², at most 48px tall and 210px wide. The row is 48px tall with a logo or a name, plus 4px above and below on phones.
  - **H1:** exactly one per page. The collection title as text, or the logo title on brand pages that have one. Text is Archivo 700, 28px on desktop and 26px on phones. Lines are balanced, and hyphenated words ("T-Shirts") never break at the hyphen.
  - **Style count:** phones only. It comes from `collection.products_count`, so it follows active filters. The section re-reads itself on `shopify:collection:update` and `popstate`, the same as the quick filters.
  - **Description:** shown only when the collection has one, and never on brand pages, which keep their description section at the bottom.
- **Desktop layout:** from 750px, when the page has the vertical filter sidebar and a quick-filter row, `#MainContent` becomes a 4-track grid: margin, 25% of the content width (the sidebar's 3 of 12 columns), 75%, margin.
  - The header sits in the 25% track and the quick-filter row in the 75% track, on the same row.
  - Empty quick-filter sections are hidden, and the row's own 25% indent is turned off there.
  - Spacing follows the row: the same 8px top as the quick filters, a 36px breadcrumb row on pages with audience chips (so it lines up with the chips), and no bottom padding (the row's 20px to the toolbar matches the sidebar and grid). The brand title row is 48px tall, so the header is no taller than the tiles.
  - Without a quick-filter row, the header spans the page.
  - It's all CSS (`:has()`), set in this section's stylesheet, so it changes no Horizon file. If the sidebar width changes, change the 0.25 and 0.75 here and the indent in the [quick filters](quick-filters.md).
- **Not here:** the guide and curated-set collection templates (`collection.*.json`) keep their own headers.

Spec: [collection header](../../pipelines/theme-release/01_spec/output/collection-header/spec.md).
