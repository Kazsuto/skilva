---
name: propose
description: Compares technical solutions and writes a design proposal, never the code. Use when an architecture, data model, library, migration or integration is undecided, or when the user says "fais une proposition", "compare les solutions" or "write an RFC".
argument-hint: "<question or brief> [-a] [--short|--full] [--scope path] [--out dir] [--html]"
---

# Propose

Settle how to build something when several designs are possible, write the
decision down, get the user's acceptance, then stop. Never implement.

## Prepare

Read the request, the project instructions, the source brief when there is one,
the relevant code and the prior decisions. Resume an existing proposal on the
same question instead of writing a second one.

When an option relies on a library, a framework, a runtime API or a service,
read its current documentation before recommending anything, in the interview
included: what you remember may describe another version. Use the
`context7-cli` skill when it is installed, at the version the project uses,
otherwise the `websearch` skill. Context7 is an index: open the official page
for a point that decides the choice. For a package to add or upgrade, that
includes its registry page: check that the release to install accepts the
versions the project has. When no source answers, mark the point unverified. A
choice that rests on nothing external needs no lookup.

Pick the smallest format that carries the decision, without asking: `short` for
one bounded reversible choice, `standard` for a change inside one system,
`full` for a design that crosses systems, teams or versions. `--short` or
`--full` sets the format instead.

## Interview

Ask only what the request, the brief and the code leave open and what the user
alone can settle. Before the first question, read
[references/interview-questions.md](references/interview-questions.md) and pick
from it the few questions that could change the decision. Group related
questions, use the runtime's question form when there is one, and give a
recommended answer with each. Then end the turn and write no file until the
answers arrive. Before drafting, the user has chosen the base solution.

When only a trial can decide between the options, offer one before that choice:
throwaway code outside the project's sources, for one question, on the user's
yes. Write its answer in the proposal, then remove the trial.

With `-a`, skip the interview: take the recommended answers, record each
one as an assumption, and ask only about a blocking decision. `-a` grants
no external permission and never accepts the proposal.

## Write

Read [references/proposal-template.md](references/proposal-template.md) before
drafting, then write `docs/proposals/<NNNN>-<slug>/PROPOSAL.md`, `<NNNN>` being
the next free number, with `status: Draft`.

- Compare real alternatives, the status quo included when it is one. Never add
  an option, a risk, a metric or a diagram to fill a section.
- Say what each option costs and which evidence would change the choice.
- Design the interfaces, who may call them and on whose data, the state changes
  and the failure handling that matter, with no unrelated abstraction.
- Keep what was observed apart from what is inferred. An unverified assumption
  the design rests on is checked by the first task, with its fallback.
- Recommend the smallest sufficient approach and say why the others lose.
- Order the tasks by dependency, shared build resources included, each with a
  proportionate check. With a source brief, every acceptance criterion is
  closed by a task: the proposal replaces the brief once accepted.

## Review

Reread the draft yourself and apply the corrections to the text. An independent
review needs the user's consent, even with `-a`: give the reviewer one
bounded question (missing requirements, realism of the tasks, security or
performance), keep only supported findings, and accept an empty result. On a
blocking finding, let the user choose: revise, accept the risk in writing, or
reject the proposal.

## Accept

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

## Finish

Report the path, then the build command in the harness syntax
(`/skilva:build <path>/PROPOSAL.md` in Claude Code), to run in a new session so
it starts from a clean context. Do not launch it, and do not commit unless
asked.

`--scope <path>` limits the code you read to that path. `--out <dir>` replaces
`docs/proposals/`. Only for `--html` or an explicit request, run the shared
renderer `../skilva/scripts/render.py <PROPOSAL.md>`, relative to this skill's
directory.

## Skilva handoff

When the user asked Skilva for the whole path, return the proposal, its status
and the open decisions to it instead of a command: it goes on in this session
once the proposal is `Accepted`. That still takes the user's explicit yes, even
when the first request was to build the feature. Never launch build yourself.

## Verify external facts

Before stating an external fact (a version, an API, a price, a date, a
regulation, the behaviour of a tool or library, a person or company), search
first when the runtime offers web search: read the `websearch` skill and run
one quick search, then cite the source. One search per fact; `--deep` only on
request. Without web search, mark the claim unverified. Facts visible in the
repository or the request need no search.

## Execution policy

Work solo. Ask before any subagent or reviewer, even with `-a`, and explain
its scope and benefit first. User stops and scope changes override pending
steps.
