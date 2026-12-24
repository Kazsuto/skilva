---
name: brief
description: Writes a product brief and its task list, never the code. Use when a feature or an app needs a specification before implementation, or when the user says "fais un brief", "cadre cette fonctionnalité", "write a brief" or "write a spec".
argument-hint: "<idea> [-a] [--html]"
---

# Brief

Settle what to build and for whom, write it down, get the user's approval, then
stop.

## Rules

- **Never implement**, and never launch build or a proposal yourself: a request
  for a brief does not authorize them.
- **No architecture:** the brief stays silent on it.
- **Work solo.** Ask before any subagent or reviewer, even with `-a`, and explain
  its scope and benefit first.
- **User stops and scope changes** override pending steps.

## Options

| Option | Effect |
|---|---|
| `-a` | Take the recommended answers instead of asking, record each one as an assumption, and skip the approval of step 4. It grants no external permission. |
| `--html`, or an explicit request for a page | At the end, run the shared renderer `../skilva/scripts/render.py <brief.md>`, relative to this skill's directory. |

## Step 1: Read

- The request, the project instructions, and `GLOSSARY.md` when there is one:
  use its words.
- In an existing project, the code the feature touches, to learn what it does
  today, not to design.

**A brief for this feature already exists:** its status decides.

- `draft` or `ready`: resume it, never write a second one.
- `in_progress`: resume it too, from its own `branch`, where the ticked boxes
  are. On another branch, say so and ask before switching. A change that touches a
  task already built gets a new task.
- `shipped`: leave it as is. Write a new brief that links to it and starts from
  what the feature does today.
- `superseded`: its `proposal` carries the work now. Write nothing, say so and
  give the command that reopens it, `/skilva:propose <proposal>`. When that
  proposal is shipped, write a new brief as above.

**Done when:** every fact the project can show has been looked up. It is yours to
find, never a question.

## Step 2: Ask

Ask only for the product decisions still missing: user, problem, scope,
constraints, edge and error cases, observable success.

- **Group** related questions in one message, with the runtime's question form
  when there is one. A question that depends on another one still open waits for
  the next message.
- **Recommend** an answer to each, worded so that a plain "yes" accepts it.
- **Contradiction or double meaning:** when the code contradicts what the user
  says, or one of their words could mean two things, show both and ask which is
  right.
- **A rule with several cases:** settle it on a concrete situation, the awkward
  one included.
- **Data, money or rights:** for each action that changes them, settle who may do
  it and what happens when it is refused, interrupted or run twice. Take the safe
  answer yourself and list it as an assumption; ask only when it changes the
  product.

Then end the turn and write no file until the answers arrive: a draft built on
guesses steers them.

**Done when:** scope and observable success are clear, and each product decision
is either answered or listed as an assumption. Stop asking there.

## Step 3: Write

Write `docs/brief/<slug>/brief.md` and `tasks.md` from
[references/brief-template.md](references/brief-template.md), one folder per
feature.

**Acceptance criteria** include every answer of step 2 that changes what the user
will observe, and those on data, money and rights.

**Boundary** lists the paths this feature owns and those it must not touch, which
is what makes two briefs safe to run at the same time. It is not a file
inventory. Leave it out rather than guess.

**`base` and `branch`**, in a Git repository only:

- `base`: the branch checked out now.
- `branch`: the same as `base` when the user or the project instructions work
  directly on it, otherwise `feat/<slug>`.

**Tasks** come from the acceptance criteria, as many as the work needs:

- Each one leaves something that can be seen working from end to end, and fits
  in one session.
- Each one depends only on tasks placed before it.
- A preparatory cleanup, when needed, is its own first task.
- One mechanical change that would break the whole code at once, such as a
  rename used everywhere, cannot be cut that way. Add the new form beside the
  old, move the uses over in batches, then remove the old: one task each, with the
  project still working at the end of each.

**Done when:** every criterion can be checked without reading code and is closed
by at least one task. Otherwise fix the criteria or the tasks before showing them.

## Step 4: Approve

The brief stays `draft` until the user approves it, because `ready` is what lets
build run it. Changing a `ready` or `in_progress` brief sets it back to `draft`
first: the yes covered the earlier version. Keep its `base`, its `branch` and the
boxes already ticked in `tasks.md`.

1. Show the scope, what is out of scope and every assumption in a few lines, then
   the tasks, one line each.
2. Ask for approval. Apply corrections and ask again.
3. On a yes, set `status: ready`.

With `-a`, set `ready` directly and list the assumptions in the final report.

**Done when:** the status is `ready`. A brief with an unanswered product question
stays `draft`.

## Step 5: Finish

Do not commit unless asked. Report the paths, then end with the first case that
fits:

1. **The user asked Skilva for the whole path:** return the brief, its readiness
   and the open decisions to it, with no command. It goes on in this session once
   the brief is `ready`.
2. **A technical choice is still open** (architecture, data model, library,
   integration): ask whether to run a proposal on it, with its command,
   `/skilva:propose docs/brief/<slug>`.
3. **Otherwise:** give the build command, `/skilva:build docs/brief/<slug>`, to
   run in a new session so it starts from a clean context.

Write commands as above in Claude Code, and as `$skilva:build` in Codex.

**Done when:** the paths are reported and the reply ends with one of these cases.

## Reference

### Verify external facts

Before stating an external fact (a version, an API, a price, a date, a
regulation, the behaviour of a tool or library, a person or company), search
first when the runtime offers web search: read the `websearch` skill and run
one quick search, then cite the source. One search per fact; `--deep` only on
request. Without web search, mark the claim unverified. Facts visible in the
repository or the request need no search.
