# Build: brand logo as the title

Spec: [spec.md](../../../01_spec/output/brand-logo-title/spec.md). Branch `claude/brand-logo-title`. In progress: waiting for the owner's review of the prepared logos.

## Done

- `sections/at-collection-header.liquid`: the title logo is the H1; without one, the text name. Area sizing with a 28px fallback.
- 100 logos prepared and checked by eye on 2026-12-26. All are vectors or at least twice their displayed width.
- CORE365 also comes from the owner's Figma file, because the store's file has a white fill.
- Preview theme 193261273363, Red Kap at 1280: one H1, alt "Red Kap", 107×48, row 48px. This test read the old `logo` field because `title_logo` does not exist yet.
- Theme Check on the section: one error, a missing snippet that exists in the repo but not in the partial copy checked.

## Not done

- The `title_logo` field, the 100 uploads and setting the field on each brand. Nothing in Shopify has changed.
- The spec's works-when checks with the prepared logos.
