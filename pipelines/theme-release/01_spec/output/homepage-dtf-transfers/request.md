# Add DTF transfers to the Ashley’s Threads homepage

Update the homepage in this GitHub-synced Shopify theme. The theme is currently published, and the storefront is still private. Do the implementation, including generating and integrating the necessary imagery.

Use the attached homepage screenshot as the visual reference. Inspect the repo instructions, current homepage template, section and block settings, responsive styles, and GitHub-to-Shopify sync setup before editing. Use the Ashley’s Threads brand and visual guides if they’re available in your workspace.

## Goal

Make custom DTF transfers easy to discover for home-based apparel businesses. The homepage should make it clear that a customer can get the blanks and the transfers for their next project from Ashley’s Threads. Keep bulk blank ordering as the primary homepage action.

## Desktop layout

- Replace the existing Curated Sets tile directly beneath the bulk-ordering hero with a compact Custom DTF Transfers tile. Reuse the existing tile’s proportions and placement.
- Move Curated Sets to the right column, directly below the T-Shirts and Sweatshirts shortcuts and above the Holiday Edit. Make it span the width of both shortcuts combined.
- Shorten the Holiday Edit to fit below Curated Sets. Adjust its crop so the fleece remains recognizable and the headline and CTA stay readable.
- Preserve the bulk-ordering hero, the membership module and its account-state behavior, both category shortcuts, and the sections below the bento grid.

## Mobile layout

Place the compact DTF tile immediately after the T-Shirts and Sweatshirts shortcuts and before the tall membership signup form when it appears. Keep Curated Sets ahead of the Holiday Edit. Check the layout at narrow widths so the copy, CTA, and product imagery are all visible.

## DTF tile

Use this copy:

**Custom DTF transfers**\
Upload your artwork and get ready-to-press transfers for your blanks.\
**Create your transfers →**

Use a warm cream background, forest-green text or CTA styling, the theme’s existing type and corner radius, and a product image on the right. Keep Ashley’s Threads as the lead brand on the homepage tile. Place any required Ninja attribution where the integration calls for it.

Verify the destination for the CTA. If the Ninja integration already has a customer-facing ordering page, link to that page. Use the theme’s existing link setting pattern so the destination can be managed in the Shopify theme editor. If the real destination is unavailable, complete the tile and leave the launch link configurable. Report the missing destination and avoid shipping a dead link, guessed URL, or placeholder CTA. Avoid adding claims about shared shipping, turnaround, pricing, or discounts unless they’re verified.

## Curated Sets tile

Keep the current collection destination if it is still valid. If it leads to Family & Matching Sets, use:

**Matching blanks for the whole group**\
Find coordinating tees, sweatshirts, and more across sizes.\
**Shop matching sets →**

If the destination covers a broader assortment of curated sets, keep the existing copy or adapt it to accurately reflect those collections. Reuse the current apparel imagery if it crops well in the wider, shorter tile. Keep the Holiday Edit’s existing imagery if a crop adjustment works.

## Generate and integrate imagery

Use the available image-generation tool to create the new DTF tile artwork. Inspect the rendered tile dimensions first so the composition works at desktop and mobile sizes.

Show a printed DTF transfer sheet next to a blank tee on a heat press platen in a tidy home apparel workspace. Use warm natural light, a neutral palette, and a simple generic graphic on the transfer. Make the loose transfer sheet clearly distinguishable from the blank tee. Compose for the image area on the right of the tile and keep headlines, CTA text, and logos out of the image. Render the copy as live theme text.

Generate replacement artwork for Curated Sets or the Holiday Edit only if the existing assets cannot be cropped cleanly. Save any new imagery through the repo’s existing asset workflow so it resolves in the theme preview and after GitHub sync. Optimize the images for storefront loading, use responsive sizing, and set alt text appropriate to each image’s role.

## Verify and hand off

- Preview the homepage on desktop and mobile. Check the tile order, crops, text legibility, and CTA destinations.
- Verify the guest homepage and any existing signed-in homepage states affected by the layout.
- Run the repo’s existing theme checks. Use Shopify Theme Check if it is part of the workflow.
- Implement on a branch that does not sync directly to the published theme. Use the existing preview workflow if available. Do not merge into the publishing branch or publish a theme.
- Report the branch or PR, the preview link or screenshots if available, the images added, and any DTF destination or other launch setting that still needs to be configured.