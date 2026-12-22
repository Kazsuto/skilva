# Review report template

Written to `docs/review/<YYYY-MM-DD>-<slug>/report.md`. Headings and prose
follow the conversation language; frontmatter keys and point ids stay in
English. `next` reads `type: review` and counts the checkboxes: the report
stays open while one point is unchecked.

```markdown
---
type: review
slug: <slug>
title: <title>
created: <YYYY-MM-DD>
scope: <what was analyzed>
angles: <bugs, security, ...>
readers: <harness, model, level, or solo>
dropped: <number of false findings removed at verification>
round: <1, 2 or 3>
reviewed: <commit or snapshot hash the readers read, alone>
---

# <title>

<two lines: what was analyzed, what stands out>

## Points

- [ ] R01 [critical] `<file>:<line>` <issue>. Proof: <evidence>. -> build
- [ ] R02 [major] `<file>:<line>` <issue>. Proof: <evidence>. -> propose

## What is not logical

- [ ] R03 [major] <contradiction, with both sides cited>. -> propose

## Already there before

- `<file>:<line>` <bug the change did not introduce>

## Verification

<confirmed / probable counts, dropped count, GitNexus used or not, REVIEW.md
followed or absent, no automatic checks>
```

"No automatic checks" is one line, written when nothing runs the project's
checks by itself (no CI, no Git hook) and no earlier report says so.

A problem appears once: leave "What is not logical" out when every
contradiction is already a point above, and "Already there before" when there
is none. Its lines never get a checkbox: they would keep the report open.

Each point ends with `-> <skill>`. Tick it in two cases only, and say which at
the end of its line:

- fixed: `Fixed: <commit or proof>`;
- refused by the user: `Refused: <their reason>`.
