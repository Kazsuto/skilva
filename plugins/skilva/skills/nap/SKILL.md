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

Two apps can do the rest: T3 Code, when the session has its `mcp__t3-code__*`
tools, and the Claude app, with its `mcp__ccd_session*` tools. Follow the part
of the app you are in and ignore the other. Load its tools if they are
deferred.

## 2. New session (default)

**T3 Code.** Call `mcp__t3-code__create_threads` once, with a single thread and
only its `title` and `prompt`, written as below, the `background` sentences at
the end of the prompt. It is top level already and inherits the folder, the
worktree, the model and the permissions. Do not use `t3_thread_launch`, which
leaves the worktree and so the save, nor `delegate_task`, whose thread reports
back here.

**Claude app.** Call `mcp__ccd_session__start_session` once, with:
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
say so.

In both, end with one line that links the new session, and start nothing if it
reports back here.

If the tool is missing or refuses, do not retry or look for another way in.
Say why, then end with « Ouvre une nouvelle session sur ce dossier et lance : »
in the conversation language and the resume command as the last line:
`/skilva:next resume` in Claude Code, `$skilva:next resume` in Codex.

## 3. Same session (`--clear`)

1. If the next step no longer fits the session's title, rename it with
   `mcp__t3-code__t3_thread_update` or `mcp__ccd_session_mgmt__set_session_title`,
   when that tool exists.
2. If background work is still running, say what: clearing would stop it. End
   as in 5, without clearing.
3. **T3 Code.** Get this thread's `threadId` from
   `mcp__t3-code__t3_thread_configure`, called without arguments. Then call
   `mcp__t3-code__t3_thread_send` with that `threadId`, `freshContext`: true,
   `mode`: "queue" and, as `message`, the `prompt` of section 2. End your turn
   at once with one line saying that the work resumes here by itself: the
   message starts the fresh context when this turn ends, and the old messages
   stay readable.
4. **Claude app.** When `mcp__ccd_session_mgmt__clear_session` exists, say that
   the session clears itself and that afterwards « on reprend », or
   `/skilva:next resume` (`$skilva:next resume` in Codex), resumes the work (the
   clear erases this message, so lead with the words easy to remember), then
   call it with `session_id` "self" as the last tool call.
5. If the tool is missing or refuses, end with « Tu peux /clear. » in the
   conversation language, then the resume command as the last line.

Outside T3 Code, nothing can restart a cleared session by itself: the user sends
a message.
