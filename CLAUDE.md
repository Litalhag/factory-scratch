# factory-scratch

A Claude Code plugin in `plugins/software-factory/`, practised on the snipshort link shortener in `src/`.

## Rules
- Run tests from `src/` with `npm test`.
- Never edit or delete a file in `decisions/`. To change a decision, add a new one that supersedes it.
- If a needed decision is missing, stop and say so. Don't guess.
- `ttl_days` is a whole number from 1 to 365. Without it, a link never expires.
- An expired link returns `410 Gone`.
