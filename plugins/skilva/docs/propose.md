# propose

The **how** stage of the `brief → propose → build` pipeline. `propose` forces reasoning before action: it walks a decision through problem → alternatives → tradeoffs → design → risks → recommendation → impl plan, and never converges on a plan before the alternatives are written down.

"Request for Comments" is a 50-year-old engineering discipline. See the [history of the proposal](https://github.com/mirkobozzetto/arsenal/blob/v3.1.0/README.md#propose--request-for-comments-1969) in the Arsenal README. This skill is that discipline as a 10-step workflow.

---

## When to use it

Use `propose` when a decision **crosses a boundary**: architecture, a migration, a system-wide refactor, a new pattern, or several valid designs where the wrong one is expensive to undo. For a trivial change or a single-file fix, skip it: `build` or a direct edit is enough.

## What it produces

A single `PROPOSAL.md` with 11 sections (summary, context, problem & motivation, goals/non-goals, alternatives considered, proposed design, drawbacks & risks, open questions, recommendation, implementation plan, review findings). The implementation plan is a task table with dependencies: exactly what `build` consumes.

The final step sets a **status**: `Draft` / `Review` / `Accepted` / `Rejected`. `Accepted` is the gate: `build` will only execute an proposal once it is `Accepted`.

---

## Install

```bash
/plugin marketplace add <path to this repository>
/plugin install skilva@skilva
```

## Usage

```bash
/skilva:propose OAuth login                       # full 10-step workflow
/skilva:propose --auto OAuth login                # skip the between-step confirmations
/skilva:propose --no-review OAuth login           # skip the adversarial review step
/skilva:propose --scope src/auth OAuth login      # limit codebase context to a path
```

### Flags

| Flag | Meaning |
|------|---------|
| `--auto` | Skip the interview: infer from code and the request. Without it, propose asks one question at a time. |
| `--scope <path>` | Limit codebase context gathering to a path. |
| `--no-review` | Skip the step-08 adversarial review. |
| `--out <dir>` | Output directory (default `docs/proposals/` in a git repo). |

## Hand-off

Once `Accepted`, run `build <path>/PROPOSAL.md` to execute the impl plan. `build` builds the dependency graph straight from the proposal's task table and refuses to run anything that isn't `Accepted`.

Acceptance also records `base` and `branch` in the frontmatter, exactly as a
`ready` brief does, so `build` branches from `origin/<base>` and returns the
PR there without asking. Section 10 opens with a `Boundary` line naming what
the work owns and must not touch, which is what lets this proposal ship
beside another spec.

## Dependencies

- **[GitNexus](https://github.com/) (optional).** When present, `propose` uses it for codebase context (symbols, impact, execution flows). When absent, it degrades to grep/Read.
- Exa MCP for prior-art / industry-pattern research. No native WebSearch/WebFetch.
- An adversarial-review subagent for the optional review step.
