# Writing the project's REVIEW.md

One file at the repository root, in the language of the project's
instructions, 40 lines at most. Claude Code's own `/code-review` reads it too.

## What goes in it

Take every line from the project, never from general good practice:

- **Serious here**: the rules of `AGENTS.md` or `CLAUDE.md` whose breach would
  hurt a user, their data or their money, and the kinds of problem this review
  confirmed. Write the kind, not the single case.
- **Skip**: what the project's scripts and CI already enforce (open them to
  check), generated files, taste.

## While writing

- **Leave out** what you cannot trace to a file or a confirmed point.
- **Name, do not copy,** a rule the project instructions already state.
- **Limit minor findings** only when the user asks for it: a limit hides real
  defects.

## Template

```markdown
# Review guide

What a reviewer of this repository looks for, and what it leaves alone. Every
finding gives a file, a line and the evidence from the code.

## Serious here

- <kind of problem>: <what it breaks>. <where to look>

## Skip

- <what is already enforced, and by which command>
- Code the change did not touch, unless the change breaks it.

## Report

Most severe first. When there is nothing to fix, say so plainly.
```

## Add a rule to an existing file

Change that line only and keep the rest as
it is.
