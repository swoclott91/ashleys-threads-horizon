# Homepage feature row

- [Section](../../sections/at-guest-home.liquid) owns the grid and state-specific tiles. [Homepage template](../../templates/index.json) holds the merchant-selected destinations and existing block settings.
- The DTF tile appears below bulk ordering on desktop. The guest mobile order is bulk ordering, DTF transfers, membership, category shortcuts, Curated Sets, and the seasonal tile. Signed-in mobile layouts still show Recently viewed before DTF. In the theme editor, Home page → Guest homepage → Custom DTF transfers opens the tile block. Edit the copy, destination, link style, image, colors, or padding there. Clearing the destination hides the link. The block stays in its assigned grid position and can be hidden from the sidebar.
- Curated Sets remains guest-only and uses the configured set product photo and hub link. The seasonal tile and the account-specific membership module use their existing settings. The seasonal tile's copy sits over the top of its photo, so use a photo with empty space at the top.
- The DTF photo ships in [240 px](../../assets/at-home-dtf-transfers-240.webp), [360 px](../../assets/at-home-dtf-transfers-360.webp), and [640 px](../../assets/at-home-dtf-transfers.webp) WebP sizes.

Verification uses the unpublished review theme, the tier switch in Theme settings → Prices, and `node --test scripts/test-at-home-profile.cjs`.
