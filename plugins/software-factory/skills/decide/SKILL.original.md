---
name: decide
description: Decide one open question from brief.md and record it as an ADR in decisions/.
argument-hint: "[which open question]"
allowed-tools: Read Write Glob
---

# Decide

## Read first

Read `brief.md`. If it's missing, tell the user to run `/software-factory:intake` first and stop.

Then read every file already in `decisions/`, in number order.

## Pick one open question

The question named by the user is: "$ARGUMENTS". If that's empty, pick the single open question that most blocks a plan and isn't decided yet. Say which one and why, in one line.

Decide only that one question.

## Write the ADR

Write `decisions/NNNN-short-title.md`, where NNNN is the next number, starting at 0001. Use three sections: **Context**, **Decision**, **Consequences**.

Never edit an existing ADR. To change a decision, write a new one that supersedes it.

Then tell the user that this ADR is read-only from here on.
