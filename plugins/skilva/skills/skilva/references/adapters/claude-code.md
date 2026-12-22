# Claude Code Adapter

Detect Claude Code from documented session metadata or Claude-owned runtime
capabilities. Do not infer it from an Anthropic model name.

- Plugin agents are loaded from `agents/*.md`. Map semantic names to
  `skilva:skilva-product-scout`, `skilva:skilva-harness-analyst`, and
  `skilva:skilva-adversarial-reviewer` because plugin agents are scoped.
- Claude user agents with the same name take precedence.
- The plugin files request `haiku` for fast and `sonnet` for balanced.
- If a requested agent is unknown or its model is unavailable, rerun the unit
  in the lead.
- Product and harness research may use any available read-only web capability.
- Record resolved model from runtime metadata when exposed. Otherwise record
  the model requested by the native file and provenance `agent-file`.
- Plugin skills are scoped too: `/brief` is unknown, `/skilva:brief` works.
  Write every Skilva command as `/skilva:<skill>` (`/skilva:build`,
  `/skilva:brief`, `/skilva:propose`, `/skilva:next`,
  `/skilva:save`, `/skilva:review`).
- Format resume as `/skilva:skilva -r <slug>` only when the command is
  available.

## Worktree session

- Start the harness in an existing worktree with `claude` run from that
  directory. Do not use `claude --worktree`, `EnterWorktree` or
  `.worktreeinclude`: they branch from the repository default branch and
  place the worktree under `.claude/`, while build owns both the `base` the
  spec recorded and the shared `.worktrees/<slug>` path.
- Send build as `/skilva:build <absolute spec path> -a`.
