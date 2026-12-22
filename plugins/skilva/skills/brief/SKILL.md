---
name: brief
description: Writes a product brief and its task list, never the code. Use when a feature or an app needs a specification before implementation, or when the user says "fais un brief", "cadre cette fonctionnalité", "write a brief" or "write a spec".
argument-hint: "<idea> [-a] [--html]"
---

# Brief

Settle what to build and for whom, write it down, get the user's approval,
then stop. The brief stays silent on architecture and never implements.

## Interview

Read the request, the project instructions, `GLOSSARY.md` when there is one,
and any existing brief for this feature first: use the glossary's words, and
resume and update an existing brief, never duplicate it. Then ask only for the
product decisions still missing: user, problem, scope, constraints, edge and
error cases, observable success. Group related questions, use the runtime's
question form when there is one, and give a recommended answer with each. Then
end the turn and write no file until the answers arrive: a draft built on
guesses steers them. Stop asking once scope and observable success are clear.

For each action that changes data, money or rights, the criteria say who may do
it and what happens when it is refused, interrupted or run twice. Take the safe
answer yourself and list it as an assumption; ask only when it changes the
product.

With `-a`, take the recommended answers instead of asking and record each one
as an assumption. `-a` grants no external permission.

## Write

Write `docs/brief/<slug>/brief.md` and `tasks.md` from
[references/brief-template.md](references/brief-template.md), one folder per
feature. Derive the tasks from the acceptance criteria, as many as the work
needs: every criterion is closed by at least one task. Each task leaves
something that can be seen working from end to end and fits in one session. A
preparatory cleanup, when needed, is its own first task.

`Boundary` lists the paths this feature owns and those it must not touch,
which is what makes two briefs safe to run at the same time. It is not a file
inventory. Leave it out rather than guess.

In a Git repository, also write:

- `base`: the branch checked out now.
- `branch`: the same as `base` when the user or the project instructions work
  directly on it, otherwise `feat/<slug>`.

## Approve

The brief stays `draft` until the user approves it, because `ready` is what
lets build run it. Show the scope, what is out of scope and every assumption in
a few lines, then ask for approval. Apply corrections and ask again; on a yes,
set `status: ready`. With `-a`, set `ready` directly and list the assumptions
in the final report. A brief with an unanswered product question stays `draft`.

## Finish

Only once the brief is `ready`:

- Report the paths, then the build command in the harness syntax
  (`/skilva:build docs/brief/<slug>` in Claude Code), to run in a new session
  so it starts from a clean context.
- When a technical choice is still open (architecture, data model, library,
  integration), end instead by asking whether to run a proposal on it, with
  its command (`/skilva:propose docs/brief/<slug>`). Never start it yourself.
- Only for `--html` or an explicit request, run the shared renderer
  `../skilva/scripts/render.py <brief.md>`, relative to this skill's directory.
- Do not commit unless asked.

## Skilva handoff

When the user asked Skilva for the whole path, return the brief, its readiness
and the open decisions to it instead of a command: it goes on in this session
once the brief is `ready`. A request for a brief alone never authorizes
implementation. Never launch build yourself.

## Verify external facts

Before stating an external fact (a version, an API, a price, a date, a
regulation, the behaviour of a tool or library, a person or company), search
first when the runtime offers web search: read the `websearch` skill and run
one quick search, then cite the source. One search per fact; `--deep` only on
request. Without web search, mark the claim unverified. Facts visible in the
repository or the request need no search.

## Execution policy

Work solo. Ask before any subagent or reviewer, even with `-a`, and explain its
scope and benefit first. User stops and scope changes override pending steps.
