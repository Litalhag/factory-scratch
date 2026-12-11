# Review: link expiry for snipshort (issue #1)

Reviewed commits: `94eca26`, `919670d`, `0765e9c`, `bcf904b`. `npm test` in `src/`: 19 passed, 0 failed.

## Against the plan

| Part | Result |
| --- | --- |
| Baseline | `.gitignore` and the unchanged `src/` files are in `a65ab73` ("Plan and decisions"). |
| Slice 1 | Done. `app.listen` is guarded and `app` exported (`src/server.js:38-42`), `start` and `test` scripts added (`src/package.json:6`), and the four listed behaviours are tested (`src/server.test.js:25-48`). |
| Slice 2 | Done. Validation runs after the `url` check and before storing (`src/server.js:12-17`). Every listed value is tested (`src/server.test.js:58-71`). |
| Slice 3 | Done. One clock reading, `expires_at` in ISO UTC or `null`, TTL not stored, comment updated, response unchanged (`src/server.js:7`, `:19-25`). |
| Slice 4 | Done. `410 Gone` after the `404` check (`src/server.js:31-33`), with the three planned mocked-clock tests (`src/server.test.js:83-107`). |

Nothing is missing, and the slice commits add nothing beyond the plan.

## Against the decisions

### ADR 0001: absolute timestamp

| Consequence | Met | Where |
| --- | --- | --- |
| No background job; expiry is detected on visit | Yes | `src/server.js:31` |
| Existing records can be null, no backfill | Yes, links are in memory only | `src/server.js:7`, `:23` |
| The original TTL cannot be read back | Yes, it is not stored | `src/server.js:24` |
| No cache serves a redirect past `expires_at` | Yes, a `302` with no `Cache-Control` or `Expires` | `src/server.js:34` |
| Expired codes stay distinguishable from unknown ones | Yes, records are never deleted | `src/server.js:30-32` |

### ADR 0002: `ttl_days`

| Consequence | Met | Where |
| --- | --- | --- |
| A rejected request creates no link | Yes, it returns before `links.set` | `src/server.js:15`, `:24` |
| Error uses `{ "error": ... }` and names `ttl_days` | Yes | `src/server.js:15` |
| `null` gets `400` | Yes | `src/server.js:12-14` |
| `30.0` is accepted | Yes | `src/server.js:14`, `src/server.test.js:58` |
| No lifetime over 365 days | Yes | `src/server.js:14` |
| `ttlDays` is not rejected | Yes | `src/server.js:12` |
| Leaving `ttl_days` out is valid | Yes | `src/server.js:12` |

### ADR 0003: N times 24 hours

| Consequence | Met | Where |
| --- | --- | --- |
| Live at 09:59:59.999Z, `410` from 10:00:00.000Z | Yes | `src/server.js:31`, `src/server.test.js:83-99` |
| Time zones, DST and leap days do not matter | Yes, millisecond arithmetic | `src/server.js:22` |
| `createdAt` and `expires_at` come from one clock reading | Yes | `src/server.js:19-22` |
| Instants compared to the millisecond on the server clock | Yes | `src/server.js:31` |
| Boundary tests control the time | Yes | `src/server.test.js:78` |

### ADR 0004: no `ttl_days` never expires

| Consequence | Met | Where |
| --- | --- | --- |
| Clients sending only `url` see no change | Yes | `src/server.js:23`, `:25` |
| Such a link never returns `410` | Yes | `src/server.js:31`, `src/server.test.js:102-107` |
| `null` is checked before comparing times | Yes | `src/server.js:31` |
| `ttlDays` creates a permanent link with `201` | Yes | `src/server.js:21-23` |
| `ttl_days: null` still gets `400` | Yes | `src/server.js:12-16` |
| No durability promise | Yes, still an in-memory `Map` | `src/server.js:7` |

The "still open" bullets need no code. Expired data is left as it is, as the plan says.

## Behaviour

Playwright was connected. I ran the committed app on port 3299. For expiry I ran a second copy on port 3300 with `Date.now` offset by a preload script kept outside the repo, so this checks the real request path with a simulated clock, not a real day's wait. Both servers are stopped.

| Slice | Check | Seen | How |
| --- | --- | --- | --- |
| 1 | `npm start`, create a link, visit it | `201`, then `302` to example.com and the page loaded | Browser |
| 1 | Unknown code | `404` | Browser |
| 2 | `ttl_days` of `0`, `366`, `1.5`, `"30"`, `null` | `400` with the planned message | Browser (`fetch` in the page) |
| 2 | `ttl_days: 30.0`, and the misspelled `ttlDays` | `201` for both | `curl` |
| 3 | No visible effect on its own | Covered by slice 4 | Not tried separately |
| 4 | `ttl_days: 1` link before expiry | `302`, no caching headers | Browser |
| 4 | Same TTL, clock moved one day and one second ahead | `410` | Browser and `curl` |
| 4 | `410` body and headers | Body `Gone`, no `Location` | `curl` |
| 4 | Link without a TTL, same moved clock | `302` | `curl` |

The exact millisecond boundary was checked only by the test suite.

## Verdict

**ready**

No blockers and no nits. All four slices match the plan, the ADR consequences hold, and the tests pass.

One thing to keep in mind, already decided in ADR 0004: a misspelled field such as `ttlDays` silently creates a permanent link.
