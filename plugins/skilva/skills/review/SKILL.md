---
name: review
description: Reviews code in depth with read-only readers, verifies every finding and writes a report, never the fix. Use when the user says "relis ce code", "fais une revue", "review my branch" or "find what is wrong", or wants a second look before merging.
argument-hint: "[scope or report path] [--refute] [--again] [--html]"
---

# Review

Analyze code in depth, say what is wrong or illogical, and route each point to
the skill that fixes it.

## Rules

- **The code stays as it is.** Write only in `docs/review/` and the session's
  temporary directory, plus `REVIEW.md` on the user's yes. Never commit, and
  remove the temporary copy of step 2 when there is one.
- **Readers need consent:** step 1, question 5, or a call from `build` or
  `debug`. No nested delegation, no hidden advisor.
- **A finding is a lead, not a fact,** until you have checked it yourself (step 3).

## Options

| Option | Effect |
|---|---|
| `--refute` | A second reader tries to refute each finding, in step 3. |
| `--again` | Start the next round of a report, at step 6. |
| `--html` | Also render the report as a page, in step 4. |

## Where to start

| Request | Start at |
|---|---|
| a new review | step 1 |
| a `docs/review/*/report.md` path | step 5, on that report |
| `--again`, or a review after fixes | step 6, on that report |

**Called by `build` or `debug`** at the end of its work: the caller gives
the answers of step 1, the consent for every round included, so ask the user
nothing. At step 5, hand every point back to it with the report's path, and the
offers of that step for its final report. It corrects, ticks, then comes back at step 6.

## Step 1: Interview

Look at the branch, its base and the uncommitted changes first. Then ask, in one
message and in the conversation language, only what the request leaves open, with
a recommended answer for each question, and wait:

1. **Scope:** the current branch against its base, uncommitted edits and new files
   included, the current changes, a pull request, another branch, the whole
   project, a folder or a feature. Recommend the branch, or the current changes
   when the work happens directly on the main branch: uncommitted edits, new files
   and commits not pushed yet.
2. **Angles:** bugs, security, needless complexity, performance, consistency with
   what was planned (briefs, proposals, issues) and with the project's written
   rules, another domain the user names, or all of them.
3. **Worry:** what concerns the user in particular, or nothing.
4. **Readers:** which model and thinking level. Default: the session's model at
   the reader's medium level. Offer only what the harness allows
   ([references/harness.md](references/harness.md)).
5. **Consent:** « Je lance N relecteur(s) en lecture seule sur <scope> : on y
   va ? », N following step 2 and the recommended answers. This answer is the
   delegation consent for the scope and angles the user settles. When step 2 needs
   a temporary copy, say so in the same sentence.

**Done when:** the scope, the angles and the consent, given or refused, are known.

## Step 2: Read

### Prepare the scope

**One version for everyone:** the diff, the files the readers open and the hash in
the report must be the same version, or lines and proofs are wrong. Settle it
before launching anything.

| Scope | Version read | Diff |
|---|---|---|
| Current branch | the disk, uncommitted edits and new files included | `git diff <start>`, `<start>` being the merge base with its base |
| Current changes | the disk | `git diff <start>`, `<start>` being the merge base with the upstream branch, or `HEAD` without one |
| Work of a calling skill | the disk | its own `<start>`, limited to its files: `git diff <start> -- <files>` |
| Pull request, another branch, commits alone | `<head>` | `git diff <base>...<head>`, `<start>` being their merge base |
| Whole project, folder, feature | the disk | none |

1. **Copy, only when `<head>` is not on the disk:** another commit is checked out,
   or uncommitted edits touch the scope. Fetch what is missing, then make a
   temporary copy outside the repository, without a branch and without the project's
   Git hooks, since one that installs packages would run that version's code:
   `git -c core.hooksPath=/dev/null worktree add --detach <temporary directory>/<slug> <head>`.
   Read and verify there, but write the report in the user's checkout, with paths
   relative to the repository. Never switch the user's branch. When the copy
   cannot be made, stop and ask the user to check that version out.
2. **Note the hash** for `reviewed:` now, not after the reading: an edit made
   meanwhile would escape the next round. It is `<head>` for a copy and the `HEAD`
   commit for the disk or, with uncommitted edits, what `git stash create` prints:
   it records them without touching the files or the stash list. It prints nothing
   when only untracked files changed: keep the `HEAD` commit then.
