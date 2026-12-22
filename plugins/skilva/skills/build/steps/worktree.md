# Run a spec in its own worktree

A second session in the same directory overwrites the first, so `-w` gives the
spec its own checkout and hands the run over. One spec, one branch, one
worktree: never one per task.

1. Read `base` and `branch` as in [start.md](start.md). Refuse and stop, saying
   which, when this is not a Git repository, when `branch` equals `base`, when
   `.worktrees/<slug>` exists, or when `git worktree list` holds `<branch>`.
2. Unless Git already ignores `.worktrees/`, write `.worktrees/.gitignore`
   holding `*`. Pick `<start>` as in [start.md](start.md), then
   `git worktree add --no-track .worktrees/<slug> -b <branch> <start>`, never
   from the repository's default branch. When `<branch>` already exists:
   `git worktree add .worktrees/<slug> <branch>`.
3. The new checkout holds committed files only, and `brief` and `propose` do not
   commit. When `git status` shows the spec folder, or the source brief of a
   proposal, untracked or modified, copy it to the same path in the worktree,
   check the copy, then remove the untracked originals and `git restore` the
   modified ones. Left behind, they would block the pull after the merge.
4. Copy the local files the checkout lacks, from the repository root:
   `git ls-files -z --others --ignored --exclude-from=.worktreeinclude`
   piped through `tar` into the worktree. The originals stay in place. Without
   a `.worktreeinclude`, offer one holding `.env` and `.env.local` in one line
   first, and say which files were copied.
5. Run the project's own install command inside the worktree. No symlinked
   dependency directory by default.
6. Return at once with the branch, the worktree directory and the command to run
   in a new session opened there: `/skilva:build <spec path in the worktree> -a`
   in Claude Code, `$skilva:build <spec path in the worktree> -a` in Codex.

Inside a worktree, the main checkout owns the running services: verify against
them and start no second stack, database or daemon. A spec that needs its own
stack is reported as a limitation.
