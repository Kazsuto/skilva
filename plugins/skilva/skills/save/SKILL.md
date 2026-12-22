---
name: save
description: Save where the session stands before ending it, so next can resume it in a clean context. Also reads or records project progress.
argument-hint: "[save] | [done <what> --files a,b --id id --status shipped] | [--read n]"
---

# Save

Run at the end of a session the user wants to close, before `/clear`. It
leaves a dated save that `next` offers to resume. Save never resumes work
itself. Resolve `scripts/trace.cjs` from this skill's directory.

## Save (no argument, or `save`)

1. Gather, without asking, this conversation and one command: `node
   scripts/trace.cjs saves; git log -10 --format="%h %aI %s"; git status
   --short`. The first part lists the open saves. Leave out briefs, proposals and review reports: next finds the
   open ones by itself.
2. Show at most five lines: done, not finished, set aside.
3. Ask only what the context cannot answer, one question per message, in
   plain text and the conversation language, then wait:
   - what to continue next session, with your suggestion;
   - anything to remember that you may have missed: a decision, an approach
     that failed.
   Skip a question the conversation already answers. Usually none is needed.
4. Write it: `node scripts/trace.cjs save --done "…" --left "…" --next "a ;
   b" --remember "…" --planned "…"`. One line per field, in the conversation
   language, specific: paths, branch, task ids, issue numbers, commands.
   The next agent remembers nothing of this session: what is neither here nor
   in a file is lost. Write only what the conversation or a command shows, and
   point to files instead of copying them. Never write the value of a password
   or a key, nor someone else's personal data: say where it is kept. Omit an
   empty field.
   - `done`: the result, what was checked and what was not.
   - `left`: what is unfinished, open errors, uncommitted files and why.
   - `next`: the first action, then the order, and how to know it is finished.
   - `remember`: the goal when no file holds it, decisions with their reason,
     the user's limits and refusals, failed approaches, unconfirmed assumptions.
   - `planned`: ideas set aside for later that no file records yet.

   The script refuses an unknown or repeated field, or one without a value:
   fix it and run it again. The save closes older open saves on the same
   branch (`superseded`): carry into it whatever they still left. An open save
   about other work stays open instead: pass `--keep <its date>` (several:
   commas) and copy nothing from it.
5. End with « Tu peux /clear. » in the conversation language, then the
   resume command as the last line: `next` in the harness syntax
   (`/skilva:next` in Claude Code, `$skilva:next` in
   Codex).

The save is private: the script adds the ledger to `.git/info/exclude` and
it never enters a commit.

## Other modes

- `done "<what>" [--files a,b] [--id id] [--status shipped]`: one intent
  entry. `shipped` only with evidence.
- `--read n`: print the last entries, then stop. Do not reopen the work
  they describe.

The Stop hook logs files moved and commits made each turn, with no model
call. It records activity, not delivery: never upgrade wip to shipped
without evidence. Keep this cross-session ledger distinct from a build run's
`trace.md`; do not copy events between them.

## Execution policy

Work solo. Ask before any subagent or reviewer, even in auto mode. Stop when
the save is written. User stops and scope changes override pending steps.