3. **Save the full diff** to one file in the session's temporary directory, outside
   the repository: the readers have no Git access, and a summary would hide the
   deleted lines from them. Git leaves untracked files out: on the disk, give the
   readers the paths of those in scope
   (`git ls-files --others --exclude-standard`), `docs/review/` excepted.

A reference that does not resolve, or a diff with nothing in it and no new file,
stops here: tell the user before launching anything.

For the whole project, in a Git repository, list first the files the history
changes most (`git log --name-only`). The readers start there, and the report says
what they did not read.

### Gather the rules and the plan

- **`REVIEW.md`** at the repository root holds the project's review rules: what
  is serious, what to skip, how many minor points to report. They prevail over
  the angle instructions and over the other written rules.
- **The other written rules on code** (`AGENTS.md`, `CLAUDE.md`,
  `CONTRIBUTING.md`, a standards file, at the root and in the folders of the
  scope) go to the reader that covers consistency, as paths.
- **The planned work** goes to that same reader, with its task list: what the
  user named, the issues the commits cite or still open on this subject, its
  briefs and proposals (`docs/brief/`, `docs/proposals/`). When there is none,
  the report says so; never guess what was asked.

A change must not loosen the rules that judge it. With a diff scope, take
`REVIEW.md`, and any other rules file the diff edits, from the start of the diff
(`git show <start>:REVIEW.md`), and review the edits to them like the rest. When
`REVIEW.md` did not exist there, use the one in the user's checkout, if any, and
say so in the report.

### Launch

In parallel, read-only, as [references/harness.md](references/harness.md) says.
Count the changed lines of code (added plus deleted, new files included, lockfiles
and generated files left out):

| Diff | Readers |
|---|---|
| under 200 lines | one, for all the chosen angles |
| 200 lines or more | one per zone for bugs and performance, plus one on the whole diff for all the other angles |
| none (project, folder, feature) | the same split, on the code of the scope |

**Zones:** a reader that holds less code follows each path further. Cut the scope
into parts of about 1,500 lines, three at most, by feature or by the files that call
each other, never by file type: a call and what it calls stay together, even across
languages, and tests go with the code they cover. Under 1,500 lines there is one zone.
Save one diff file per zone, and give its reader the list of the other changed files,
to open when a path leads there. Every changed file belongs to one zone.

Give each one, without suggesting any finding:

- the scope: the root to read, the copy when there is one, with the paths, or the
  diff file to read in full first, its zone's or the whole one;
- the severity scale and the instructions of each of its angles, from
  [references/angles.md](references/angles.md);
- the text of `REVIEW.md` and the user's worry;
- for consistency, the plan and the written rules gathered above.

Each returns only the JSON array its instructions define. With a diff scope, a
finding is something the diff introduces, deletions included: unchanged code is
context.

**Solo:** no reader available, consent refused or a failed launch. Review each
angle yourself, one after the other, by the same rules, and say so in one line.

**Done when:** every chosen angle has returned its findings, or an empty list.

## Step 3: Verify

Check every finding yourself before the report:

1. **Open** the cited file at the line, in the version the readers read, and
   confirm the problem is real.
2. **Read what calls that code:** with GitNexus, when its index answers, use
   `context` and `impact`; otherwise a plain text search. GitNexus missing:
   recommend it once in one line, never require it. GitNexus failing: fall back
   to search without retrying it. Its index is not the copy's: search there.
3. **Reproduce** with an existing command or a disposable check, when cheap. Code
   written by someone else, as in a pull request, runs only on the user's yes.
4. **Check external facts** (a version, an API, a CVE, the behaviour of a
   library) before stating them, here or later: when the runtime offers web
   search, read the `websearch` skill, run one quick search and cite the source.
   Otherwise mark the claim unverified.
5. **Settle the severity** with the scale of references/angles.md, then with
   `REVIEW.md`, and drop what it skips.
6. **Search once for the same mistake elsewhere,** for a confirmed critical or
   major point: places in the scope join the same point.

Then sort what is left:

- **Mark** each point `confirmed` or `probable` with its proof, or drop it. Never
  drop a point for being minor.
- **Merge** the findings that share one cause, and small cleanups of the same
  kind (duplicated helpers, dead code, outdated comments), into one point that
  lists every location.
