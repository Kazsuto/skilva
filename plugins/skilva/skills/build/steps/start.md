# Start or resume a spec

The branch comes before the progress: the ticked boxes and
the status live on the work branch.

## Step 1: Look for another spec already running

Outside a worktree, look for a checkout under `.worktrees/`, or a `trace.md`
with `final_status: in_progress` beside a different, unshipped spec. If there is
one, say so in one line and ask whether to run this spec with `-w`, in its own
worktree and its own session. Follow the answer. When nothing else is running,
never mention `-w`.

## Step 2: Set the branch

Read `base` and `branch` from the frontmatter. Missing, ask once in one line
(`base` defaults to the branch checked out now, `branch` to `feat/<slug>`, or
to `base` when the project works directly on it) and write both.

- `branch` equals `base`: stay on it. No work branch and no PR.
- Otherwise `git fetch origin` when that remote exists. `<start>` is
  `origin/<base>`, or the local `<base>` when it is ahead of it or there is no
  remote. When each has commits the other lacks, say so and ask which.
- New branch: `git switch --no-track -c <branch> <start>`, so no push ever aims
  at `base`; push it with `git push -u origin <branch>`. Graphite repositories
  use `gt create`.
- Existing `<branch>`: switch to it. Only when it is behind `<start>`, bring it
  up to date: rebase a branch never pushed, merge `<start>` into a pushed one,
  so the next push needs no force.

Before any switch, commit the in-scope work; an uncommitted spec simply follows
the switch. Changes that belong to something else stay untouched and are
reported: never commit, reset or discard them to force a switch through.

## Step 3: Read the progress

Read, once the branch is right:

- the boxes of `tasks.md`, which are the progress of a brief. After a switch to an
  existing branch, read them again;
- the `trace.md` beside the spec when it exists, once: finished units, current
  work, pending permissions, and what an earlier unit carried forward.

Do not redo a finished unit. If a command is still running, recover its job.

Create `trace.md` from [../templates/trace.md](../templates/trace.md) only when the
work will span several sessions. It is a short ledger: one row per unit, and only
what the next session needs. It is never committed: unless Git already ignores it,
write a `.gitignore` beside it holding `trace.md`, committed with the spec.

When you start a brief, set `status: in_progress` in its frontmatter so `next`
shows it as current.

## Step 4: Commit the spec

`brief` and `propose` leave their files uncommitted. Once on `branch`, even
when it is `base`, and before the first task, commit the spec folder, and the
source brief of a proposal, when `git status` shows them untracked or modified.
Leave `trace.md` out. `--no-commit` skips this.
