# Advanced search

`web_search_advanced_exa` applies hard filters: a page that breaks one is
dropped, even if it holds the answer. Use it only when such a page would be
unusable; a simple preference belongs in the query of `web_search_exa`.

**Always send `enableHighlights: true`.** Without it each result carries its
full page, easily ten times more text. The tool has no `objective`: put the
goal in `query`, and in `highlightsQuery` when the passages to extract differ
from the page to find.

| Constraint | Parameters |
|---|---|
| Only these sites | `includeDomains`: `["docs.stripe.com"]`, a path `"anthropic.com/news"`, subdomains `"*.gouv.fr"` |
| Never these sites | `excludeDomains` |
| Strict publication window | `startPublishedDate`, `endPublishedDate` (YYYY-MM-DD). Drops undated pages: for "recent", write the period in the query instead |
| Results for a country | `userLocation`: `"FR"` |
| Content that must be current | `maxAgeHours`: `1` to `24`, `0` for live, with `livecrawlTimeout: 12000`. It is the age of the copy, not the publication date |
| Several wordings of one subject | `additionalQueries`: two or three truly different angles |
| Many results | `numResults` up to 100, with `highlightsMaxCharacters: 500`. No second page: split into narrower searches and merge by URL |
| Fast and cheap repeated lookups | `type: "lite"`: cached pages, refuses `maxAgeHours`, `additionalQueries` and summaries |

Leave out `enableSummary` (billed per page, you summarize better) and
`category`, a legacy parameter: describe the kind of page in the query. One
exception, `category: "people"` or `"company"` to look up profiles; it refuses
date filters.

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

`noul` is the probability that the statement is true; `score` rates against
ordered levels. Below 0.9, or on a `refusal`, treat the point as unsettled and
read the pages.
