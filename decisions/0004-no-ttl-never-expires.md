# 0004: A link created without `ttl_days` never expires

## Context

Issue #1 makes expiry optional and does not say what a link gets when no TTL is sent. [0002](0002-ttl-days-field-and-validation.md) names the field `ttl_days` and rejects invalid values, but leaves the case where the field is absent open. [0001](0001-store-expiry-as-timestamp.md) lets `expires_at` be null, meaning the link has no expiry.

Options considered:

1. **Never expire.** This is how snipshort behaves today, and existing clients need no change.
2. **Apply a default TTL**, such as 365 days. Links would no longer pile up forever by default, but clients that send only `url` would start getting links that stop working, and expiry would no longer be optional in practice.

## Decision

A `POST /links` request that has no `ttl_days` field creates a link that never expires. Its `expires_at` is null, and no default TTL applies.

## Consequences

- Clients that send only `url` see no change in behavior.
- Visiting such a link never returns `410 Gone`.
- The redirect path has to treat a null `expires_at` as live before comparing times, because in JavaScript `Date.now() >= null` is true.
- A misspelled field name such as `ttlDays` creates a permanent link with a `201` and no error.
- Only leaving the field out means "never expires". Sending `"ttl_days": null` still gets `400`, as 0002 decided.
- "Never expires" is about time-based expiry only. It does not promise that the link is stored durably: `server.js` keeps links in memory, so a restart loses them all.
- Still open: what happens to expired data.
