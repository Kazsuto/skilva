# State contract

The frontmatter fields the brief/propose/build skills maintain so `next` can derive the open-work board. The artifact is the single source of truth; there is no separate ledger. Written for whoever changes `scan.cjs` or those fields: no skill loads it.

## brief.md frontmatter

| Field | Set by | Values |
|-------|--------|--------|
| `status` | brief (draft -> ready, back to draft before a `ready` or `in_progress` brief changes), build (-> in_progress -> shipped), propose (-> superseded, back to ready when its reopened proposal is rejected) | `draft`, `ready`, `in_progress`, `shipped`, `superseded` |
| `next_action` | brief at finalize | one line: what shipping this does |
| `resume_cmd` | brief at finalize | `/build docs/brief/<slug>` |
| `shipped_at` | build on finish | ISO timestamp |
| `proposal` | propose at finalize, when it designs this brief | path to its `PROPOSAL.md` |
| `base` | brief at finalize (the branch checked out at that moment); build on its first run when missing | integration branch the work returns to, e.g. `pre-dev`, `main` |
| `branch` | brief at finalize; build on its first run when missing | work branch, `feat/<slug>` by default |

`tasks.md` checkbox counts (`- [ ]` vs `- [x]`) give progress.

`base` and `branch` are optional: a brief written before they
existed still scans, ships and resumes. Build asks once for the missing
`base` and `branch` on its first run and writes them; the board shows
`branch -> base` only when both are present.

## Derived, never written

| Field | Source |
|-------|--------|
| `progress` | `tasks.md` checkbox counts |
| `next_task` | the first unfinished checkbox in `tasks.md`, reported with the `##` heading it sits under |
| `next_task_id` | the leading `T01` identifier, or legacy numeric identifier, of that heading |
| `next_command` | `resume_cmd` in the harness syntax. It covers the whole spec: build skips the finished tasks and cuts the rest into batches when needed |

The scanner recomputes these on every run, so they cannot go stale. Do not
mirror the current task into `next_action`: that field is the artifact-level
outcome — one line on what shipping this does — and a hand-written task name
becomes wrong the moment a box is ticked.

## Detection

An artifact is a brief when the file is named `brief.md`, **or** its frontmatter
says `type: brief` (or the legacy `prd`) and carries a `status` (other tools
write `type: brief` documents); a proposal when `type` says so or the file is
`PROPOSAL.md` / `RFC.md`. The filename is authoritative on its own, so an
artifact written to this contract — which requires no `type` field — is always
seen.

A brief whose HOW moved into a proposal is set `superseded` by propose at
finalize: it leaves the board, and build has ONE target for the feature
instead of two.

## PROPOSAL.md frontmatter

| Field | Set by | Values |
|-------|--------|--------|
| `status` | propose (Draft -> Review -> Accepted or Rejected, back to Draft when the user reopens one not shipped yet) | `Draft`, `Review`, `Accepted`, `Rejected` |
| `next_action` | propose at finalize | one line |
| `resume_cmd` | propose at finalize | `/build <path>/PROPOSAL.md` |
| `source_brief` | propose at init, when a brief exists | `docs/brief/<slug>/` |
| `base`, `branch` | propose at finalize, in a Git repository; build when missing | as in `brief.md` |

Build never edits an accepted PROPOSAL.md, task boxes included; only propose reopens it, on the user's yes. On finish it writes a sibling `PROPOSAL.shipped` marker, which the scanner reads as shipped. A legacy `status: shipped` still counts.

## The loop

build sets a brief `in_progress` when it starts. At finish it sets the brief `shipped`, or writes the proposal's marker, which removes the item from the board on the next scan. This is what prevents a stale "ready"/"Accepted" item from lingering after the work is done.

## Buckets (how the scanner classifies)

- OPEN (actionable): brief `ready`/`in_progress`, propose `Accepted`.
- WAITING (needs the user's approval): brief `draft`, propose `Draft`/`Review`. Always
  shown, in the banner too, with the skill that finishes it (`/brief`, `/propose`),
  never the `/build` of `resume_cmd`.
- DONE (hidden by default): `shipped`, `superseded`, `Rejected`.

## Other sources

| Source | Read from | Open while |
|--------|-----------|------------|
| session save | `### save <date> \| branch <b> \| status: open` blocks in `.claude/trace.md` | `status: open`; `scan.cjs --resume <date>` sets `resumed`; a new save sets older open saves on its branch `superseded`, except those it names with `--keep`. With no open save, a `resumed` one that no newer save followed is recalled on the board, never in `--banner` |
| review report | `docs/review/<date>-<slug>/report.md`, `type: review` | one point checkbox is unchecked |

The resume list puts open saves first, newest first, then open specs and
reviews, then what waits for approval. A review with an unchecked `[critical]`
point comes before every spec.

An open brief that a `[brief:<slug>]` line of `.claude/trace.md` logs as
`shipped` stays on the board, marked `board may be stale`: the work landed
outside build.
