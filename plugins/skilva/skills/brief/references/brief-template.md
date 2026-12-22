# brief templates

`next` and `build` parse these two files: keep the frontmatter and the task
format exactly as below, never as in an older brief. Leave out a section with
nothing real to say, except Acceptance criteria, Out-of-scope, Relevant Files
and Tasks.

## docs/brief/<slug>/brief.md

```markdown
---
type: brief
slug: <slug>
title: <title>
status: draft
created: <YYYY-MM-DD>
next_action: <one line: what shipping this does>
resume_cmd: /build docs/brief/<slug>
base: <branch checked out now, git only>
branch: <base when working directly on it, else feat/<slug>; git only>
---

# <title>

## Problem

<who hits what today, and what it costs them>

## Users

<who uses the result, one line each>

## Goals

- <outcome, not mechanism>

## Acceptance criteria

- AC1 <observable behaviour: someone can check it without reading code>
- AC2 <...>

## Success metrics

<how we know it worked once in use, when the criteria do not already say it>

## Out-of-scope

- <what this release deliberately does not do>

## Constraints and assumptions

- <fixed decisions, platform limits, assumptions to verify, with sources>

## Boundary

Owns:
- `<path/>`

Must not touch:
- `<path/>`
```

## docs/brief/<slug>/tasks.md

```markdown
---
type: tasks
slug: <slug>
source_brief: docs/brief/<slug>/brief.md
---

# Tasks: <title>

## Relevant Files

- `<path>` - <why it matters to this feature>

## Tasks

Ordered. Each task closes the acceptance criteria it names.

## T01 - <outcome>

Closes: AC1, AC2

- [ ] <observable sub-outcome>
- [ ] <...>

## T02 - <outcome>

Closes: AC3

- [ ] <...>
```

Every task is a `## T<nn>` heading with its checkboxes directly under it:
`next` reports the first unchecked box with the `##` heading it sits under,
and `build --tasks T02` addresses the task by that prefix. A preparatory
cleanup writes `Closes: none`.
