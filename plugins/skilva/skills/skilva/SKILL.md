---
name: skilva
description: Picks the right Skilva skill and carries a task from idea to reviewed code. Use when the user names Skilva, hesitates on the approach, or wants the whole path, as in "occupe-toi de tout" or "from idea to done". Not when one other skill covers it.
---

# Skilva

Take the shortest path that is enough.

## Rules

- **The chosen skill owns its procedure and its approvals:** never repeat or
  replace them here.
- **Stop at each approval and wait for the answer**, on the whole path too. Asking
  for the whole path never approves a brief or a proposal, nor consents to agents,
  a publication or an installation. The only agents it covers are the readers of
  the review `build` or `debug` runs.
- **The only push the whole path covers** is the one `build` or `debug` makes of
  its work branch, under build's and the project's rules.
- **Never add `-a`, `--deep`** or another option that stands for consent yourself.
- **Advice only:** answer, name the shortest path and stop without changing
  anything. Read a skill's `SKILL.md` before explaining how it works: the table of
  step 1 only orients.

## Step 1: Choose

Read the request, the project instructions and what already exists. Ask only
what would change the path, the scope or the safety, grouped in one message
with a recommended answer. With no request, ask what result the user wants.

| The user wants | Skill |
|---|---|
| to settle what to build, for whom, within which limits, or to finish a `draft` brief | `brief` |
| to settle a technical choice that is costly to undo, or to finish a proposal not `Accepted` yet | `propose` |
| a clear change, a bug whose cause is clear, a `ready` or `in_progress` brief or an `Accepted` proposal built | `build` |
| a bug whose cause is unknown, comes and goes, or a slowdown | `debug` |
| tests to add or to judge | `test` |
| code read in depth, without fixing it | `review` |
| a current or external fact, a comparison of sources | `websearch` |
| to learn from a session that went badly | `debrief` |
| points of a review report fixed | the skill each point names after `->` |
| to resume, or to see what is left open | `next` |
| to go on now with a fresh context | `nap` |
| to stop here and keep the thread, or to log progress | `save` |

A bug or a large change does not call for a brief by itself.

**Done when:** one skill is chosen, or the advice is given.

## Step 2: Run

1. **Announce** in one sentence which skill you use and why.
2. **Invoke** it with the harness's skill tool, or read its whole `SKILL.md` when
   there is none. Give it the goal, the limits, the decisions made and the files
   already produced, so that it asks nothing twice.

**The skill is missing:** say so before anything else. Offer to install it or to
do the work without it, and never claim to have used it.

**Done when:** the skill has reached its own end, or waits for the user.

## Step 3: Go on or stop

First close what the skill leaves. Never redo finished work.

- A review point it delivered, and did not tick itself, gets ticked in its report
  with `Fixed: <commit or path>`.
- `build` and `debug` run their own review, corrections and full check: never
  start a second review of the same work.

Then take the case that fits:

- **The user asked for the whole path:** take the next step of "The whole path",
  in this session.
- **The user picked points in a review or changes in a debrief:** that is a request,
  run them here with the skill each one names. The others stay as they are.
- **Otherwise** stop, and give the command of the next useful skill, to run in a
  new session after a brief or a proposal.

Write commands as `/skilva:build` in Claude Code and `$skilva:build` in Codex.

**Done when:** the whole path is finished, or the next command is given.

## Reference

### The whole path

One skill at a time, from the first step not settled yet. Skip a step whose
condition is not met.

| Step | Take it when | Go on once |
|---|---|---|
| 1. `brief` | what to build or its limits are still open | the user approved it: `ready` |
| 2. `propose` | a technical choice costly to undo is still open | the user accepted it: `Accepted` |
| 3. `build` | there is something to build | the work is done, its own review closed and its full check passed |

For a bug whose cause is unknown, `debug` takes the place of these steps.

### Lead other sessions

Only when the user has you lead them, one per batch:

- **At the start,** ask the user for every approval the batches will need.
- **To each session,** give the outcome, the limits, the decisions and the files,
  and let its skill choose the proof. Extra demands, such as a red for every guard
  or the full check at each round, cost more than the code itself.
- **The full check** runs once per batch, at its end.
- **When a session waits on a command,** look at that command yourself past its
  time limit: "I am waiting" is not progress.
