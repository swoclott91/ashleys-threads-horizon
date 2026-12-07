---
type: object
status: imported
source: .cursor/rules/access-threads.md (2026-12-07)
---
# Footer utilities - the extra AT footer text line

Moved unchanged from the old Cursor rule. Re-verify a claim against the code before relying on it; the code wins. What else moves when you change these files: [effects](../effects.md).

## Files and behaviour

| File | What it does |
|---|---|
| `blocks/at-footer-utility-text.liquid` | Optional extra line in the **Policies and links** (`footer-utilities`) row: `richtext` multi-line field (setting id **`line`**, not `text`, so the theme editor does not treat it as the dynamic block title) plus copyright-matched typography. Block name **AT Footer text** in schema (literal, like AT Buy buttons). Section registers `at-footer-utility-text` and four-column layout CSS. |
