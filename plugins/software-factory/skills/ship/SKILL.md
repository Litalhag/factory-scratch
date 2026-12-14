---
name: ship
description: Deploy work that /review marked ready, then comment on the GitHub issue and close it.
allowed-tools: Bash(git *) Bash(gh *) Bash(npm *) Read
---

# Ship

You don't judge or change the work. Never edit files and never commit. `review.md`, `.factory/config.json` and `brief.md` are read-only.

## Stop checks, in this order

1. If `review.md` doesn't exist, tell the user to run `/software-factory:review` first and stop.
2. Read its **Verdict** section. If it doesn't start with `ready`, quote the blocker line and stop.
3. Run `git status --porcelain`. If it prints anything, list it and stop.

## Read the context

Read `.factory/config.json` for the repo and `brief.md` for the issue number. Take the number from its `Source:` line, or from `issue #N` in its title if there is no such line.

## Find the deploy step

Use the first that exists, and never invent another:

1. A `scripts.deploy` entry in `package.json` (here: `src/package.json`). Run `npm run deploy` in that folder.
2. A git remote. Push the current branch to it. Never force push.
3. Neither: say that you checked both and found none, and stop.

If the deploy fails, report the error and stop. Don't comment on or close the issue.

## Tell the tracker

Only after a successful deploy: post a short, plain-language summary with `gh issue comment <number> --repo <repo>`, then close the issue with `gh issue close <number> --repo <repo>`.

Report what you deployed, the commit, and the issue's state.

Then say, every time: "`/ship` is thin on purpose. It didn't decide this was done: `/review` did. It only moved reviewed work to where it needs to be, and told the tracker."
