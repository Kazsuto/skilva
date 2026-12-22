# Close a task, a spec, a merge

## A task

Tick its boxes in `tasks.md` in the same commit. Never tick or edit a
`PROPOSAL.md`: its commits show the progress. Update the row of a `trace.md`
when one exists. When the work changes something a later task relies on (a
behaviour, an interface, a decision settled on the way), write it there for a
reader with no memory of this session.

Show where to see it: open the running app at the right page when a browser is
available, otherwise give the address, with what to click and what must happen.
A change with no visible surface shows its nearest trace: a query result, a
call, a log line.

After a run limited by `--tasks`, give what is left (the unticked boxes of
`tasks.md`, or the tasks of section 10 no commit covers yet) and the next
unfinished task, and end with its exact command
(`/skilva:build --tasks <id> <artifact>` in Claude Code). Do not start it.

## A spec

It is complete when every acceptance criterion, not only every task, has its
evidence. Never mark a spec shipped before its last check has passed, in a
separate command: `next` hides shipped work, so an early marker loses what is
left. Then:

- Brief: set `status: shipped` and `shipped_at` (ISO timestamp) in `brief.md`,
  and commit it with the last task. The folder stays in the repository: `next`
  hides it, and it keeps the reasons behind the work.
- Proposal: write `PROPOSAL.shipped` beside it, leave the proposal as is, and
  commit the marker with the last task.
- Set `final_status: done` in the spec's `trace.md` when there is one, so a later
  build does not take it for a run in progress.
- Unless `--no-commit`, run `git status` on the spec folder: only `trace.md` may
  remain uncommitted, on `base` as on a work branch.
- Large change: suggest in one line a `/skilva:review` (`$skilva:review` in
  Codex) in a new session, whose fresh context catches more. Never start it. When the user asked Skilva for the
  whole path, return to it instead: it runs the review in this session.
- Work branch: give the PR command ready to run, and create it only on the
  user's go: `gh pr create --base <base> --head <branch>`, Conventional Commits
  title, body in English with what changed, how it was verified, what could
  break and how to go back. Graphite repositories use `gt submit`; without an
  authenticated `gh`, print the branch, base, title and body. A PR the user
  declined is not offered again.

Anything incomplete stays `in_progress`, with what is missing in the report.

## A merge the user reports

In the main checkout, with a clean tree: `git fetch origin`,
`git switch <base>`, `git pull --ff-only`, then
`git worktree remove .worktrees/<slug>` if the spec had one, then
`git branch -d <branch>`. A session opened inside the worktree cannot remove it:
say so and give the main folder. Removing a worktree deletes its
`.claude/trace.md`: first copy every `### save` block still `status: open` in it
to the end of the main checkout's `.claude/trace.md`. Any refusal protects
unmerged work: report it and stop, never `--force`, `-D` or `reset --hard`.
