---
name: decide
description: Decide one open question from brief.md and record it as an ADR in decisions/.
argument-hint: "[which open question]"
allowed-tools: Read Write Glob Agent Skill
---

# Decide

## Read first

Read `brief.md`. If it's missing, tell the user to run `/software-factory:intake` first and stop.

Then read every file already in `decisions/`, in number order.

## Choose the mode

The question named by the user is: "$ARGUMENTS".

- **A question is named:** decide only that one question, by writing the ADR as described below. Don't start any subagents.
- **No question is named:** list every question in `brief.md` that no ADR covers yet. Give each one its own ADR number in advance. Start one subagent per question, all in parallel, and tell each to run `/software-factory:decide <that question>, ADR number NNNN`. Don't write any ADR yourself. When all have finished, compare the new ADRs, tell the user about any contradictions, list each decision in one line, and say that they are read-only from here on.

## Write the ADR

Write `decisions/NNNN-short-title.md`, where NNNN is the number given with the question, or the next number (starting at 0001) if none was given. Use three sections: **Context**, **Decision**, **Consequences**.

Never edit an existing ADR. To change a decision, write a new one that supersedes it.

Then tell the user that this ADR is read-only from here on.
