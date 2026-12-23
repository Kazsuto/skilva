---
name: debug
description: Finds why something is broken, fixes the cause and proves it gone. Load it BEFORE reading code for any bug report with no known cause - crash, wrong result, slowness, "des fois", "je ne comprends pas pourquoi", "ça plante", "ça ne marche plus".
argument-hint: "<what goes wrong>"
---

# Debug

Find the cause of a bug, fix it where it lives, and prove it gone.

## Rules

- **A question** ("why does it crash?") stops after step 4: give the cause and
  the fix you recommend, without applying it. Undo every probe and remove what you
  created: the code ends as it was, and nothing is committed.
- **A request to fix**, or a report that something is broken, authorizes the fix.
- **Secrets:** commands, logs and captured requests may hold passwords, keys or
  personal data. Keep the values in the environment, quote only the lines that
  matter, and write `<REDACTED>` in place of the secret.
- **Work solo:** ask before any subagent other than the readers of step 7.
- **A user stop** ends the run.

## Step 1: Reproduce

**This is the skill.** With one command that fails on this very bug, the cause
will be found. Without it, reading code only produces theories. Spend most of the
effort here.

Read the project instructions, the logs and the recent commits, and only the code
needed to run the thing. Then ask, in one message and in everyday words, what is
still missing: what the user does, sees and expected, since when, every time or
not.

### Build the command

Take the first that reaches the symptom:

1. **Failing test**, at the boundary where the symptom shows.
2. **Request** to the running app.
3. **Command line** on a sample input, compared with a known good result.
4. **Scripted browser** that checks the page, the console or the network.
5. **Replay** of a real request, file or event, saved then run alone.
6. **Throwaway script** that starts only the part concerned, with one call.
7. **Random inputs**, many, against a rule that must always hold. Print the seed.
8. **Bisection**, when an older version worked: `git bisect run`, in a temporary
   worktree so the user's files do not move.
9. **Comparison** of the same input on two versions or two settings.
10. **The user's hands**, last: one action per message, and what to look at.

### Tighten it

- **Faster:** seconds, not minutes. Skip the setup it does not need.
- **Sharper:** it checks the symptom itself, not "no error".
- **Steadier:** fix the clock, the random values, the network and the data.

### Special cases

- **Now and then:** aim for a higher failure rate, not a clean case: loop,
  parallel runs, load, a delay where two things may cross. Then measure the rate.
  In every later step, one clean run proves nothing: "passes" means the number of
  clean runs that `repeat.cjs` asks for, with the same options.
- **Slow:** a timing is the symptom. Measure several runs before any change.
- **Live data or production:** read only, and reproduce on a copy. Writing there
  needs the user's explicit yes.

### Measure it

```bash
node "<this skill's directory>/scripts/repeat.cjs" --runs 100 --parallel 8 --match "<symptom text>" "<command>"
```

It runs the command many times and gives the failure rate, the timings, and how
many clean runs the fix will need.

- **`--match`:** failures without this text are counted apart, as another bug.
  Without it, any exit code other than 0 counts as the symptom, a mistyped command
  included: read the output it prints.
- **`--parallel`:** leave it out to measure time, or when the runs share a port, a
  file or a database.
- **Shell:** the command runs in the system's own, `cmd.exe` on Windows. Write
  `bash script.sh` there, not `./script.sh`.
- **A freeze:** a run past `--timeout` never counts as the symptom. Put a shorter
  limit in the command itself, which then prints the symptom text.

### When it cannot be reproduced

Stop, change nothing and list no causes. Say what you tried, then ask for the one
thing that would help most: access to where it happens, a log or a recording
without secrets, or leave to add temporary logging there.

**Done when:** the command, or the user's own steps when nothing else reaches the bug,
has run and fails on the user's exact symptom, not a nearby one. Show the user the
command and the output lines that prove it.

## Step 2: Shrink

