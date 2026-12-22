---
name: skilva
description: Picks the right Skilva skill for a request and carries a task from idea to reviewed code, stopping at each approval. Use when the user names Skilva, does not know which approach to take, or wants the whole path handled, as in "occupe-toi de tout", "du cadrage jusqu'au code relu" or "take it from idea to done". Not for a request that one other skill covers.
---

# Skilva

Take the shortest path that is enough. The chosen skill owns its procedure and
its approvals: never repeat or replace them here.

## Choose

Read the request, the project instructions and what already exists. Ask only
what would change the path, the scope or the safety, grouped in one message
with a recommended answer. With no request, ask what result the user wants.

| The user wants | Skill |
|---|---|
| to settle what to build, for whom, within which limits | `brief` |
| to settle a technical choice that is costly to undo | `propose` |
| a clear change, a fix, a `ready` brief or an `Accepted` proposal built | `build` |
| tests to add or to judge | `test` |
| code read in depth, without fixing it | `review` |
| a current or external fact, a comparison of sources | `websearch` |
| to resume, or to see what is left open | `next` |
| to go on now with a fresh context | `nap` |
| to stop here and keep the thread, or to log progress | `save` |

A bug or a large change does not call for a brief by itself. A hard bug goes
through the `code-debug` skill when it is installed, otherwise through `build`.
For advice only, answer, name the shortest path and stop without changing
anything.

## Run

1. Say in one sentence which skill you use and why.
2. Invoke it with the harness's skill tool, or read its whole `SKILL.md` when
   there is none. Give it the goal, the limits, the decisions made and the
   files already produced, so that it asks nothing twice.
3. When it ends, look at what remains. Never redo finished work. A review point
   the skill delivered gets ticked in its report, with `Fixed: <commit or path>`.
   - The user asked for the whole path: go on in this session, one skill at a
     time, stopping at each approval.
   - Otherwise stop, and give the command of the next useful skill, to run in a
     new session after a brief or a proposal. Points picked in a review are a
     request: run them here.

A request for the whole path is never the approval of a brief or a proposal,
nor consent to agents, a publication or an installation. The only push it covers
is the one `build` makes of its work branch, under build's and the project's
rules. Never add `--deep` or another option that stands for consent yourself.

If the skill you need is missing, say so before anything else. Offer to install
it or to do the work without it, and never claim to have used it.

Write commands as `/skilva:build` in Claude Code and `$skilva:build` in Codex.
