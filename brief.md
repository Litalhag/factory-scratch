# Brief: Add link expiry to snipshort (issue #1)

Source: https://github.com/Litalhag/factory-scratch/issues/1, #1

## The problem

snipshort shortens URLs and keeps every short link forever. Some links should only work for a limited time, so whoever creates a link needs a way to give it a lifetime, and the link has to stop redirecting once that lifetime is over.

## What the issue makes explicit

- Expiry is set when a short link is created.
- Expiry is optional.
- It is expressed as a TTL in days.
- After a link expires, visiting it returns `410 Gone` and does not redirect.

## What it leaves undecided

The issue names these two as open:

- How the expiry is stored.
- What happens to an expired link's data afterward.

It also does not say:

- What a link created without a TTL does. "Optional" and today's behavior suggest it never expires, but the issue does not state this.
- Which values of TTL are valid (zero, negative, fractional, a maximum) and what happens when an invalid one is sent.
- How the creator passes the TTL (the parameter's name and the interface it belongs to).
- When exactly a link expires: a number of 24-hour periods after creation, or at a day boundary, and in which time zone.
- Whether existing links are affected.
- Whether a link's expiry can be changed, extended or removed after creation.
- Whether the creation response, or anything else, shows when a link will expire.
- What the `410 Gone` response contains.
- Whether an expired short code can ever be reused.
- What happens when someone shortens a URL that already has a short link with a different or lapsed expiry.
