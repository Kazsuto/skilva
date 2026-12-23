# Launching readers in each harness

One generic read-only reader, launched once per angle, or once for a small diff
(SKILL.md step 2).

## In every harness

- **Fresh context:** a reader starts without this conversation, because what the
  author thought while coding would bias it. Its message carries everything
  SKILL.md step 2 lists.
- **Medium thinking level** unless the user picks another, so a reader never
  inherits a heavier session level.
- **A model or level the user picks** is passed at launch, never through temporary
  agent files: Claude Code does not reliably reload them during a session
  (anthropics/claude-code#75432).
- **One parallel batch** for several readers.
- **Announce** the reader, model and level before launching. Never claim a model
  that was not verified.
- **A reader without the agent file** (Codex, `Explore`) receives, word for word,
  the body of the plugin's `agents/review-reader.md`
  (`../../../agents/review-reader.md` from this file).

## Claude Code

| Setting | Value |
|---|---|
| Reader | `skilva:review-reader`, which starts empty. Never a `fork` |
| Until Claude Code restarts after the install | the builtin read-only `Explore`, with the reader instructions in the prompt |
| Model | `model` of the Agent tool: `opus`, `sonnet`, `haiku` or `fable`. Claude only |
| Thinking level | `effort: medium` in the agent file. `effort` of the Agent tool overrides it (v2.1.292+). `Explore` takes the session's level unless `effort` is passed |
| Batch | one message with several Agent calls |

## Codex

| Setting | Value |
|---|---|
| Reader | a default agent of `spawn_agent`, with the reader instructions in the message |
| Context | always `fork_turns: "none"`. The default hands over the whole conversation, and refuses the model and the level below |
| Model | `model` of `spawn_agent`. OpenAI only |
| Thinking level | `reasoning_effort` of `spawn_agent`: `medium` unless the user picks another |
| Batch | several `spawn_agent` calls |

When the Codex sandbox refuses the diff file outside the repository, do not write
it elsewhere: Codex readers have a shell, so give them the exact `git diff`
command of SKILL.md step 2, to run read-only, and say so in the report.
