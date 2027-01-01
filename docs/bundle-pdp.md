# Consumer bundle PDP (Curated Sets)

How the `product.bundles` template presents native Shopify fixed bundles. Customers see them as **Curated Sets**; naming, eyebrow and title rules are in [curated-sets.md](curated-sets.md). "Bundle" stays the internal and technical word.

Short version: Shopify owns the
bundle; the theme only explains it and submits the selected parent variant.

## What Liquid can see

| Surface | Native bundle data available |
|---|---|
| Product page (`product`, `variant`) | None. `variant.components`, `requires_components` and similar return nothing (checked on the Rugged Essentials test product). |
| Cart (`line_item.item_components`) | Yes: component product, variant, title and quantity. Quantities are per cart line (they double when the bundle quantity is 2). |
| Storefront API | `ProductVariant.components`, but using it would need theme JS and a token. Not used. |

So the product page reads a small derived copy, and the cart reads Shopify directly.

## Data

All definitions are on products in the `bundle` namespace, with storefront read access.

| Field | Type | Role |
|---|---|---|
| `bundle.contents` | json | **Derived, read-only.** Written by `scripts/sync-bundle-contents.cjs` from `productVariantComponents`: total garments, each component style with its fixed options (colors) and quantities, and which parent option sizes it. Never used for cart, price, stock or fulfillment. |
| `bundle.set_id`, `bundle.display_name`, `bundle.gender`, `bundle.primary_department`, `bundle.card_description` | single line | Curated set naming fields; see [curated-sets.md](curated-sets.md). The title block shows the eyebrow and editorial name from these. |
| `bundle.eyebrow` | single line | **Deprecated 2026-12-06.** Was a free-text label above the title. Not read by the theme any more; the eyebrow is built from gender and primary department. |
| `bundle.subtitle` | single line | One-sentence proposition. |
| `bundle.highlights` | list of single line | Why the set is useful. |
| `bundle.fit_guidance` | rich text | General sizing guidance. |
| `bundle.shipping_message` | single line | Per-bundle shipping line; blank shows nothing. |
| `bundle.story_heading` | single line | Heading of the editorial section ("One less thing to think about on Monday morning."). |
| `bundle.story` | rich text | Editorial body copy; bound with `metafield_tag`. |
| `bundle.editorial_image` | file (image or video) | Image or video beside "Why these pieces belong together". A video plays muted, looped and automatically, with its own preview frame as the poster. Blank shows the theme placeholder. Video support added 2026-12-09 (owner). |
| `bundle.components` | list of `bundle_component` metaobjects | Presentation only: display name, summary labels, role, fabric/construction details, fit note, optional image, link toggle, optional colour photos. List order is display order. |
| `bundle_component.color_photos` | list of `bundle_color_photos` metaobjects (colour, photos) | Owner-supplied photos for one included colour, models matching the set's gender (owner, 2026-12-07). They replace the feed photos for that colour in the preview and the colour gallery. The colour must match the garment's colour name; case and spaces are ignored. |

Longer copy uses the product description.

### Keeping `bundle.contents` in sync

Run after creating a bundle or changing its components (needs `shopify store auth`):

```
node scripts/sync-bundle-contents.cjs <product id>          # print
node scripts/sync-bundle-contents.cjs <product id> --write  # print and save
node scripts/test-sync-bundle-contents.cjs                  # unit test
```

It reads every parent variant and stops without writing if any variant contains different
styles, colors or quantities. Option names are read from the product; nothing is assumed.

## Theme pieces

New blocks (all render nothing on products without `bundle.contents`):

