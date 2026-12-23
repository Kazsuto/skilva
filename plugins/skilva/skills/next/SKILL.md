---
name: next
description: Shows what was left open - session saves, briefs, proposals, review reports - and asks what to continue, without starting the work. Use when the user starts a session, says "on reprend" or "où on en est", or asks what is left to do.
argument-hint: "[--all] [feature]"
---

# Next

Find what was left open, let the user pick, hand the pick to Skilva.

## Rules

- **Never start the work yourself.** A request to resume lets Skilva open the
  picked artifact and choose the next step, nothing more: never run a recommended
  action the user did not ask for, and never reopen shipped work.
- **Work solo.**

## Options

| Option | Effect |
|---|---|
| `--all` | Show completed work too: pass it to the scan. |
| `<feature>` | Answer about that feature after the scan. Never pass it to the script, which would read it as a folder. |

## Step 1: Scan

Run `scripts/scan.cjs`, resolved from this skill's directory, from any folder of
the intended repository:

- `--claude-code`: always in Claude Code, so commands come out callable
  (`/skilva:build`);
- `--json`: for tooling only.

Open an artifact only for a detail the user asks for: the scan is enough for the
rest.

**Done when:** the scan has printed the board.

## Step 2: Ask, or go on

Take the first case that fits. Ask in the conversation language, then wait.

| Case | Do |
|---|---|
| The first message already asks for something else | That first, then recall the pending save in one line |
| Invoked with `resume`, as `nap` does in the session it opens, or told to resume without asking | Take the newest save, no question. The scan does not open with `Next:`: the list |
| The user only wants to know where things stand | Report what is open and the most useful action, then stop |
| The user only asks to resume (« on reprend ») | A single open save: name it in one line and go on, no question. Several: the cases below |
| The scan opens with `Next:`, from the newest save | Ask only « On reprend : <its next> ? ». On no: the list |
| Anything else | The list |

**The list:** number the open saves, specs and review reports, drafts included.
For each save, give what was done and what is left. Then ask only « On continue
quoi ? ».

In Claude Code and Codex the SessionStart hook prints the saves with these
instructions at startup and after `/clear`.

### Signals on the board

| Signal | What to do |
|---|---|
| A review with a `critical` count | It leads the board: say so first |
| `WAITING FOR APPROVAL` | The user has not approved these briefs and proposals: show what each one asks and wait for the answer. Never build them |
| `Last resumed, no save since` | The session may have stopped halfway: check `git status` and `git log` before calling its action finished or not |
| `trace: shipped - board may be stale` | The work was logged as delivered: check it before offering it again |

Work that is done and waits for the user's acceptance is not work to redo. An old
todo or reminder is no evidence that a finished fix needs another diagnosis.

**Done when:** the user has picked, a case above picks for them, or the status is
given. In that last case, stop here.

## Step 3: Hand over

Once a save is chosen:

1. Run `scripts/scan.cjs --resume <its date>`, so it is not offered again.
   If it answers `No open save`, another session may have taken it: say so and ask
   before going on.
2. Compare it, its branch included, with `git status` and `git log`: it was true
   when written. Where they disagree the repository is right: say the difference
   in one line and pass it on.
3. Hand the whole save to Skilva, which picks the skill and keeps its approval
   gates: `next` is the work, `left` and `remember` bind it.

A picked spec or review goes straight to Skilva. If Skilva called this skill,
return the result to it.

**Done when:** the pick is handed over. Then stop.
