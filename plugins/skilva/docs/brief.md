# brief

The **what / why** stage of the `brief → propose → build` pipeline. `brief` interviews you about a feature, writes a product brief and its task list, waits for your approval, and stops before code. The *how* belongs to `propose`.

See the [history of the brief](https://github.com/mirkobozzetto/arsenal/blob/v3.1.0/README.md#brief--product-requirements-document) in the Arsenal README.

## What it does

A short interview on what your request leaves open (user, problem, scope, constraints, edge and error cases, observable success), each question with a recommended answer. Then **one folder per feature**:

```
docs/brief/<slug>/
  brief.md      # problem, users, goals, acceptance criteria, success metrics, out-of-scope, constraints, boundary
  tasks.md      # one `## T01` heading per task, its checkboxes under it
```

A big feature adds **more tasks**, never more files. Every acceptance criterion is closed by at least one task.

> Convention follows Ryan Carson's [ai-dev-tasks](https://github.com/snarktank/ai-dev-tasks) pattern: two files per feature.

## Install

```bash
/plugin marketplace add <path to this repository>
/plugin install skilva@skilva
```

## Usage

```bash
/skilva:brief add OAuth login            # interview, brief and tasks, then your approval
/skilva:brief -a add OAuth login         # no questions, no approval: recommended answers, listed as assumptions
/skilva:brief --html docs/brief/oauth    # also render the brief as an HTML page
```

## Approval

The brief stays `status: draft` until you approve its scope, exclusions and assumptions. Only then does it become `ready`, the status `build` requires. With `-a` it becomes `ready` directly.

## Hand-off

In a Git repository, the brief records `base` (the branch you are on) and `branch`: the same branch when the project works directly on it, `feat/<slug>` otherwise.

`Boundary` lists the paths the feature owns and those it must not touch. It tells you whether two briefs can run side by side, which `build -w` needs. It is left out rather than guessed.

`brief` ends with the `build` command, to run in a new session, or offers `propose` when a technical choice is still open. It never commits unless you ask.
