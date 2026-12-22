# Interview questions

A bank to pick from, not a questionnaire. Ask only the questions whose answer
could change the decision and that the request, the brief or the code do not
already answer. The options are starting points: replace them with the concrete
ones of the project.

## Problem

- What concrete problem do you observe today? A malfunction, a slow or painful
  process, something impossible to do, a risk that has not hit yet.
- Why now? An incident, a deadline, a dependency that ends or changes, an
  opportunity.
- Who is affected? End users, the team, operations, security or compliance,
  the business.
- What did you see or measure? Figures, logs, errors, volume, frequency.
- What must be true afterwards? "X goes from A to B", or "X becomes possible
  without Y".
- What are we deliberately not solving here?

## Alternatives

- What does keeping the current state cost?
- Which directions are worth comparing? The smallest patch, the usual pattern
  in the industry, a bolder redesign.
- For each serious option, how hard is it to undo? One revert, a data migration
  across systems, or no way back without a major effort.
- For each serious option, what cost dominates? Building it, running it, money
  (licence, infrastructure), or the learning curve.

## Design

- Which option serves as the base? For a mix, what comes from each?
- What may break? Nothing, a public API, the data schema, or a behaviour that
  changes silently.

## Risks

- How does it reach users? All at once, behind a feature flag, to a small share
  first, with two versions side by side, or on shadow traffic.
- How do we go back? A revert is enough, a reversible migration, a backup to
  restore, or no way back: say that last one prominently.
- For each open question, who answers it, and by when or before which task?

## Recommendation

- How confident are we? High: the design should hold for a year. Medium: it
  depends on named variables. Low: a prototype must confirm it first.
- What would make us revisit the choice? A load multiplied by ten, a vendor
  change, a team that doubles.
