# Homepage feature row

- [Section](../../sections/at-guest-home.liquid) owns the grid and state-specific tiles. [Homepage template](../../templates/index.json) holds the merchant-selected destinations and existing block settings.
- The DTF tile appears below bulk ordering on desktop and follows the category shortcuts or Recently viewed on phones. In the theme editor, Home feature row → Custom DTF transfers → Transfer ordering page controls the CTA. Clearing the destination hides the link.
- Curated Sets remains guest-only and uses the configured set product photo and hub link. Holiday Edit and the account-specific membership module use their existing settings.
- The DTF photo ships in [240 px](../../assets/at-home-dtf-transfers-240.webp), [360 px](../../assets/at-home-dtf-transfers-360.webp), and [640 px](../../assets/at-home-dtf-transfers.webp) WebP sizes.

Verification uses the unpublished review theme, the tier switch in Theme settings → Prices, and `node --test scripts/test-at-home-profile.cjs`.
