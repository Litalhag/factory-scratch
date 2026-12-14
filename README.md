# Software factory: from a GitHub issue to tested code

![Tests](https://github.com/Litalhag/factory-scratch/actions/workflows/test.yml/badge.svg)

A learning project: a Claude Code plugin that takes a GitHub issue to reviewed code in small, recorded steps. The practice task is adding link expiry to **snipshort**, a small link shortener.

## The flow

| Skill | What it does | Leaves behind |
|---|---|---|
| `wire` | connects to a GitHub repo | `.factory/config.json` |
| `intake` | summarizes one issue and its open questions | `brief.md` |
| `decide` | records decisions | `decisions/` |
| `plan` | plans small slices and waits for approval | `plan.md` |
| `build` | builds one commit per slice, after tests pass | code and commits |
| `review` | checks the code against the plan and decisions | `review.md` |
| `ship` | deploys reviewed work and closes the issue | comment on the issue |

The idea behind it: don't guess, record each decision, and check what was actually built.

One difference from the workshop version: `decide` with a named question records that one decision. With no question named, it hands each open question to its own subagent, in parallel, and then checks the results for contradictions.

## Follow one feature from start to finish

1. [The brief](brief.md): what the issue asks, and what it leaves open
2. Decisions: [storing expiry](decisions/0001-store-expiry-as-timestamp.md), [valid values](decisions/0002-ttl-days-field-and-validation.md), [the exact expiry moment](decisions/0003-expiry-instant-n-times-24-hours.md), [no expiry given](decisions/0004-no-ttl-never-expires.md)
3. [The plan](plan.md): four small slices, one commit each
4. [The code](src/server.js) and [its tests](src/server.test.js)
5. [The review](review.md): the code checked against the plan and decisions

## Run a skill

```
claude --plugin-dir plugins/software-factory -p "/software-factory:intake"
```

You need Claude Code and the GitHub CLI (`gh`), logged in. Skills run with your own permissions, so read them first.

## The app

```
cd src
npm install
npm test
npm start          # http://localhost:3200
```

Create a link that expires after one day:

```
curl -X POST localhost:3200/links -H 'Content-Type: application/json' -d '{"url":"https://example.com","ttl_days":1}'
```

- `ttl_days` is optional: a whole number from 1 to 365. Without it, the link never expires.
- An expired link returns `410 Gone`.
- The app has no web page, and links are kept in memory, so a restart loses them.

## Credits

Built while following the *Professional Vibe Coding in Claude* workshop by Nir Kaufman. The workshop provided the process and the starting app. The skills and code here were written with Claude Code.
