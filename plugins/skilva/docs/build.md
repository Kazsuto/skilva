# build

The **build** stage of the `brief → propose → build` pipeline. It implements a clear request or an approved spec, proves the result by running it, and reports what is missing.

## What it accepts

| Input | Condition |
|-------|-----------|
| A clear request | None: it starts directly |
| A brief folder `docs/brief/<slug>/` | `status: ready` or `in_progress` |
| A `PROPOSAL.md` | `status: Accepted`, not shipped yet |

Before coding a brief, it compares the acceptance criteria with the tasks. A criterion that no task closes is announced, added to `tasks.md` and built.

## Install

```bash
/plugin marketplace add <path to this repository>
/plugin install skilva@skilva
```

## Usage

```bash
/skilva:build add a rate limiter to the API
/skilva:build docs/brief/oauth-login
/skilva:build --tasks T01,T02 docs/brief/oauth-login
/skilva:build docs/proposals/0007-auth/PROPOSAL.md
```

| Flag | Meaning |
|------|---------|
| `-a` | Skip redundant questions, never a safety or delegation approval |
| `-r` | Resume a spec from its `trace.md` |
| `--tasks T01,T02` | Only these tasks and their finished dependencies |
| `-w` | Run the spec in its own worktree, in a second session |
| `--no-push` | Keep the commits local |
| `--no-commit` | No commit, no push |

## Proof

It runs the changed behaviour itself and reports the evidence. New permanent tests are written only when the spec or the project rules ask for them. Live data, destructive operations and deployment always need your approval.

## Git

Each finished task is one commit, pushed on the work branch (`branch` in the brief, created from `origin/<base>`). When the brief sets `branch` to `base`, it stays there, opens no PR, and pushes only on your request or the project's rules.

`brief` and `propose` do not commit their files, so `build` commits them on that branch before the first task. The `PROPOSAL.shipped` marker is committed with the last one.

A complete brief becomes `status: shipped` and stays in the repository. `build` then gives the PR command and creates the PR only on your go. Once you report the merge, it updates `base` with a fast-forward only, then removes the worktree and the work branch; any refusal from Git is reported, never forced.

## Two specs at once

`-w` creates `.worktrees/<slug>` from `origin/<base>`, copies the ignored files listed in `.worktreeinclude`, installs the project there and hands the run to a session in that directory. It does not apply to a brief whose `branch` is its `base`.
