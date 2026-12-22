---
name: nap
description: Session nap - save where the session stands, then resume the work in a new session, or in this one once cleared with --clear. Use when the user wants to go on with a fresh context.
argument-hint: "[--clear] [what to continue after the nap]"
---

# Nap

The session saves where it stands and the work goes on with a fresh context.
By default a new session takes over and this one stays readable. With
`--clear`, this session is emptied instead. Ask nothing at any step.

The user is waiting for the new session, so be quick: in the first message,
send together the `skilva:save` skill, the load of the deferred app tools named
below, and save's first command, from this skill's directory: `node
../save/scripts/trace.cjs saves; git log -10 --format="%h %aI %s"; git status
--short`. Run it once, in the session's folder.

## 1. Save

Save with the `save` skill (`skilva:save`), save mode, from the session's own
folder, without its questions and without its closing lines. Text given after
`/nap`, `--clear` left out, is the `--next` field, word for word. Without it,
write the next step yourself. Skip save's summary, and keep the save as short as
the session was.

If the save fails, or nothing is left to do, say so and stop here: never invent
work, and never clear a session that is not saved.

## 2. New session (default)

Needs the Claude app's `mcp__ccd_session__start_session`; load it if it is
deferred. Call it once, with:
- `initiation`: `user_asked`; `context`: `fresh`; `use_worktree`: false, since
  the save is in this folder and Git ignores it;
- `title`: the next step in a few words, so the name fits the work resumed;
- `prompt`: "Run skilva:next resume: take up the newest save without asking
  which one. Its limits and the usual approvals still apply.";
- `background`: two short sentences, the goal and the user's limits. The save
  holds the rest.

Then move it to top level with `mcp__ccd_session_mgmt__detach_session` and the
`session_id` returned: nested, it would be archived with this session and
would wake it at the end of its turns. If that is refused, leave it nested and
say so. End with one line that links the new session, and start nothing if it
reports back here.

If the tool is missing or refuses, do not retry or look for another way in.
Say why, then end with « Ouvre une nouvelle session sur ce dossier et lance : »
in the conversation language and the resume command as the last line:
`/skilva:next resume` in Claude Code, `$skilva:next resume` in Codex.

## 3. Same session (`--clear`)

1. If the next step no longer fits the session's title, rename it with
   `mcp__ccd_session_mgmt__set_session_title`, when that tool exists.
2. If background work is still running, say what: clearing would stop it. End
   as in 4, without clearing.
3. When `mcp__ccd_session_mgmt__clear_session` exists, say that the session
   clears itself and that afterwards « on reprend », or `/skilva:next resume`
   (`$skilva:next resume` in Codex), resumes the work (the clear erases this
   message, so lead with the words easy to remember), then call it with
   `session_id` "self" as the last tool call.
4. If it is missing or refuses, end with « Tu peux /clear. » in the
   conversation language, then the resume command as the last line.

Nothing can restart a cleared session by itself: the user sends a message.
