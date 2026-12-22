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
| [`nap`](plugins/skilva/skills/nap/SKILL.md) | Saves, clears the session and resumes on its own | A fresh session at the same point |
| [`websearch`](plugins/skilva/skills/websearch/SKILL.md) | Searches the web | An answer with its sources |

The full path is `brief`, `propose`, `build`, then `review`. A small, clear request goes straight to `build`. A brief or a proposal waits for your approval before it is built.

## Good to know

- **Activity tracking:** in a Git project, Skilva logs changed files in `.claude/trace.md`. The file stays on your machine and Git ignores it.
- **`websearch`** needs the [Exa server](https://exa.ai/docs/get-started/exa-mcp), a search engine built for AI.
- **`nap`** works in Claude Code with Paseo, Herdr or tmux. Elsewhere, it saves and leaves `/clear` to you.

## Tests

```bash
python plugins/skilva/tests/test_skilva.py
node --test plugins/skilva/tests/*.test.cjs
```

On Windows, 7 tests of the automatic `nap` wake-up still fail.

## Origin and licenses

Skilva is derived from [Arsenal](https://github.com/mirkobozzetto/arsenal) v3.1.0 by Mirko Bozzetto.

Skilva is released under the [MIT license](LICENSE). Code taken from Arsenal keeps its [original MIT license](ARSENAL-LICENSE).
