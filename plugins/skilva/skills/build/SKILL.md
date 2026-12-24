---
name: build
description: Implements a clear request, a ready brief or an accepted proposal, then proves the result. Use when the user asks to build, implement, code or fix something, to resume a spec, or says "construis", "implémente", "lance le brief".
argument-hint: "<request or spec> [-w] [--tasks ids] [-a] [--no-commit] [--no-push]"
---

# Build

Turn a clear request, a ready brief or an accepted proposal into working code,
with the proof that it works.

A **unit** is one task of a spec, or one coherent piece of a clear request. Steps
2 to 4 repeat for each unit. The other steps run once.

## Rules

- **Start without asking:** a clear request is sufficient authorization for its
  reversible, in-scope implementation. Do not turn a small fix into a brief, a
  proposal or an interview.
- **Solo:** ask before any delegation, even with `-a`, and load
  [steps/delegation.md](steps/delegation.md) once it is approved. The only
  exception is the readers of step 5, which need no question.
- **Danger:** live data, destructive operations, publication and deployment need a
  backup and an explicit approval. Editing a migration is not running it. Inspect
  what a command really does instead of trusting its name.
- **Stop:** a user stop ends the run.

## Options

| Option | Effect |
|---|---|
| `--tasks T01,T02` | Build only those tasks and their finished dependencies. |
| `-w` | Prepare a separate worktree for the spec, and implement nothing here. |
| `-a` | Take the recommended answer instead of asking, never for a safety, delegation, publication or pull request approval. |
| `--no-push` | Keep the commits local. |
| `--no-commit` | Neither commit nor push. |

## Step 1: Choose the path

### A clear request

Find the target and the success condition in the request and the existing code.
Ask only for a missing decision that changes the result. No artifact file is
needed.

A bug whose cause is not known yet goes to the `debug` skill first, before any
fix: it finds the cause, fixes it and proves it. A bug whose cause is already
clear stays here.

### A spec

Read the exact artifact once and name its title before starting. When the user
gave no path and several could fit, ask which.

| Artifact | Can be built when | Holds |
|---|---|---|
| Brief: `brief.md` with its `tasks.md` | `status` is `ready` or `in_progress` | criteria in `brief.md`, tasks in `tasks.md` |
| Proposal: `PROPOSAL.md` | `status` is `Accepted`, with no `PROPOSAL.shipped` beside it | design in section 6, tasks in section 10, review findings in section 11 |

Any other status stops the run: say which one. `shipped` means done, not another
run. When a brief points to its accepted proposal, build the proposal only.

Then, before coding:

1. Load [steps/start.md](steps/start.md) for the branch and the
   progress file ([templates/trace.md](templates/trace.md)).
2. Compare the acceptance criteria with the tasks. A criterion of an approved
   brief that no task closes is still owed: say so, add a task for it to
   `tasks.md` and build it with the rest. In a proposal, or a run scoped by
   `--tasks`, only report it.
3. Order the tasks by dependency, shared APIs, data and build included. Keep
   their identifiers, and do not invent requirements or redesign.
4. When the scope will not fit one session, group the tasks into batches that
   each end in a working state. Build the first, then end with the `--tasks`
   command of the next one, for a new session: a long session keeps losing its
   context and reads the same files again. A user who asked for everything
   without stopping gets the batches one after the other in this session.
   Group the tasks that share the same code and lead to one visible result. A
   task heavy enough to fill a session stays alone. Read for the unit at hand,
   not for the next ones.

### A spec beside another one (`-w`)

Another spec is already running in this directory. Load
[steps/worktree.md](steps/worktree.md) instead of the list above: the run ends
with it. Never implied.

**Done when:** the target and the success condition are known and, for a spec, its
branch and its progress are ready.

## Step 2: Work (each unit)

- **Scope:** read the relevant code, fix the cause, change only what was asked
  and preserve unrelated work. A finding outside the task (a bug met on the way, a
  missing capability) gets one line in the final report, never silent work.
- **Reuse:** before writing a helper, a constant or a rule, search for the one the
  project already has and use it.
- **Stubborn bug:** after two failed fixes of the same bug, stop patching:
  reproduce it with one command and find the cause before a third, with the
  `debug` skill.

### Long commands

- Run one build or compiler at a time. Checks that share no output may run
  together.
- Give every long or background command a time limit, about twice its usual
  duration, cleanup commands included. Silent past it: read its log and its
  process, then say what blocks instead of waiting.
- A timeout does not prove the process ended: check the job before retrying, and
  stop retrying without new evidence.

**Done when:** the code of the unit is written.

## Step 3: Prove (each unit)

Run only the checks the change touches, filtered to the scenario concerned.

| Change | Proof |
|---|---|
| Code | the changed behaviour, exercised with the smallest real command or scenario, taken from the project's own files; a trivial exit code 0 proves nothing |
| Reproducible bug | its failing test, before the fix |
| Data migration | a backup and a run on a real copy |
| Prose, simple configuration | the successful edit, unless the user or the project asks for a check |