Remove inputs, settings, data and steps **one at a time**, and run the command
after each. Fewer parts leave fewer suspects, and the smallest case becomes the
test.

**Done when:** it still fails, and removing any remaining element makes it pass.

## Step 3: List the causes

Write **three to five** possible causes, most likely first: a single idea hides
the others. Each one makes a prediction, or it is dropped:

> If <cause> is right, then <change> makes the bug disappear, or <change> makes
> it worse.

Skip the list only when the smallest case leaves a single cause, and say what
proves it. Two places in the code that could explain the symptom are enough to
need it.

**Done when:** the user has been shown the list, or the proof that one cause is left,
in plain words, before any test: they may know that one is already excluded. Go
on without waiting for an answer.

## Step 4: Test the causes

Each probe answers one prediction. **Change one thing at a time**, and undo it
afterwards.

1. **Debugger or direct look** at the value: one breakpoint beats ten logs.
2. **Targeted logs**, where two causes would differ, all tagged with one unique
   word such as `[DEBUG-7f3a]`. Never log everything to search later.
3. **Slowness:** a profiler, a query plan or timers, not logs.
4. **A library, a tool or a service** in doubt: its documentation at the
   project's version, with the `context7-cli` skill when it is installed,
   otherwise the `websearch` skill.

All ruled out: go back to step 2 with what the tests showed. After a second list
with no result, stop and report what is known, excluded and missing.

**Done when:** the cause explains every symptom seen, and acting on it makes the bug
come and go.

## Step 5: Fix

1. **Test first**, by the `test` skill: the smallest case, seen failing. It must
   go through the real chain that broke. When only a shallower test is possible,
   write none and report it: the code gives this bug no place to be caught.
2. **Fix the cause where it lives**, once, for everyone who calls that code, and
   no wider. A retry, a longer delay or a swallowed error only hides a bug.
3. **Ask first**, with options and a recommendation, when the fix changes a rule
   the user sees, touches live data or needs a redesign.

**Done when:** the test fails without the fix and passes with it, or you can say why no
honest test is possible.

## Step 6: Prove and clean up

- [ ] The command of step 1 passes, on the original case, not only the smallest.
- [ ] The user's own scenario works on its real surface: the app, the page, the
      command.
- [ ] Now and then: as many clean runs as `repeat.cjs` asked for. Slow: the same
      measure, before and after.
- [ ] The project's full check passes, run once. It waits in two cases: another
      skill called this one, which then runs it, or the fix gets a review
      (step 7), and it runs once that review is closed.
- [ ] The same mistake was searched for elsewhere, once. Other places are listed,
      and fixed only when the request covers them.
- [ ] Tagged logs, scripts, worktrees and processes are gone: `git diff` shows
      only the fix and its test.

The symptom is still there: the cause was wrong or incomplete. Undo the fix and go
back to step 3 with what this showed.

**Done when:** every box is true, except a full check that waits as said above.
Otherwise write "fix not proven" and what would prove it, never "fixed".

## Step 7: Finish

**Commit** a fix by step 4 of `../build/SKILL.md`, "Commit and push", relative to
this skill's directory, with the cause in the message. When another skill called
this one, leave the commit, the review and the next step to it.

**Review:** then follow step 5 of that same file, "Review", with its
conditions, without asking: a large or sensitive fix is read by fresh readers and
corrected. Running this skill to fix a bug includes their consent. After a
correction, run the command of step 1 again. Once the review is closed, run the
full check that waited for it.

**Report**, without jargon:

- **Cause:** one or two sentences anyone can follow.
- **Change:** what is different now.
- **Proof:** the command, and what it printed before and after.
- **Ruled out:** the other causes, and why, when there was a list.
- **Review:** what it found and what was corrected, when there was one.
- **Left:** the same mistake elsewhere, what is not proven, what let the bug in.

**Done when:** the commit and the review are settled, or left to the calling
skill, and the report is given.
