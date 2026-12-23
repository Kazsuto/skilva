---
name: nap
description: Saves where the session stands, then goes on with the work in a new session, or in this one once cleared with --clear. Use when the user wants to continue right away with a fresh context, not to stop for now.
argument-hint: "[--clear] [what to continue after the nap]"
---

# Nap

Save, then go on with a fresh context: in a new session by default, so this one
stays readable, or in this one, emptied, with `--clear`.

## Rules

- **Ask nothing**, at any step.
- **Be quick:** the user is waiting for the work to resume.
- **Never clear a session that is not saved**, and never invent work to go on with.

## Options

| Option | Effect |
|---|---|
| `--clear` | Empty this session and go on in it, instead of opening a new one. |
| `<what to continue>` | Becomes the next action of the save, word for word. |

## Step 1: Save

Send these together, in the first message:

- the `save` skill (`skilva:save`);
- the load of the app tools that step 2 names, if they are deferred;
- save's first command, once, from the session's own folder:

```bash
node "<this skill's directory>/../save/scripts/trace.cjs" saves; git log -10 --format="%h %aI %s"; git status --short
```

Then write the save as that skill says, in save mode, with these differences:

- no summary, no questions and no closing lines;
- `--next` is the text given after `/nap`, `--clear` left out, word for word.
  Without text, write the next step yourself;
- as short as the session was.

If the save fails, or nothing is left to do, say so and stop here.

**Done when:** the save is written.

## Step 2: Resume

Take "New session", or "Same session" with `--clear`, and in it only the app you
are in: **T3 Code** has `mcp__t3-code__*` tools, the **Claude app** has
`mcp__ccd_session*` tools. In neither, the tool is missing: go to the last part of
that branch.

### New session (default)

The new session receives:

- `title`: the next step in a few words, so the name fits the work resumed;
- `prompt`: "Run skilva:next resume: take up the newest save without asking
  which one. Its limits and the usual approvals still apply.";
- `background`: two short sentences, the goal and the user's limits, without
  secrets. The save holds the rest.

#### T3 Code

Call `mcp__t3-code__create_threads` once, with a single thread and only its
`title` and `prompt`, the `background` sentences added at the end of the prompt.
The thread is already top level and inherits the folder, the worktree, the model
and the permissions.

Not `t3_thread_launch`, which leaves the worktree and so the save, nor
`delegate_task`, whose thread reports back here.

#### Claude app

1. Call `mcp__ccd_session__start_session` once, with the three fields above and:
   - `initiation`: `user_asked`;
   - `context`: `fresh`;
   - `use_worktree`: false, since the save is in this folder and Git ignores it.
2. Move it to top level with `mcp__ccd_session_mgmt__detach_session` and the
   `session_id` returned: nested, it would be archived with this session and
   would wake it at the end of its turns. If that is refused, leave it nested
   and say so.

#### End

End with one line that links the new session. If it reports back here later,
start nothing.

If the tool is missing or refuses, do not retry or look for another way in. Say
why, then end with « Ouvre une nouvelle session sur ce dossier et lance : » in
the conversation language and the resume command as the last line:
`/skilva:next resume` in Claude Code, `$skilva:next resume` in Codex.

### Same session (`--clear`)

First, in both apps:

1. If the next step no longer fits the session's title, rename it with
   `mcp__t3-code__t3_thread_update` or `mcp__ccd_session_mgmt__set_session_title`,
   when that tool exists.
2. If background work is still running, clearing would stop it: say what is
   running, do not clear, and go to "When it cannot be cleared".

#### T3 Code

1. Get this thread's `threadId` from `mcp__t3-code__t3_thread_configure`, called
   without arguments.
2. Call `mcp__t3-code__t3_thread_send` with that `threadId`, `freshContext`: true,
   `mode`: "queue" and, as `message`, the `prompt` of "New session".
3. End your turn at once with one line: the work resumes here by itself. The
   message starts the fresh context when this turn ends, and the old messages
   stay readable.

#### Claude app

Nothing restarts a cleared session by itself here: the user sends a message.

1. Say that the session clears itself, and that « on reprend » then resumes the
   work, or `/skilva:next resume` (`$skilva:next resume` in Codex). The clear
   erases this message, so lead with the words easy to remember.
2. Call `mcp__ccd_session_mgmt__clear_session` with `session_id` "self", as the
   last tool call.

#### When it cannot be cleared

Background work is running, or the tool is missing or refuses: end with « Tu peux
/clear. » in the conversation language, once that work is over if there is some,
then the resume command as the last line.

**Done when:** the work resumes in the new session or in this one, or the user has
the command that resumes it.
