---
name: build
description: Implements a clear request, a ready brief or an accepted proposal, then proves the result. Use when the user asks to build, implement, code or fix something, to resume a spec, or says "construis", "implémente", "lance le brief".
argument-hint: "<request or spec> [-r] [-w] [--tasks ids] [-a] [--no-commit] [--no-push]"
---

# Build

Own the result, not a ceremony. A clear request is sufficient authorization
for its reversible, in-scope implementation: do not ask whether to start, and
do not turn a small fix into a brief, a proposal or an interview.

## Choose the path

**Clear request:** find the target and the success condition in the request
and the existing code. Ask only for a missing decision that changes the result.
No artifact file is needed.

**Spec:** read the exact artifact once. A brief (`brief.md` with its
`tasks.md`) must be `ready` or `in_progress`; a proposal must be `Accepted`,
with no `PROPOSAL.shipped` beside it; its design is section 6, its tasks
section 10 and its review findings section 11. `shipped` means done, not another run.
When a brief points to its accepted proposal, build the proposal only. Then,
before coding:

1. Load [steps/start.md](steps/start.md) for the branch and the
   progress file ([templates/trace.md](templates/trace.md)).
2. Compare the acceptance criteria with the tasks. A criterion of an approved
   brief that no task closes is still owed: say so, add a task for it to
   `tasks.md` and build it with the rest. In a proposal, or a run scoped by
   `--tasks`, only report it.
3. Order the tasks by dependency, shared APIs, data and build included. Keep
   their identifiers, and do not invent requirements or redesign.

**`-w`:** another spec is already running in this directory. Load
[steps/worktree.md](steps/worktree.md) and do not implement here. Never implied.

## Work

- Read the relevant code, fix the cause, change only what was asked and
  preserve unrelated work. Before writing a helper, a constant or a rule,
  search for the one the project already has and use it.
- Work solo. Ask before any delegation, reviews included, even with `-a`, and
  load [steps/delegation.md](steps/delegation.md) once it is approved.
- Keep a backup and an explicit approval for live data, destructive
  operations, publication and deployment. Editing a migration is not running
  it. Inspect what a command really does instead of trusting its name.
- Run one build or compiler at a time. A timeout does not prove the process
  ended: check the job before retrying, and stop retrying without new evidence.
- After two failed fixes of the same bug, stop patching: reproduce it with one
  command and find the cause before a third, with the `code-debug` skill when
  it is installed.
- A finding outside the task (a bug met on the way, a missing capability) gets
  one line in the final report, never silent work.
- A user stop ends the run.

## Prove

- Code: exercise the changed behaviour with the smallest real command or
  scenario, and take the commands from the project's own files. A trivial exit
  code 0 proves nothing.
- During the work, run only the checks the change touches. Once all the code of
  the run is written, run once the full check the project's instructions name,
  or without one its types, linter, tests and build.
- Permanent tests: follow the `test` skill, which decides whether one is due
  without asking. A reproducible bug gets its failing test before the fix.
- Data migration: a backup and a run on a real copy.
- Prose and simple configuration: a successful edit suffices unless the user
  or the project asks for a check.
- Reuse evidence until the code or its inputs change, and never ask the user
  to redo a check that already passed.
- Keep three states apart: implemented, checked, accepted by the user. Report
  a check you could not run; never work around a sandbox or a refusal.

## Commit and push

In a Git repository, commit each task or coherent unit as soon as its check is
green, before the next one: explicit paths, Conventional Commits, no unrelated
change, no signature. Then push it on the work branch; running build is the
authorization for that push, and a refused push is reported, not forced.

`base` is the spec's `base`, or the repository's default branch without a spec.
Never commit on it, unless the spec's `branch` is `base` itself or a clear
request comes from a project whose rules work directly on it. There, push only
when the user or the project instructions ask for it. Any other clear request
met on `base` stays uncommitted: say so and let the user choose between a commit
there and a work branch. `--no-push` keeps commits local, `--no-commit` turns
both off. Project rules on commits and pushes win.

## Finish

For a spec, load [steps/finish.md](steps/finish.md) when a task closes, when
the scope is complete, and when the user reports a merge.

When the work comes from a review report, tick each point delivered in it, with
`Fixed: <commit or proof>` at the end of its line, so `next` stops offering it.

Once all the work is done and checked, suggest in one line a `/skilva:review`
(`$skilva:review` in Codex) in a new session, whose fresh context catches more,
when the work:

- changed 200 lines or more, added plus deleted, new files included, lockfiles
  and generated files left out;
- or touches payments, access rights, deletion, private data or a data
  migration, whatever its size.

Count once, over the whole request or the complete spec, never per task. Below
that, say nothing about a review. Never start it. When the user asked Skilva for
the whole path, return to it instead: it runs the review in this session.

Report, in this order: the result, the exact proof, what is missing or
limited, where to see it running, and the next command as the last line.

`-a` takes the recommended answer instead of asking, never for a safety,
delegation, publication or pull request approval. `-r`
resumes a spec from its progress file. `--tasks T01,T02` limits the run to
those tasks and their finished dependencies.

## Verify external facts

Before stating an external fact (a version, an API, a price, a date, a
regulation, the behaviour of a tool or library, a person or company), search
first when the runtime offers web search: read the `websearch` skill and run
one quick search, then cite the source. One search per fact; `--deep` only on
request. Without web search, mark the claim unverified. Facts visible in the
repository or the request need no search.
