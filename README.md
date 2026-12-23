<p align="center">
  <img src="assets/skilva-hero.jpg" alt="Skilva: on five floating islands joined by a path of light, a seed grows into a fruit tree, from idea to brief, propose, build and review" width="100%">
</p>

# Skilva

Twelve skills for Claude Code and Codex that take a project from idea to reviewed code.

**Why "Skilva"?** It blends *skill* with *silva*, the Latin word for forest. Each skill is a tree: it has its own job and grows at its own pace. Together they form a forest, where each step of a project leads to the next.

## Requirements

**Windows.** Skilva is developed and set up for Windows. macOS and Linux are untested.

| Tool | Needed for | Without it |
| --- | --- | --- |
| [Node.js](https://nodejs.org) 22.13 or later, and Git | Activity tracking, `save`, `next`, `nap`, and measuring how often a bug happens in `debug` | Required |
| [Python](https://www.python.org) 3 | The HTML page of a brief, proposal or review (`--html`), and the tests | Everything stays in Markdown |
| [Exa](https://exa.ai/docs/get-started/exa-mcp), a search engine built for AI | `websearch`, and the other skills when they check a fact online | Your agent's built-in search takes over, with fewer filters and no research agent |
| [Context7](https://context7.com), up-to-date library documentation | `propose`, `debug` and `websearch`, to read the docs of a library or framework | `websearch` looks for the docs instead |

Exa and Context7 are strongly recommended. Skilva does not install them.

**Set up Exa.** Connect this address as an MCP server (a link that gives your agent extra tools). It turns on every tool `websearch` uses, advanced search included:

```text
https://mcp.exa.ai/mcp?tools=web_search_exa,web_fetch_exa,web_search_advanced_exa,agent_tools&login
```

You sign in to Exa in the browser, and searches use your Exa credits.

**Set up Context7.** Install its command-line tool, then add the official [`context7-cli` skill](https://github.com/upstash/context7/tree/master/skills/context7-cli) to your agent. Skilva looks for a skill with that exact name.

```bash
npm install -g ctx7@latest
```

## Installation

If you use the Arsenal plugins, disable them first: both kits write to the same activity file.

**Claude Code**

```bash
claude plugin marketplace add Kazsuto/skilva
claude plugin install skilva@skilva
```

**Codex**

```bash
codex plugin marketplace add Kazsuto/skilva
codex plugin add skilva@skilva
```

Codex then asks you to trust the plugin's hooks. Without them, activity tracking and the reminder at startup do not run.

### Update

Claude Code does not update third-party plugins on its own unless you turn auto-update on.

```bash
claude plugin marketplace update skilva
claude plugin update skilva@skilva
```

```bash
codex plugin marketplace upgrade skilva
```

### Uninstall

```bash
claude plugin uninstall skilva@skilva
codex plugin remove skilva@skilva
```

## First run

Start a new session and describe what you want. Skilva picks the right skill:

```text
/skilva:skilva add a search box to my recipe page
```

In Codex, replace `/` with `$`: `$skilva:skilva`, `$skilva:build`, `$skilva:review`.

## Skills

| Skill | What it does | What you get |
| --- | --- | --- |
| [`skilva`](plugins/skilva/skills/skilva/SKILL.md) | Picks the right skill, or carries the whole path from idea to reviewed code | The result you asked for |
| [`brief`](plugins/skilva/skills/brief/SKILL.md) | Defines the need and the tasks | `docs/brief/` |
| [`propose`](plugins/skilva/skills/propose/SKILL.md) | Settles a difficult technical choice | `docs/proposals/` |
| [`build`](plugins/skilva/skills/build/SKILL.md) | Implements the work, has large or sensitive changes reviewed, corrects them and checks that it runs | Code and commits |
| [`debug`](plugins/skilva/skills/debug/SKILL.md) | Finds the cause of a bug, fixes it and proves it gone | The cause explained, and the fix |
| [`test`](plugins/skilva/skills/test/SKILL.md) | Decides whether a change deserves a permanent test, and proves the test can fail | A few useful tests |
| [`review`](plugins/skilva/skills/review/SKILL.md) | Reviews code without changing it | `docs/review/` |
| [`debrief`](plugins/skilva/skills/debrief/SKILL.md) | Looks for what would have prevented the trouble in a difficult session | Changes to pick from |
| [`save`](plugins/skilva/skills/save/SKILL.md) | Records where the session stands before `/clear` | `.claude/trace.md` |
| [`next`](plugins/skilva/skills/next/SKILL.md) | Picks up what was left open | A list of open work |
| [`nap`](plugins/skilva/skills/nap/SKILL.md) | Saves, then resumes in a new session, or in this one with `--clear` | A fresh session at the same point |
| [`websearch`](plugins/skilva/skills/websearch/SKILL.md) | Searches the web | An answer with its sources |

The full path is `brief`, `propose`, then `build`. From 200 changed lines, or when it touches payments, access rights, deletion, private data or a migration, `build` starts `review` by itself: read-only agents with a fresh context look at the change, then `build` corrects what they found without asking. `debug` does the same for its fixes. `review` alone never changes your code. A small, clear request goes straight to `build`, and a bug whose cause is unknown to `debug`. A brief or a proposal waits for your approval before it is built. Ask Skilva for the whole path and it goes on in the same session after each approval; otherwise each skill stops and gives you the next command.

## Good to know

- **What runs on its own:** two hooks (scripts your agent launches automatically). One lists open work when a session starts, the other logs changed files after each reply. They call Git and send nothing over the network.
- **Context cost:** about 1,000 tokens added to every session, as estimated by `claude plugin details`.
- **Activity tracking:** in a Git project, Skilva logs changed files in `.claude/trace.md`. The file stays on your machine and Git ignores it.
- **`nap`** opens the new session itself in the Claude desktop app and in T3 Code. With `--clear`, T3 Code also resumes the work by itself; elsewhere you send a message. When the app refuses, it gives you the command to run.

## Help and contributing

Found a bug or have an idea? [Open an issue](https://github.com/Kazsuto/skilva/issues) with your system, your agent and its version. Pull requests are not accepted for now.

To report a security problem privately, see [SECURITY.md](SECURITY.md).

## Tests

```bash
python plugins/skilva/tests/test_skilva.py
node --test plugins/skilva/tests/*.test.cjs
```

## Origin and licenses

Skilva is derived from [Arsenal](https://github.com/mirkobozzetto/arsenal) v3.1.0 by Mirko Bozzetto.

Skilva is released under the [MIT license](LICENSE). Code taken from Arsenal keeps its [original MIT license](ARSENAL-LICENSE).