- **Count** the dropped ones; a merged duplicate is not a dropped one.
- **Set apart,** with a diff scope, a real bug the diff did not introduce: it
  goes to the "Already there before" list of the report, five at most, without a
  checkbox. Keep the ones met on the way, and look for no others beyond the
  search of item 6 above.

With `--refute` and the user's consent, a second reader may try to refute each
finding before you decide.

**Done when:** each finding is a point with its proof, set apart, or counted as
dropped.

## Step 4: Report

Write `docs/review/<YYYY-MM-DD>-<slug>/report.md` from
[references/report-template.md](references/report-template.md), in the
conversation language, with `round: 1`: findings from most to least severe, then
what is not logical and not already listed.

- Each point has one checkbox, so `next` sees what is left, and names the skill
  that fixes it.
- `reviewed:` is the hash noted in step 2, before the reading.
- Asking for a review is asking for this file, however small or solo the review:
  a point left only in the conversation is lost with it. One exception: called by
  `build` or `debug`, a first round with nothing to list, "Already there before"
  included, writes no file. The review is then closed: after the removal below,
  tell the caller that nothing was found and what was read, and skip steps 5 and 6.
- Only for `--html` or an explicit request, run the shared renderer
  `../skilva/scripts/render.py <report>`, relative to this skill's directory.

Then remove the temporary copy, if any, also when the review stops early:
`git worktree remove <the copy>`, never with `--force`. Refused because your own
checks left files there: delete those, then try again. Still refused: give the
user its path.

**Done when:** the file is written and the user has its path, or the exception
applies, and the copy is removed or reported.

## Step 5: Choose what to fix

Before the closing question, offer in one line, when it applies:

- **no `REVIEW.md`, and no earlier report in `docs/review/`:** to write one from
  what the project and this review show;
- **a confirmed point of a kind an earlier report already has:** a check the
  machine runs (test, linter rule, CI) when one can catch it, for `build` to add;
  otherwise, with a `REVIEW.md` that does not cover it, the rule to add there,
  quoted in full;
- **an angle worth more:** to rerun it deeper or with another model.

Only on the user's yes to `REVIEW.md`, read
[references/review-rules.md](references/review-rules.md), write the file and
leave it uncommitted for the user to read.

End with « On traite lesquels ? » in the conversation language. Hand the points
the user picks to Skilva, with their proof: it runs the named skill with its own
approval gates.

| Finding | Skill |
|---|---|
| a simple, local bug | `build` |
| a missing feature | `brief` |
| a technical choice to settle | `propose` |

- Hand over all the points of a round together, the minor ones included, and add
  no check of your own: the named skill decides what to prove, and the full check
  waits for the last round.
- Picking a point does not tick it. Tick it once the skill that took it has
  delivered, once the user refuses it, or once a check proves it wrong, with the
  reason at the end of its line. Never refuse a real point yourself.

**Done when:** the report is delivered and the user has answered, the calling skill
has its points, or the user stops.

## Step 6: Run another round

A review after fixes is the next round of the same report, three at most. Start
by checking each open point against the current code, whoever fixed it, and tick
the ones whose fix is proven, with the proof.

**Another round needs a reason,** because corrections create defects of their own:

- the last round confirmed a critical or major point;
- or the fixes touched rights, money, deletion or private data;
- or they changed 200 lines or more.

Otherwise that check, without readers, closes the review.

With a reason, go back to step 1 for the consent question only, unless the
calling skill already gave it, then follow steps 2 to 5 with the report's angles
and these differences:

- Read only the new diff, `<reviewed>` taking the place of `<start>`:
  `git diff <reviewed>` on the disk, which holds the later commits and the
  uncommitted edits, plus the untracked files, or `git diff <reviewed> <head>` for
  a version that is not there. For a calling skill, only its files and those its
  corrections touched.
- When `<reviewed>` no longer resolves, because Git ends up deleting such a
  snapshot, say so and read the whole scope again.
- Report only what that diff introduces, never a point already in the report.
- New points take the next ids; `round` and `reviewed` move forward.

After round 3 there is no fourth: say the change keeps failing review and offer
to rethink the approach with `propose`.

**Done when:** every proven fix is ticked, and the review is closed or its new
points are in the report.
