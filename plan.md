# Plan: link expiry for snipshort (issue #1)

## Context

snipshort keeps every short link forever. Issue #1 adds an optional TTL in days, set when a link is created. After it lapses, visiting the link returns `410 Gone` and does not redirect.

All the code is `src/server.js` (Express 4.22.3, in-memory `Map`). There are no tests. Node is v24.22.1, so the built-in `node:test` runner is enough and no new dependency is needed.

## Before slice 1: commit the baseline

`src/` is untracked and there is no `.gitignore`. Add a `.gitignore` with `node_modules/`, then commit `src/server.js`, `src/package.json` and `src/package-lock.json` unchanged, so each slice shows up as a diff. The existing uncommitted deletion of `README.md` stays out of every commit.

## Slice 1: make the server testable (follows ADR 0003)

ADR 0003 says boundary tests must control the current time.

- `src/server.js`: call `app.listen` only when `require.main === module`, and export `app`.
- `src/package.json`: add `"start": "node server.js"` and `"test": "node --test"`.
- New `src/server.test.js`: start `app` on port 0, use `fetch` with `redirect: "manual"`. Cover today's behavior: create returns `201 {code, url}`, a missing `url` returns `400`, a visit returns `302`, an unknown code returns `404`.

## Slice 2: accept and validate `ttl_days` (follows ADR 0002)

- `src/server.js`, in `POST /links`, after the `url` check and before the link is stored: if `ttl_days` is present (`Object.hasOwn(req.body, "ttl_days")`) and is not `Number.isInteger` in 1..365, return `400 { "error": "ttl_days must be a whole number from 1 to 365" }`.
- Tests: accept `1`, `365`, `30.0`. Reject `0`, `-1`, `1.5`, `366`, `"30"`, `true`, `[]`, `{}`, `null`.

## Slice 3: store `expires_at` (follows ADRs 0001, 0003, 0004)

- `src/server.js`: read the clock once (`const now = Date.now()`). Derive `createdAt` from it, and `expires_at` as `now + ttl_days * 86_400_000` in ISO UTC form, or `null` when `ttl_days` is absent. Update the `links` comment. The TTL is not stored. The response body stays `{ code, url }`.
- This slice has no visible effect through the API; slice 4 tests it.

## Slice 4: return 410 for expired links (follows ADRs 0001, 0003, 0004)

- `src/server.js`, in `GET /:code`, after the `404` check: if `link.expires_at !== null && Date.now() >= Date.parse(link.expires_at)`, return `410` with the text `Gone`, matching the plain-text `404`.
- The redirect stays `302`, which browsers do not cache without freshness headers, so ADR 0001's caching rule holds with no header change.
- Tests, with `mock.timers.enable({ apis: ["Date"], now })`:
  - `ttl_days: 1` created at 2026-12-11T10:00:00.000Z redirects at 2026-12-12T09:59:59.999Z.
  - It returns `410` with no `Location` header at 10:00:00.000Z and later.
  - A link created without `ttl_days` still redirects years later.

## Choices this plan makes that no ADR states

- The `410` body is the plain text `Gone`.
- The `400` message wording is as in slice 2.

## Out of scope

- What happens to an expired link's data (open in the brief and ADRs). No deletion or cleanup is added, so records stay in memory until restart, as all records do today. A later ADR can change that.
- Showing the expiry in the creation response or anywhere else.
- Changing, extending or removing expiry after creation.
- Reusing expired codes. No reuse feature is added; `POST /links` still does not check a new random code for collision.
- Deduplicating repeated URLs. Each request still creates a new code.
- Persistent storage and backfill: links live in memory, so there is nothing to migrate.
- Rejecting unknown fields such as `ttlDays` (ADR 0004 records the consequence).

## Verification

- `cd src && npm test` passes after each of slices 1 to 4.
- Manual: `npm start`, then `curl -i -X POST localhost:3200/links -H 'Content-Type: application/json' -d '{"url":"https://example.com","ttl_days":1}'`, then `curl -i localhost:3200/<code>` returns `302`. Send `"ttl_days":0` and get `400`. The `410` path is checked by the mocked-clock tests.
