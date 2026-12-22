---
name: test
description: Decides whether a change deserves a permanent test, writes it where it counts and proves it can fail. Use when adding, fixing or judging tests, when a bug fix or a rule on money, rights or data needs one, or when the user says "ajoute des tests", "TDD" or "trop de tests".
argument-hint: "[change, file or question]"
---

# Test

Few tests, each protecting something that would hurt if it broke. The
project's own rules on tests win over this page.

## Decide

Write a permanent test when the change adds, repairs or alters:

- a bug that can be reproduced;
- a rule with several cases: calculation, parsing, change of state;
- a guard on rights, money, deletion or private data;
- an operation that can lose data when interrupted or run twice;
- a behaviour the spec or the project asks to test.

Write none for wiring, configuration, styling, wording, a plain pass-through,
or what the compiler, the linter or an existing test already catches. Exercise
those for real once. Do not cover old code the change leaves alone: name the
gap in the report. Without a test runner in the project, ask before adding one.

When asked only for an opinion on tests, answer and change nothing.

## Place

Test from the outside, at the highest boundary where the failure shows and the
test stays fast. One test owns each risk: extend a nearby test before adding a
file, and never repeat it at another layer. Never add an export or an option
only for a test. Replace only the outside world (network, clock, third-party
service), with answers it really gives.

## Write

One behaviour at a time:

1. Take the expected result from the spec, the documentation or a worked
   example, never from the code under test.
2. See the test fail for the expected reason, then write the code that passes
   it. A missing function is not that reason: for a guard, see red with the
   rest of the code in place and only the guard absent.

When the code already exists, break the protected line on purpose, see red,
then undo that edit and check that the diff no longer shows it before anything
else. Do it only on local code with test data, never while a watcher or a
server deploys the files. If that is not possible, say the failure was not
seen.

Browser tests come after the behaviour works, for critical journeys only.

Never skip, weaken or delete a test to get green. If it is wrong, say why and
ask. For an unstable test, find the cause: no retry, no added delay.

## Finish

Say which tests were added, the failure each one showed, and what was left
without a test and why.
