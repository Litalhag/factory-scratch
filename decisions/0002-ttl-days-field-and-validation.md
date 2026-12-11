# 0002: TTL is sent as `ttl_days`, a whole number from 1 to 365

## Context

Issue #1 makes expiry optional and expresses it as a TTL in days, set when a link is created. It does not say what the field is called, which values are valid, or what happens when an invalid one is sent.

Links are created with `POST /links`, which takes a JSON body and already answers a missing `url` with `400` and an `{ "error": ... }` body (`server.js`). The source was added after [0001](0001-store-expiry-as-timestamp.md), which says it was not in the repository. That decision still holds.

## Decision

- The TTL is sent in the `POST /links` JSON body as `ttl_days`.
- A valid value is a JSON number that is a whole number from 1 to 365, both ends included.
- Any other value sent in `ttl_days` gets `400`. This includes `0`, negative numbers, fractions, numbers above 365, strings such as `"30"`, booleans, arrays, objects and `null`.
- Invalid values are rejected, never rounded, converted or capped.

## Consequences

- A rejected request creates no link, so validation has to happen before the link is stored.
- The error response should follow the existing `{ "error": ... }` shape and name `ttl_days`.
- A client that sends `"ttl_days": null` to mean "no expiry" gets `400`. It has to leave the field out.
- `30.0` is accepted, because JSON parsing in JavaScript cannot tell it apart from `30`.
- A lifetime longer than 365 days cannot be requested. Raising the limit needs a new ADR.
- A misspelled field name such as `ttlDays` is not a value of `ttl_days`, so this rule does not reject it.
- Leaving `ttl_days` out is not invalid input, since the issue makes expiry optional. What such a link gets is still open.
- Still open: the exact moment of expiry, behavior when no TTL is sent, and what happens to expired data.
