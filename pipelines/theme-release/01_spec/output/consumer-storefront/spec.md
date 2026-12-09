approved (owner, 2026-12-09, decision card "Approve; publish both for preview")

# Spec - consumer storefront: Curated Sets landing, homepage bento, two department pages

[Request](request.md). Feature card: none yet; this adds the first consumer-page configuration. Map check: no Horizon core file with an `AT CUSTOM` marker changes ([effects](../../../../map/effects.md)). Work happens on a branch from `dev` and is previewed on the dev theme (`-e ashleys-dev`).

## 1. Curated Sets landing page (priority)

| Part | How | Files |
|---|---|---|
| Page | New template `page.curated-sets.json` on a Shopify page with handle `curated-sets`, created **hidden** (not visible on the storefront until release) | new template; one Shopify page write |
| Intro | Existing `section` with heading and text: quality apparel at exceptional value through curation, for shoppers buying for themselves or their household | template JSON only |
| Sets | Existing `at-curated-sets` section, department preset, listing every active set in the [set registry](https://github.com/swoclott91/ashleys-threads-icm/blob/main/_shared/curated-sets.md) | template JSON only |
| Departments | Existing `collection-links` section with Men's Weekendwear and Men's Workwear | template JSON only |

## 2. Homepage bento (priority)

Add one existing `at-curated-sets` section, **feature** preset, directly after `at_guest_home` in `templates/index.json`, as a compact feature: eyebrow, the approved headline **Better together. Easier to shop.**, one line of copy, and a button to `/pages/curated-sets`. No set cards in the bento itself, so it stays short. Replace the preset's old copy ("Choose your colors…") with fixed-palette wording, for example: "Thoughtfully selected apparel that works together, for you and your household." Business modules keep their order and stay dominant.

**Works when:** on a guest desktop (1440×900) and phone (390×844), the bento is visible in the first screen or immediately below the guest hero without scrolling past any business module, and every business section still renders. If it does not fit above the fold with template settings alone, the fallback is a small bento tile inside `sections/at-guest-home.liquid` (an `at-` file, no Horizon core change). I'd show both before you choose.

## 3. Department pages

Two templates, because the set picker is set per template: `collection.mens-weekendwear.json` and `collection.mens-workwear.json`. Each uses existing sections only, in this order:

| Position | Weekendwear | Workwear | Section |
|---|---|---|---|
| Breadcrumbs | Home › Men's Weekendwear | Home › Men's Workwear | `at-breadcrumbs` |
| Intro | Collection title and description | same | `section` bound to collection fields |
| Shortcuts | Tees · Sweatshirts · Coordinated separates · Pants · Shorts | Work tees · Shirts and polos · Pants and shorts · Layers | buttons to filtered grid URLs, validated on the preview |
| Featured set | Men's Off-Duty Edit | Men's Workhorse Edit | `at-curated-sets`, one product |
| Guide | Fleece, French terry or light woven: which to pick | Pocket use, waist and inseam, straight twill vs cargo, care | `section` with accordion |
| Grid | native, filters and sort on, manual default order | same | `main-collection` |

Each collection gets its template suffix (`mens-weekendwear`, `mens-workwear`): two Shopify writes, no publication.

## What I need from you before previews

The department pages can't be previewed while the collections are unpublished, because an unpublished collection returns 404 on any theme. The store is password-protected (pre-launch phase), so publishing them to the Online Store would not expose them to the public. Options: publish both to the Online Store for preview only, or preview the department layout on a stand-in published collection.

## Checks (03_preview)

- Desktop 1440 and phone 390 screenshots of: home as a guest, the landing page, both department pages.
- Set cards read the native set's current price and fields; shortcut links land on non-empty filtered grids; grid order matches the ICM plan.
- Accessibility rules for headings, links and buttons ([accessibility](../../../../_shared/accessibility/CONTEXT.md)).
- `node scripts/test-*.cjs` for any feature the change touches.

## Out of scope

Publication, navigation menus, paid traffic, product feeds and promotions. Each needs its own authorization.
