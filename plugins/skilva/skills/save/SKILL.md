---
name: save
description: Saves where the session stands so that next can resume it in a clean context. Use when the user wants to stop here and pick the work up later ("on reprendra plus tard"), or to read or log project progress.
argument-hint: "[save] [what to continue next] | [done <what> --files a,b --id id --status shipped] | [--read n]"
---

# Save

Leave a dated save that `next` offers to resume. Run it when the user wants to
close the session, before `/clear`.

## Rules

- **Never resume the work** yourself.
- **Work solo** throughout.
- **Run `trace.cjs` from the project's folder:** it writes to the project it is
  run from. It is `scripts/trace.cjs` in this skill's directory: give its full
  path.

## Options

| Option | Effect |
|---|---|
| none, or `save` | Follow the four steps below. |
| any other text, after `save` or alone | Follow the four steps. The text is the `next` field, word for word: do not ask what to continue. |
| `done …` or `--read n` | Skip the steps: [Log or read progress](#log-or-read-progress). |

## Step 1: Gather

Ask nothing yet. Use this conversation and one command:

```bash
node "<this skill's directory>/scripts/trace.cjs" saves; git log -10 --format="%h %aI %s"; git status --short
```

Its first part lists the open saves. Leave out briefs, proposals and review
reports: `next` finds the open ones by itself.

**Done when:** the open saves and the state of the repository are known.

## Step 2: Summarize and ask

Show at most five lines: done, not finished, set aside.

Then ask only what the conversation does not answer. Usually it answers both:

- what to continue next session, with your suggestion;
- anything to remember that you may have missed: a decision, an approach that
  failed.

One question per message, in plain text and the conversation language, then wait.

**Done when:** nothing the save needs is left unanswered.

## Step 3: Write

```bash
node "<this skill's directory>/scripts/trace.cjs" save --done "…" --left "…" --next "a ; b" --remember "…" --planned "…"
```

| Field | What it holds |
|---|---|
| `done` | the result, what was checked and what was not |
| `left` | what is unfinished, open errors, uncommitted files and why |
| `next` | the first action, then the order, and how to know it is finished |
| `remember` | the goal when no file holds it, decisions with their reason, the user's limits and refusals, failed approaches, unconfirmed assumptions |
| `planned` | ideas set aside for later that no file records yet |

- **Complete:** the next agent remembers nothing of this session. What is neither
  here nor in a file is lost.
- **Specific:** one line per field, in the conversation language, with paths,
  branch, task ids, issue numbers and commands. Omit an empty field.
- **True:** only what the conversation or a command shows. Point to files instead
  of copying them.
- **No secrets:** never the value of a password or a key, nor someone else's
  personal data. Say where it is kept.
- **Safe for the shell:** no backtick, `$` or double quote inside a value. The
  shell would run it or drop words, with no error. Write commands bare. In text
  the user gave word for word, escape them instead.

**Older open saves.** The new save closes those on the same branch
(`superseded`), so carry into it whatever they still left. One about other work
stays open instead: pass `--keep <its date>` (several: commas) and copy nothing
from it.

**Private:** the script adds the ledger to `.git/info/exclude`, so it never enters
a commit.

**Refused by the script:** an unknown or repeated field, one without a value, or a
save with neither `done` nor `next`. Fix it and run it again. If it still fails,
say so, and never tell the user to clear.

**Done when:** the script prints `Saved <date>`.

## Step 4: Close

End with « Tu peux /clear. » in the conversation language, then the resume
command as the last line: `/skilva:next` in Claude Code, `$skilva:next` in Codex.

**Done when:** that command is the last line of the reply. Then stop.

## Reference

### Log or read progress

- `trace.cjs done "<what>" [--files a,b] [--id id] [--status shipped]` adds one
  entry that says what was achieved.
- `trace.cjs --read n` prints the last entries. Do not reopen the work they
  describe.

Stop after either one.

A Stop hook already logs the files moved and the commits made each turn, with no
model call. It records activity, not delivery: use `shipped`, or upgrade a `wip`,
only with evidence. This ledger spans sessions. Never copy events between it and
a build run's own `trace.md`.

### Change the scripts

To change the scripts, read [references/format.md](references/format.md) first.
Using them does not need it.