- `at-bundle-summary`: "9 pieces included" with a small image, quantity and label per garment (or a one-line text layout). Disabled on `product.bundles` now that the variant picker shows the garments; kept for other templates.
- `at-bundle-shipping`: the shipping message.
- `at-bundle-fit-guide`: fit notes, general guidance and component size-guide dialogs behind a collapsed disclosure. Its size-to-garment list is off on `product.bundles` because the variant picker now says the same thing.
- `at-bundle-highlights`: the highlights list.
- `at-bundle-showcase`: one card per garment style: "5 Work tees", purpose, color chips, features, and the manufacturer product name and link small at the bottom. Two columns on mobile show the first features only (setting).
- `snippets/at-bundle-order`: component ids in display order (presentation list first).
- `snippets/at-bundle-component-image`: a garment's image: the presentation `image` override, else the first included color's variant image, else the product image.
- `snippets/at-bundle-summary-line`: shared by the summary block, the fit guide and the cart.

Shared files changed, with no effect when the new settings are blank:

- `variant-picker` / `variant-main-picker`: on products with `bundle.contents`, options are listed in garment display order (tops, bottoms, outerwear for the test product; `snippets/at-bundle-option-order`). With "Garment display: Garments with images" (default) the picker opens with "Build your set" and each option is a bordered group: the garments it sizes (`snippets/at-bundle-option-garments`: thumbnail, quantity, label, optional color dots, inside the option's legend), then its native size buttons. "One line of text" shows "For 5 work tees, 1 hoodie" instead. Option value ids and the variant lookup are untouched; only the order of the fieldsets changes, and the garments are not controls.
- Garment photos: each garment thumbnail in the picker, and each image and colour chip in "What's included", is a button. Hover or keyboard focus (desktop) shows a small preview of the included colours from images already in the page; click or tap opens the shared colour gallery (`assets/at-bulk-gallery.js`, the same one as the bulk grids) in a modal, with every photo of every included colour (thumbnail and card image) or of one colour (chip). Data per colour comes from `snippets/at-bundle-photo-data`; behaviour from `assets/at-bundle-gallery.js`. Photo order per colour: the set's own colour photos when the garment entry has them (the gallery then shows only those); otherwise the feed photos, with garment-only photos (alt `flat_front` or the supplier's `_f_fl`, then other flats and ghost mannequins) as the preview and first in the gallery, because the feed puts a different model, often a different gender, on each colour. The garment-only check also accepts `_f_fl` / `_b_fl` file-name alts in `at-bundle-component-image`. The buttons never change the selection. Settings: "Garment photos" on the variant picker and on the contents block.
- `at-bulk-gallery.css` now holds the gallery layer styles (moved out of `at-bulk-grid.css`), loaded wherever `at-bulk-grid.css` is and on bundle pages.
- Loading: the theme ring spinner (`.at-ring-spinner`, base.css) shows on each preview thumbnail until it arrives, and over the gallery photo while the colour's photos are fetched and while a not-yet-loaded photo comes in (white disc so it reads over dark garments; fades in after 150ms so cached photos don't flash it). The gallery spinner is in the shared gallery, so the bulk grids get it too.
- Configuration cards: each option card shows its garments first (52px garment-only thumbnails, side by side wherever two fit, so the shared top-size card keeps two columns on phones; colour swatches only, with the colour names kept for screen readers and listed in full in "What's included"), a rule, then the size label and buttons, and for a size shared by several garments a note ("One size for your work tees and hoodie.", `snippets/at-bundle-option-note`). Size lists of six or more use four columns so both inseams of a waist sit together. The picker's optional "Size guide" link (beside the heading) opens and scrolls to the fit guide block (`#at-bundle-fit`); the bundle template leaves it blank. Instead the variant picker carries the fit guide as a static block (`at-fit-guide`, settings under the picker in the editor), shown in the heading row as the one size-and-fit entry point: "Size & fit" sits right of "Build your set" when the column is at least 20rem wide (under it otherwise; keep the label short, the heading reserves 7rem), and opens as a cream panel between the heading and the first size card (`at-bundle-pdp.css`). Products without `bundle.contents` render nothing for it. Picker settings: "Garment-only images", "Shared size note", "Size guide link", "Option labels".
- Option labels: the picker's "Option labels" setting renames options on the page only, one per line ("Pant size: Waist × inseam", `snippets/at-bundle-option-label`). The product option keeps its name, so `bundle.contents`, the variant lookup, cart, checkout and orders still say "Pant size"; so does the fit guide's note.
- Garment-only images (`snippets/at-bundle-component-image`, `prefer_garment`): the first image in the included colour's `custom.variant_gallery_images` whose alt contains `flat_front` (else `flat`); a bundle component's own image override still wins. Used by the picker and by "What's included" (its "Garment-only images" setting).
- Offer header: the price block's "Hide compare-at price" (member tier prices still show their saving) and "Bundle value line" (`[count] garments`, optional price per piece); the subtitle comes from `bundle.subtitle`.
- Purchase: buy buttons "Hide quantity selector" (kept when quantity rules apply) with stacked buttons, so the add to cart button is full width and accelerated checkout sits below it, shorter (`at-bundle-pdp.css`). Add to cart label `Add set to cart — [price]` (`[price]` is the selected variant's price for the customer).
- Gallery badge: the media gallery's "Badge on bundles" shows a custom label (`[count]-piece set`) or none instead of Sale on products with bundle contents.
- Detail photos: the product-information section's static "Detail photos" block (`blocks/_at-media-details`, cards `_at-media-detail`) sits under the main photo on desktop (the gallery stops being sticky when it is present) and on phones either after the product details (a swipeable row) or, with "Phones: Under the main photo" (the bundle template), straight under the photo as a three-column strip with each card's "Short title (phones)" and no line of text. The cards come from each product's `bundle.detail_photos` field, a list of "Bundle detail photo" entries (metaobject `bundle_detail_photo`: photo, title, short title, line, zoom, focus left/right and top/bottom), so one template serves every bundle; the block's own `_at-media-detail` cards are only a fallback (the bundle template has none). Both draw through `snippets/at-media-detail-card`. Each card crops into a photo with zoom and focus; the test bundle uses crops of the garments' own flat-lay photos until real detail photography exists. With no photos it renders nothing, so other templates and bundles without detail photos are unchanged.
- Trust points (`blocks/at-trust-points`): up to four icon + line points under the buttons. The bundle template shows "Ships from the USA", "Thoughtfully curated" and "30-day returns". Bundle-specific return and size-exchange details still need a page to link to.
- Configuration card style: cream cards (`#fffdf8`, the palette's card colour) with the brand line colour, 14px corners, warm-tinted unselected size buttons and a larger garment quantity label (`at-bundle-pdp.css`). The value line under the price is blank on the bundle template.
- "Build your set ↑" (`blocks/at-bundle-sizes-link`): a secondary outline link back to the configurator heading (`#at-bundle-config`), at the end of the editorial section. Renders only on products with `bundle.contents`.
- Sticky add-to-cart bar: hides the compare-at price on bundle products, matching the main price.
- Purchase bar: the product-information section's "Bundle purchase bar" (Theme default / Phones / All screens; default Phones) turns the theme's sticky add to cart into a bundle bar on products with `bundle.contents`: "[count]-piece set", the price, then "Build your set" until the shopper has picked every size option, then the theme's Add to cart (which clicks the main add to cart button; native variant, inventory and checkout). `assets/at-bundle-sticky.js` shows it whenever the size cards and buy buttons are both off screen (before and after them), hides it at the footer, scrolls "Build your set" to the first size not picked yet, keeps picks for the session (a `?variant=` in the address counts as picked) and lists the picked sizes in card order. `assets/sticky-add-to-cart.js` has two small hooks for this: with `data-at-bundle-sticky` it skips its own visibility observers and its "hide when Inbox chat is active" rule. Without the setting, or on other products, the theme bar is unchanged.
- Chat button (Shopify Inbox, `shopify-chat::part(activator)`): on bundle pages it steps aside (fades out) while the size cards or buy buttons are on screen; on phones it is a 48px round icon that rises above the purchase bar while the bar shows.
- Claims checked 2026-12-04: "Free standard shipping" (Wagner returned Standard Shipping at $0.00, 1–5 days, for one bundle to a California address); "30-day returns" matches the refund policy's 30-day window, but see the open points in the summary (compare-at price vs. "no returns on sale items"; no direct size exchanges).
- Announcement bar: each announcement has "Hide on bundle product pages"; the membership announcement uses it, along with "Show to guests only" (hidden from Members, Pros and Wholesale).
- `layout/theme.liquid` adds `at-pdp--bundle` to the body, and `at-pdp-styles` then loads `at-bundle-pdp.css` (title, price and hint sizing). Other products load neither.

- `at-product-title`: on products with `bundle.display_name`, the eyebrow (gender · primary department) and the editorial name in the editorial serif; otherwise the optional `eyebrow` setting replaces the brand/style label. The bundle template leaves the setting blank.
- `at-curated-sets` section and `snippets/at-set-card`: set cards with the same hierarchy, for department pages and promotions.
- `add-to-cart`: optional `label` setting ("Add set to cart"); sold-out and unavailable text unchanged.
- `cart-products`: only the `item_components` branch. It now shows the piece count, selected sizes, the summary and a collapsed native component list. Standalone lines are unchanged.

Section order on `product.bundles.json`: product, "What's included" (showcase), "Why these pieces belong together" (the theme's media-with-content section: editorial image, caption (`bundle.display_name`), `bundle.story_heading`, `bundle.story`, highlights, "Build your set" link), recommendations.

`product.bundles.json` removes the bulk-order shipping progress, the single-product size
guide, maker membership price bar, feature badges and the algorithmic "related"
recommendations (heading "More curated sets"; disabled until there are enough sets).

## Team sets (`product.team-set`)

For sets a whole team buys in one color: two options, Color then Size, and the same size for every
piece. Use theme template `team-set` instead of `bundles`. It is a copy of `product.bundles.json`
with these differences; carry other changes to the bundle template over by hand.

- "Order team sizes" (`at-bulk-add-to-cart`) leads: the bulk grid, colors down and sizes across,
  adds set variants to the cart like any product. "Add one set for [price]" is second.
- Accelerated checkout and the bundle purchase bar are off. On phones the bulk button's own pinned
  copy (`assets/at-bulk-dock.js`) takes the bar's place.

Two picker behaviours apply to any set with an option named exactly "Color" (no other set had one on
2027-01-01): the shared size note is skipped under Color, and garment thumbnails follow the chosen
color (`set_color` in `at-bundle-component-image`), ahead of the garment entry's own image. Each
garment's color name must match the set's color name; otherwise the entry's image shows. Pieces in a
fixed second color (the white polo) are not pictured, because `bundle.contents` records only what is
the same in every variant. "What's included" keeps the entry images. On phones six or more colors sit
in three columns instead of four, so "Forest Green" fits.

## Assortment fixes (H1, O1, A3, B2)

- "What's included" fits its desktop columns to the number of styles: never more columns than cards, and one fewer than the setting when that leaves fewer gaps in the last row (6 styles: 3 + 3). A single style (a same-style multipack such as The Heavyweight Six) gets one wide card with the photo beside the text, and all its features on phones.
- Exactly five sizes (S–2XL) sit in one row of five on every width instead of four plus one.
- Garment thumbnails accept a `form_front` (ghost-mannequin) shot when a colour has no flat lay, before falling back to model photos (Sport-Tek layers).
- Drafts can be previewed on the local dev server at `/products_preview?preview_key=<key>`, the key from the product's `onlineStorePreviewUrl`. Add to cart doesn't work on drafts (422), so cart, mixed-cart and accelerated-checkout tests need the product to be purchasable.
