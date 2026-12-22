# propose

The **how** stage of the `brief → propose → build` pipeline. `propose` compares the possible technical solutions, writes the chosen design and its tasks, waits for your acceptance, and stops before code.

See the [history of the proposal](https://github.com/mirkobozzetto/arsenal/blob/v3.1.0/README.md#propose--request-for-comments-1969) in the Arsenal README.

## When to use it

When a decision is expensive to undo or several designs are valid: architecture, data model, migration, library, integration. For a small or obvious change, `build` is enough.

## What it does

A short interview on what the request, the brief and the code leave open, each question with a recommended answer. Then one file, `docs/proposals/<NNNN>-<slug>/PROPOSAL.md`, sized to the decision:

| Format | Use for | Ceiling |
|--------|---------|---------|
| `short` | One reversible choice | 80 lines |
| `standard` | A change inside one system | 250 lines |
| `full` | A design that crosses systems, teams or versions | 600 lines |

Section numbers never change from one format to another: `build` reads the design in section 6, the tasks in section 10 and the review findings in section 11.

## Install

```bash
/plugin marketplace add <path to this repository>
/plugin install skilva@skilva
```

## Usage

```bash
/skilva:propose docs/brief/oauth-login             # settle the open technical choice of a brief
/skilva:propose how to store sessions              # no brief needed
/skilva:propose --auto how to store sessions       # no interview: recommended answers, listed as assumptions
```

| Flag | Meaning |
|------|---------|
| `--short`, `--full` | Force the format; otherwise propose picks it |
| `--auto` | Skip the interview. The proposal still waits for your acceptance |
| `--scope <path>` | Read only the code under this path |
| `--out <dir>` | Write somewhere other than `docs/proposals/` |
| `--html` | Also render the proposal as an HTML page |

When an option relies on a library, a framework or a service, `propose` reads its documentation at the project's version before recommending, through the `context7-cli` skill when it is installed, otherwise `websearch`, and cites its sources in section 5.

An independent review by another agent happens only if you agree to it.

## Acceptance

The proposal stays `Draft` until you accept it. `build` refuses anything that is not `Accepted`. On acceptance, `propose` records:

- in the proposal, the `build` command, and in a Git repository `base` and `branch`: the same branch when the project works directly on it, `feat/<slug>` otherwise;
- in the source brief, `status: superseded` and the path of the proposal, so `next` shows one thing to build instead of two.

## Hand-off

`propose` ends with the `build` command, to run in a new session. It never commits unless you ask. Once everything is built, `build` writes `PROPOSAL.shipped` beside the proposal and `next` stops showing it.
