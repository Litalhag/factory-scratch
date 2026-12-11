---
name: build
description: Build the slices in plan.md, one commit per slice. With a slice number, build that one slice in an isolated git worktree.
argument-hint: "[slice-number]"
allowed-tools: Bash Read Write Edit Glob Grep
---

# Build

## Read first

Read `plan.md` and every ADR in `decisions/`, in number order. Both are read-only: never edit them. If `plan.md` is missing, tell the user to run `/software-factory:plan` first and stop.

Run `git log --oneline`. A slice with a `Slice N:` commit is already done, so skip it.

## Rules for every slice

- Do only what the plan says for that slice. If it can't be done as written, stop and say why.
- The app is wherever `package.json` is (here: `src/`). Run `npm install` there if `node_modules` is missing, and run the tests there with `npm test`.
- Commit only after the tests pass. If they fail, stop and don't commit.
- One commit per slice, titled `Slice N: short description`. Stage only the files that slice changed.
- Never push.

## Mode

The slice number given is: "$ARGUMENTS".

### No number: build all remaining slices

Build them in order, in the current folder, following the rules above.

### A number: build only that slice, isolated

1. If that slice is already committed, say so and stop. If an earlier slice isn't committed yet, say so and stop.
2. Create a worktree on a new branch: `git worktree add ../<project-folder>-slice-N -b slice-N`. Do all the work for this slice inside it.
3. Fetch the real issue again with `gh issue view <number> --json title,body`. Take the number from the `Source:` line in `brief.md`, or from `issue #N` in its title if there is no such line. Confirm the slice still fits the issue. If it doesn't, stop and explain.
4. Build the slice, run the tests and commit it, following the rules above.
5. In the main folder, merge with `git merge --ff-only slice-N`. Then remove the worktree and delete the branch. Say so out loud. If the merge fails, keep the worktree, explain and stop.
6. Post a short summary of what landed with `gh issue comment <number>`.

## At the end

List each slice you built with its commit and test result.
