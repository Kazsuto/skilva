# review

A deep code review that starts with a short interview, in one message: what
to analyze, what to look for, what worries you, which model, and your go. One
read-only reader per angle (bugs, security, simplicity, performance,
consistency with the planned work, or a domain you name) runs in parallel. The
lead verifies every finding against the code, with GitNexus when it is
installed, drops the false alarms and writes a report in `docs/review/`. Each
point names the skill that fixes it: `build`, `brief` or `propose`. The review
never edits your code.

## Scope

A branch against its base, your current changes, a pull request, a folder, a
feature or the whole project. When you work directly on `main`, the current
changes are the recommended scope: uncommitted edits, new files and commits
not pushed yet. On a diff, readers get the full diff, deleted lines included,
and report only what it introduces.

Bugs that were there before the change are listed apart, for information.

## Project rules

A `REVIEW.md` at the repository root says what is serious, what to skip and
how many minor points to report. The review follows the version from before the
change, so a change never loosens its own rules. Without one, the first review
offers to write it; when a kind of problem comes back in a later review, it
offers the missing rule. Nothing is written without your yes, and the file is
left uncommitted.

## Install

```bash
/plugin install skilva@skilva
```

For Codex, the
reader runs without installation; copying `harness/codex/review_reader.toml`
into `~/.codex/agents/` makes it read-only by sandbox.

## Usage

```bash
/skilva:review                     # Claude Code
/skilva:review --html              # also render the report as an HTML page
/skilva:review docs/review/2026-10-01-auth/report.md   # pick up a report
/skilva:review docs/review/2026-10-01-auth/report.md --again   # next round
```

A new round, three at most, reads only what changed since the last one and
closes the points it proves fixed. A point you refuse is closed with your
reason. `next` lists reports with unchecked points.
