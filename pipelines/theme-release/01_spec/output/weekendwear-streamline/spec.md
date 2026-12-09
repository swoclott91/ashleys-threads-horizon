# Spec - streamline the Men's department collection pages

Request: [request.md](request.md). The owner asked for this change directly, so the spec is a record, not a gate.

## Change
- `templates/collection.mens-weekendwear.json`, `templates/collection.mens-workwear.json`: remove the "Start with a set" section (`featured_set`) and the accordion guide (`guide`); tighten the intro (padding 40/40 to 24/20, gap 12 to 8); set the grid's lead set (`mens-off-duty-edit`, `mens-workhorse-edit`).
- `sections/main-collection.liquid` (Horizon core, `AT CUSTOM`): product setting "Lead set card". On the first page with no filter and the default sort, render `snippets/at-set-card` as the first grid item. Smaller type in the two-up phone grid.
- Docs: [effects](../../../../../map/effects.md) row, [curated sets](../../../../../docs/curated-sets.md) "Where sets live".

## Works when
- Desktop 1440 and phone 390: the set card is the first grid card, with price, eyebrow, serif name, line and "Shop the set"; the first product row sits directly under the quick filters.
- A quick filter (for example Tees) or any filter or sort hides the set card; product counts are unchanged.
- Workwear shows the Workhorse Edit the same way.
- No accordion, no separate set section.
