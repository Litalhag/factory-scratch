---
name: intake
description: Turn one GitHub issue into brief.md. Run after wire.
argument-hint: "[issue-number]"
allowed-tools: Bash(gh *) Read Write
---

# Intake

## Read the config

Read `.factory/config.json`. If it's missing, tell the user to run `/software-factory:wire` first and stop. Never change this file.

## Pick one issue

Use the repo from the config. The issue number given is: "$0".

- If a number was given, run `gh issue view <number> --repo <repo> --json number,title,body`.
- If it's empty, take the oldest open issue: `gh issue list --repo <repo> --state open --search "sort:created-asc" --limit 1 --json number,title,body`.

If there is no issue, say so and stop. Tell the user which issue you picked and why.

## Write brief.md

Write `brief.md`. Start with a title line `# Brief: <issue title>`, then a line `Source: <issue url>, #<number>`. Then add three sections:

1. **The problem**, in your own words.
2. **What the issue makes explicit.**
3. **What it leaves undecided.**

Don't propose solutions or make decisions. Stop as soon as `brief.md` is written.
