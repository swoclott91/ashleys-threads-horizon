---
type: object
status: imported
source: .cursor/rules/access-threads.md (2026-12-07)
---
# Size guide - PDP size charts from a product metafield

Moved unchanged from the old Cursor rule. Re-verify a claim against the code before relying on it; the code wins. What else moves when you change these files: [effects](../effects.md).

## Files and behaviour

| File | What it does |
|---|---|
| `blocks/size-guide.liquid` | PDP-only size guide from **`custom.size_guide`** JSON metafield: **Standalone** (`dialog-component` + trigger, reuses popup-link dialog classes and `settings.popover_color_scheme`) or **Content only** for nesting inside **Popup link**. Snippets: `size-guide-modal.liquid`, `size-guide-section.liquid`, **`size-guide-sanitize-text.liquid`** (strips vendor names from displayed JSON/metafield strings), **`size-guide-suppress-boilerplate-text.liquid`** (hides generic “measurements are provided… may vary” disclaimer notes). |
