# Proposal template

Three sizes, one numbering.

## Contents

- Frontmatter
- Sections and formats
- What goes in each section
- Implementation plan
- Diagrams
- Severity of review findings

## Frontmatter

`next` and `build` parse these keys: keep them exactly, with the value alone
and no comment after it, because `next` prints the value as it is.

```yaml
---
proposal_id: "NNNN"
slug: "kebab-case-slug"
title: "Title"
status: Draft
format: standard
author: "Name"
created: "YYYY-MM-DD"
updated: "YYYY-MM-DD"
source_brief: "docs/brief/<slug>/"
---
```

`status`: Draft | Review | Accepted | Rejected. `format`: short | standard |
full. Leave `source_brief` out when there is no brief.

Added on acceptance only, `base` and `branch` in a Git repository only:

```yaml
next_action: <one line: what shipping this does>
resume_cmd: /build docs/proposals/<NNNN>-<slug>/PROPOSAL.md
base: <branch the work returns to>
branch: <work branch, or the same as base>
```

`resume_cmd` names the `PROPOSAL.md` file, not its folder, at its real path when
`--out` moved it. Keep the bare `/build`: `next` turns it into the command of the
harness in use.

## Sections and formats

`build` reads sections 6, 10 and 11 by number, so a number never changes. A
shorter format skips numbers, it does not renumber: `short` goes 1, 5, 6, 7, 10.

| # | English title | French title | short | standard | full |
|---|---|---|---|---|---|
| 1 | Summary / Decision | Résumé / Décision | ✓ | ✓ | ✓ |
| 2 | Context / Codebase | Contexte et code existant | - | - | ✓ |
| 3 | Problem & Motivation | Problème et motivation | - | ✓ | ✓ |
| 4 | Goals / Non-Goals | Objectifs et non-objectifs | - | ✓ | ✓ |
| 5 | Alternatives Considered | Alternatives envisagées | ✓ | ✓ | ✓ |
| 6 | Proposed Design | Conception retenue | ✓ | ✓ | ✓ |
| 7 | Drawbacks & Risks | Inconvénients et risques | ✓ | ✓ | ✓ |
| 8 | Open Questions | Questions ouvertes | - | - | ✓ |
| 9 | Recommendation & Rationale | Recommandation et justification | - | ✓ | ✓ |
| 10 | Implementation Plan | Plan d'implémentation | ✓ | ✓ | ✓ |
| 11 | Review Findings | Conclusions de la revue | - | - | ✓ |

| Format | Ceiling | Use for |
|---|---|---|
| `short` | 80 lines | one bounded, reversible decision in one system |
| `standard` | 250 lines | a change inside one system |
| `full` | 600 lines | crosses systems, teams or versions |

The ceiling limits the decision, not the writing: over it, the subject is too
wide, so split it into several proposals. Never compress prose to fit or pad to
fill. A section with nothing real to say is left out, whatever the format: no
placeholder, no "N/A".

The document starts with `# NNNN : <title>`, then one `## <number>. <title>`
per section, in the conversation language. Stay in English for the frontmatter
keys and values other than `title` and `next_action`, the slug, the columns of
the task table and code identifiers.

## What goes in each section

- **1**: in `short`, the decision itself in 2 to 4 lines. Otherwise problem,
  recommendation and impact, one or two sentences each. Write it last.
- **5**: a table, one line per option and why not. The status quo counts. Under
  it, the source of each external fact used: link or Context7 ID, and version.
- **6**: what changes, concretely: files, modules, contracts, who may call what
  and on whose data, failure handling. A contract is everything its caller must
  know: inputs and results, but also order of calls, errors, settings and limits.
- **7**: what this costs, how to go back, and what is still unverified. In
  `short` and `standard`, open questions live here too.
- **8**: each question with who answers it, and by when or before which task.
- **9**: why this option wins, how confident we are, what would reopen the
  choice.
- **11**: in `full` only. Elsewhere, findings are applied to the text.

## Implementation plan

Section 10 opens with one `Boundary` line, the paths this work owns and those
it must not touch, which is what makes two specs safe to run at the same time.
Leave it out rather than guess.

| ID | Title | Files | Depends on | Effort | Closes |
|---|---|---|---|---|---|
| T01 | outcome, not mechanism | `path` | - | S | AC1, AC2 |

`Closes` names the acceptance criteria of the source brief; without a brief,
drop the column. Under the table, give the check that proves each task.

Effort: XS up to 2 hours, S 2 to 4 hours, M one day, L 2 to 3 days. Beyond 3
days, split the task into parts that can each be built, checked and reviewed on
their own. A large mechanical change (a rename, a replaced interface) splits
this way: add the new beside the old, migrate in batches, then remove the old,
with the project working after each task.

## Diagrams

Only when a diagram shows what prose cannot, such as a topology, a race or a
lifecycle. In Mermaid: `flowchart` for architecture and system boundaries,
`sequenceDiagram` for API flows and retries, `erDiagram` for schema changes,
`stateDiagram-v2` for lifecycles, `graph TD` for task dependencies in `full`.

## Severity of review findings

- **BLOCKER**: settle before acceptance. Wrong architecture, missing security,
  irreversible mistake.
- **MAJOR**: settle before merge. Significant gap, or a risk with no mitigation.
- **MINOR**: worth fixing, not blocking. Clarity, a missing edge case.
- **NIT**: optional. Wording, structure.
