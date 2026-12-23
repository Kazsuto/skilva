# Advanced search

`web_search_advanced_exa` applies hard filters: a page that breaks one is
dropped, even if it holds the answer. Use it only when such a page would be
unusable; a simple preference belongs in the query of `web_search_exa`.

**Always send `enableHighlights: true`.** Without it each result carries its
full page, easily ten times more text. The tool has no `objective`: put the
goal in `query`, and in `highlightsQuery` when the passages to extract differ
from the page to find.

## Constraints

| Constraint | Parameters |
|---|---|
| Only these sites | `includeDomains`: `["docs.stripe.com"]`, a path `"anthropic.com/news"`, subdomains `"*.gouv.fr"` |
| Never these sites | `excludeDomains` |
| Strict publication window | `startPublishedDate`, `endPublishedDate` (YYYY-MM-DD). Drops undated pages: for "recent", write the period in the query instead |
| Results for a country | `userLocation`: `"FR"` |
| Content that must be current | `maxAgeHours`: `1` to `24`, `0` for live, with `livecrawlTimeout: 12000`. It is the age of the copy, not the publication date. Some sites are only ever served from a stored copy: check the date shown on the page |
| Many results | `numResults` up to 100, with `highlightsMaxCharacters: 500`. No second page: split into narrower searches and merge by URL |
| Fast and cheap repeated lookups | `type: "lite"`: cached pages, refuses `maxAgeHours` and summaries |

## What to leave out

- `enableSummary`: billed per page, and you summarize better.
- `additionalQueries`: it only works with deep search types, which this tool does
  not offer. Send one search per angle instead.
- `category`: a legacy parameter, describe the kind of page in the query. One
  exception, `"people"` or `"company"` to look up profiles. Both refuse date
  filters, and `"people"` also refuses `excludeDomains`.

## Exa's own records

Exa also hosts records that `includeDomains` can target:
`exa.ai/library/podcast` (episodes with transcripts) and
`exa.ai/library/legal` (companies, court rulings, legislation, patents).

## Typed verdicts

`decisions` answers closed questions from the results, at no extra charge:
useful to sort many subjects the same way (still maintained? acquired? fits
the profile?).

```json
{
  "query": "Moment.js (https://momentjs.com) maintenance status",
  "enableHighlights": true,
  "decisions": {
    "decisionPrompt": "Answer about Moment.js, the library at momentjs.com.",
    "questions": {
      "active": { "type": "noul", "instructions": "Moment.js still receives new features." },
      "status": {
        "type": "choice",
        "instructions": "What is its status today?",
        "criteria": { "active": "Regular features", "maintenance": "Fixes only", "abandoned": "No release or answer" }
      }
    }
  }
}
```

| Type | Answer | Settled when |
|---|---|---|
| `noul` | The probability that the statement is true | 0.9 or more: true. 0.1 or less: false |
| `choice` | One of the named options | Its probability is 0.9 or more |
| `score` | A rating against ordered levels, from 0 | One level has a probability of 0.9 or more |

Anything else, or a `refusal`, is unsettled: read the pages.
