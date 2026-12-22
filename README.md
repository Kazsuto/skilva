<p align="center">
  <img src="assets/skilva-hero.jpg" alt="Skilva: on five floating islands joined by a path of light, a seed grows into a fruit tree, from idea to brief, propose, build and review" width="100%">
</p>

# Skilva

Nine skills for Claude Code and Codex that take a project from idea to reviewed code.

**Why "Skilva"?** It blends *skill* with *silva*, the Latin word for forest. Each skill is a tree: it has its own job and grows at its own pace. Together they form a forest, where each step of a project leads to the next.

## Installation

You need [Node.js](https://nodejs.org) and Git. If you use the Arsenal plugins, disable them first: both kits write to the same activity file.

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

## First run

Start a new session and describe what you want. Skilva picks the right skill:

```text
/skilva:skilva add a search box to my recipe page
```

In Codex, replace `/skilva:` with `$`: `$skilva`, `$build`, `$review`.

## Skills

| Skill | What it does | What you get |
| --- | --- | --- |
| [`skilva`](plugins/skilva/skills/skilva/SKILL.md) | Picks the right skill for your request | The result you asked for, or a roadmap |
| [`brief`](plugins/skilva/skills/brief/SKILL.md) | Defines the need and the tasks | `docs/brief/` |
| [`propose`](plugins/skilva/skills/propose/SKILL.md) | Settles a difficult technical choice | `docs/proposals/` |
| [`build`](plugins/skilva/skills/build/SKILL.md) | Implements the work and checks that it runs | Code and commits |
| [`review`](plugins/skilva/skills/review/SKILL.md) | Reviews code without changing it | `docs/review/` |
| [`save`](plugins/skilva/skills/save/SKILL.md) | Records where the session stands before `/clear` | `.claude/trace.md` |
| [`next`](plugins/skilva/skills/next/SKILL.md) | Picks up what was left open | A list of open work |
| [`nap`](plugins/skilva/skills/nap/SKILL.md) | Saves, then resumes in a new session, or in this one with `--clear` | A fresh session at the same point |
| [`websearch`](plugins/skilva/skills/websearch/SKILL.md) | Searches the web | An answer with its sources |

The full path is `brief`, `propose`, `build`, then `review`. A small, clear request goes straight to `build`. A brief or a proposal waits for your approval before it is built.

## Good to know

- **Activity tracking:** in a Git project, Skilva logs changed files in `.claude/trace.md`. The file stays on your machine and Git ignores it.
- **`websearch`** works best with the [Exa server](https://exa.ai/docs/get-started/exa-mcp), a search engine built for AI, and falls back to your agent's built-in search without it. To turn on every tool, advanced search included, connect it with this address: `https://mcp.exa.ai/mcp?tools=web_search_exa,web_fetch_exa,web_search_advanced_exa,agent_tools&login`. Searches use your Exa credits.
- **`nap`** opens the new session itself in the Claude desktop app. When the app refuses, it gives you the command to run.

## Tests

```bash
python plugins/skilva/tests/test_skilva.py
node --test plugins/skilva/tests/*.test.cjs
```

## Origin and licenses

Skilva is derived from [Arsenal](https://github.com/mirkobozzetto/arsenal) v3.1.0 by Mirko Bozzetto.

Skilva is released under the [MIT license](LICENSE). Code taken from Arsenal keeps its [original MIT license](ARSENAL-LICENSE).
