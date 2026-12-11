#!/usr/bin/env bash
# Builds a tiny example project with only ONE decision, so /plan has gaps to find.
set -euo pipefail

mkdir -p decisions src

cat > brief.md <<'EOF'
# Brief: Add link expiry to snipshort (issue #1)

## The problem
Short links live forever. Some should stop working after a while.

## What the issue makes explicit
- Optional expiry, set as a TTL in days when a link is created.
- An expired link returns 410 Gone instead of redirecting.

## What it leaves undecided
- How the expiry is stored.
- Which TTL values are valid, and what happens to invalid ones.
- What a link created without a TTL does.
EOF

cat > decisions/0001-store-expiry-as-timestamp.md <<'EOF'
# 0001: Store expiry as a timestamp

## Context
The issue adds a TTL in days.

## Decision
Store `expires_at` as an absolute UTC timestamp.

## Consequences
Valid TTL values and the behaviour without a TTL are not decided here.
EOF

cat > src/server.js <<'EOF'
const express = require("express");
const crypto = require("crypto");

const app = express();
app.use(express.json());
const links = new Map();

app.post("/links", (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "url is required" });
  const code = crypto.randomBytes(4).toString("hex");
  links.set(code, { url, createdAt: new Date().toISOString() });
  res.status(201).json({ code, url });
});

app.get("/:code", (req, res) => {
  const link = links.get(req.params.code);
  if (!link) return res.status(404).send("Not found");
  res.redirect(link.url);
});

app.listen(process.env.PORT || 3200);
EOF
