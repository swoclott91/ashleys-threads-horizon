# Customizations - how Ashley's Threads code sits on top of Horizon

This repo is Ashley's Threads' fork of Shopify's Horizon theme. It started from earlier Access Threads work but is now Ashley's Threads only. **AT** in file names and comments means Ashley's Threads. The goal is to stay updateable with upstream Horizon releases.

## Principles

- Prefer adding new files over modifying Horizon core files.
- Keep the diff against upstream Horizon small and easy to merge.
- Every customization must be identifiable.

## Where custom code goes

- Sections: `sections/at-*.liquid`
- Snippets: `snippets/at-*.liquid`
- Blocks: `blocks/at-*.liquid`, or `blocks/_at-*.liquid` for private blocks
- Assets: `assets/at-*.js`, `assets/at-*.css`
- Templates: custom JSON templates such as `product.bundles.json` and `page.*.json`. `product.access-threads.json` keeps its legacy name because products in Shopify admin are assigned to it.

Do not put Ashley's Threads logic inside core Horizon sections unless the task says to.

## Editing a Horizon core file

Keep the change minimal and local, and wrap it:

```liquid
{%- comment -%} AT CUSTOM: description of change {%- endcomment -%}
...
{%- comment -%} /AT CUSTOM {%- endcomment -%}
```

Core files that already carry AT changes, and what each change does, are listed in `.cursor/rules/access-threads.md` ("Core files with AT modifications") until the feature map replaces it.
