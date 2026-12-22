---
name: next
description: Start a session from what was left - session saves, briefs, proposals, review reports - and ask what to continue. Never resume or implement automatically.
argument-hint: "[--all] [feature]"
---

# Next

Run scripts/scan.cjs inside the intended repository, any folder of it.
--json is for tooling; --all includes completed work. A feature name is not a
script argument (the script reads it as a folder): run the scan, then answer
about that feature. In Claude Code pass
--claude-code, so commands come out callable (`/skilva:build`). The scanner
recognizes shipped markers as terminal.

## Resume a session

Next is the start of a session; `save` ends one. When the scan opens with
a `Next:` line from the newest session save, offer it first: ask only « On
reprend : <its next> ? » in the conversation language and wait. On yes,
run `scripts/scan.cjs --resume <its date>` and hand the whole save to
Skilva: its `next` line is the work, its `left` and `remember` lines bind it.
On no, or without such a line, show the numbered list of open saves, specs and
review reports, drafts included (for each save, what was done and what is left), ask only « On continue quoi ? » and wait. In Claude Code and Codex
the SessionStart hook prints the same with this instruction after
`/clear`; elsewhere the user runs next. A first message that already asks for
something comes first: do it, then recall the pending save in one line. A
message that only asks to resume (« on reprend ») is already the yes when a
single save is open: name it in one line and go on. With several, show the list.

Invoked with `resume` (`nap` sends `skilva:next resume` to the session it opens), or told
to resume without a question: no question. Run `scripts/scan.cjs --resume
<newest save's date>` and hand the whole save to Skilva at once. Without a
`Next:` line, show the list as above and wait.

When the user picks a session save, run `scripts/scan.cjs --resume
<its date>` so it is not offered again, then hand the whole save to
Skilva, which picks the skill and keeps its approval gates. A picked spec
or review goes to Skilva the same way. Next never starts the work.

Before handing a save over, compare it with `git status` and `git log`. Where
they disagree the repository is right: say the difference in one line and pass
it on with the save.

## Board

A review with an unchecked critical point leads the board: say so first.
`WAITING FOR APPROVAL` lists the briefs and proposals the user has not approved
yet: show what each one asks and wait for the answer. Never build them.
`Last resumed, no save since` is a session that may have stopped halfway:
check `git status` and `git log` before calling its action finished or not.

Report the most useful open action. Do not re-read every artifact body after
a sufficient scan. Read a specific artifact only for a requested detail.
Distinguish implemented work waiting for user acceptance from work to redo.
An old todo or reminder is not evidence that a completed fix needs another
diagnosis. Never execute the recommended action without a user request.

## Skilva handoff

Return the open-work result to Skilva when it called this skill. A request
to resume work authorizes Skilva to inspect the selected artifact and choose
the next step; a status-only request stops here. Never reopen shipped work.

## Execution policy

Work solo. Ask before any subagent or reviewer, even in auto mode, and explain
its scope and benefit first. Use existing context before asking questions. Stop
when the requested result is delivered. User stops and scope changes override
pending steps.
