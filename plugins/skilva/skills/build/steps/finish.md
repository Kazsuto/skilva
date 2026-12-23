# Close a task, a spec, a merge

## A task

Tick its boxes in `tasks.md` in the same commit. Never tick or edit a
`PROPOSAL.md`: its commits show the progress. Update the row of a `trace.md`
when one exists. When the work changes something a later task relies on (a
behaviour, an interface, a decision settled on the way), write it there for a
reader with no memory of this session.

After a run limited by `--tasks`, give what is left (the unticked boxes of
`tasks.md`, or the tasks of section 10 no commit covers yet) and the next
unfinished task, and end with its exact command
(`/skilva:build --tasks <id> <artifact>` in Claude Code). Do not start it.

## The end of a run

Once per run, not per task, show where to see the result: open the running app at
the right page when a browser is available, otherwise give the address, with what
to click and what must happen. A change with no visible surface shows its nearest
trace: a query result, a call, a log line.

## A spec

It is complete when every acceptance criterion, not only every task, has its
evidence. Anything incomplete stays `in_progress`, with what is missing in the
report. Otherwise, in order:

1. **Review closed, then full check passed.** Never mark a spec shipped before
   that, nor in the same command: `next` hides shipped work, so an early marker
   loses what is left.
2. **Mark it shipped.**
   - Brief: set `status: shipped` and `shipped_at` (ISO timestamp) in `brief.md`.
     The folder stays in the repository: it keeps the reasons behind the work.
   - Proposal: write `PROPOSAL.shipped` beside it and leave the proposal as is.
   - Set `final_status: done` in the spec's `trace.md` when there is one, so a
     later build does not take it for a run in progress.
3. **Commit the marker** with the last task, or alone when that task is already
   committed. Then run `git status` on the spec folder: only `trace.md` may remain
   uncommitted, on `base` as on a work branch. `--no-commit` skips this step.
4. **Offer the pull request**, on a work branch only: give the command ready to
   run, and create it only on the user's go:
   `gh pr create --base <base> --head <branch>`, Conventional Commits title, body
   in English with what changed, how it was verified, what could break and how to
   go back. Graphite repositories use `gt submit`; without an authenticated `gh`,
   print the branch, base, title and body. A PR the user declined is not offered again.

## A merge the user reports

In the main checkout, with a clean tree, in this order:

1. `git fetch origin`, `git switch <base>`, `git pull --ff-only`.
2. If the spec had a worktree, save its notes first, because removing it deletes
   its `.claude/trace.md`: copy every `### save` block still `status: open` in it
   to the end of the main checkout's `.claude/trace.md`.
3. Then `git worktree remove .worktrees/<slug>`. A session opened inside the
   worktree cannot remove it: say so and give the main folder.
4. `git branch -d <branch>`.

Any refusal protects unmerged work: report it and stop, never `--force`, `-D` or
`reset --hard`.
