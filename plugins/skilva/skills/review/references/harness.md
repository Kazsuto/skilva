# Launching readers in each harness

One generic read-only reader, launched once per angle or once for a small diff
(SKILL.md step 2), at a medium thinking
level: the agent file sets it in Claude Code, the launch does in Codex, so a
reader never inherits a heavier session level. A model or level the user picks is passed at launch, never through temporary
agent files: Claude Code does not reliably reload agent files during a
session (anthropics/claude-code#75432).

| Harness | Reader | Model at launch | Thinking level | Providers |
|---|---|---|---|---|
| Claude Code | `skilva:review-reader`; until Claude Code restarts after the install, the builtin read-only `Explore` with the reader instructions in the prompt | `model` of the Agent tool (`opus`, `sonnet`, `haiku`, `fable`) | `effort: medium` in the agent file; `effort` of the Agent tool overrides it (v2.1.292+); `Explore` takes the session's unless `effort` is passed | Claude only |
| Codex | a default agent with the reader instructions in the message | `model` of `spawn_agent` | `reasoning_effort` of `spawn_agent`: `medium` unless the user picks another | OpenAI only |

Ask in the interview only for what the row allows. Announce the resolved
reader, model and level before launching. Never claim a model that was not
verified. When the row's reader cannot be launched, review solo.

Several readers launch in one parallel batch: one message with several
Agent calls in Claude Code, several `spawn_agent` calls in Codex.

A reader without the agent file (Codex, `Explore`) receives, word for word, the
body of the plugin's `agents/review-reader.md`
(`../../../agents/review-reader.md` from this file).
