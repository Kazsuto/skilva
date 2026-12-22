# Run a spec in its own worktree

A second session in the same directory overwrites the first, so `-w` gives the
spec its own checkout and hands the run over. One spec, one branch, one
worktree: never one per task.

1. Read `base` and `branch` as in [start.md](start.md). Refuse and stop, saying
   which, when this is not a Git repository, when `branch` equals `base`, when
   `.worktrees/<slug>` exists, or when `git worktree list` holds `<branch>`.
2. `git fetch origin`, then
   `git worktree add .worktrees/<slug> -b <branch> origin/<base>`, never from
   the repository's default branch. When `<branch>` already exists:
   `git worktree add .worktrees/<slug> <branch>`.
3. Copy the local files the checkout lacks, from the repository root:
   `git ls-files -z --others --ignored --exclude-from=.worktreeinclude`
   piped through `tar` into the worktree. The originals stay in place. Without
   a `.worktreeinclude`, offer one holding `.env` and `.env.local` in one line
   first, and say which files were copied.
4. Run the project's own install command inside the worktree. No symlinked
   dependency directory by default.
5. Hand over `/skilva:build <absolute spec path> -a` in Claude Code, or
   `$skilva:build <absolute spec path> -a` in Codex, to a session started in that
   directory: a new herdr tab without stealing focus when `HERDR_ENV` is set or
   `herdr status` answers, a new tmux window when `TMUX` is set, otherwise
   print the directory and the command for the user.
6. Return at once with the worktree path, the branch and where that session is.

Inside a worktree, the main checkout owns the running services: verify against
them and start no second stack, database or daemon. A spec that needs its own
stack is reported as a limitation.