Permanent tests follow the `test` skill, which decides whether one is due without
asking.

### Evidence

- Reuse it until the code or its inputs change, and never ask the user to redo a
  check that already passed.
- Keep three states apart: implemented, checked, accepted by the user.
- Report a check you could not run; never work around a sandbox or a refusal.

**Done when:** the checks the unit touches are green. A red one goes back to
step 2, never on to the commit.

## Step 4: Commit and push (each unit)

In a Git repository, commit each unit as soon as its check is green, before the
next one: explicit paths, Conventional Commits, no unrelated change, no signature.
Project rules on commits and pushes win over this section.

For a task of a spec, first follow "A task" in [steps/finish.md](steps/finish.md):
its boxes are ticked in the same commit.

`base` is the spec's `base`, or the repository's default branch without a spec.

| Current branch | Commit | Push |
|---|---|---|
| A work branch | yes | after each commit: running build is the authorization |
| `base`, when the spec's `branch` is `base` itself, or for a clear request in a project whose rules work directly on it | yes | only when the user or the project instructions ask for it |
| `base`, for any other clear request | no: go on, then offer in the report the choice between a commit there and a work branch | no |

A refused push is reported, not forced.

**Done when:** the unit is committed, or a rule above leaves it uncommitted. Then
take the next unit at step 2.

## Step 5: Review

The author of a change overlooks its mistakes, so fresh readers look at it. Once
all the code of the request or of the complete spec is written and committed as
above, start the review yourself, without asking, when the work:

- changed 200 lines of code or more, added plus deleted, new files included,
  lockfiles and generated files left out;
- or touches payments, access rights, deletion, private data or a data
  migration, whatever its size;
- or when the user asked for a review.

Count once, never per task or per batch. Otherwise, or when the user refused it,
there is no review, and nothing to say about it. Work that corrects the points of
an existing report starts no new one: begin at item 2 below, with only the points
the user picked. Leave the others open.

1. **Review.** Say in one line that it starts, then load the `review` skill in this
   session: it launches the readers, checks what they return and writes the report.
   That file exists before the first correction, so an interruption loses no point.
   Nothing found: it writes none and the review is closed, so go to step 6.
   Give it the answers to its interview, so that it asks nothing:
   - scope: `git diff <start>` and the new files of this work. `<start>` is the
     merge base with `base` for a spec on its work branch, otherwise the commit
     just before this work. Never the upstream branch: the commits are already
     pushed there. Leave out the user's unrelated edits;
   - angles: bugs, performance, needless complexity and consistency, plus security
     when the work is sensitive as above;
   - worry: none; model and level: its defaults;
   - consent: given for the readers of every round, because running build includes
     them.
2. **Correct,** without asking which, every point the report routes to `build`,
   minor ones included, with the smallest change that settles it: no new
   abstraction, no guard for a case that cannot happen. A point shows one symptom.
   Find the rule it breaks, and settle it everywhere this work applies that rule.
   Work, prove and commit as for any unit, then tick the point. Two cases first:
   - a `probable` point: confirm it before touching the code. Proven wrong, tick it
     with `Dropped: <proof>`; still uncertain, leave it open;
   - an acceptance criterion of the spec that is missing: build it, whatever skill
     the point names. It was already approved.
3. **Leave open** and report the other points: those routed to `brief` or
   `propose`, and those whose correction needs an approval ("Danger", in the rules). An
   open critical or major point keeps the spec `in_progress`.
4. **Close the review** by step 6 of `review`: it decides whether the
   corrections deserve new readers. New points go back to item 2, three rounds at
   most. Then commit the report, unless the work itself stays uncommitted.

**Done when:** the review is closed, or none was due.

## Step 6: Run the full check

- **What:** the check the project's instructions name, or without one its types,
  linter, tests and build. Fast checks go first and a failure stops the rest.
- **When:** last, once all the code of the run is written. When this
  run has a review, it waits until that review is closed: until then the touched
  checks are the proof and the spec stays `in_progress`. A run that stops in
  between reports that it is still owed.
- **After a failure:** rerun only what failed, and the whole again only when the
  fix reaches code the other checks cover.

**Done when:** it has passed, or the report says that it is still owed.

## Step 7: Finish

1. **Close.** For a spec, follow [steps/finish.md](steps/finish.md) at the end of
   the run, and later when the user reports a merge. For work
   that settles points of a review report, tick each one delivered, with
   `Fixed: <commit or proof>` at the end of its line, so `next` stops offering it.
2. **Report**, in this order: the result, the exact proof, what the review found
   and what was corrected, with the path of its report if any, what is missing or
   limited, where to see it running, and the next command as the last line.

**Done when:** what is finished is closed and the report is given.

## Reference

### Verify external facts

Before stating an external fact (a version, an API, a price, a date, a
regulation, the behaviour of a tool or library, a person or company), search
first when the runtime offers web search: read the `websearch` skill and run
one quick search, then cite the source. One search per fact; `--deep` only on
request. Without web search, mark the claim unverified. Facts visible in the
repository or the request need no search.
