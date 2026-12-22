# Reader instructions, one set per angle

Each reader gets the severity scale below and the instructions of its angle, or
of every chosen angle when it is the only reader, with what SKILL.md step 2
lists. A finding needs a file, a line and evidence from the code; an opinion without
evidence is not returned. When the scope is a diff, only what the diff
introduces is returned; unchanged code is context. Empty results are valid.

## Severity

Judge by what happens to the user, not by the size of the fix:

- `critical`: a flaw someone can exploit, or data or money lost in normal use;
- `major`: a wrong result, a broken feature, or data lost when an operation is
  interrupted or repeated;
- `minor`: anything else worth fixing, duplicated or dead code included.

Return every minor problem that is worth fixing. Taste is not a finding.

## bugs

Logic errors, wrong conditions, off-by-one, unhandled errors and empty or
missing values, race conditions, resources never released, behaviour that
contradicts the function's name or comment. Operations interrupted, repeated or
half done.

Tests: a guard on rights, money or data that no test covers, all of them in one
finding; a test that cannot fail, because its expected value is computed like
the code or a stand-in imitates what it tests; a test the change weakened.

## security

Untrusted input reaching a shell, a query, a path, HTML or a deserializer
unchecked; secrets in code or logs; unsafe defaults; dependency versions that
look vulnerable (readers have no web access: the lead checks them online before
reporting).

For each route or action: who may call it, on whose data, with which empty or
forged values, how many times. A check done only on the client side
counts as missing.

## simplicity

Code that could be deleted or replaced: duplicates of an existing helper,
reimplemented standard library, abstractions with a single use, dead code,
configuration for a value that never changes, needless dependencies.

## performance

Repeated work in loops, queries in loops, blocking calls on hot paths,
unbounded growth, loading far more than used. Only with a plausible cost.

## consistency

What is not logical: code that contradicts a brief, proposal or issue in
scope, two modules that disagree on the same rule, a name that lies, a
documented behaviour the code does not have, a feature half wired. The lead
passes the planned work (briefs and their tasks, proposals, open issues) with
these lines.

Go through the acceptance criteria one by one. Return only those missing,
partial or wrong, quoted, with the file and line of the brief when no code
exists. A criterion the change was meant to close counts as introduced by it;
one an unticked task still covers is work to come, not a finding. Return also
the ticked boxes that are false, and what was added without being asked.

## other

A domain the user names (accessibility, i18n, tests, API design...). The
lead writes three lines of instructions for it in the same shape as above.
