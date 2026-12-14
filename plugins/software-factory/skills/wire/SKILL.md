---
name: wire
description: Wire this factory to a GitHub repo, used as both context repo and issue tracker. Run once, before intake.
argument-hint: "[owner/repo]"
allowed-tools: Bash(gh *) Bash(date *) Read Write
disable-model-invocation: true
---

# Wire

## Check auth first

```!
gh auth status 2>&1
date -u +%Y-%m-%dT%H:%M:%SZ
```

If the output above doesn't say "Logged in", tell the user to run `gh auth login` and stop.

## Resolve the repo

Use the argument: "$0". If it's empty, run `gh repo view --json nameWithOwner -q .nameWithOwner`.

Verify access with `gh repo view <repo>`. If it fails, stop and write nothing.

## Write the config

If `.factory/config.json` already exists, show the user its current `repo` and ask whether to overwrite it. Don't replace an existing wiring silently.

Write `.factory/config.json`:

```json
{ "repo": "<owner/repo>", "tracker": "github-issues", "initializedAt": "<timestamp from above>" }
```

Then tell the user this config is read-only from now on. Later skills read it and never rewrite it.
