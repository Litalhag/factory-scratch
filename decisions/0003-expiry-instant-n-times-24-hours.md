# 0003: A link expires N times 24 hours after creation

## Context

Issue #1 gives the TTL in days and does not say when exactly a link expires. [0001](0001-store-expiry-as-timestamp.md) stores an absolute UTC instant in `expires_at`, and [0002](0002-ttl-days-field-and-validation.md) makes `ttl_days` a whole number from 1 to 365. Neither says how `ttl_days` becomes `expires_at`, or whether a link is still live at that instant.

Options considered:

1. **N periods of 24 hours** after creation. Every link with the same TTL lives equally long, and no time zone is involved.
2. **A day boundary**, such as the end of the Nth day. This needs a chosen time zone, and the actual lifetime depends on the time of day the link was created.

## Decision

- `expires_at` is the creation time plus `ttl_days` times 24 hours (86,400,000 ms each).
- A link is expired when the current time is at or after `expires_at`. It is live only while the current time is before it.

## Consequences

- A link with `ttl_days: 1` created at 2026-12-11T10:00:00.000Z has `expires_at` 2026-12-12T10:00:00.000Z. It redirects at 09:59:59.999Z that day and returns `410 Gone` from 10:00:00.000Z.
- Time zones, daylight saving changes and leap days do not alter a link's lifetime. A link may expire at a different local clock time from the one it was created at.
- `createdAt` and `expires_at` should be derived from a single reading of the clock, so that they differ by exactly the TTL.
- The comparison is between instants, to the millisecond, using the server's clock.
- Tests at the boundary need to control the current time.
- Still open: behavior when no TTL is sent, and what happens to expired data.
