# Exa Agent

`agent_run` hands a whole task to Exa's own research agent: it searches, reads
and checks on its side, and returns a sourced result. Pass it the full task at
once, without preliminary searches. Not for a single question or a known page.

## Prepare the run

- `query`: what to find, how many, the criteria that qualify, the exclusions,
  the evidence required. Turn "recent" into exact dates first.
- `outputSchema` for any list or table: a top-level object, a named array with
  `maxItems`, a stable identifier (website, URL), an evidence URL, and a reason
  when a criterion needs judgment. Leave out of `required` what may not be
  verifiable, so that it comes back empty rather than invented.
- `input.data`: rows already known, to enrich. `input.exclusion`: entries not
  to return.
- `systemPrompt`: sources to prefer, what counts as a duplicate.
- `effort`: `low` for a few simple facts, `medium` for standard research.

**Only with the user's yes:**

- A higher `effort`, with `budget.maxCostDollars` on `auto` and `ultra`.
- `browse: true`, on `auto` or `ultra` only: sites that need filters or clicks to
  show the answer.
- `dataSources`, most of them at an extra charge. Name the provider's data in
  both `query` and `outputSchema`, otherwise it is ignored:

| Data | Provider |
|---|---|
| Website traffic | `similarweb` |
| Companies and contacts | `fiber` |
| US stocks | `financial_datasets` |
| US company checks | `baselayer` |
| Podcasts | `particle` |
| Products | `affiliate` |
| Flights | `jinko` |
| Prediction market odds | `polymarket` |
| Economic series | `macrobond` |

## Follow the run

`status: "running"` means it continues: call `agent_run_status` with its `id`
until `completed`, `failed` or `cancelled`, often two minutes or more. Do not
search for the same items meanwhile.

**Never start a second run for the same task:** each one is billed, and an
interrupted call does not stop the run.

To narrow, complete or extend a completed run: a new `agent_run` with
`previousRunId`, plus the rows already found in `input.exclusion`. An
independent segment (another country, another sector) gets its own run.

## Read the result

Look at `output.structured` or `output.text`, `output.grounding` (sources and
confidence per field) and `stopReason`: a limit reached means a partial result.
Count the rows, remove duplicates, open the evidence of the rows that matter
and of any field with low confidence.

Present it as a best-effort list: say how many were found, where coverage is
weak, and never "complete" or "all" unless the universe is closed and checked.
