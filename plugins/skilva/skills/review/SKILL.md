---
name: review
description: Reviews code in depth with read-only readers, verifies every finding and writes a report, never the fix. Use when the user says "relis ce code", "fais une revue", "review my branch" or "find what is wrong", or wants a second look before merging.
argument-hint: "[scope or report path] [--refute] [--again] [--html]"
---

# Review

Analyze code in depth, say what is wrong or illogical, and route each point
to the skill that fixes it. The review never changes project code.

With a `docs/review/*/report.md` path, skip to step 5 on that report; with
`--again`, run its next round (step 6).

## 1. Interview

Look at the branch, its base and the uncommitted changes first. Then ask what
the request leaves open in one message, in the conversation language, with a
recommended answer for each question, and wait:

1. What to analyze: the current branch against its base, the current changes,
   a pull request, the whole project, a folder or a feature. Recommend the
   branch, or the current changes when the work happens directly on the main
   branch: uncommitted edits, new files and commits not pushed yet.
2. What to look for: bugs, security, needless complexity, performance,
   consistency with what was planned (briefs, proposals, issues), another
   domain the user names, or all of them.
3. What worries the user in particular, or nothing.
4. Which model and thinking level for the readers. Default: the session's
   model at the reader's medium level. Offer only what the harness allows
   (references/harness.md).
5. Consent: « Je lance N relecteur(s) en lecture seule sur <scope> : on y
   va ? », N following step 2 and the recommended answers. This answer is the
   delegation consent for the scope and angles the user settles; without it,
   review solo.

## 2. Readers

The readers have no Git access, so a summary of the changes would hide the
deleted lines from them. With a diff scope, save the full diff to one file in
the session's temporary directory, outside the repository:

- branch or pull request: `git diff <base>...<head>`;
- current changes: `git diff <start>`, `<start>` being the merge base with the
  upstream branch, or `HEAD` without one. Git leaves untracked files out: give
  the readers their paths, `docs/review/` excepted.

A `REVIEW.md` at the repository root holds the project's review rules: what is
serious, what to skip, how many minor points to report. They prevail over the
angle instructions. With a diff scope, take them from the start of the diff
(`git show <start>:REVIEW.md`), so a change never loosens the rules that judge
it; its edits to that file are reviewed like the rest. When the file did not
exist there, use the current one and say so in the report.

Launch one reader per angle, in parallel, read-only, through the harness
adapter in references/harness.md. For a diff under 200 changed lines (added
plus deleted, new files included, lockfiles and generated files left out),
launch a single reader that covers all the chosen angles.

Each receives: the scope (paths, or the diff file to read in full first), the
severity scale and its angle's instructions from references/angles.md, the
text of the project's review rules, the user's worry, and the planned work, its
task list included, when it covers consistency. Do not suggest findings to
them. Each returns only a JSON array of
`{severity, file, line, issue, evidence, fix_skill}`, where `severity` is `critical`, `major` or `minor` and `fix_skill` is `build`,
`brief` or `propose`. With a diff scope, readers return only what the diff
introduces, deletions included: the unchanged code is read as context, never
reported.

No reader available, refused consent, or a failed launch: review each angle
yourself, one after the other, and say so in one line.

## 3. Verify

The lead checks every finding before the report:

- open the cited file at the line and confirm the problem is real;
- read what calls that code: with GitNexus, when its index answers, use
  `context` and `impact`; otherwise a plain text search. GitNexus missing:
  recommend it once in one line, never require it. GitNexus failing: fall
  back to search without retrying it;
- reproduce with an existing command or a disposable check when cheap;
- settle its severity with the scale of references/angles.md, then the
  project's review rules, and drop what those rules skip;
- for a confirmed critical or major point, search once for the same mistake
  elsewhere: places in the scope join the same point;
- with a diff scope, a real bug the diff did not introduce goes to the "Already
  there before" list of the report, five at most, without a checkbox. Apart
  from that one search, do not look for them: keep the ones met on the way.

Merge the findings that share one cause into one point, and small cleanups of
the same kind (duplicated helpers, dead code, outdated comments) into one point
that lists every location. Never drop a point for being minor. Mark each point
`confirmed` or `probable` with its proof, or drop it. Count the dropped ones;
a merged duplicate is not a dropped one. With `--refute` and the user's consent,
a second reader may try to refute each finding before the lead decides.

## 4. Report

Write `docs/review/<YYYY-MM-DD>-<slug>/report.md` from
references/report-template.md, in the conversation language, with `round: 1`:
findings from most to least severe, then what is not logical and not already
listed, and for each point the skill that fixes it. One checkbox per point so
`next` sees what is left. Asking for a review is asking for this file, however
small or solo the review: a point left only in the conversation is lost with it.
Give the path.

`reviewed:` is the state the readers read: the `HEAD` commit or, with
uncommitted edits in scope, the hash printed by `git stash create`, which
records them without touching the files or the stash list. It prints nothing
when only untracked files changed: write the `HEAD` commit then.

Only for `--html` or an explicit request, run the shared renderer
`../skilva/scripts/render.py <report>`, relative to this skill's directory.

## 5. Next step

End with « On traite lesquels ? » in the conversation language. Offer, when
useful, to rerun one angle deeper or with another model. When the user picks
points, tick nothing yet: hand each picked point with its proof to Skilva,
which runs the named skill with its own approval gates:

| Finding | Skill |
|---|---|
| a simple, local bug | build |
| a missing feature | brief |
| a technical choice to settle | propose |

A point is ticked in the report once the skill that took it has delivered, or
once the user refuses it, with the reason at the end of its line. Never refuse
a point yourself.

Before that closing question, offer in one line, when it applies:

- no `REVIEW.md`, and no earlier report in `docs/review/`: to write one from
  what the project and this review show;
- a confirmed point of a kind an earlier report already has: a check the
  machine runs (test, linter rule, CI) when one can catch it, for `build` to
  add; otherwise, with a `REVIEW.md` that does not cover it, the rule to add
  there, quoted in full.

Only on the user's yes to `REVIEW.md`, read
[references/review-rules.md](references/review-rules.md), write the file and
leave it uncommitted for the user to read.

## 6. Rounds

A review after fixes is the next round of the same report, three at most.

- Round 1 reads the whole scope. Rounds 2 and 3 read only the new diff,
  `git diff <reviewed>`, which holds the later commits and the uncommitted
  edits, plus the untracked files as in step 2, with the report's angles and
  the consent question of step 1.5.
- Check each open point against the current code, whoever fixed it, and tick
  the ones whose fix is proven, with the proof.
- A round reports only what its diff introduces and never repeats a point
  already in the report. New points take the next ids; `round` and
  `reviewed` move forward.
- After round 3 there is no fourth: say the change keeps failing review and
  offer to rethink the approach with `propose`.

## Verify external facts

Before stating an external fact (a version, an API, a CVE, the behaviour of
a library), search first when the runtime offers web search: read the
`websearch` skill and run one quick search, then cite the source. Without
web search, mark the claim unverified.

## Execution policy

Readers only after the consent of step 1.5. No nested delegation, no hidden
advisor, no edits outside `docs/review/` and the temporary directory, except
`REVIEW.md` on the user's yes. Never commit. Stop when the report is delivered and the user has answered, or when
the user stops.
