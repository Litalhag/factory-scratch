---
name: review
description: Check what /build committed against plan.md and every ADR, try the running app, and write review.md.
allowed-tools: Bash Read Write Glob Grep mcp__playwright
---

# Review

## Read first

Read `plan.md` and every ADR in `decisions/`, in number order. Both are read-only: never edit them. If `plan.md` is missing, tell the user to run `/software-factory:plan` first and stop.

You judge the work. You don't fix it: never edit code and never commit. The only file you write is `review.md`.

## What was actually built

Run `git log --oneline`, then `git show` for each `Slice N:` commit. If there are none, tell the user to run `/software-factory:build` first and stop. Judge the committed code, not the plan's description of it.

## Check

- Each slice against what the plan says it should do. Note anything missing or extra.
- Each ADR's **Consequences**, one at a time, with a file and line.
- Run `npm test` in the folder that has `package.json` (here: `src/`).

## Behaviour

If Playwright MCP is connected, try the real app: one real scenario for each slice that changed behaviour.

- Start your own server from `src/` on a free port, for example `PORT=3299`. Check that the port is free first, so you don't test an older server by mistake.
- Report what you actually saw, and say which checks used the browser and which used `curl`.
- Stop only the server you started.

If Playwright isn't connected, say so plainly. Never claim a check you didn't run.

## Write review.md

Use these sections: **Against the plan**, **Against the decisions**, **Behaviour**, **Verdict**.

For each problem, give the file, the line and whether it's a blocker or a nit. The verdict starts with `ready` or `not ready`. If not ready, list what must be fixed first.
