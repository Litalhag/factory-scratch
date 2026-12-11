---
name: plan
description: Turn brief.md and the ADRs in decisions/ into an approved plan.md. Run after decide.
allowed-tools: Read Glob Grep Write
---

# Plan

## Read first

Read `brief.md`, then every ADR in `decisions/`, in number order. Never edit any of them.

If `brief.md` is missing, tell the user to run `/software-factory:intake` first and stop.

## Don't guess

Read the code the change touches. If there's no code to plan against, or the plan needs a decision that no ADR covers, stop and say exactly what is missing. Write nothing.

## Plan in Plan Mode

Enter Claude Code's Plan Mode. Work out which files change and in what order.

- Split the work into slices small enough to commit one at a time.
- Each slice names the ADR it follows, by number.
- Add an "Out of scope" section for what is deliberately left for later.

Present the plan for approval.

## Write plan.md

Only after the user approves the plan, write `plan.md`. This is the only file you may write.
