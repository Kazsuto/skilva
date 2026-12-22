# State contract

The frontmatter fields the brief/propose/build skills maintain so `next` can derive the open-work board. The artifact is the single source of truth; there is no separate ledger.

## brief.md frontmatter

| Field | Set by | Values |
|-------|--------|--------|
| `status` | brief (draft -> ready), build (-> shipped) | `draft`, `ready`, `in_progress`, `shipped`, `superseded` |
| `next_action` | brief at finalize | one line: what shipping this does |
| `resume_cmd` | brief at finalize | `/build docs/brief/<slug>` |
| `shipped_at` | build on finish | ISO timestamp |
| `proposal` | propose at finalize, when it designs this brief | path to the sibling `PROPOSAL.md` |
| `base` | brief at finalize (the branch checked out at that moment); build on its first run when missing | integration branch the work returns to, e.g. `pre-dev`, `main` |
| `branch` | brief at finalize; build on its first run when missing | work branch, `feat/<slug>` by default |
| `issues` | by hand, when GitHub issues track the tasks | `#6-#11`, or a comma-separated list |

`tasks.md` checkbox counts (`- [ ]` vs `- [x]`) give progress.

`base`, `branch` and `issues` are optional: a brief written before they
existed still scans, ships and resumes. Build asks once for the missing
`base` and `branch` on its first run and writes them; the board shows
`branch -> base` only when both are present.

## Derived, never written

| Field | Source |
|-------|--------|
| `progress` | `tasks.md` checkbox counts |
| `next_task` | the first unfinished checkbox in `tasks.md`, reported with the `##` heading it sits under |
| `next_task_id` | the leading `T01` identifier, or legacy numeric identifier, of that heading |
| `next_command` | `resume_cmd` scoped with `--tasks <next_task_id>` when the target is a brief |

The scanner recomputes these on every run, so they cannot go stale. Do not
mirror the current task into `next_action`: that field is the artifact-level
outcome — one line on what shipping this does — and a hand-written task name
becomes wrong the moment a box is ticked.

## Detection

An artifact is a brief when its frontmatter says `type: brief` (or the legacy
`prd`) **or** the file is named `brief.md`; a proposal when `type` says so or
the file is `PROPOSAL.md` / `RFC.md`. The filename is authoritative on its own,
so an artifact written to this contract — which requires no `type` field — is
always seen.

A brief whose HOW moved into a proposal is set `superseded` by propose at
finalize: it leaves the board, and build has ONE target for the feature
instead of two.

## PROPOSAL.md frontmatter

| Field | Set by | Values |
|-------|--------|--------|
| `status` | propose (Draft -> Review -> Accepted), build (-> shipped) | `Draft`, `Review`, `Accepted`, `Rejected`, `shipped` |
| `next_action` | propose at finalize | one line |
| `resume_cmd` | propose at finalize | `/build <path>/PROPOSAL.md` |
| `source_brief` | propose at init, when a sibling brief exists | `docs/brief/<slug>/` |

PROPOSAL.md is otherwise immutable. The only mutation build makes is the `status` flip to `shipped` on finish; if that immutability must be absolute, build instead writes a sibling `PROPOSAL.shipped` marker and the scanner treats its presence as shipped.

## The loop

build closes the loop at finish: a `shipped` run flips the upstream `status`, which removes the item from the board on the next scan. A `halted`/paused run stamps `status: in_progress` + `resume_cmd: /build -r <artifact>`. This is what prevents a stale "ready"/"Accepted" item from lingering after the work is done.

## Buckets (how the scanner classifies)

- OPEN (actionable): brief `ready`/`in_progress`, propose `Accepted`.
- WIP (authoring): brief `draft`, propose `Draft`/`Review`.
- DONE (hidden by default): `shipped`, `superseded`, `Rejected`.
- roadmap (`type: roadmap`): OPEN when `ready`, else WIP; `superseded` is DONE.

## Other sources

| Source | Read from | Open while |
|--------|-----------|------------|
| session save | `### save <date> \| branch <b> \| status: open` blocks in `.claude/trace.md` | `status: open`; `scan.cjs --resume <date>` sets `resumed`; a new save sets older open saves on its branch `superseded` |
| review report | `docs/review/<date>-<slug>/report.md`, `type: review` | one point checkbox is unchecked |
| issue | `gh issue list --label arsenal --state open`, only when `origin` is on GitHub and never in `--banner` | open on GitHub |

The resume list puts open saves first, newest first, then open specs and
reviews, then issues.
