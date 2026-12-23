# Reader instructions, one set per angle

Give each reader the severity scale and the section of its angle, or of every
chosen angle when it is the only reader, with what SKILL.md step 2 lists.

## Contents

- Severity
- Angles: bugs, security, simplicity, performance, consistency, other

## Severity

Judge by what happens to the user, not by the size of the fix:

- `critical`: a flaw someone can exploit, or data or money lost in normal use;
- `major`: a wrong result, a broken feature, or data lost when an operation is
  interrupted or repeated;
- `minor`: anything else worth fixing, duplicated or dead code included.

Return every minor problem that is worth fixing. Taste is not a finding.

## bugs

- **Logic:** wrong conditions, off-by-one, race conditions, behaviour that
  contradicts the function's name or comment.
- **Failures:** unhandled errors, empty or missing values, resources never
  released, operations interrupted, repeated or half done.
- **Tests:**
  - a guard on rights, money or data that no test covers, all of them in one
    finding;
  - a test that cannot fail, because its expected value is computed like the code
    or a stand-in imitates what it tests;
  - a test the change weakened.

## security

- **Input:** untrusted data reaching a shell, a query, a path, HTML or a
  deserializer unchecked.
- **Access,** for each route or action: who may call it, on whose data, with
  which empty or forged values, how many times. A check done only on the client
  side counts as missing.
- **Exposure:** secrets in code or logs, unsafe defaults.
- **Dependencies:** versions that look vulnerable. Readers have no web access: the
  lead checks them online before reporting.

## simplicity

- **Code to delete or replace:** duplicates of an existing helper, reimplemented
  standard library, abstractions with a single use, dead code, configuration for
  a value that never changes, needless dependencies.
- **Structure that makes the next change harder:**
  - one logical change scattered over many files;
  - one file edited for unrelated reasons;
  - a module that only passes the call on: imagine it deleted; if nothing gets
    harder, it was not needed;
  - the same chain of conditions repeated in several places.

Name the simpler shape and what it saves. Signs of bad structure are not rules:
`minor` unless the result is already wrong, and nothing where the project's rules
ask for that shape.

## performance

Repeated work in loops, queries in loops, blocking calls on hot paths, unbounded
growth, loading far more than used. Only with a plausible cost.

## consistency

What is not logical, in three passes:

1. **The code against itself:** two modules that disagree on the same rule, a name
   that lies, a documented behaviour the code does not have, a feature half wired.
2. **The planned work the lead passes** (briefs and their tasks, proposals, open
   issues). Go through the acceptance criteria one by one and return only:
   - those missing, partial or wrong, quoted, with the file and line of the brief
     when no code exists. One the change was meant to close counts as introduced
     by it; one an unticked task still covers is work to come, not a finding;
   - code that contradicts the plan;
   - ticked boxes that are false;
   - what was added without being asked.
3. **The written rules the lead passes:** each breach, with the rule quoted and
   its file. Leave out what a linter, a type checker or a test already enforces,
   and the rules on how an agent works (language, commits, commands), which say
   nothing about the code.

Without a plan or written rules, skip that pass: never deduce requirements from
the code.

## other

A domain the user names (accessibility, i18n, tests, API design...). The lead
writes three lines of instructions for it in the same shape as above.
