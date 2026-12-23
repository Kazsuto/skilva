---
name: test
description: Decides whether a change deserves a permanent test, writes it and proves it can fail. Use when adding, fixing or judging tests, when a bug fix or a rule on money, rights or data needs one, or for "ajoute des tests", "TDD" or "trop de tests".
argument-hint: "[change, file or question]"
---

# Test

Few tests, each protecting something that would hurt if it broke.

## Rules

- **The project's own rules on tests** win over this page.
- **Never skip, weaken or delete a test to get green.** If it is wrong, say why
  and ask.

## Where to start

| Request | Start at |
|---|---|
| A change to protect | Step 1 |
| A test already there that is wrong, unstable, repeated or in question, also when you meet it during the steps | "Existing tests", then step 5 |
| Only an opinion asked | Answer and change nothing |

## Step 1: Decide

**Does this test deserve to exist?** Yes when the change adds, repairs or alters:

- a bug that can be reproduced;
- a rule with several cases: calculation, parsing, change of state;
- a guard on rights, money, deletion or private data;
- an operation that can lose data when interrupted or run twice;
- a behaviour the spec or the project asks to test.

**No** for wiring, configuration, styling, wording, a plain pass-through, or what
the compiler, the linter or an existing test already catches. Exercise those for
real once.

- Old code the change leaves alone: do not cover it, name the gap in the report.
- Old code the user asks to cover: the request is enough, no change needed. The
  same list decides which of its behaviours deserve a test.
- No test runner in the project: ask before adding one.

**Done when:** the answer is yes or no, with its reason. On a no, go straight to
step 5.

## Step 2: Place

- **From the outside**, at the highest boundary where the failure shows and the
  test stays fast. Act and check through what callers use, so that rewriting the
  inside does not break the test.
- **One test owns each risk.** Extend a nearby test before adding a file, and
  never repeat it at another layer.
- **Replace only the outside world** (network, clock, third-party service), with
  answers it really gives: taken from a recorded response or its documentation.
- **Never add an export or an option** only for a test.
- **Browser tests** come after the behaviour works, for critical journeys only.

**Done when:** the file, and the boundary the test acts through, are chosen.

## Step 3: Write

One behaviour at a time: its test, its code, then the next one. Tests written all
at once check an imagined design.

1. Take the expected result from the spec, the documentation or a worked
   example, never from the code under test.
2. See the test fail for the expected reason. A missing function is not that
   reason: for a guard, see red with the rest of the code in place and only the
   guard absent.
3. Write the code that passes it.

**Done when:** each behaviour has its test, and the tests pass.

## Step 4: Prove it can fail

| The test | Its proof |
|---|---|
| Was seen red on the old code | Done: do not break the new code to see it again |
| Came after the code, and guards rights, money, deletion, data loss or private data | Break the protected line, as below |
| Any other, or breaking is not possible | Check that the expected result does not come from the code, and say the failure was not seen |

**Break the protected line** once, on purpose, only on local code with test data,
never while a watcher or a server deploys the files:

1. Break it and run only that test.
2. Check that the red comes from its assertion, not from a build or a script that
   did not start.
3. Undo that edit, and check that the diff no longer shows it before anything
   else.

**Done when:** each new test has the proof its line of the table asks for.

## Step 5: Report

- the tests added, and the failure each one showed, or that it was not seen;
- the tests that could go, and why;
- what was left without a test, and why.

**Done when:** the report is given. When another skill called this one, return it
to that skill, which keeps its own next step.

## Reference

### Existing tests

- **Unstable:** find the cause. No retry, no added delay.
- **Duplicate:** a new test catches the same failure from further outside.
  Compare their cases first: a case only the older one has moves to the new one,
  or keeps the older one alive. Then propose to remove the older one: name both,
  and the failure that stays covered.
- **Worth little**, when asked to judge tests: it cannot fail, because its
  expected result is computed like the code or a stand-in imitates what it tests;
  it breaks when the behaviour has not changed; or step 1 says no. Name each one
  with its reason.

Delete only on the user's yes.
