---
name: propose
description: Compares technical solutions and writes a design proposal, never the code. Use when an architecture, data model, library, migration or integration is undecided, or when the user says "fais une proposition", "compare les solutions" or "write an RFC".
argument-hint: "<question or brief> [-a] [--short|--full] [--scope path] [--out dir] [--html]"
---

# Propose

Settle how to build something when several designs are possible, write the
decision down, get the user's acceptance, then stop.

## Rules

- **Never implement**, and never launch build.
- **Wait for the user twice:** for the choice of a solution (step 2) and for the
  acceptance (step 5).
- **Work solo.** Ask before any subagent or reviewer, even with `-a`, and
  explain its scope and benefit first.
- **A user stop or a change of scope** overrides the steps still to come.

## Options

| Option | Effect |
|---|---|
| `-a` | Skip the questions: take the recommended answers, record each one as an assumption, and ask only about a blocking decision. It grants no external permission and never accepts the proposal. |
| `--short`, `--full` | Set the format instead of choosing it in step 3. |
| `--scope <path>` | Limit the code you read to that path. |
| `--out <dir>` | Write there instead of `docs/proposals/`. |
| `--html` | Also render the proposal as a page, in step 5. |

## Step 1: Prepare

Read the request, the project instructions, `GLOSSARY.md` when there is one, the
source brief when there is one, the relevant code and the prior decisions.

**A proposal on the same question already exists:** its state decides.

- `Draft` or `Review`: resume it, never write a second one.
- `Accepted`, not shipped yet: on the user's yes, set it back to `Draft` before
  changing it, so that build cannot run it meanwhile. A change that touches a task
  already built gets a new task. If it ends up `Rejected`,
  set its source brief back to `ready`, or `next` would hide both.
- `PROPOSAL.shipped` beside it: leave it as is, because build refuses it and
  `next` hides it. Write a new proposal that links to it, takes the shipped
  design as the status quo and says why it no longer fits.

**An option relies on a library, a framework, a runtime API or a service:** read
its current documentation before recommending anything, in the questions
included. What you remember may describe another version.

- Use the `context7-cli` skill when it is installed, at the version the project
  uses, otherwise the `websearch` skill.
- Context7 is an index: open the official page for a point that decides the
  choice.
- For a package to add or upgrade, also open its registry page: check that the
  release to install accepts the versions the project has.
- When no source answers, mark the point unverified.

A choice that rests on nothing external needs no lookup.

**Done when:** you can name the real options and what separates them, with a
source or "unverified" on each external point.

## Step 2: Choose with the user

Show the options first, in everyday words: what each one changes, what it costs,
how hard it is to undo, and the one you recommend. They differ by their shape,
not by a detail: the first idea is rarely the best one.

**When the choice is the interface of a module**, sketch two or three opposed
ones: the fewest entry points, the most flexible, the easiest for the most
common caller. Show the code that would call each, and prefer the one that hides
the most behind the least to learn.

### Ask

Ask only what the request, the brief and the code leave open and what the user
alone can settle. A fact the project can show is yours to find. When the code
contradicts what the user says, show both and ask which is right.

1. Before the first question, read
   [references/interview-questions.md](references/interview-questions.md) and
   pick the few that could change the decision.
2. Group related questions, use the runtime's question form when there is one,
   and give a recommended answer with each, worded so that a plain "yes" accepts
   it. A question that depends on another one still open waits for the next
   message.
3. End the turn and write no file until the answers arrive.

### Try, when words cannot decide

When only a trial can decide between the options, offer one before the choice:
throwaway code outside the project's sources, for one question, on the user's
yes. Write its answer in the proposal, then remove the trial.

When the question is how something must behave (states, steps, a rule with
several cases), make that trial one HTML page the user opens with a double
click, with nothing to install and no real data, in the user's words, not the
code's. It shows:

- the whole current state, and what just changed;
- one button per action;
- two or three guided scenarios, an awkward case and a forbidden action among
  them.

Give its path and wait for what the user noticed.

**Done when:** the user has chosen the base solution. With `-a`, the recommended
one is taken and recorded as an assumption.

## Step 3: Write

Read [references/proposal-template.md](references/proposal-template.md), and
take the smallest format that carries the decision, without asking. Then write
`docs/proposals/<NNNN>-<slug>/PROPOSAL.md` with `status: Draft`. `<NNNN>` is the
highest existing number plus one, starting at `0001`.

- **Alternatives:** compare real ones, the status quo included when it is one.
  Say what each costs and which evidence would change the choice.
- **Recommendation:** the smallest sufficient approach, and why the others lose.
- **Design:** the interfaces, who may call them and on whose data, the state
  changes and the failure handling that matter. No unrelated abstraction, and no
  layer for a variation that nothing needs yet.
- **Certainty:** keep what was observed apart from what is inferred. An
  unverified assumption the design rests on is checked by the first task, with
  its fallback.
- **Tasks:** ordered by dependency, shared build resources included, each with a
  proportionate check. With a source brief, every acceptance criterion is closed
  by a task: the proposal replaces the brief once accepted.
- **No filler:** never add an option, a risk, a metric or a diagram to fill a
  section.

**Done when:** each point above holds and the file follows the template.

## Step 4: Review

Reread the draft yourself against step 3 and apply the corrections to the text.

An independent review needs the user's consent, even with `-a`. Start the
reviewer without this conversation (`fork_turns: "none"` in Codex), give it one
bounded question (missing requirements, realism of the tasks, security or
performance), keep only supported findings, and accept an empty result.

**Done when:** no blocking finding is left. On each one, let the user choose:
revise (back to step 3), accept the risk in writing, or reject the proposal.

## Step 5: Get it accepted

The proposal stays `Draft`, or `Review` while someone else reads it, until the
user explicitly accepts it, because `Accepted` is what lets build run it. Show
the decision, what it costs, the tasks and every unverified point in a few
lines, then ask for acceptance. Apply corrections and ask again. A refusal sets
`Rejected`.

On a yes, and never before:

1. In the proposal, set `status: Accepted`, `updated`, `next_action` and
   `resume_cmd` as the template shows them.
2. In a Git repository, also write `base` (the branch checked out now) and
   `branch`: those of the source brief when it has them, otherwise the same as
   `base` when the user or the project instructions work directly on it,
   otherwise `feat/<slug>`.
3. In the source brief, set `status: superseded` and `proposal: <path to
   PROPOSAL.md>`, so that `next` offers one target instead of two.

Only for `--html` or an explicit request, run the shared renderer
`../skilva/scripts/render.py <PROPOSAL.md>`, relative to this skill's directory.
Do not commit unless asked.

Then report the path, and the build command in the harness syntax
(`/skilva:build <path>/PROPOSAL.md` in Claude Code), to run in a new session so
it starts from a clean context.

**When the user asked Skilva for the whole path**, return the proposal, its
status and the open decisions to it instead of a command: it goes on in this
session once the proposal is `Accepted`. That still takes the user's explicit
yes, even when the first request was to build the feature.

**Done when:** the user has accepted or refused, the status says so, and the path
is reported.

## Reference

### Verify external facts

Before stating an external fact (a version, an API, a price, a date, a
regulation, the behaviour of a tool or library, a person or company), search
first when the runtime offers web search: read the `websearch` skill and run
one quick search, then cite the source. One search per fact; `--deep` only on
request. Without web search, mark the claim unverified. Facts visible in the
repository or the request need no search.
