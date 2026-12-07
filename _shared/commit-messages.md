# Commit messages - Conventional Commits

All commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```
<type>[optional scope][!]: <description>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Examples:
- `feat: add product quick-view modal`
- `fix(cart): prevent double-submit on checkout`
- `refactor!: rewrite media gallery component` (breaking change)

Commits made by Shopify's GitHub sync ("Update from Shopify for theme ...") are exempt. Nothing in this repo enforces the format yet: there is no commit hook or CI check.
