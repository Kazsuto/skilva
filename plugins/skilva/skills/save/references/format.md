# Save ledger format

Written for whoever changes `trace.cjs`, `ledger.cjs` or `scan.cjs`. Using them
does not need it.

## Location

`<project_root>/.claude/trace.md` - one per project. The hook also keeps
`<project_root>/.claude/.trace-state` (a JSON snapshot of the last working-tree
state) so it never logs the same change twice. Both live under `.claude/`, which
is why the hook excludes `.claude/` paths from its own detection: the ledger's
writes must not re-trigger it.

## Entry shape

One line per work block, newest at the bottom:

```
- [<context>] <iso-date> | done: <what> | files: <paths> | status: <s>
```

- `context` - `brief:<slug>` | `proposal:<NNNN>` | `<top-dir>` | `chat` | `git` (older commits folded). Inferred from
  the changed paths (a change under `docs/brief/<slug>/` -> `brief:<slug>`, etc.).
- `what` - mechanical entries say `edited N files`; manual entries carry the
  intent the user gave, optionally prefixed with a stable id (`1.2`, `T03`).
- `files` - comma-separated paths, truncated with `+N more` past 8.
- `status` - `wip` | `in_progress` | `shipped`. The mechanical hook always writes
  `wip` (it cannot know intent). `shipped` is a claim of verified-done and only
  comes from a manual `save done ... --status shipped`.

## Mechanical vs intent

The Stop hook is deterministic and cheap: it logs the working-tree delta since
its last fire, every turn that changed files, with no model call. It also logs
one `commit <hash> <subject>` entry per commit made since its last fire (at
most 10, older ones folded into one line), because a file edited and committed
in the same turn never shows in the working tree. The first fire only records
`HEAD`. It captures *what moved*, never *why*.

The upgrade path (not built): a Stop hook that returns
`hookSpecificOutput.additionalContext` asking the model to write the entry,
capturing the *why* at the cost of tokens on every work-turn. Until then, the
*why* comes from `save done`.

Known ceiling: re-editing the same file across turns without changing its git
status code is not re-logged (the delta is empty). And a non-git project is not
observed at all - the hook exits silently.

## Relation to build's trace.md

`build` writes its own `trace.md` inside a run's output dir (for a brief, that is
the brief folder): a **per-run resume ledger**, the single source of truth to
resume one build execution. This project-level `.claude/trace.md` is a different
thing: a **cross-session activity log** spanning every context, not tied to one
artifact. They share a name and a spirit (markdown, append, honest progress) but
not a scope. Kept separate on purpose: `next` reads this ledger and the artifact
statuses, never a build `trace.md`.

## Saves

`save` at the end of a session appends a save block, written by
`trace.cjs save`:

```
### save <iso-date> | branch <branch> | status: open
- done: <what this session did>
- left: <what is not finished>
- next: <first action ; second action>
- remember: <decision or failed approach the next session needs>
- planned: <idea set aside for later that no file records yet>
```

Empty fields are omitted. An unknown field, a field given twice or one without
a value is refused, and nothing is written. `status` goes `open` -> `resumed` through
`scan.cjs --resume <iso-date>`, which `next` calls once the user picks it.
A new save sets the older open saves on the same branch to `superseded`:
the newest one carries forward what is left, so only it stays open. A save
about other work is left open with `--keep <iso-date>[,<iso-date>]`.
Each new save also drops the activity lines and closed saves older than 30
days. Open saves and `shipped` lines stay, whatever their age.
`trace.cjs saves [--all]` lists them as JSON, newest first. On its
first write the script adds `.claude/trace.md` and `.claude/.trace-state` to
`.git/info/exclude`: the ledger is private to the machine and never
committed, while the project's `.gitignore` stays untouched.
