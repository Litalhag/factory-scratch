# 0001: Store expiry as an absolute timestamp on the link

## Context

Issue #1 adds an optional expiry to snipshort links, given as a TTL in days when the link is created. After expiry, visiting the link returns `410 Gone` instead of redirecting. The issue leaves open how the expiry is stored.

The snipshort source and its data store are not in this repository, so this decision does not depend on a particular storage engine.

Options considered:

1. **Store the expiry instant** (`expires_at`), computed once at creation.
2. **Store the TTL** and derive the instant from the creation time on each visit. This needs a reliable creation time on every link, and a later change to the calculation rule would silently move the expiry of existing links.
3. **Use the data store's native record expiry**, which deletes the record when it lapses. This depends on the store supporting it, and also decides what happens to expired data. A deleted record cannot be told apart from a code that never existed, so `410 Gone` would need a second record.

## Decision

Each link record gets a nullable `expires_at` field holding an absolute instant in UTC.

- It is computed from the TTL when the link is created. The TTL itself is not stored.
- A null value means the link has no expiry.
- The redirect path compares `expires_at` with the current time on every visit. Whether a link is expired is derived from that comparison, not kept as a separate flag.

## Consequences

- Returning `410 Gone` needs no background job: an expired link is detected when it is visited.
- Existing records can take a null value, so adding the field requires no backfill. Whether existing links should stay without an expiry is still open.
- The original TTL cannot be read back from the record. If it is ever needed, it has to be stored as well.
- Any cache in front of the redirect must not keep serving a redirect past `expires_at`. This includes browser caching of permanent redirects.
- Whatever is later decided about expired data must keep enough to tell an expired code from an unknown one, so that it still returns `410 Gone`.
- Still open: the exact moment of expiry (the rule that turns a TTL into `expires_at`), valid TTL values, behavior when no TTL is sent, and what happens to expired data.
