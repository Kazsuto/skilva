# Run a spec in its own worktree

A second session in the same directory overwrites the first, so `-w` gives the
spec its own checkout and hands the run over. One spec, one branch, one
worktree: never one per task.

## Step 1: Check that it is possible

Read `base` and `branch` as in step 2 of [start.md](start.md), without switching.
Refuse and stop, saying which, when this is not a Git repository, when `branch`
equals `base`, when `.worktrees/<slug>` exists, or when `git worktree list` holds
`<branch>`.

## Step 2: Create the worktree

Unless Git already ignores `.worktrees/`, write `.worktrees/.gitignore` holding
`*`. Pick `<start>` as in the same step of [start.md](start.md), then
`git worktree add --no-track .worktrees/<slug> -b <branch> <start>`, never from
the repository's default branch. When `<branch>` already exists:
`git worktree add .worktrees/<slug> <branch>`.

## Step 3: Move the spec

The new checkout holds committed files only, and `brief` and `propose` do not
commit. When `git status` shows the spec folder, or the source brief of a
proposal, untracked or modified, copy it to the same path in the worktree, check
the copy, then remove the untracked originals and `git restore` the modified ones.
Left behind, they would block the pull after the merge.

## Step 4: Copy the local files

Copy those the checkout lacks, from the repository root:
`git ls-files -z --others --ignored --exclude-from=.worktreeinclude` piped through
`tar` into the worktree. The originals stay in place. Without a
`.worktreeinclude`, offer one holding `.env` and `.env.local` in one line first,
and say which files were copied.

## Step 5: Install

Run the project's own install command inside the worktree. No symlinked dependency
directory by default.

## Step 6: Hand over

Return at once with the branch, the worktree directory and the command to run in a
new session opened there: `/skilva:build <spec path in the worktree> -a` in Claude
Code, `$skilva:build <spec path in the worktree> -a` in Codex.

## Reference

Inside a worktree, the main checkout owns the running services: verify against
them and start no second stack, database or daemon. A spec that needs its own
stack is reported as a limitation.
